"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MARKETPLACES, type Marketplace } from "@/lib/marketplaces";
import { ArrowRightIcon, CheckIcon, ClockIcon, HeartIcon, MailIcon, MARKETPLACE_ICONS, PinIcon, StarIcon, TruckIcon } from "./icons";
import { money, formatDateTime, initials, timeAgo } from "@/lib/format";
import type { NormalizedListing } from "./listing-card";

export function OrderPanel({ listing }: { listing: NormalizedListing }) {
  const router = useRouter();
  const meta = MARKETPLACES[listing.marketplace];
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    setDone(true);
    router.refresh();
  };
  if (done) {
    return (
      <div className="rounded-3xl border-2 border-ink bg-paper p-5"><p className="flex items-start gap-2 rounded-xl border-2 border-teal bg-teal/10 px-3 py-2 text-[13px] font-semibold text-teal"><CheckIcon className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.4} />{meta.actionVerb} confirmed — your order has been placed.</p></div>
    );
  }
  return (
    <div className="rounded-3xl border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_0_rgba(11,15,20,1)]">
      <p className="font-mono text-[10px] tracking-[0.2em] text-ink/55 uppercase">{listing.marketplace === "food" ? "Food order" : listing.marketplace === "services" ? "Booking request" : "Purchase"}</p>
      <p className="mt-1 font-display text-3xl font-extrabold" style={{ color: meta.accent }}>{money(listing.price)}</p>
      <form onSubmit={submit} className="mt-4 space-y-3"><input className="mt-1 w-full rounded-xl border-2 border-ink bg-paper px-3 py-2.5 text-sm focus:outline-none" placeholder="Your name" /><input className="mt-1 w-full rounded-xl border-2 border-ink bg-paper px-3 py-2.5 text-sm focus:outline-none" placeholder="Phone" /><button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-extrabold text-ink transition-transform duration-200 hover:-translate-y-0.5" style={{ backgroundColor: meta.accent }}>{busy ? "Sending…" : `Place order · {money(listing.price)}`}<ArrowRightIcon className="h-4 w-4" /></button></form>
    </div>
  );
}

export type ReviewRow = { id: string; rating: number; comment: string; authorName: string; userId: string; createdAt: string };

export function ReviewsPanel({ marketplace, listingId, reviews, user, isOwner }: { marketplace: Marketplace; listingId: string; reviews: ReviewRow[]; user: any; isOwner: boolean }) {
  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    setBusy(false);
  };
  return (
    <section className="mt-12"><div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3"><h2 className="font-display text-2xl font-extrabold sm:text-3xl">Ratings & reviews</h2><p className="flex items-center gap-2 text-sm"><span className="flex">{[1,2,3,4,5].map((star) => <StarIcon key={star} className={`h-4 w-4 ${star <= Math.round(average) ? "fill-amber text-amber" : "text-ink/25"}`} strokeWidth={1.4} />)}</span><span className="font-bold">{average ? average.toFixed(1) : "—"}</span><span className="font-mono text-[11px] text-ink/55">({reviews.length})</span></p></div>
    {reviews.length === 0 ? <p className="mt-5 rounded-2xl border border-dashed border-ink/25 px-5 py-8 text-center text-sm text-ink/60">No reviews yet.</p> : <ul className="mt-5 grid gap-3 sm:grid-cols-2">{reviews.map((r) => (
      <li key={r.id} className="rounded-2xl border-2 border-ink/12 bg-paper-2 p-4"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-mono text-[10px] font-bold text-amber">{initials(r.authorName)}</span><div className="min-w-0"><p className="truncate text-sm font-bold">{r.authorName}</p><p className="font-mono text-[10px] text-ink/50">{timeAgo(new Date(r.createdAt))}</p></div><span className="ml-auto flex shrink-0">{[1,2,3,4,5].map((star) => <StarIcon key={star} className={`h-3.5 w-3.5 ${star <= r.rating ? "fill-amber text-amber" : "text-ink/20"}`} strokeWidth={1.4} />)}</span></div><p className="mt-3 text-[13.5px] leading-relaxed text-ink/78">{r.comment}</p></li>
    ))}</ul>}
    {!isOwner && user && (
      <div className="mt-6 rounded-3xl border-2 border-ink bg-paper p-5"><form onSubmit={submit} className="space-y-3"><span className="font-mono text-[10px] tracking-[0.16em] text-ink/55 uppercase">Your rating</span><div className="flex gap-1">{[1,2,3,4,5].map((star) => (
        <button key={star} type="button" onClick={() => setRating(star)} className="transition-transform duration-150 hover:scale-115"><StarIcon className={`h-6 w-6 ${star <= rating ? "fill-amber text-amber" : "text-ink/25"}`} strokeWidth={1.4} /></button>
      ))}</div><textarea required rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What went well?" className="w-full resize-none rounded-xl border-2 border-ink bg-paper px-3 py-2.5 text-sm focus:outline-none" /><button type="submit" disabled={busy} className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-paper transition-colors hover:bg-ink-soft disabled:opacity-60">{busy ? "Publishing…" : "Publish review"}</button></form></div>
    )}
    </section>
  );
}

