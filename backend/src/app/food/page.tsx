import type { Metadata } from "next";
import { queryListings, listSubcategories, listingCountsBySubcategory } from "@/server/data";
import { type Marketplace } from "@/lib/marketplaces";
import { MarketplacePageClient } from "@/components/marketplace-page-client";
import { normalizeMarketParams } from "@/lib/params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Food — Order Food and Drinks",
  description:
    "Order edible food and beverages on ZUNAIS SHOP: biryani, pizza, burgers, desi food, bakery, cakes, sweets, fruit, vegetables, meat, dairy, snacks, tea, coffee, fresh juices and cold drinks.",
};

export default async function FoodPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = normalizeMarketParams(await searchParams);
  const [listings, subs, counts] = await Promise.all([
    queryListings({
      marketplace: "food",
      q: params.q,
      subcategory: params.sub,
      sort: (params.sort as any) ?? "newest",
      minPrice: params.min ? Number(params.min) : undefined,
      maxPrice: params.max ? Number(params.max) : undefined,
      location: params.loc,
      delivery: params.delivery,
      availability: params.attr,
      page: params.page ? Number(params.page) : 1,
      perPage: 12,
    }),
    listSubcategories("food"),
    listingCountsBySubcategory("food"),
  ]);

  return (
    <MarketplacePageClient
      marketplace="food"
      listings={listings.items}
      total={listings.total}
      page={listings.page}
      pages={listings.pages}
      params={params}
      subs={subs}
      counts={counts}
    />
  );
}
