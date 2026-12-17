"use client";

import Link from "next/link";
import { useState } from "react";
import { CONDITION_OPTIONS, FOOD_AVAILABILITY_OPTIONS, MARKETPLACES, MARKETPLACE_ORDER, PRICING_TYPE_OPTIONS, type Marketplace } from "@/lib/marketplaces";
import { MARKETPLACE_ICONS, ArrowRightIcon, BagIcon, CheckIcon, CloseIcon, PlusIcon, ShieldIcon, TrashIcon } from "./icons";
import { money } from "@/lib/format";

const DELIVERY = (marketplace: Marketplace) => MARKETPLACES[marketplace].deliveryOptions.map((o) => ({ value: o.value, label: o.label }));

type FieldDef = { key: string; label: string; type: string; required?: boolean; placeholder?: string; hint?: string; options?: { value: string; label: string }[]; span?: 1 | 2; min?: number; step?: number };

const FIELDS: Record<Marketplace, FieldDef[]> = {
  products: [
    { key: "name", label: "Product name", type: "text", required: true, span: 2, placeholder: "iPhone 15 Pro 256GB" },
    { key: "description", label: "Description", type: "textarea", required: true, span: 2, placeholder: "Condition, what is included…" },
    { key: "images", label: "Images", type: "images", span: 2, hint: "Up to 6 photos." },
    { key: "price", label: "Price (USD)", type: "number", required: true, min: 0, step: 0.01, placeholder: "899" },
    { key: "subcategoryId", label: "Product category", type: "select", required: true, placeholder: "Choose a subcategory" },
    { key: "brand", label: "Brand", type: "text", placeholder: "Apple, Samsung…" },
    { key: "condition", label: "Condition", type: "select", required: true, options: CONDITION_OPTIONS.map((o) => ({ ...o })) },
    { key: "stock", label: "Stock quantity", type: "number", required: true, min: 0, step: 1, placeholder: "1" },
    { key: "location", label: "Location", type: "text", required: true, placeholder: "Karachi, PK" },
    { key: "deliveryOptions", label: "Delivery options", type: "checkboxes", required: true, span: 2 },
  ],
  food: [
    { key: "name", label: "Food name", type: "text", required: true, span: 2, placeholder: "Chicken Biryani — family platter" },
    { key: "description", label: "Description", type: "textarea", required: true, span: 2, placeholder: "Portion size, taste profile…" },
    { key: "images", label: "Food images", type: "images", span: 2, hint: "Up to 6 food photos." },
    { key: "price", label: "Price (USD)", type: "number", required: true, min: 0, step: 0.01, placeholder: "18.50" },
    { key: "subcategoryId", label: "Food category", type: "select", required: true, placeholder: "Choose a subcategory" },
    { key: "shopName", label: "Restaurant or shop name", type: "text", required: true, placeholder: "Spice Route Kitchen" },
    { key: "ingredients", label: "Ingredients (optional)", type: "text", span: 2, placeholder: "Basmati rice, chicken, spices…" },
    { key: "prepTimeMinutes", label: "Prep time (minutes)", type: "number", required: true, min: 1, step: 5, placeholder: "35" },
    { key: "availability", label: "Availability", type: "select", required: true, options: FOOD_AVAILABILITY_OPTIONS.map((o) => ({ ...o })) },
    { key: "location", label: "Location", type: "text", required: true, placeholder: "Clifton, Karachi" },
    { key: "isVeg", label: "Vegetarian", type: "toggle" },
    { key: "deliveryOptions", label: "Delivery options", type: "checkboxes", required: true, span: 2 },
  ],
  services: [
    { key: "title", label: "Service title", type: "text", required: true, span: 2, placeholder: "Brand identity & logo design" },
    { key: "description", label: "Description", type: "textarea", required: true, span: 2, placeholder: "What is included, turnaround time…" },
    { key: "providerName", label: "Provider name", type: "text", required: true, placeholder: "Hamza Raza Studio" },
    { key: "subcategoryId", label: "Service category", type: "select", required: true, placeholder: "Choose a subcategory" },
    { key: "portfolio", label: "Portfolio images", type: "images", span: 2, hint: "Up to 6 portfolio photos." },
    { key: "price", label: "Price (USD)", type: "number", required: true, min: 0, step: 0.01, placeholder: "320" },
    { key: "pricingType", label: "Pricing type", type: "select", required: true, options: PRICING_TYPE_OPTIONS.map((o) => ({ ...o })) },
    { key: "location", label: "Location", type: "text", required: true, placeholder: "Remote · worldwide" },
    { key: "availability", label: "Availability", type: "text", required: true, placeholder: "Mon–Sat, 9am–7pm" },
    { key: "experienceYears", label: "Experience (years)", type: "number", required: true, min: 0, step: 1, placeholder: "7" },
    { key: "contactPhone", label: "Contact number", type: "text", required: true, placeholder: "+92 300 0000000" },
    { key: "contactEmail", label: "Contact email (optional)", type: "text", placeholder: "you@studio.com" },
    { key: "bookingDetails", label: "Booking details (optional)", type: "textarea", span: 2, placeholder: "How clients should book…" },
    { key: "deliveryOptions", label: "Service delivery mode", type: "checkboxes", required: true, span: 2 },
  ],
};

