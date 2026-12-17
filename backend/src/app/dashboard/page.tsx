import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { DashboardShell } from "@/components/dashboard-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My dashboard",
  description: "Manage your ZUNAIS SHOP listings, orders, bookings and saved items.",
};

export default async function DashboardPage() {
  const user = await requireUser();
  return <DashboardShell user={user} />;
}
