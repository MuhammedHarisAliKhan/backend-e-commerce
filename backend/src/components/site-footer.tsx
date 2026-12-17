import Link from "next/link";
import { MARKETPLACES, MARKETPLACE_ORDER } from "@/lib/marketplaces";
import { ArrowUpRightIcon, GridIcon } from "./icons";
import { BagIcon, BriefcaseIcon, UtensilsIcon } from "./icons";

const MP_ICON = { products: BagIcon, food: UtensilsIcon, services: BriefcaseIcon };

export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto max-w-[1400px] px-5 py-14 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2.4fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-[10px] bg-amber text-ink">
                <GridIcon className="h-5 w-5" strokeWidth={2} />
              </span>
              <span className="font-display text-2xl font-extrabold tracking-[-0.03em]">ZUNAIS<span className="text-amber">.</span>SHOP</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-bone">
              One marketplace, three clearly separated floors. Sell physical goods, run a food kitchen, or list your professional services.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {MARKETPLACE_ORDER.map((slug) => (
                <Link key={slug} href={`/${slug}`} className="rounded-full border border-ink-line px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors hover:border-amber hover:text-amber">
                  {MARKETPLACES[slug].name}
                </Link>
              ))}
            </div>
            <Link href="/add-listing" className="mt-7 inline-flex items-center gap-2 rounded-full bg-amber px-5 py-2.5 text-sm font-bold text-ink transition-transform duration-200 hover:-translate-y-0.5">
              Start selling on ZUNAIS
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {MARKETPLACE_ORDER.map((slug) => {
              const meta = MARKETPLACES[slug];
              const Icon = MP_ICON[slug];
              return (
                <div key={slug}>
                  <div className="flex items-center gap-2 border-b border-ink-line pb-3">
                    <Icon className="h-4 w-4" style={{ color: meta.accent }} />
                    <span className="font-display text-base font-bold tracking-tight">{meta.name}</span>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {meta.examples.slice(0, 7).map((example) => (
                      <li key={example}>
                        <Link href={`${meta.route}?q=${encodeURIComponent(example)}`} className="text-bone transition-colors hover:text-paper">
                          {example}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={meta.route} className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase" style={{ color: meta.accent }}>
                    Explore {meta.name}
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-ink-line pt-6 text-xs text-bone md:flex-row md:items-center md:justify-between">
          <p className="font-mono tracking-wider">© {year} ZUNAIS SHOP · Products · Food · Services</p>
          <div className="flex flex-wrap items-center gap-5 font-mono tracking-wider">
            <Link href="/register" className="hover:text-amber">Create account</Link>
            <Link href="/login" className="hover:text-amber">Sign in</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
