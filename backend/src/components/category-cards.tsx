import Link from "next/link";
import { MARKETPLACES, MARKETPLACE_ORDER } from "@/lib/marketplaces";
import { ArrowRightIcon, CheckIcon, MARKETPLACE_ICONS } from "./icons";
import { Reveal } from "./motion";

export function CategoryCards({ counts }: { counts: Record<string, number> }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      {MARKETPLACE_ORDER.map((slug, index) => {
        const meta = MARKETPLACES[slug];
        const Icon = MARKETPLACE_ICONS[meta.icon];
        const offset = ["md:mt-0", "md:mt-8", "md:mt-16"][index];

        return (
          <Reveal key={slug} delay={index * 120} className={`h-full ${offset}`}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-[26px] border-2 border-ink bg-paper transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-[10px_14px_0_0_var(--card-accent)]">
              <span className="sr-only">{`Category ${meta.index}: ${meta.name}`}</span>
              <div
                className="relative h-52 shrink-0 overflow-hidden sm:h-60"
                style={{ ["--card-accent" as string]: meta.accent }}
              >
                <img
                  src={meta.heroImage}
                  alt={`${meta.name} category on ZUNAIS SHOP`}
                  loading={index === 0 ? "eager" : "lazy"}
                  className="h-full w-full animate-kenburns object-cover"
                />
                <div
                  className="absolute inset-0 mix-blend-multiply"
                  style={{ background: `linear-gradient(180deg, ${meta.accent}44 0%, rgba(11,15,20,0.86) 100%)` }}
                />
                <div className="absolute inset-0 flex flex-col justify-between p-5">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-[11px] tracking-[0.3em] text-paper/80">
                      {meta.index} / 03
                    </span>
                    <span
                      className="grid h-12 w-12 place-items-center rounded-2xl border-2 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110"
                      style={{ borderColor: meta.accent, backgroundColor: "rgba(11,15,20,0.55)", color: meta.accent }}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-[clamp(2rem,4vw,2.6rem)] font-extrabold leading-none text-paper">
                      {meta.title}
                    </h3>
                    <p
                      className="mt-1.5 font-display text-sm font-bold tracking-wide uppercase"
                      style={{ color: meta.accent }}
                    >
                      {meta.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6" style={{ ["--card-accent" as string]: meta.accent }}>
                <p className="text-[13.5px] leading-relaxed text-ink/75">{meta.description}</p>

                <ul className="mt-4 space-y-1.5 border-t border-dashed border-ink/20 pt-4">
                  {meta.rules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2 text-[12.5px] leading-snug text-ink/70">
                      <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: meta.accent }} strokeWidth={2.2} />
                      {rule}
                    </li>
                  ))}
                </ul>

                <div className="thin-scroll mt-4 flex gap-1.5 overflow-x-auto pb-1">
                  {meta.examples.slice(0, 8).map((example) => (
                    <Link
                      key={example}
                      href={`${meta.route}?q=${encodeURIComponent(example)}`}
                      className="shrink-0 rounded-full border border-ink/15 px-2.5 py-1 font-mono text-[9.5px] tracking-wider text-ink/60 uppercase transition-colors hover:border-ink hover:text-ink"
                    >
                      {example}
                    </Link>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-ink/50 uppercase">
                    {counts[slug] ?? 0} live · {meta.sellerLabel}s welcome
                  </span>
                  <Link
                    href={meta.route}
                    className="relative inline-flex items-center gap-2 overflow-hidden rounded-full border-2 border-ink px-5 py-2.5 text-sm font-extrabold transition-colors duration-300 hover:text-paper"
                  >
                    <span
                      className="absolute inset-0 -translate-x-full transition-transform duration-500 ease-out group-hover:translate-x-0"
                      style={{ backgroundColor: meta.accent }}
                    />
                    <span className="relative">Explore Category</span>
                    <ArrowRightIcon className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
