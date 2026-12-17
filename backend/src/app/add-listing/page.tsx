import type { Metadata } from "next";
import { listSubcategories } from "@/server/data";
import { AddListingWizard } from "@/components/add-listing-wizard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add Listing",
  description: "Publish a product, a food item or a professional service on ZUNAIS SHOP.",
};

export default async function AddListingPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const params = await searchParams;
  const subs = await listSubcategories();
  return (
    <AddListingWizard
      initialMarketplace={(params.m as any) ?? null}
      subcategories={subs.map((s) => ({ id: s.id, name: s.name, marketplace: s.marketplace }))}
    />
  );
}
