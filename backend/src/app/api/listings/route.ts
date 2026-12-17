import { queryListings } from "@/server/data";
import { getSessionUser } from "@/server/auth";
import {
  ApiError,
  createListing,
  errorResponse,
  markSeller,
} from "@/server/listings-server";
import { isMarketplace, MARKETPLACES } from "@/lib/marketplaces";
import { parseListingPayload } from "@/server/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const marketplaceParam = url.searchParams.get("marketplace");
    if (!isMarketplace(marketplaceParam)) {
      throw new ApiError(
        "marketplace must be one of: products, food, services.",
        400,
        { code: "INVALID_MARKETPLACE" },
      );
    }

    const user = await getSessionUser();
    const requestedSeller = url.searchParams.get("seller");
    const requestedStatus = url.searchParams.get("status") ?? undefined;
    const isOwnQuery = requestedSeller === "me" || requestedSeller === user?.id;
    const allowAnyStatus =
      user?.role === "admin" || (isOwnQuery && requestedStatus && requestedStatus !== "approved");

    const result = await queryListings({
      marketplace: marketplaceParam,
      q: url.searchParams.get("q") ?? undefined,
      subcategory: url.searchParams.get("sub") ?? undefined,
      sort: (url.searchParams.get("sort") as any) ?? "newest",
      minPrice: url.searchParams.get("min") ? Number(url.searchParams.get("min")) : undefined,
      maxPrice: url.searchParams.get("max") ? Number(url.searchParams.get("max")) : undefined,
      location: url.searchParams.get("loc") ?? undefined,
      delivery: url.searchParams.get("delivery") ?? undefined,
      condition: url.searchParams.get("condition") ?? undefined,
      availability: url.searchParams.get("availability") ?? undefined,
      pricingType: url.searchParams.get("pricing") ?? undefined,
      featuredOnly: url.searchParams.get("featured") === "1",
      sellerId: isOwnQuery ? user?.id : (requestedSeller ?? undefined),
      status: allowAnyStatus ? requestedStatus : "approved",
      page: Number(url.searchParams.get("page") ?? 1),
      perPage: Number(url.searchParams.get("per") ?? 12),
    });

    return Response.json({ ok: true, marketplace: marketplaceParam, ...result });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      throw new ApiError("Create an account or sign in to publish a listing.", 401, {
        code: "UNAUTHENTICATED",
      });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const marketplace = body.marketplace;
    if (!isMarketplace(marketplace)) {
      throw new ApiError(
        "Choose one of the three ZUNAIS SHOP marketplaces: Products, Food or Services.",
        422,
        { code: "INVALID_MARKETPLACE", fields: { marketplace: "Select a category first." } },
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

    const created = await createListing(marketplace, parsed.data as Record<string, any>, user);
    await markSeller(user.id);

    const meta = MARKETPLACES[marketplace];
    return Response.json(
      {
        ok: true,
        id: created.id,
        marketplace,
        status: created.status,
        message:
          created.status === "approved"
            ? `Your ${meta.name.toLowerCase()} listing is live on ZUNAIS SHOP.`
            : `Saved. Your ${meta.name.toLowerCase()} listing is queued for a quick admin review.`,
      },
      { status: 201 },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