export function SaveRow({ listing }: { listing: NormalizedListing }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const toggle = async () => { setSaved(!saved); };
  const copy = async () => { setCopied(true); setTimeout(() => setCopied(false), 1500); };
  return (
    <div className="flex flex-wrap gap-2"><button type="button" onClick={toggle} className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-bold transition-colors ${saved ? "bg-chili text-paper" : "bg-paper hover:bg-ink hover:text-paper"}`}><HeartIcon className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />{saved ? "Saved" : "Save listing"}</button><button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-xs font-bold transition-colors hover:bg-ink hover:text-paper">{copied ? <CheckIcon className="h-4 w-4" /> : <ArrowRightIcon className="h-4 w-4" />}{copied ? "Link copied" : "Copy link"}</button></div>
  );
}

export function DetailMeta({ listing }: { listing: NormalizedListing }) {
  const extras = listing.extras ?? {};
  const meta = MARKETPLACES[listing.marketplace];
  const rows: { label: string; value: string }[] = [
    { label: "Location", value: listing.location },
    { label: "Delivery options", value: Array.isArray(extras.deliveryOptions) ? extras.deliveryOptions.join(" · ") : "" },
    { label: "Listed", value: `${formatDateTime(listing.createdAt)} · ${listing.views} views` },
  ];
  if (listing.marketplace === "products") rows.push({ label: "Condition", value: String(extras.condition ?? "new") }, { label: "Brand", value: extras.brand ?? "Unspecified" }, { label: "Stock", value: `${extras.stock ?? 0} unit(s)` });
  if (listing.marketplace === "food") rows.push({ label: "Prep time", value: `${extras.prepTimeMinutes ?? 0} min` }, { label: "Kitchen", value: String(extras.shopName ?? listing.owner.name) });
  if (listing.marketplace === "services") rows.push({ label: "Provider", value: String(extras.providerName ?? listing.owner.name) }, { label: "Experience", value: `${extras.experienceYears ?? 0} yrs` });
  return (
    <dl className="grid gap-3 sm:grid-cols-2">{rows.map((row) => {
      const Icon = row.label === "Location" ? PinIcon : row.label === "Delivery options" ? TruckIcon : ClockIcon;
      return (
        <div key={row.label} className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-paper-2 p-3"><Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: meta.accent }} /><div className="min-w-0"><dt className="font-mono text-[9.5px] tracking-[0.18em] text-ink/55 uppercase">{row.label}</dt><dd className="mt-0.5 text-[13.5px] font-semibold break-words">{row.value}</dd></div></div>
      );
    })}</dl>
  );
}
