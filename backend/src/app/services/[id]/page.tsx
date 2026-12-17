import type { Metadata } from "next";
import { DetailPage } from "@/components/detail-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Service details" };

export default async function ServiceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailPage marketplace="services" id={id} />;
}
