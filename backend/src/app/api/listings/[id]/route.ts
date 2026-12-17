import { eq } from "drizzle-orm";
import { db } from "@/db";
import { foodListings, products, services } from "@/db/schema";
import { getListing } from "@/server/data";
import { getSessionUser } from "@/server/auth";
import {
  ApiError,
  assertOwnership,
  deleteListing,
  errorResponse,
  updateListing,
} from "@/server/listings-server";
import { isMarketplace, type Marketplace } from "@/lib/marketplaces";
import { parseListingPayload } from "@/server/validation";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

async function resolveMarketplace(id: string): Promise<Marketplace> {
  const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, id)).limit(1);
  if (product) return "products";
  const [food] = await db.select({ id: foodListings.id }).from(foodListings).where(eq(foodListings.id, id)).limit(1);
  if (food) return "food";
  const [service] = await db.select({ id: services.id }).from(services).where(eq(services.id, id)).limit(1);
  if (service) return "services";
  throw new ApiError("Listing not found.", 404, { code: "NOT_FOUND" });
}

export async function GET(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const url = new URL(request.url);
    const param = url.searchParams.get("marketplace");
    const marketplace = isMarketplace(param) ? param : await resolveMarketplace(id);
    const user = await getSessionUser();

    const listing = await getListing(marketplace, id, { anyStatus: true });
    if (!listing) throw new ApiError("Listing not found.", 404, { code: "NOT_FOUND" });

    const privileged = Boolean(user && (user.role === "admin" || user.id === listing.owner.id));
    if (listing.status !== "approved" && !privileged) {
      throw new ApiError("This listing is not published yet.", 403, { code: "NOT_PUBLISHED" });
    }

    return Response.json({ ok: true, listing, isOwner: user?.id === listing.owner.id });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) throw new ApiError("Sign in to edit this listing.", 401, { code: "UNAUTHENTICATED" });

    const marketplace = await resolveMarketplace(id);
    const body = (await request.json()) as Record<string, unknown>;

    if (body.marketplace && body.marketplace !== marketplace) {
      throw new ApiError(
        `A listing cannot be moved between marketplaces. Delete it and re-publish under ${String(body.marketplace).toUpperCase()}.`,
        422,
        { code: "CATEGORY_MISMATCH", suggestedMarketplace: isMarketplace(body.marketplace) ? body.marketplace : undefined },
      );
    }

    const parsed = parseListingPayload(marketplace, body);
    if (!parsed.ok) {
      throw new ApiError(parsed.message, parsed.status, {
        code: parsed.code,
        fields: parsed.fields,
        suggestedMarketplace: parsed.suggestedMarketplace,
      });
    }

    await assertOwnership(marketplace, id, user);
    await updateListing(marketplace, id, parsed.data as Record<string, any>, user);

    return Response.json({ ok: true, id, marketplace, message: "Listing updated." });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) throw new ApiError("Sign in to delete this listing.", 401, { code: "UNAUTHENTICATED" });

    const marketplace = await resolveMarketplace(id);
    await deleteListing(marketplace, id, user);

    return Response.json({ ok: true, id, marketplace, message: "Listing deleted." });
  } catch (error) {
    return errorResponse(error);
  }
}
