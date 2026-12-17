import type { Metadata } from "next";
import { DetailPage } from "@/components/detail-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Product details" };

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailPage marketplace="products" id={id} />;
}
