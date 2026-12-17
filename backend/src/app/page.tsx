import Link from "next/link";
import { MARKETPLACES, MARKETPLACE_ORDER, type Marketplace } from "@/lib/marketplaces";
import { CountUp, MaskLine, Reveal, Ticker } from "@/components/motion";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BagIcon,
  BriefcaseIcon,
  CheckIcon,
  MARKETPLACE_ICONS,
  PlusIcon,
  SparkIcon,
  StoreIcon,
  TruckIcon,
  UtensilsIcon,
} from "@/components/icons";
import { CategoryCards } from "@/components/category-cards";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    n: "01",
    title: "Pick your floor",
    body: "Add Listing first asks: Product, Food or Service. The form, fields and validation change to match that marketplace — nothing else.",
    icon: BagIcon,
  },
  {
    n: "02",
    title: "Publish with real detail",
    body: "Photos, price, brand and stock for products. Ingredients, prep time and availability for food. Portfolio, pricing type and experience for services.",
    icon: TruckIcon,
  },
  {
    n: "03",
    title: "Pass the category guard",
    body: "A laptop posted as food is rejected with the reason and a one-tap switch to the right floor. Admins approve, reject, feature or block.",
    icon: SparkIcon,
  },
  {
    n: "04",
    title: "Take orders and bookings",
    body: "Buyers order products and dishes or book professionals. Everything lands in one dashboard with status control, reviews and ratings.",
    icon: StoreIcon,
  },
];

