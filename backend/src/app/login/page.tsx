import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your ZUNAIS SHOP account.",
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
