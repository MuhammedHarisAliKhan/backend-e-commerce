"use client";

import { useState } from "react";
import Link from "next/link";
import { MARKETPLACES, MARKETPLACE_ORDER } from "@/lib/marketplaces";
import { AlertIcon, ArrowUpRightIcon, CheckIcon, MARKETPLACE_ICONS, SearchIcon } from "./icons";

const SUGGESTIONS = [
  "iPhone 15 Pro Max 256GB",
  "Chicken biryani family platter",
  "Freelance web developer for Next.js",
  "Wooden dining table set",
  "Fresh mango juice 1 litre",
  "Electrician for home wiring",
];

type Verdict = {
  marketplace: string;
  allowed: boolean;
  reason: string | null;
  label: string;
  subtitle: string;
  route: string;
};

export function GuardDemo() {
  const [text, setText] = useState("");
  const [verdicts, setVerdicts] = useState<Verdict[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = async (value: string) => {
    const query = value.trim();
    if (!query) {
      setError("Type what you want to sell first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: query }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message ?? "Could not classify that.");
      setVerdicts(payload.results as Verdict[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setVerdicts(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_0_rgba(11,15,20,1)] sm:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-amber">
          <SearchIcon className="h-4 w-4" />
        </span>
        <div>
          <p className="font-mono text-[10px] tracking-[0.24em] text-ink/55 uppercase">
            Live validation
          </p>
          <h3 className="font-display text-2xl font-extrabold">Which floor does it belong to?</h3>
        </div>
      </div>

      <p className="mt-3 max-w-xl text-sm text-ink/70">
        ZUNAIS SHOP runs the same strict category guard on the server that powers every listing form.
        Type anything you might sell — we will tell you which of the three marketplaces accepts it and
        which will reject it, and why.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void check(text);
        }}
        className="mt-5 flex flex-col gap-2 sm:flex-row"
      >
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="e.g. Homemade chicken biryani, 2kg"
          className="flex-1 rounded-full border-2 border-ink bg-paper px-4 py-3 text-sm focus:outline-none"
          aria-label="Describe what you want to list"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-ink px-6 py-3 text-sm font-bold text-paper transition-colors hover:bg-ink-soft disabled:opacity-60"
        >
          {busy ? "Checking…" : "Check category"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              setText(suggestion);
              void check(suggestion);
            }}
            className="rounded-full border border-ink/20 px-3 py-1 font-mono text-[10px] tracking-wider text-ink/60 uppercase transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-2 rounded-xl border-2 border-chili bg-chili/10 px-4 py-2.5 text-sm font-semibold text-chili">
          <AlertIcon className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      {verdicts && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {MARKETPLACE_ORDER.map((slug) => {
            const verdict = verdicts.find((row) => row.marketplace === slug);
            const meta = MARKETPLACES[slug];
            const Icon = MARKETPLACE_ICONS[meta.icon];
            const allowed = verdict?.allowed ?? false;
            return (
              <div
                key={slug}
                className={`rounded-2xl border-2 p-4 transition-colors ${
                  allowed ? "border-ink bg-paper-2" : "border-ink/15 bg-paper opacity-70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" style={{ color: meta.accent }} />
                    <span className="font-display text-base font-extrabold">{meta.name}</span>
                  </span>
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-full ${
                      allowed ? "bg-teal text-paper" : "bg-chili text-paper"
                    }`}
                  >
                    {allowed ? <CheckIcon className="h-3.5 w-3.5" strokeWidth={2.6} /> : <span className="text-xs font-bold">×</span>}
                  </span>
                </div>
                <p className="mt-2 text-[12px] leading-snug text-ink/70">
                  {allowed
                    ? "Accepted here — the form will validate and publish to this floor."
                    : (verdict?.reason ?? "Not allowed in this marketplace.")}
                </p>
                {allowed && (
                  <Link
                    href={`${meta.route}`}
                    className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.18em] uppercase hover:underline"
                    style={{ color: meta.accent }}
                  >
                    Open {meta.name}
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
