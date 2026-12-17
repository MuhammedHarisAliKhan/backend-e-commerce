import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { listReviews } from "@/server/data";
import { getSessionUser } from "@/server/auth";
import { ApiError, errorResponse, findOwnerRow } from "@/server/listings-server";
import { isMarketplace } from "@/lib/marketplaces";
import { reviewSchema } from "@/server/validation";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const url = new URL(request.url);
    const marketplace = url.searchParams.get("marketplace");
    if (!isMarketplace(marketplace)) {
      throw new ApiError("marketplace query parameter is required.", 400);
    }
    const items = await listReviews(marketplace, id);
    return Response.json({ ok: true, reviews: items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) throw new ApiError("Sign in to leave a review.", 401, { code: "UNAUTHENTICATED" });

    const body = await request.json();
    const parsed = reviewSchema.safeParse({ ...body, listingId: id });
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid review.", 422, {
        code: "VALIDATION_ERROR",
      });
    }

    const { marketplace, rating, comment } = parsed.data;
    const listing = await findOwnerRow(marketplace, id);
    if (!listing) throw new ApiError("Listing not found.", 404, { code: "NOT_FOUND" });
    if (listing.ownerId === user.id) {
      throw new ApiError("You cannot review your own listing.", 422, { code: "SELF_REVIEW" });
    }
    if (listing.status !== "approved") {
      throw new ApiError("This listing is not open for reviews.", 422);
    }

    const [existing] = await db
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.listingId, id), eq(reviews.userId, user.id)))
      .limit(1);

    if (existing) {
      await db
        .update(reviews)
        .set({ rating, comment, authorName: user.name })
        .where(eq(reviews.id, existing.id));
    } else {
      await db.insert(reviews).values({
        marketplace,
        listingId: id,
        userId: user.id,
        authorName: user.name,
        rating,
        comment,
      });
    }

    const items = await listReviews(marketplace, id);
    const avg = items.reduce((sum, item) => sum + item.rating, 0) / Math.max(items.length, 1);

    return Response.json(
      { ok: true, reviews: items, average: Number(avg.toFixed(2)), count: items.length },
      { status: existing ? 200 : 201 },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