export function AddListingWizard({ initialMarketplace, subcategories }: { initialMarketplace: Marketplace | null; subcategories: { id: string; name: string; marketplace: Marketplace }[] }) {
  const [marketplace, setMarketplace] = useState<Marketplace | null>(initialMarketplace);
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<{ kind: string; message: string; suggested?: Marketplace } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ marketplace: Marketplace; message: string } | null>(null);
  const [urlDraft, setUrlDraft] = useState<Record<string, string>>({});

  const fields = marketplace ? FIELDS[marketplace] : [];
  const subOptions = marketplace ? subcategories.filter((s) => s.marketplace === marketplace) : [];
  const PreviewIcon = marketplace ? MARKETPLACE_ICONS[MARKETPLACES[marketplace as Marketplace].icon] : BagIcon;

  const start = (next: Marketplace) => { setMarketplace(next); setErrors({}); setBanner(null); };

  const setValue = (key: string, value: any) => {
    setValues((c) => ({ ...c, [key]: value }));
    setErrors((c) => { const n = { ...c }; delete n[key]; return n; });
  };

  const addImage = (key: string, url: string) => {
    setValues((c) => { const cur: string[] = Array.isArray(c[key]) ? c[key] : []; return { ...c, [key]: [...cur, url].slice(0, 6) }; });
    setUrlDraft((c) => { const n = { ...c }; n[key] = ""; return n; });
  };

  const removeImage = (key: string, index: number) => {
    setValues((c) => { const cur: string[] = Array.isArray(c[key]) ? c[key] : []; return { ...c, [key]: cur.filter((_, i) => i !== index) }; });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const local: Record<string, string> = {};
    for (const f of fields) {
      const v = values[f.key];
      if (f.required) {
        if (f.type === "checkboxes" && (!Array.isArray(v) || v.length === 0)) local[f.key] = "Select at least one option.";
        else if (v === undefined || v === null || String(v).trim() === "") local[f.key] = `${f.label} is required.`;
      }
    }
    if (Object.keys(local).length) { setErrors(local); setBanner({ kind: "error", message: "Please complete the highlighted fields." }); return; }

    const imageKey = marketplace === "services" ? "portfolio" : "images";
    const payload: Record<string, any> = { marketplace };
    for (const field of fields) {
      const key = field.key === "images" ? imageKey : field.key;
      payload[key] = values[field.key];
    }
    payload[imageKey] = values[imageKey] ?? values.images ?? [];
    if (marketplace === "food") payload.isVeg = Boolean(values.isVeg);

    setBusy(true); setBanner(null);
    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrors(data.fields ?? {});
        setBanner({ kind: data.code === "CATEGORY_MISMATCH" ? "mismatch" : "error", message: data.message ?? "Could not save the listing.", suggested: data.suggestedMarketplace });
        return;
      }
      setDone({ marketplace: marketplace as Marketplace, message: data.message ?? "Listing saved successfully." });
    } catch {
      setBanner({ kind: "error", message: "Network error — please try again." });
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    const meta = MARKETPLACES[done.marketplace];
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center md:px-8"><span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl text-ink" style={{ backgroundColor: meta.accent }}><CheckIcon className="h-8 w-8" strokeWidth={2.4} /></span><h1 className="mt-6 font-display text-4xl font-extrabold sm:text-5xl">Listing received</h1><p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-ink/72">{done.message}</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href={`/${done.marketplace}`} className="rounded-full px-5 py-3 text-sm font-bold text-ink" style={{ backgroundColor: meta.accent }}>View the listing</Link><Link href="/add-listing" className="rounded-full border-2 border-ink px-5 py-3 text-sm font-bold">Add another</Link></div></div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 md:px-8 lg:py-14">
      {!marketplace ? (
        <div className="grid gap-5 md:grid-cols-3">{MARKETPLACE_ORDER.map((slug, index) => {
          const meta = MARKETPLACES[slug];
          const Icon = MARKETPLACE_ICONS[meta.icon];
          return (
            <button key={slug} type="button" onClick={() => start(slug)} className="group flex flex-col overflow-hidden rounded-3xl border-2 border-ink bg-paper text-left transition-[transform,box-shadow] duration-400 hover:-translate-y-1.5 hover:shadow-[9px_11px_0_0_var(--accent)]" style={{ ["--accent" as string]: meta.accent }}>
              <span className="relative block h-40 overflow-hidden"><img src={meta.heroImage} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" /><span className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent, rgba(11,15,20,0.85))` }} /><span className="absolute right-4 bottom-4 grid h-11 w-11 place-items-center rounded-2xl text-ink" style={{ backgroundColor: meta.accent }}><Icon className="h-6 w-6" /></span></span>
              <span className="flex flex-1 flex-col p-5"><span className="font-display text-2xl font-extrabold">{meta.title}</span><span className="mt-1 text-sm font-bold" style={{ color: meta.accent }}>{meta.subtitle}</span><span className="mt-3 flex-1 text-[13px] leading-relaxed text-ink/70">{meta.description}</span><span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase">Open {meta.name} form<ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" /></span></span>
            </button>
          );
        })}</div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <form onSubmit={submit} className="rounded-3xl border-2 border-ink bg-paper p-5 sm:p-7">
            {banner && <div className={`mb-6 rounded-2xl border-2 px-4 py-3 ${banner.kind === "mismatch" ? "border-chili bg-chili/10" : "border-ink/20 bg-paper-2"}`}><p className="flex items-start gap-2 text-sm font-semibold text-ink"><CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-chili" />{banner.message}</p></div>}
            <div className="mb-6 rounded-2xl border-2 border-dashed border-ink/20 bg-paper-2 px-4 py-3"><ShieldIcon className="h-5 w-5 shrink-0" style={{ color: MARKETPLACES[marketplace].accent }} /><ul className="grid gap-1 text-[12px] text-ink/70 sm:grid-cols-2">{MARKETPLACES[marketplace].rules.map((rule) => <li key={rule}>{rule}</li>)}</ul></div>
            <div className="grid gap-5 sm:grid-cols-2">{fields.map((field) => {
              const error = errors[field.key];
              const span = field.span === 2 ? "sm:col-span-2" : "";
              const value = values[field.key];
              if (field.type === "images") {
                const list: string[] = Array.isArray(value) ? value : [];
                return (
                  <div key={field.key} className={span}><span className="block font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">{field.label}</span><div className="mt-2 grid grid-cols-3 gap-2">{list.map((image, i) => (
                    <div key={`${image}-${i}`} className="group relative aspect-square overflow-hidden rounded-xl border-2 border-ink/15"><img src={image} alt="" className="h-full w-full object-cover" /><button type="button" onClick={() => removeImage(field.key, i)} className="absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-ink text-paper opacity-0 transition-opacity group-hover:opacity-100"><TrashIcon className="h-3.5 w-3.5" /></button></div>
                  ))}{list.length < 6 && <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-ink/25 text-ink/50 transition-colors hover:border-ink hover:text-ink"><PlusIcon className="h-5 w-5" /><span className="font-mono text-[9px] tracking-wider uppercase">Upload</span><input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { const files = Array.from(e.target.files ?? []).slice(0, 6 - list.length); const urls = files.map((f) => URL.createObjectURL(f)); setValue(field.key, [...list, ...urls].slice(0, 6)); e.target.value = ""; }} /></label>}</div><div className="mt-2 flex gap-2"><input value={urlDraft[field.key] ?? ""} onChange={(e) => setUrlDraft((c) => ({ ...c, [field.key]: e.target.value }))} placeholder="…or paste an image URL and press Add" className="flex-1 rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none" /><button type="button" onClick={() => { const u = (urlDraft[field.key] ?? "").trim(); if (!u || !/^https?:\/\//i.test(u)) return; addImage(field.key, u); }} className="rounded-xl border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-paper">Add</button></div>{field.hint && <span className="mt-1.5 block text-[11.5px] text-ink/50">{field.hint}</span>}</div>
                );
              }
              if (field.type === "checkboxes") {
                const selected: string[] = Array.isArray(value) ? value : [];
                const options = field.key === "deliveryOptions" ? DELIVERY(marketplace) : (field.options ?? []);
                return (
                  <div key={field.key} className={span}><span className="block font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">{field.label}</span><div className="mt-2 flex flex-wrap gap-2">{options.map((opt) => {
                    const checked = selected.includes(opt.value);
                    return (<button key={opt.value} type="button" onClick={() => setValue(field.key, checked ? selected.filter((i) => i !== opt.value) : [...selected, opt.value])} className={`rounded-full border-2 px-4 py-2 text-xs font-bold transition-colors ${checked ? "border-ink text-ink" : "border-ink/20 text-ink/60 hover:border-ink"}`} style={checked ? { backgroundColor: MARKETPLACES[marketplace].accentSoft } : undefined} aria-pressed={checked}>{checked && <CheckIcon className="mr-1.5 inline h-3.5 w-3.5" strokeWidth={2.6} />}{opt.label}</button>);
                  })}</div>{error && <span className="mt-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-chili"><CloseIcon className="h-3.5 w-3.5" />{error}</span>}</div>
                );
              }
              if (field.type === "toggle") {
                return (<div key={field.key} className={span}><span className="block font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">{field.label}</span><button type="button" onClick={() => setValue(field.key, !value)} className={`mt-2 flex h-9 w-16 items-center rounded-full border-2 border-ink px-1 transition-colors ${value ? "justify-end bg-teal" : "justify-start bg-paper-2"}`} aria-pressed={Boolean(value)}><span className="h-6 w-6 rounded-full bg-ink transition-colors" /></button></div>);
              }
              if (field.type === "textarea") {
                return (<div key={field.key} className={span}><span className="block font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">{field.label}</span><textarea rows={4} value={value ?? ""} onChange={(e) => setValue(field.key, e.target.value)} placeholder={field.placeholder} className={`mt-1.5 w-full resize-none rounded-xl border-2 bg-paper px-3 py-2.5 text-sm transition-colors focus:outline-none ${error ? "border-chili bg-chili/5" : "border-ink/20 focus:border-ink"}`} /><span className="mt-1.5 block text-[11.5px] text-ink/50">{field.hint ?? ""}</span></div>);
              }
              if (field.type === "select") {
                const options = field.key === "subcategoryId" ? subOptions.map((s) => ({ value: s.id, label: s.name })) : (field.options ?? []);
                return (
                  <div key={field.key} className={span}><span className="block font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">{field.label}</span><select value={value ?? ""} onChange={(e) => setValue(field.key, e.target.value)} className={`cursor-pointer mt-1.5 w-full rounded-xl border-2 bg-paper px-3 py-2.5 text-sm transition-colors focus:outline-none ${error ? "border-chili bg-chili/5" : "border-ink/20 focus:border-ink"}`}><option value="">{field.placeholder}</option>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>{error && <span className="mt-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-chili"><CloseIcon className="h-3.5 w-3.5" />{error}</span>}</div>
                );
              }
              return (<div key={field.key} className={span}><span className="block font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">{field.label}</span><input type={field.type === "number" ? "number" : "text"} value={value ?? ""} min={field.min} step={field.step} onChange={(e) => setValue(field.key, e.target.value)} placeholder={field.placeholder} className={`mt-1.5 w-full rounded-xl border-2 bg-paper px-3 py-2.5 text-sm transition-colors focus:outline-none ${error ? "border-chili bg-chili/5" : "border-ink/20 focus:border-ink"}`} /><span className="mt-1.5 block text-[11.5px] text-ink/50">{field.hint ?? ""}</span></div>);
            })}</div>
            <div className="mt-7 flex flex-wrap items-center gap-3 border-t-2 border-dashed border-ink/20 pt-6"><button type="submit" disabled={busy} className="rounded-full px-6 py-3.5 text-sm font-extrabold text-ink transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-60" style={{ backgroundColor: MARKETPLACES[marketplace].accent }}>{busy ? "Publishing…" : `Publish to ${MARKETPLACES[marketplace].name}`}</button><Link href="/" className="rounded-full border-2 border-ink px-5 py-3 text-sm font-bold">Cancel</Link></div>
          </form>
          <aside className="lg:sticky lg:top-28 lg:self-start"><p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-ink/55 uppercase">Live preview</p><div className="overflow-hidden rounded-3xl border-2 border-ink bg-paper"><div className="relative aspect-[4/3] overflow-hidden bg-ink"><span className="grid h-full w-full place-items-center" style={{ background: `linear-gradient(135deg, ${MARKETPLACES[marketplace].accent}33, #0b0f14)` }}><PreviewIcon className="h-10 w-10" style={{ color: MARKETPLACES[marketplace].accent }} /></span></div><div className="p-4"><h3 className="mt-1 line-clamp-2 font-display text-[17px] font-bold leading-snug">{values.name ?? values.title ?? "Your listing title"}</h3><p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-ink/70">{values.description || "Your description will appear here."}</p><div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/10 pt-3 font-mono text-[10px] tracking-wider text-ink/55 uppercase"><span>{values.location || "Location"}</span></div></div></div></aside>
        </div>
      )}
    </div>
  );
}
