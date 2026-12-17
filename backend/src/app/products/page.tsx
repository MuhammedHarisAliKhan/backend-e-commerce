import type { Metadata } from "next";
import { queryListings, listSubcategories, listingCountsBySubcategory } from "@/server/data";
import { MARKETPLACES, type Marketplace } from "@/lib/marketplaces";
import { MarketplacePageClient } from "@/components/marketplace-page-client";
import { normalizeMarketParams } from "@/lib/params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products — Buy and Sell Everything",
  description:
    "Browse physical products on ZUNAIS SHOP: mobile phones, laptops, electronics, fashion, furniture, appliances, beauty, books, sports gear, vehicles, toys and hardware. No food or drink items here.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = normalizeMarketParams(await searchParams);
  const [listings, subs, counts] = await Promise.all([
    queryListings({
      marketplace: "products",
      q: params.q,
      subcategory: params.sub,
      sort: (params.sort as any) ?? "newest",
      minPrice: params.min ? Number(params.min) : undefined,
      maxPrice: params.max ? Number(params.max) : undefined,
      location: params.loc,
      delivery: params.delivery,
      condition: params.attr,
      page: params.page ? Number(params.page) : 1,
      perPage: 12,
    }),
    listSubcategories("products"),
    listingCountsBySubcategory("products"),
  ]);

  return (
    <MarketplacePageClient
      marketplace="products"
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
