"use client";

import Link from "next/link";
import { useState } from "react";
import { MARKETPLACES, MARKETPLACE_ORDER } from "@/lib/marketplaces";
import { ChevronDownIcon, GridIcon, LogoutIcon, MenuIcon, PlusIcon, SearchIcon } from "./icons";
import { BagIcon, BriefcaseIcon, UtensilsIcon } from "./icons";

const MP_ICON = { products: BagIcon, food: UtensilsIcon, services: BriefcaseIcon };

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [marketplace, setMarketplace] = useState("products");
  const [term, setTerm] = useState("");

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
  };

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-ink text-paper">
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-[10px] bg-amber text-ink">
            <GridIcon className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="leading-none">
            <span className="block font-display text-[19px] font-extrabold tracking-[-0.03em] text-paper">ZUNAIS<span className="text-amber">.</span>SHOP</span>
            <span className="mt-1 block font-mono text-[9.5px] tracking-[0.28em] text-bone uppercase">Products · Food · Services</span>
          </span>
        </Link>

        <form onSubmit={submitSearch} className="ml-auto hidden max-w-md flex-1 items-stretch lg:flex">
          <div className="flex w-full items-center overflow-hidden rounded-full border border-ink-line bg-ink-soft pl-3 transition-colors focus-within:border-amber">
            <SearchIcon className="h-4 w-4 shrink-0 text-bone" />
            <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder={`Search ${marketplace}…`} className="w-full bg-transparent px-3 py-2 text-sm text-paper placeholder:text-bone/70 focus:outline-none" aria-label="Search listings" />
            <select value={marketplace} onChange={(e) => setMarketplace(e.target.value)} className="cursor-pointer border-l border-ink-line bg-ink-soft py-2 pl-2 pr-2 font-mono text-[10px] tracking-widest text-amber uppercase focus:outline-none">
              {MARKETPLACE_ORDER.map((slug) => <option key={slug} value={slug}>{MARKETPLACES[slug].name}</option>)}
            </select>
            <button type="submit" className="m-1 rounded-full bg-paper px-3 py-1.5 font-mono text-[10px] tracking-widest text-ink uppercase transition-colors hover:bg-amber">Go</button>
          </div>
        </form>

        <nav className="ml-auto hidden items-center gap-1 lg:ml-4 lg:flex">
          {MARKETPLACE_ORDER.map((slug) => {
            const Icon = MP_ICON[slug];
            return (
              <Link key={slug} href={`/${slug}`} className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-colors text-paper/80 hover:text-paper">
                <Icon className="h-4 w-4" />
                <span>{MARKETPLACES[slug].name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-3">
          <Link href="/add-listing" className="hidden items-center gap-2 rounded-full bg-amber px-4 py-2 text-sm font-bold text-ink transition-transform duration-200 hover:-translate-y-0.5 sm:flex">
            <PlusIcon className="h-4 w-4" strokeWidth={2.2} /> Add Listing
          </Link>
          <div className="flex items-center gap-2 hidden sm:flex">
            <Link href="/login" className="rounded-full border border-ink-line px-4 py-2 text-sm font-semibold text-paper transition-colors hover:border-amber hover:text-amber">Sign in</Link>
            <Link href="/register" className="flex items-center gap-1.5 rounded-full bg-paper px-4 py-2 text-sm font-bold text-ink transition-transform duration-200 hover:-translate-y-0.5">Join free</Link>
          </div>
          <button type="button" onClick={() => setMobileOpen((o) => !o)} className="grid h-10 w-10 place-items-center rounded-full border border-ink-line text-paper lg:hidden" aria-label={mobileOpen ? "Close menu" : "Open menu"}>
            {mobileOpen ? <LogoutIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t-2 border-ink-line bg-ink-soft px-4 pt-4 pb-6 lg:hidden">
          <form onSubmit={submitSearch} className="mb-4 flex items-center gap-2 rounded-full border border-ink-line bg-ink px-3">
            <SearchIcon className="h-4 w-4 text-bone" />
            <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search ZUNAIS SHOP…" className="w-full bg-transparent py-2.5 text-sm text-paper placeholder:text-bone/70 focus:outline-none" aria-label="Search listings" />
          </form>
          <div className="grid gap-2">
            {MARKETPLACE_ORDER.map((slug) => {
              const Icon = MP_ICON[slug];
              return (
                <Link key={slug} href={`/${slug}`} className="flex items-center justify-between rounded-xl border border-ink-line px-4 py-3" style={{ borderColor: `${MARKETPLACES[slug].accent}55` }}>
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5" style={{ color: MARKETPLACES[slug].accent }} />
                    <span>
                      <span className="block text-sm font-bold">{MARKETPLACES[slug].name}</span>
                      <span className="block font-mono text-[10px] tracking-wider text-bone uppercase">{MARKETPLACES[slug].subtitle}</span>
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/add-listing" className="flex items-center justify-center gap-2 rounded-full bg-amber px-4 py-3 text-sm font-bold text-ink"> <PlusIcon className="h-4 w-4" /> Add Listing</Link>
            <Link href="/login" className="flex items-center justify-center rounded-xl border border-ink-line px-4 py-3 text-sm font-semibold">Sign in</Link>
            <Link href="/register" className="flex items-center justify-center rounded-full bg-paper px-4 py-3 text-sm font-bold text-ink">Join free</Link>
          </div>
        </div>
      )}
    </header>
  );
}
