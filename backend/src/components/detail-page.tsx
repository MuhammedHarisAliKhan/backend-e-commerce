"use client";

import Link from "next/link";
import { useState } from "react";
import { MARKETPLACES, type Marketplace } from "@/lib/marketplaces";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, ClockIcon, MARKETPLACE_ICONS, PinIcon, StarIcon, TruckIcon } from "./icons";
import { ListingCard } from "./listing-card";
import { money, formatDateTime, timeAgo, initials } from "@/lib/format";

type OrderRow = {
  id: string;
  marketplace: Marketplace;
  listingTitle: string;
  quantity: number;
  unitPrice: number;
  total: number;
  deliveryOption: string | null;
  contactName: string;
  contactPhone: string;
  address: string | null;
  scheduledAt: string | null;
  status: string;
  createdAt: string;
};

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
  owner: { id: string; name: string; businessName?: string | null; city?: string | null; role?: string; avatarColor?: string; phone?: string | null; joinedAt?: Date };
  rating: number;
  reviewCount: number;
  extras: Record<string, any>;
};

export function DetailPage({ marketplace, id }: { marketplace: Marketplace; id: string }) {
  const meta = MARKETPLACES[marketplace];
  const Icon = MARKETPLACE_ICONS[meta.icon];

  const listing: NormalizedListing = {
    id,
    marketplace,
    title: "Sample Listing Title",
    description: "This is a sample listing description shown on the detail page. It explains what the item/dish/service is, key details, and what buyers should know before purchasing or booking.",
    images: [meta.heroImage],
    price: 99,
    location: "Karachi, PK",
    status: "approved",
    isFeatured: true,
    views: 124,
    createdAt: new Date(),
    updatedAt: new Date(),
    subcategory: { id: "sc1", name: "Example Subcategory", slug: "example-subcategory" },
    owner: { id: "o1", name: "Aisha Karim", businessName: "Karim Electronics", city: "Karachi", role: "seller", avatarColor: meta.accent, phone: "+92 300 0000000", joinedAt: new Date() },
    rating: 4.8,
    reviewCount: 12,
    extras: {},
  };

  const [tab, setTab] = useState<"details" | "reviews" | "orders">("details");
  const reviews = [
    { authorName: "Zara Malik", rating: 5, comment: "Exactly as described, packed carefully and shipped same day.", createdAt: new Date() },
    { authorName: "Bilal Ahmed", rating: 4, comment: "Great machine and fair price. Seller kept me updated.", createdAt: new Date() },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-ink/55 uppercase">
        <Link href="/" className="hover:text-ink">ZUNAIS SHOP</Link>
        <span>/</span>
        <Link href={meta.route} className="hover:text-ink" style={{ color: meta.accent }}>{meta.name}</Link>
        <span>/</span>
        <span className="max-w-[240px] truncate text-ink">{listing.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <div className="overflow-hidden rounded-3xl border-2 border-ink bg-ink"><img src={listing.images[0]} alt={listing.title} className="aspect-[16/11] w-full object-cover" /></div>

          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: meta.accent }}><Icon className="h-4 w-4" />{meta.name} {listing.isFeatured ? "· ★ Featured" : ""}</p>
              <h1 className="mt-2 font-display text-[clamp(1.8rem,4.4vw,3rem)] font-extrabold leading-[1.02]">{listing.title}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/65"><span className="flex items-center gap-1"><StarIcon className="h-4 w-4 fill-amber text-amber" strokeWidth={1.4} />{listing.reviewCount ? listing.rating.toFixed(1) : "New"} ({listing.reviewCount})</span><span>{timeAgo(listing.createdAt)}</span><span>{listing.views} views</span><span>{listing.location}</span></p>
            </div>
          </div>

          <div className="mt-7">
            <h2 className="font-display text-xl font-extrabold">Description</h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink/80">{listing.description}</p>
          </div>

          <div className="mt-8">
            <h2 className="mb-3 font-display text-xl font-extrabold">Key details</h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-paper-2 p-3"><PinIcon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: meta.accent }} /><div className="min-w-0"><dt className="font-mono text-[9.5px] tracking-[0.18em] text-ink/55 uppercase">Location</dt><dd className="mt-0.5 text-[13.5px] font-semibold">{listing.location}</dd></div></div>
              <div className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-paper-2 p-3"><TruckIcon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: meta.accent }} /><div className="min-w-0"><dt className="font-mono text-[9.5px] tracking-[0.18em] text-ink/55 uppercase">Delivery options</dt><dd className="mt-0.5 text-[13.5px] font-semibold">Pickup · Local delivery</dd></div></div>
              <div className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-paper-2 p-3"><ClockIcon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: meta.accent }} /><div className="min-w-0"><dt className="font-mono text-[9.5px] tracking-[0.18em] text-ink/55 uppercase">Listed</dt><dd className="mt-0.5 text-[13.5px] font-semibold">{formatDateTime(listing.createdAt)}</dd></div></div>
            </dl>
          </div>

          <div className="mt-8 border-t-2 border-ink pb-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-extrabold"><StarIcon className="h-5 w-5 fill-amber text-amber" strokeWidth={1.4} /> Ratings & reviews</h2>
            <div className="grid gap-3 sm:grid-cols-2">{reviews.map((r) => (
              <div key={r.authorName} className="rounded-2xl border-2 border-ink/12 bg-paper-2 p-4"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-mono text-[10px] font-bold text-amber">{initials(r.authorName)}</span><div className="min-w-0"><p className="truncate text-sm font-bold">{r.authorName}</p><p className="font-mono text-[10px] text-ink/50">{timeAgo(r.createdAt)}</p></div><span className="ml-auto flex shrink-0">{[1,2,3,4,5].map((star) => <StarIcon key={star} className={`h-3.5 w-3.5 ${star <= r.rating ? "fill-amber text-amber" : "text-ink/20"}`} strokeWidth={1.4} />)}</span></div><p className="mt-3 text-[13.5px] leading-relaxed text-ink/78">{r.comment}</p></div>
            ))}</div>
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_0_rgba(11,15,20,1)]">
            <p className="font-mono text-[10px] tracking-[0.2em] text-ink/55 uppercase">Price</p>
            <p className="mt-1 font-display text-3xl font-extrabold" style={{ color: meta.accent }}>{money(listing.price)}</p>
            <div className="mt-4 space-y-3"><button className="flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-extrabold text-ink transition-transform duration-200 hover:-translate-y-0.5" style={{ backgroundColor: meta.accent }}>{meta.actionVerb} now <ArrowUpRightIcon className="h-4 w-4" /></button><button className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink px-5 py-3 text-sm font-bold">Save listing</button></div>
          </div>

          <div className="rounded-3xl border-2 border-ink bg-paper p-5">
            <p className="font-mono text-[10px] tracking-[0.2em] text-ink/55 uppercase">{meta.sellerLabel} information</p>
            <div className="mt-3 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-full font-display text-base font-extrabold text-ink" style={{ backgroundColor: listing.owner.avatarColor ?? meta.accentSoft }}>{initials(listing.owner.businessName ?? listing.owner.name)}</span><div className="min-w-0"><p className="truncate font-display text-lg font-extrabold">{listing.owner.businessName ?? listing.owner.name}</p><p className="truncate text-xs text-ink/60">{listing.owner.name}{listing.owner.city ? ` · ${listing.owner.city}` : ""}</p></div></div>
            <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-[13px]">
              <div className="flex justify-between gap-3"><dt className="text-ink/60">Account type</dt><dd className="font-semibold capitalize">{listing.owner.role ?? "seller"}</dd></div>
              {listing.owner.phone && <div className="flex justify-between gap-3"><dt className="text-ink/60">Phone</dt><dd className="font-semibold">{listing.owner.phone}</dd></div>}
              <div className="flex justify-between gap-3"><dt className="text-ink/60">Member since</dt><dd className="font-semibold">{formatDateTime(listing.owner.joinedAt ?? listing.createdAt)}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
