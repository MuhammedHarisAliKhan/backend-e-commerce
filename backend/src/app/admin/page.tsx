import type { Metadata } from "next";
import { requireAdmin } from "@/server/auth";
import { AdminShell } from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin panel",
  description: "Moderate products, food listings and services on ZUNAIS SHOP.",
};

export default async function AdminPage() {
  const admin = await requireAdmin();
  return <AdminShell admin={admin} />;
}
