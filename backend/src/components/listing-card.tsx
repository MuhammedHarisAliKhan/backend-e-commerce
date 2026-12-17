"use client";

import Link from "next/link";
import { MARKETPLACES, type Marketplace } from "@/lib/marketplaces";
import { ArrowUpRightIcon, ClockIcon, PinIcon, StarIcon } from "./icons";
import { SaveButton } from "./save-button";

export type NormalizedListing = {
  id: string;
  marketplace: Marketplace;
  title: string;
  description: string;
  images: string[];
  price: number;
  location: string;
  status: string;
  isFeatured: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
  rejectionReason?: string | null;
  subcategory: { id: string; name: string; slug: string } | null;
  owner: {
    id: string;
    name: string;
    businessName?: string | null;
    city?: string | null;
    role?: string;
    avatarColor?: string;
    phone?: string | null;
  };
  rating: number;
  reviewCount: number;
  extras: Record<string, any>;
};

export function ListingImage({ listing, className = "", eager = false }: { listing: NormalizedListing; className?: string; eager?: boolean }) {
  const meta = MARKETPLACES[listing.marketplace];
  const src = listing.images?.[0];
  if (!src) {
    return (
      <div className={`relative grid place-items-center overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${meta.accent}22 0%, #0b0f14 130%)` }} aria-hidden="true">
        <span className="relative mt-2 font-mono text-[9px] tracking-[0.22em] uppercase" style={{ color: meta.accent }}>{meta.name}</span>
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden bg-ink ${className}`}>
      <img src={src} alt={listing.title} loading={eager ? "eager" : "lazy"} className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]" />
    </div>
  );
}

export function MarketplacePill({ marketplace }: { marketplace: Marketplace }) {
  const meta = MARKETPLACES[marketplace];
  return <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9.5px] tracking-[0.18em] uppercase" style={{ backgroundColor: `${meta.accent}1f`, color: meta.accent, border: `1px solid ${meta.accent}55` }}>{meta.name}</span>;
}

export function RatingBadge({ rating, count }: { rating: number; count: number }) {
  if (!count) return <span className="font-mono text-[10px] tracking-wider text-ink/40 uppercase">No reviews</span>;
  return <span className="inline-flex items-center gap-1 text-xs font-semibold"><StarIcon className="h-3.5 w-3.5 fill-amber text-amber" strokeWidth={1.4} />{rating.toFixed(1)} <span className="font-mono text-[10px] text-ink/50">({count})</span></span>;
}

const STATUS_LABEL: Record<string, string> = { pending: "Pending review", approved: "Live", rejected: "Rejected", blocked: "Blocked" };

export function ListingCard({ listing, eager = false, showMarketplace = false }: { listing: NormalizedListing; eager?: boolean; showMarketplace?: boolean }) {
  const meta = MARKETPLACES[listing.marketplace as keyof typeof MARKETPLACES];
  const extras = listing.extras ?? {};
  const statusLabel = STATUS_LABEL[listing.status] ?? listing.status;

  const metaRow = listing.marketplace === "products"
    ? `${String(extras.condition ?? "new").replace("_", " ")} · ${extras.stock ?? 0} in stock`
    : listing.marketplace === "food"
      ? `${extras.prepTimeMinutes ?? 0} min prep · ${String(extras.availability ?? "available").replace("_", " ")}`
      : `${extras.experienceYears ?? 0} yrs experience · ${Array.isArray(extras.deliveryOptions) ? extras.deliveryOptions.join(" · ") : ""}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paper transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[7px_9px_0_0_rgba(11,15,20,1)]">
      <Link href={`/${listing.marketplace}/${listing.id}`} className="block" aria-label={`View ${listing.title}`}>
        <div className="relative">
          <ListingImage listing={listing} className="aspect-[4/3] w-full" eager={eager} />
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            {listing.isFeatured && <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-amber uppercase">★ Featured</span>}
            {listing.status !== "approved" && <span className="rounded-full bg-chili px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-paper uppercase">{statusLabel}</span>}
            {showMarketplace && <MarketplacePill marketplace={listing.marketplace} />}
          </div>
          <span className="absolute right-3 bottom-3 rounded-full px-3 py-1.5 font-display text-sm font-extrabold text-ink shadow-[2px_2px_0_0_rgba(11,15,20,0.85)]" style={{ backgroundColor: meta.accent }}>
            ${listing.price.toFixed(2)}
          </span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 border-t-2 border-ink p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {listing.subcategory && <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase" style={{ color: meta.accent }}>{listing.subcategory.name}</p>}
            <h3 className="mt-1 line-clamp-2 font-display text-[17px] leading-snug font-bold"><Link href={`/${listing.marketplace}/${listing.id}`} className="hover:underline">{listing.title}</Link></h3>
          </div>
          <SaveButton marketplace={listing.marketplace} listingId={listing.id} />
        </div>
        <p className="line-clamp-2 text-[13px] leading-relaxed text-ink/70">{listing.description}</p>
        <p className="font-mono text-[10px] tracking-wider text-ink/55 uppercase">{metaRow}</p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-ink/10 pt-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold">{listing.owner.businessName ?? listing.owner.name}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate font-mono text-[10px] text-ink/50"><PinIcon className="h-3 w-3 shrink-0" />{listing.location}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <RatingBadge rating={listing.rating} count={listing.reviewCount} />
            <span className="flex items-center gap-1 font-mono text-[9.5px] text-ink/45"><ClockIcon className="h-3 w-3" />{new Date(listing.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <Link href={`/${listing.marketplace}/${listing.id}`} className="mt-1 inline-flex items-center justify-between rounded-full border-2 border-ink px-3 py-2 text-xs font-bold transition-colors">
          <span>{meta.actionVerb} now</span>
          <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
