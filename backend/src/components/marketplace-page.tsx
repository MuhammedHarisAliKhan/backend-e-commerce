"use client";

import Link from "next/link";
import { useState } from "react";
import { MARKETPLACES, type Marketplace } from "@/lib/marketplaces";
import { MARKETPLACE_ICONS, ArrowRightIcon, ShieldIcon, PlusIcon } from "./icons";
import { ListingCard } from "./listing-card";

const MOCK_SUB: Record<Marketplace, { id: string; name: string }[]> = {
  products: [{ id: "p1", name: "Mobile Phones" }, { id: "p2", name: "Laptops & Computers" }, { id: "p3", name: "Electronics" }, { id: "p4", name: "Clothes & Fashion" }],
  food: [{ id: "f1", name: "Biryani & Rice" }, { id: "f2", name: "Pizza" }, { id: "f3", name: "Burgers & Fast Food" }, { id: "f4", name: "Bakery & Cakes" }],
  services: [{ id: "s1", name: "Graphic Design" }, { id: "s2", name: "Web Development" }, { id: "s3", name: "Electrician" }, { id: "s4", name: "Plumber" }],
};

const MOCK_LISTINGS: Record<Marketplace, any[]> = {
  products: [
    { id: "pd1", title: "MacBook Air 13” M2", description: "Barely used MacBook Air M2, 256GB SSD. Great condition.", images: ["/images/category-products.jpg"], price: 899, location: "Karachi, PK", views: 412, reviewCount: 3, rating: 4.8, subcategory: { id: "p2", name: "Laptops & Computers", slug: "laptops-computers" }, owner: { name: "Aisha Karim", businessName: "Karim Electronics", city: "Karachi", avatarColor: "#F2A93B" }, status: "approved", isFeatured: true, createdAt: new Date() },
    { id: "pd2", title: "Samsung Galaxy S24 Ultra", description: "Flagship phone, PTA approved, full box.", images: [], price: 1149, location: "Lahore, PK", views: 688, reviewCount: 5, rating: 4.9, subcategory: { id: "p1", name: "Mobile Phones", slug: "mobile-phones" }, owner: { name: "Bilal Ahmed", businessName: "Bilal Mobile Hub", city: "Lahore", avatarColor: "#E4572E" }, status: "approved", isFeatured: true, createdAt: new Date() },
  ],
  food: [
    { id: "fd1", title: "Sindhi Chicken Biryani", description: "Slow-layered basmati rice with tender chicken. Feeds 3-4.", images: ["/images/category-food.jpg"], price: 18.5, location: "Clifton, Karachi", views: 512, reviewCount: 4, rating: 4.9, subcategory: { id: "f1", name: "Biryani & Rice", slug: "biryani-rice" }, owner: { name: "Sana Qureshi", businessName: "Spice Route Kitchen", city: "Karachi", avatarColor: "#1FA39A" }, status: "approved", isFeatured: true, createdAt: new Date(), extras: { prepTimeMinutes: 35, availability: "available", shopName: "Spice Route Kitchen", deliveryOptions: ["delivery", "pickup"] } },
    { id: "fd2", title: "Wood-Fired Margherita Pizza", description: "Neapolitan dough fermented 48 hours.", images: [], price: 14, location: "Islamabad, PK", views: 433, reviewCount: 2, rating: 5.0, subcategory: { id: "f2", name: "Pizza", slug: "pizza" }, owner: { name: "Marco Silva", businessName: "Bella Napoli Pizzeria", city: "Islamabad", avatarColor: "#6D2B46" }, status: "approved", isFeatured: true, createdAt: new Date(), extras: { prepTimeMinutes: 18, availability: "available", shopName: "Bella Napoli Pizzeria", deliveryOptions: ["dine_in", "delivery"] } },
  ],
  services: [
    { id: "sv1", title: "Brand Identity & Logo Design", description: "Full identity system with logo, colour palette, business card.", images: ["/images/category-services.jpg"], price: 320, location: "Remote · worldwide", views: 389, reviewCount: 6, rating: 4.9, subcategory: { id: "s1", name: "Graphic Design", slug: "graphic-design" }, owner: { name: "Hamza Raza", businessName: "Hamza Raza Studio", city: "Remote · Dubai", avatarColor: "#F2A93B" }, status: "approved", isFeatured: true, createdAt: new Date(), extras: { experienceYears: 7, availability: "Mon–Sat, 9am–7pm", providerName: "Hamza Raza Studio", deliveryOptions: ["remote"], pricingType: "starting_at", contactPhone: "+971 50 118 2244" } },
    { id: "sv2", title: "Licensed Electrician — Wiring & Fault Finding", description: "Certified electrician for home and small-office work.", images: [], price: 30, location: "Rawalpindi & Islamabad", views: 276, reviewCount: 3, rating: 4.7, subcategory: { id: "s3", name: "Electrician", slug: "electrician" }, owner: { name: "Farhan Iqbal", businessName: "FixIt Home Services", city: "Rawalpindi", avatarColor: "#3F6AD8" }, status: "approved", isFeatured: false, createdAt: new Date(), extras: { experienceYears: 11, availability: "Daily 8am–10pm", providerName: "FixIt Home Services", deliveryOptions: ["onsite"], pricingType: "starting_at", contactPhone: "+92 300 555 1188" } },
  ],
};

