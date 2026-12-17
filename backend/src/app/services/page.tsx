import type { Metadata } from "next";
import { queryListings, listSubcategories, listingCountsBySubcategory } from "@/server/data";
import { type Marketplace } from "@/lib/marketplaces";
import { MarketplacePageClient } from "@/components/marketplace-page-client";
import { normalizeMarketParams } from "@/lib/params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services — Find and Hire Professionals",
  description:
    "Hire verified professionals on ZUNAIS SHOP: graphic design, web and app development, electricians, plumbers, carpenters, painters, AC repair, cleaning, tutoring, photography, editing, marketing and more.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = normalizeMarketParams(await searchParams);
  const [listings, subs, counts] = await Promise.all([
    queryListings({
      marketplace: "services",
      q: params.q,
      subcategory: params.sub,
      sort: (params.sort as any) ?? "newest",
      minPrice: params.min ? Number(params.min) : undefined,
      maxPrice: params.max ? Number(params.max) : undefined,
      location: params.loc,
      delivery: params.delivery,
      pricingType: params.attr,
      page: params.page ? Number(params.page) : 1,
      perPage: 12,
    }),
    listSubcategories("services"),
    listingCountsBySubcategory("services"),
  ]);

  return (
    <MarketplacePageClient
      marketplace="services"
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
