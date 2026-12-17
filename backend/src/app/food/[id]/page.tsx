import type { Metadata } from "next";
import { DetailPage } from "@/components/detail-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Food item details" };

export default async function FoodDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailPage marketplace="food" id={id} />;
}
