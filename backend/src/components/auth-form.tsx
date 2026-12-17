"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { MARKETPLACES, MARKETPLACE_ORDER } from "@/lib/marketplaces";
import { AlertIcon, ArrowRightIcon, CheckIcon, MARKETPLACE_ICONS } from "./icons";

type Mode = "login" | "register";

function AuthFormInner({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    city: "",
    businessName: "",
    accountType: "seller",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next2 = { ...current };
      delete next2[key];
      return next2;
    });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setBanner(null);
    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const payload = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setErrors(payload.fields ?? {});
      setBanner(payload.message ?? "Something went wrong. Please try again.");
      return;
    }
    router.push(next);
    router.refresh();
  };

  return (
    <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1fr_0.85fr] lg:py-20">
      <div className="rounded-3xl border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_0_rgba(11,15,20,1)] sm:p-8">
        <p className="font-mono text-[10.5px] tracking-[0.3em] text-ink/55 uppercase">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3rem)] font-extrabold leading-none">
          {mode === "login" ? "Sign in to ZUNAIS SHOP" : "Join ZUNAIS SHOP"}
        </h1>
        <p className="mt-3 text-sm text-ink/70">
          One account covers all three marketplaces — sell products, run a food kitchen and offer
          professional services without registering twice.
        </p>

        {banner && (
          <p className="mt-5 flex items-start gap-2 rounded-2xl border-2 border-chili bg-chili/10 px-4 py-3 text-sm font-semibold text-chili">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {banner}
          </p>
        )}

        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          {mode === "register" && (
            <Field label="Full name" error={errors.name} className="sm:col-span-2">
              <input value={form.name} onChange={set("name")} required className={inputClass(Boolean(errors.name))} placeholder="Aisha Karim" />
            </Field>
          )}

          <Field label="Email" error={errors.email} className={mode === "register" ? "" : "sm:col-span-2"}>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              required
              autoComplete="email"
              className={inputClass(Boolean(errors.email))}
              placeholder="you@example.com"
            />
          </Field>

          <Field
            label="Password"
            error={errors.password}
            className={mode === "register" ? "" : "sm:col-span-2"}
            hint={mode === "register" ? "Minimum 8 characters with a letter and a number." : undefined}
          >
            <input
              type="password"
              value={form.password}
              onChange={set("password")}
              required
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className={inputClass(Boolean(errors.password))}
              placeholder="••••••••"
            />
          </Field>

          {mode === "register" && (
            <>
              <Field label="Phone (optional)" error={errors.phone}>
                <input value={form.phone} onChange={set("phone")} className={inputClass(false)} placeholder="+92 300 0000000" />
              </Field>
              <Field label="City (optional)" error={errors.city}>
                <input value={form.city} onChange={set("city")} className={inputClass(false)} placeholder="Karachi" />
              </Field>
              <Field label="Business / shop name (optional)" error={errors.businessName} className="sm:col-span-2">
                <input
                  value={form.businessName}
                  onChange={set("businessName")}
                  className={inputClass(false)}
                  placeholder="Karim Electronics, Spice Route Kitchen…"
                />
              </Field>
              <Field label="I am joining as" className="sm:col-span-2">
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {[
                    { value: "seller", label: "Seller / provider" },
                    { value: "customer", label: "Buyer only" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setForm((current) => ({ ...current, accountType: option.value }))}
                      className={`rounded-full border-2 px-4 py-2 text-xs font-bold transition-colors ${
                        form.accountType === option.value
                          ? "border-ink bg-amber"
                          : "border-ink/20 hover:border-ink"
                      }`}
                      aria-pressed={form.accountType === option.value}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </Field>
            </>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-extrabold text-paper transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-60"
            >
              {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
              <ArrowRightIcon className="h-4 w-4" />
            </button>
            <Link
              href={mode === "login" ? "/register" : "/login"}
              className="text-sm font-bold underline decoration-2 underline-offset-4 hover:text-ink/60"
            >
              {mode === "login" ? "Need an account? Register" : "Already registered? Sign in"}
            </Link>
          </div>
        </form>

        {mode === "login" && (
          <div className="mt-6 rounded-2xl border-2 border-dashed border-ink/25 bg-paper-2 p-4">
            <p className="font-mono text-[10px] tracking-[0.2em] text-ink/55 uppercase">Demo accounts</p>
            <ul className="mt-2 space-y-1 text-[12.5px] text-ink/75">
              <li>
                <strong>Admin:</strong> admin@zunais.shop · Zunais@2026
              </li>
              <li>
                <strong>Product seller:</strong> aisha@zunaismail.com · Zunais@2026
              </li>
              <li>
                <strong>Buyer:</strong> zara@zunaismail.com · Zunais@2026
              </li>
            </ul>
          </div>
        )}
      </div>

      <aside className="space-y-5">
        <div className="rounded-3xl border-2 border-ink bg-ink p-6 text-paper">
          <p className="font-mono text-[10px] tracking-[0.26em] text-bone uppercase">What you unlock</p>
          <ul className="mt-4 space-y-3">
            {MARKETPLACE_ORDER.map((slug) => {
              const meta = MARKETPLACES[slug];
              const Icon = MARKETPLACE_ICONS[meta.icon];
              return (
                <li key={slug} className="flex items-start gap-3">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink"
                    style={{ backgroundColor: meta.accent }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-display text-base font-bold">{meta.name}</span>
                    <span className="block text-[12.5px] text-bone">{meta.subtitle}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="rounded-3xl border-2 border-ink bg-paper p-6">
          <p className="font-mono text-[10px] tracking-[0.24em] text-ink/55 uppercase">Seller toolkit</p>
          <ul className="mt-3 space-y-2 text-[13.5px] text-ink/75">
            {[
              "Add, edit and delete your own listings",
              "Order and booking status controls",
              "Ratings and written reviews",
              "Saved listings for later",
              "Admin review for new sellers only",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-teal" strokeWidth={2.2} />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  error,
  hint,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">{label}</span>
      {children}
      {error ? (
        <span className="mt-1 block text-[12px] font-semibold text-chili">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-[11.5px] text-ink/50">{hint}</span>
      ) : null}
    </label>
  );
}

function inputClass(hasError: boolean) {
  return `mt-1.5 w-full rounded-xl border-2 bg-paper px-3 py-2.5 text-sm transition-colors focus:outline-none ${
    hasError ? "border-chili bg-chili/5" : "border-ink/20 focus:border-ink"
  }`;
}

export function AuthForm({ mode }: { mode: Mode }) {
  return (
    <Suspense fallback={<div className="py-24 text-center font-mono text-xs uppercase tracking-widest text-ink/50">Loading…</div>}>
      <AuthFormInner mode={mode} />
    </Suspense>
  );
}
