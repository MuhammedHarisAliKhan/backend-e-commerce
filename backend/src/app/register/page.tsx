import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a free ZUNAIS SHOP account to buy and sell products, order food and drinks, or hire professionals.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