export function MarketplacePage({ marketplace, params }: { marketplace: Marketplace; params: Record<string, string> }) {
  const meta = MARKETPLACES[marketplace];
  const Icon = MARKETPLACE_ICONS[meta.icon];
  const [sub, setSub] = useState<string>("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest");

  const listings = MOCK_LISTINGS[marketplace].filter((item) => {
    if (q && !item.title.toLowerCase().includes(q.toLowerCase()) && !item.description.toLowerCase().includes(q.toLowerCase())) return false;
    if (sub && item.subcategory?.id !== sub) return false;
    return true;
  });

  const sorted = listings.slice().sort((a, b) => {
    if (sort === "price_asc") return a.price - b.price;
    if (sort === "price_desc") return b.price - a.price;
    if (sort === "popular") return b.views - a.views;
    return b.views - a.views;
  });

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
            <Link href={`/${marketplace}`} className={`shrink-0 rounded-full border-2 px-4 py-1.5 text-xs font-bold transition-colors ${!sub ? "border-ink bg-ink text-paper" : "border-ink/20 bg-paper hover:border-ink"}`}>All {meta.name}</Link>
            {MOCK_SUB[marketplace].map((s) => (
              <Link key={s.id} href={`/${marketplace}?sub=${s.id}`} className={`shrink-0 rounded-full border-2 px-4 py-1.5 text-xs font-bold transition-colors ${sub === s.id ? "border-ink text-ink" : "border-ink/15 bg-paper text-ink/70 hover:border-ink hover:text-ink"}`}>{s.name}</Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
        <form className="mb-8 flex flex-wrap items-end gap-3 border-b-2 border-ink pb-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${meta.name} only`} className="flex-1 rounded-full border-2 border-ink bg-paper px-4 py-3 text-sm focus:outline-none" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="cursor-pointer rounded-full border-2 border-ink bg-paper px-4 py-3 text-sm font-bold focus:outline-none"><option value="newest">Newest first</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="popular">Most viewed</option></select>
          <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper">Search</button>
        </form>

        {sorted.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-ink/25 bg-paper-2 px-6 py-16 text-center"><h3 className="font-display text-2xl font-extrabold">Nothing matched</h3><p className="mt-2 text-sm text-ink/65">Try clearing filters.</p></div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{sorted.map((item) => (
            <div key={item.id} className="h-full"><ListingCard listing={item} /></div>
          ))}</div>
        )}
      </div>
    </>
  );
}


