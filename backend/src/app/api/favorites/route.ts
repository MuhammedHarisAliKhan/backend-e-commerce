import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { favorites } from "@/db/schema";
import { getSessionUser } from "@/server/auth";
import { ApiError, errorResponse } from "@/server/listings-server";
import { isMarketplace } from "@/lib/marketplaces";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return Response.json({ ok: true, favorites: [], savedIds: [], signedIn: false });
    const rows = await db
      .select()
      .from(favorites)
      .where(eq(favorites.userId, user.id))
      .orderBy(desc(favorites.createdAt));

    const grouped: Record<string, string[]> = { products: [], food: [], services: [] };
    for (const row of rows) grouped[row.marketplace].push(row.listingId);

    const enriched = await Promise.all(
      (Object.keys(grouped) as ("products" | "food" | "services")[])
        .filter((marketplace) => grouped[marketplace].length > 0)
        .map(async (marketplace) => {
          const { queryListings } = await import("@/server/data");
          const result = await queryListings({ marketplace, ids: grouped[marketplace], status: "all", perPage: 48 });
          return result.items;
        }),
    );

    return Response.json({
      ok: true,
      favorites: rows,
      savedIds: rows.map((row) => row.listingId),
      listings: enriched.flat(),
      signedIn: true,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) throw new ApiError("Sign in to save listings.", 401, { code: "UNAUTHENTICATED" });

    const body = (await request.json()) as { marketplace?: string; listingId?: string };
    if (!isMarketplace(body.marketplace) || !body.listingId) {
      throw new ApiError("marketplace and listingId are required.", 422);
    }

    const [existing] = await db
      .select({ id: favorites.id })
      .from(favorites)
      .where(and(eq(favorites.userId, user.id), eq(favorites.listingId, body.listingId)))
      .limit(1);

    if (existing) {
      await db.delete(favorites).where(eq(favorites.id, existing.id));
      return Response.json({ ok: true, saved: false });
    }

    await db.insert(favorites).values({
      userId: user.id,
      marketplace: body.marketplace,
      listingId: body.listingId,
    });
    return Response.json({ ok: true, saved: true }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
