"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CONDITION_OPTIONS,
  FOOD_AVAILABILITY_OPTIONS,
  MARKETPLACES,
  PRICING_TYPE_OPTIONS,
  type Marketplace,
} from "@/lib/marketplaces";
import { CloseIcon, SearchIcon, SlidersIcon } from "./icons";

export type MarketParams = {
  q?: string;
  sub?: string;
  sort?: string;
  min?: string;
  max?: string;
  loc?: string;
  delivery?: string;
  attr?: string;
  page?: string;
};

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
];

const ATTR_LABEL: Record<Marketplace, string> = {
  products: "Condition",
  food: "Availability",
  services: "Pricing type",
};

const ATTR_OPTIONS: Record<Marketplace, { value: string; label: string }[]> = {
  products: CONDITION_OPTIONS.map((option) => ({ ...option })),
  food: FOOD_AVAILABILITY_OPTIONS.map((option) => ({ ...option })),
  services: PRICING_TYPE_OPTIONS.map((option) => ({ ...option })),
};

export function FilterBar({
  marketplace,
  params,
  total,
}: {
  marketplace: Marketplace;
  params: MarketParams;
  total: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const meta = MARKETPLACES[marketplace];
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MarketParams>(params);

  useEffect(() => setDraft(params), [params]);

  const commit = (patch: Partial<MarketParams>) => {
    const next: MarketParams = { ...params, ...patch };
    const search = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (key === "page") return; // every filter change resets pagination
      if (value) search.set(key, value);
    });
    const query = search.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const setDraftAndCommit = (patch: Partial<MarketParams>) => {
    setDraft((current) => ({ ...current, ...patch }));
    commit(patch);
  };

  const activeFilters = ["q", "sub", "min", "max", "loc", "delivery", "attr", "sort"].filter(
    (key) => params[key as keyof MarketParams] && key !== "sort",
  ).length;

  return (
    <div className="sticky top-[86px] z-30 -mx-1 mb-6 rounded-2xl border-2 border-ink bg-paper/98 px-3 py-3 shadow-[4px_4px_0_0_rgba(11,15,20,1)] backdrop-blur-sm md:top-[100px]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          commit(draft);
        }}
        className="flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border-2 border-ink bg-paper px-3 py-2 focus-within:border-ink/60">
            <SearchIcon className="h-4 w-4 shrink-0 text-ink/50" />
            <input
              name="q"
              value={draft.q ?? ""}
              onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value }))}
              placeholder={`Search ${meta.name.toLowerCase()} only — never other categories`}
              className="w-full bg-transparent text-sm font-medium placeholder:text-ink/40 focus:outline-none"
              aria-label={`Search ${meta.name}`}
            />
            {draft.q && (
              <button
                type="button"
                onClick={() => setDraftAndCommit({ q: "" })}
                aria-label="Clear search"
                className="text-ink/40 hover:text-chili"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}
          </label>

          <button
            type="submit"
            className="rounded-full px-5 py-2.5 text-sm font-bold text-ink transition-transform duration-200 hover:-translate-y-0.5"
            style={{ backgroundColor: meta.accent }}
          >
            Search
          </button>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-sm font-bold transition-colors hover:bg-ink hover:text-paper"
            aria-expanded={open}
          >
            <SlidersIcon className="h-4 w-4" />
            Filters
            {activeFilters > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-chili px-1 font-mono text-[10px] text-paper">
                {activeFilters}
              </span>
            )}
          </button>

          <label className="flex items-center gap-2 rounded-full border-2 border-ink px-3 py-1.5">
            <span className="font-mono text-[9.5px] tracking-[0.16em] text-ink/50 uppercase">Sort</span>
            <select
              value={params.sort ?? "newest"}
              onChange={(event) => setDraftAndCommit({ sort: event.target.value })}
              className="cursor-pointer bg-transparent py-1 text-xs font-bold focus:outline-none"
              aria-label="Sort listings"
            >
              {SORTS.map((sort) => (
                <option key={sort.value} value={sort.value}>
                  {sort.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {open && (
          <div className="grid gap-3 border-t-2 border-dashed border-ink/20 pt-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-ink/55 uppercase">
                Min price
              </span>
              <input
                type="number"
                min={0}
                value={draft.min ?? ""}
                onChange={(event) => setDraft((current) => ({ ...current, min: event.target.value }))}
                className="rounded-lg border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
                placeholder="0"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-ink/55 uppercase">
                Max price
              </span>
              <input
                type="number"
                min={0}
                value={draft.max ?? ""}
                onChange={(event) => setDraft((current) => ({ ...current, max: event.target.value }))}
                className="rounded-lg border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
                placeholder="Any"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-ink/55 uppercase">
                Location
              </span>
              <input
                value={draft.loc ?? ""}
                onChange={(event) => setDraft((current) => ({ ...current, loc: event.target.value }))}
                className="rounded-lg border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
                placeholder="City or area"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-ink/55 uppercase">
                {marketplace === "services" ? "Delivery mode" : "Delivery option"}
              </span>
              <select
                value={draft.delivery ?? ""}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, delivery: event.target.value }))
                }
                className="cursor-pointer rounded-lg border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              >
                <option value="">Any</option>
                {meta.deliveryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-ink/55 uppercase">
                {ATTR_LABEL[marketplace]}
              </span>
              <select
                value={draft.attr ?? ""}
                onChange={(event) => setDraft((current) => ({ ...current, attr: event.target.value }))}
                className="cursor-pointer rounded-lg border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              >
                <option value="">Any</option>
                {ATTR_OPTIONS[marketplace].map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
              <button
                type="submit"
                className="rounded-full bg-ink px-5 py-2 text-xs font-bold tracking-wider text-paper uppercase transition-colors hover:bg-ink-soft"
              >
                Apply filters
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft({});
                  router.replace(pathname, { scroll: false });
                }}
                className="rounded-full border-2 border-ink px-5 py-2 text-xs font-bold tracking-wider uppercase transition-colors hover:bg-ink hover:text-paper"
              >
                Reset all
              </button>
              <p className="ml-auto font-mono text-[10px] tracking-wider text-ink/55 uppercase">
                {total} result{total === 1 ? "" : "s"} · scoped to {meta.name} only
              </p>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
