"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MARKETPLACES, type Marketplace } from "@/lib/marketplaces";
import { MARKETPLACE_ICONS } from "./icons";
import { ListingCard, type NormalizedListing } from "./listing-card";
import { FilterBar, type MarketParams } from "./filter-bar";
import { Reveal } from "./motion";
import { ArrowRightIcon, ShieldIcon, PlusIcon } from "./icons";

export function MarketplacePageClient({
  marketplace,
  listings,
  total,
  page,
  pages,
  params,
  subs,
  counts,
}: {
  marketplace: Marketplace;
  listings: NormalizedListing[];
  total: number;
  page: number;
  pages: number;
  params: MarketParams;
  subs: { id: string; name: string; slug: string; marketplace: string; description: string | null }[];
  counts: Record<string, number>;
}) {
  const meta = MARKETPLACES[marketplace];
  const Icon = MARKETPLACE_ICONS[meta.icon];
  const [localSub, setLocalSub] = useState(params.sub ?? "");
  const [localQ, setLocalQ] = useState(params.q ?? "");
  const [localSort, setLocalSort] = useState(params.sort ?? "newest");

  useEffect(() => {
    setLocalSub(params.sub ?? "");
    setLocalQ(params.q ?? "");
    setLocalSort(params.sort ?? "newest");
  }, [params.sub, params.q, params.sort]);

  const filtered = listings.filter((item) => {
    if (localQ && !item.title.toLowerCase().includes(localQ.toLowerCase()) && !item.description.toLowerCase().includes(localQ.toLowerCase())) return false;
    if (localSub && item.subcategory?.id !== localSub) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (localSort === "price_asc") return a.price - b.price;
    if (localSort === "price_desc") return b.price - a.price;
    if (localSort === "popular") return b.views - a.views;
    return b.views - a.views;
  });

  const buildHref = (pageNum: number) => {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.sub) search.set("sub", params.sub);
    if (params.sort) search.set("sort", params.sort);
    if (params.min) search.set("min", params.min);
    if (params.max) search.set("max", params.max);
    if (params.loc) search.set("loc", params.loc);
    if (params.delivery) search.set("delivery", params.delivery);
    if (params.attr) search.set("attr", params.attr);
    if (pageNum > 1) search.set("page", String(pageNum));
    const query = search.toString();
    return query ? `${meta.route}?${query}` : meta.route;
  };

  const hasFilters = Boolean(params.q || params.sub || params.min || params.max || params.loc || params.delivery || params.attr);

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink bg-ink text-paper">
        <div className="relative mx-auto grid max-w-[1400px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ backgroundColor: meta.accent, color: "#0b0f14" }}><Icon className="h-6 w-6" /></span>
              <span className="font-mono text-[11px] tracking-[0.3em] text-bone uppercase">Category {meta.index} · ZUNAIS SHOP</span>
            </div>
            <h1 className="mt-6 font-display text-[clamp(2.8rem,8vw,5.6rem)] font-extrabold leading-[0.9]">{meta.title}</h1>
            <p className="mt-2 font-display text-[1.5rem] font-semibold" style={{ color: meta.accent }}>{meta.subtitle}</p>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-bone">{meta.description}</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">{meta.rules.map((rule) => (
              <li key={rule} className="flex items-start gap-2 text-[13px] text-paper/85"><ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: meta.accent }} />{rule}</li>
            ))}</ul>
            <Link href={`/add-listing?m=${marketplace}`} className="mt-8 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-ink transition-transform duration-200 hover:-translate-y-0.5" style={{ backgroundColor: meta.accent }}><PlusIcon className="h-4 w-4" strokeWidth={2.2} /> Add a {marketplace === "services" ? "service" : marketplace === "food" ? "food item" : "product"}</Link>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border-2" style={{ borderColor: `${meta.accent}66` }}><img src={meta.heroImage} alt={`${meta.name} category`} className="h-full max-h-[380px] w-full object-cover" /></div>
          </div>
        </div>
      </section>

      <section className="border-b-2 border-ink bg-paper-2">
        <div className="mx-auto max-w-[1400px] px-5 py-4 md:px-8">
          <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-ink/55 uppercase">{marketplace} subcategories</p>
          <div className="thin-scroll flex gap-2 overflow-x-auto pb-1">
            <Link href={`/${marketplace}`} className={`shrink-0 rounded-full border-2 px-4 py-1.5 text-xs font-bold transition-colors ${!params.sub ? "border-ink bg-ink text-paper" : "border-ink/20 bg-paper hover:border-ink"}`}>All {meta.name}</Link>
            {subs.map((s) => (
              <Link key={s.id} href={`/${marketplace}?sub=${s.id}`} className={`shrink-0 rounded-full border-2 px-4 py-1.5 text-xs font-bold transition-colors ${params.sub === s.id ? "border-ink text-ink" : "border-ink/15 bg-paper text-ink/70 hover:border-ink hover:text-ink"}`}>{s.name}</Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
        <FilterBar marketplace={marketplace} params={params} total={total} />

        {sorted.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-ink/25 bg-paper-2 px-6 py-16 text-center"><h3 className="font-display text-2xl font-extrabold">Nothing matched</h3><p className="mt-2 text-sm text-ink/65">Try clearing filters.</p></div>
        ) : (
          <>
            {!hasFilters && listings.filter(l => l.isFeatured).length > 0 && (
              <Reveal className="mb-10">
                <div className="mb-4 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.24em] uppercase" style={{ color: meta.accent }}>Handpicked</p>
                    <h2 className="font-display text-3xl font-extrabold">Featured {meta.name.toLowerCase()}</h2>
                  </div>
                  <Link href={`${meta.route}?sort=popular`} className="hidden shrink-0 items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase hover:underline sm:flex">
                    Most viewed
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="thin-scroll -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3">
                  {listings.filter(l => l.isFeatured).slice(0, 6).map((item, index) => (
                    <div key={item.id} className="w-[290px] shrink-0 snap-start sm:w-[320px]"><ListingCard listing={item} eager={index < 2} /></div>
                  ))}
                </div>
              </Reveal>
            )}

            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold">{hasFilters ? "Matching listings" : `Latest ${meta.name.toLowerCase()}`}</h2>
              <p className="font-mono text-[10px] tracking-[0.16em] text-ink/55 uppercase">Page {page} of {pages} · {total} total</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {sorted.map((item, index) => (
                <Reveal key={item.id} delay={Math.min(index, 6) * 60} className="h-full"><ListingCard listing={item} eager={index < 4} /></Reveal>
              ))}
            </div>

            {pages > 1 && (
              <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
                {page > 1 && (
                  <Link href={buildHref(page - 1)} className="rounded-full border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-paper">← Prev</Link>
                )}
                {Array.from({ length: pages }, (_, index) => index + 1)
                  .filter((pageNum) => Math.abs(pageNum - page) < 3)
                  .map((pageNum) => (
                    <Link
                      key={pageNum}
                      href={buildHref(pageNum)}
                      className={`grid h-9 w-9 place-items-center rounded-full border-2 text-xs font-bold ${pageNum === page ? "border-ink text-ink" : "border-ink/20 hover:border-ink"}`}
                      style={pageNum === page ? { backgroundColor: meta.accentSoft } : undefined}
                      aria-current={pageNum === page ? "page" : undefined}
                    >
                      {pageNum}
                    </Link>
                  ))}
                {page < pages && (
                  <Link href={buildHref(page + 1)} className="rounded-full border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-paper">Next →</Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </>
  );
}