export default function HomePage() {
  const counts = { products: 12, food: 9, services: 8 };
  const ticker = [
    { marketplace: "products", title: "MacBook Air 13” M2 — 256GB", price: 899, kind: "listed" },
    { marketplace: "food", title: "Sindhi Chicken Biryani Family Platter", price: 18.5, kind: "on the menu" },
    { marketplace: "services", title: "Brand Identity & Logo Design Package", price: 320, kind: "available for hire" },
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 opacity-[0.5]">
          <div className="absolute -top-40 -left-24 h-[520px] w-[520px] animate-drift rounded-full bg-amber/12 blur-[120px]" />
          <div className="absolute top-40 -right-32 h-[460px] w-[460px] rounded-full bg-teal/12 blur-[120px]" />
        </div>
        <div className="relative mx-auto grid max-w-[1400px] gap-14 px-5 pt-16 pb-20 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-20 lg:pb-24">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.32em] text-amber uppercase">
              <span className="inline-block h-1.5 w-1.5 animate-pulse-dot rounded-full bg-amber text-amber" />
              <Scramble text="ZUNAIS SHOP" />
              <span className="text-bone">· marketplace index 03</span>
            </p>

            <h1 className="mt-6 font-display text-[clamp(3rem,10.5vw,7.5rem)] font-extrabold leading-[0.86] tracking-[-0.04em]">
              <MaskLine><span className="block">BUY IT.</span></MaskLine>
              <MaskLine delay={110}><span className="block text-amber">EAT IT.</span></MaskLine>
              <MaskLine delay={220}><span className="block text-paper/90">HIRE IT.</span></MaskLine>
            </h1>

            <Reveal delay={280} className="mt-7 max-w-xl">
              <p className="text-[15.5px] leading-relaxed text-bone">
                Three separate marketplaces under one roof — <strong className="font-semibold text-paper">PRODUCTS</strong> for every physical item except food, <strong className="font-semibold text-paper">FOOD</strong> for anything edible or drinkable, and <strong className="font-semibold text-paper">SERVICES</strong> for real professionals you can book.
              </p>
            </Reveal>

            <Reveal delay={360} className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#categories" className="group inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3.5 text-sm font-extrabold text-ink transition-transform duration-200 hover:-translate-y-0.5">
                Explore the three categories
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <Link href="/add-listing" className="inline-flex items-center gap-2 rounded-full border-2 border-ink-line px-6 py-3.5 text-sm font-bold text-paper transition-colors hover:border-amber hover:text-amber">
                <PlusIcon className="h-4 w-4" />
                Add a listing
              </Link>
            </Reveal>

            <Reveal delay={440} className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-ink-line pt-6">
              {[
                { label: "Products live", value: counts.products, color: "#F2A93B" },
                { label: "Dishes live", value: counts.food, color: "#E4572E" },
                { label: "Pros live", value: counts.services, color: "#1FA39A" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-4xl font-extrabold" style={{ color: stat.color }}>
                    <CountUp value={stat.value} />
                  </p>
                  <p className="mt-1 font-mono text-[9.5px] tracking-[0.18em] text-bone uppercase">{stat.label}</p>
                </div>
              ))}
            </Reveal>
          </div>

          <div className="relative">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-mono text-[10px] tracking-[0.26em] text-bone uppercase">The floor right now</p>
            </div>
            <div className="space-y-4">
              {MARKETPLACE_ORDER.map((slug, index) => {
                const meta = MARKETPLACES[slug];
                const Icon = MARKETPLACE_ICONS[meta.icon];
                return (
                  <Reveal key={slug} delay={160 + index * 130}>
                    <Link href={meta.route} className="group flex items-stretch gap-4 overflow-hidden rounded-3xl border-2 border-ink-line bg-ink-soft p-3 transition-all duration-500 hover:-translate-y-1 hover:border-paper/40">
                      <div className="w-28 shrink-0 overflow-hidden rounded-2xl sm:w-40" style={{ backgroundColor: `${meta.accent}22` }}>
                        <div className="grid h-full min-h-[96px] w-full place-items-center">
                          <Icon className="h-7 w-7" style={{ color: meta.accent }} />
                        </div>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-center py-1 pr-2">
                        <p className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.24em] uppercase" style={{ color: meta.accent }}>
                          <Icon className="h-3.5 w-3.5" />
                          {meta.index} · {meta.name}
                        </p>
                        <h2 className="mt-1.5 truncate font-display text-lg font-bold text-paper sm:text-xl">{meta.title}</h2>
                        <p className="mt-1 truncate text-xs text-bone">{meta.subtitle}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end justify-between py-1 pr-1">
                        <span className="font-mono text-[9.5px] tracking-widest text-bone uppercase">{counts[slug as keyof typeof counts]} live</span>
                        <span className="font-display text-xl font-extrabold text-ink" style={{ backgroundColor: meta.accent, padding: "2px 10px", borderRadius: 999 }}>
                          {meta.actionVerb} now
                        </span>
                        <ArrowUpRightIcon className="h-4 w-4 text-bone transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative border-t-2 border-ink bg-amber text-ink">
          <Ticker className="py-2.5" items={ticker.map((item, index) => (
            <span key={`${item.title}-${index}`} className="flex items-center gap-3 font-mono text-[11px] tracking-wider uppercase">
              <span className="font-semibold">{MARKETPLACES[item.marketplace as Marketplace].name}</span>
              <span className="opacity-50">/</span>
              <span>{item.kind}</span>
              <span className="opacity-50">/</span>
              <span className="max-w-[280px] truncate font-bold">{item.title}</span>
              <span className="font-bold">{item.price}</span>
            </span>
          ))} />
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-[1400px] scroll-mt-24 px-5 py-16 md:px-8 lg:py-24">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.3em] text-ink/55 uppercase">Step one — choose a marketplace</p>
            <MaskLine className="mt-3">
              <h2 className="font-display text-[clamp(2.2rem,6vw,4.2rem)] font-extrabold leading-[0.92]">Three doors.<span className="text-ink/35"> Zero overlap.</span></h2>
            </MaskLine>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink/70">Every listing on ZUNAIS SHOP is stored, searched and moderated inside exactly one of these three categories.</p>
        </div>
        <CategoryCards counts={counts} />
      </section>

      <section className="border-y-2 border-ink bg-ink py-16 text-paper lg:py-20">
        <div className="mx-auto max-w-[1400px] px-5 md:px-8">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10.5px] tracking-[0.3em] text-bone uppercase">Fresh from each floor</p>
              <h2 className="mt-2 font-display text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-none">What is live today</h2>
            </div>
            <p className="max-w-sm text-sm text-bone">Latest approved listings per marketplace.</p>
          </Reveal>
          <div className="space-y-12">
            {MARKETPLACE_ORDER.map((slug, index) => {
              const meta = MARKETPLACES[slug];
              const Icon = MARKETPLACE_ICONS[meta.icon];
              return (
                <Reveal key={slug} delay={index * 90}>
                  <div className="mb-4 flex items-center gap-4 border-b border-ink-line pb-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink" style={{ backgroundColor: meta.accent }}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-xl font-extrabold sm:text-2xl">{meta.title}</h3>
                    <Link href={meta.route} className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink-line px-4 py-2 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors hover:border-paper" style={{ color: meta.accent }}>
                      See all {meta.name}
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <p className="rounded-2xl border border-dashed border-ink-line px-5 py-8 text-center text-sm text-bone">No live {meta.name.toLowerCase()} listings yet — <Link href={`/add-listing?m=${slug}`} className="underline" style={{ color: meta.accent }}>post one</Link>.</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="font-mono text-[10.5px] tracking-[0.3em] text-ink/55 uppercase">Selling on ZUNAIS</p>
            <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.6rem)] font-extrabold leading-[0.95]">Four steps from empty shelf to first order.</h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink/70">One account unlocks all three floors.</p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Link href="/register" className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper transition-transform duration-200 hover:-translate-y-0.5">Create a free account</Link>
              <Link href="/dashboard" className="rounded-full border-2 border-ink px-5 py-3 text-sm font-bold transition-colors hover:bg-ink hover:text-paper">Open dashboard</Link>
            </div>
          </div>
          <ol className="space-y-5">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.n} delay={index * 90} as="li">
                  <div className="group flex gap-5 rounded-3xl border-2 border-ink bg-paper p-6 transition-[transform,box-shadow] duration-400 hover:-translate-y-1 hover:shadow-[7px_9px_0_0_rgba(11,15,20,1)]">
                    <div className="shrink-0">
                      <span className="block font-display text-4xl font-extrabold text-ink/15 transition-colors duration-300 group-hover:text-amber">{step.n}</span>
                      <Icon className="mt-3 h-6 w-6 text-ink/70" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-extrabold">{step.title}</h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-ink/72">{step.body}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}

function Scramble({ text }: { text: string }) {
  return <span className="font-display font-extrabold">{text}</span>;
}
