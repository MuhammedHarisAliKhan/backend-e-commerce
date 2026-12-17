"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { SessionUser } from "@/server/auth";
import type { NormalizedListing } from "@/server/data";
import { MARKETPLACES, MARKETPLACE_ORDER, ORDER_STATUS_LABEL } from "@/lib/marketplaces";
import { formatDate, initials, money, timeAgo } from "@/lib/format";
import { ListingCard } from "./listing-card";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  ChartIcon,
  EditIcon,
  EyeIcon,
  GridIcon,
  HeartIcon,
  MARKETPLACE_ICONS,
  PlusIcon,
  StarIcon,
  TrashIcon,
  TruckIcon,
  UsersIcon,
} from "./icons";

type OrderRow = {
  id: string;
  type: string;
  marketplace: "products" | "food" | "services";
  listingId: string;
  listingTitle: string;
  buyerId: string;
  sellerId: string;
  quantity: number;
  unitPrice: number;
  total: number;
  deliveryOption: string | null;
  contactName: string;
  contactPhone: string;
  address: string | null;
  scheduledAt: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
  buyerName: string;
  sellerName: string;
};

const TABS = [
  { id: "listings", label: "My listings", icon: GridIcon },
  { id: "received", label: "Orders received", icon: TruckIcon },
  { id: "placed", label: "My orders & bookings", icon: UsersIcon },
  { id: "saved", label: "Saved", icon: HeartIcon },
] as const;

type TabId = (typeof TABS)[number]["id"];

const NEXT_STATUS: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["in_progress", "completed", "cancelled"],
  in_progress: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function DashboardShell({ user }: { user: SessionUser }) {
  const [tab, setTab] = useState<TabId>("listings");
  const [listings, setListings] = useState<NormalizedListing[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [saved, setSaved] = useState<{ ids: string[]; listings: NormalizedListing[] }>({ ids: [], listings: [] });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ kind: "done" | "error"; text: string } | null>(null);
  const [filter, setFilter] = useState<"all" | "products" | "food" | "services">("all");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const notify = (kind: "done" | "error", text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 4200);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [productRes, foodRes, serviceRes, orderRes, favRes] = await Promise.all([
        fetch("/api/listings?marketplace=products&seller=me&status=all&per=48"),
        fetch("/api/listings?marketplace=food&seller=me&status=all&per=48"),
        fetch("/api/listings?marketplace=services&seller=me&status=all&per=48"),
        fetch("/api/orders?scope=all"),
        fetch("/api/favorites"),
      ]);
      const [p, f, s, o, fav] = await Promise.all([
        productRes.json(),
        foodRes.json(),
        serviceRes.json(),
        orderRes.json(),
        favRes.json(),
      ]);
      setListings([...(p.items ?? []), ...(f.items ?? []), ...(s.items ?? [])]);
      setOrders(o.orders ?? []);
      setSaved({ ids: fav.savedIds ?? [], listings: fav.listings ?? [] });
    } catch {
      notify("error", "Could not load your dashboard. Please refresh.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const visibleListings = useMemo(
    () => (filter === "all" ? listings : listings.filter((item) => item.marketplace === filter)),
    [listings, filter],
  );

  const received = orders.filter((order) => order.sellerId === user.id);
  const placed = orders.filter((order) => order.buyerId === user.id);
  const revenue = received
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  const counts = MARKETPLACE_ORDER.map((slug) => ({
    slug,
    total: listings.filter((item) => item.marketplace === slug).length,
    live: listings.filter((item) => item.marketplace === slug && item.status === "approved").length,
    pending: listings.filter((item) => item.marketplace === slug && item.status === "pending").length,
  }));

  const removeListing = async (listing: NormalizedListing) => {
    const response = await fetch(`/api/listings/${listing.id}`, { method: "DELETE" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      notify("error", payload.message ?? "Could not delete that listing.");
      return;
    }
    setListings((current) => current.filter((item) => item.id !== listing.id));
    setConfirmDelete(null);
    notify("done", `"${listing.title}" deleted.`);
  };

  const updateOrder = async (orderId: string, status: string) => {
    const response = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      notify("error", payload.message ?? "Could not update that order.");
      return;
    }
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status } : order)));
    notify("done", `Order marked as ${ORDER_STATUS_LABEL[status] ?? status}.`);
  };

  const toggleSave = async (listing: NormalizedListing) => {
    const response = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketplace: listing.marketplace, listingId: listing.id }),
    });
    if (!response.ok) return;
    const payload = await response.json();
    setSaved((current) => ({
      ids: payload.saved
        ? [...current.ids, listing.id]
        : current.ids.filter((id) => id !== listing.id),
      listings: payload.saved ? current.listings : current.listings.filter((item) => item.id !== listing.id),
    }));
    notify("done", payload.saved ? "Saved to your list." : "Removed from saved.");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 md:px-8 lg:py-14">
      <div className="overflow-hidden rounded-3xl border-2 border-ink bg-ink text-paper">
        <div className="flex flex-wrap items-center gap-5 p-6 sm:p-8">
          <span
            className="grid h-16 w-16 place-items-center rounded-2xl font-display text-xl font-extrabold text-ink"
            style={{ backgroundColor: user.avatarColor }}
          >
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] tracking-[0.26em] text-bone uppercase">
              Seller dashboard · {user.role}
            </p>
            <h1 className="mt-1 font-display text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-none">
              {user.name}
            </h1>
            <p className="mt-2 truncate text-sm text-bone">
              {user.businessName ? `${user.businessName} · ` : ""}
              {user.email}
              {user.city ? ` · ${user.city}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/add-listing"
              className="inline-flex items-center gap-2 rounded-full bg-amber px-5 py-3 text-sm font-extrabold text-ink transition-transform duration-200 hover:-translate-y-0.5"
            >
              <PlusIcon className="h-4 w-4" strokeWidth={2.2} />
              Add listing
            </Link>
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-full border-2 border-ink-line px-5 py-3 text-sm font-bold text-paper transition-colors hover:border-amber hover:text-amber"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="grid gap-px border-t border-ink-line bg-ink-line sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Live listings", value: listings.filter((item) => item.status === "approved").length, color: "#F2A93B" },
            { label: "Awaiting review", value: listings.filter((item) => item.status === "pending").length, color: "#E4572E" },
            { label: "Orders received", value: received.length, color: "#1FA39A" },
            { label: "Orders placed", value: placed.length, color: "#FFD58A" },
            { label: "Revenue", value: money(revenue), color: "#F7F2E7" },
          ].map((tile) => (
            <div key={tile.label} className="bg-ink px-5 py-4">
              <p className="font-display text-2xl font-extrabold" style={{ color: tile.color }}>
                {tile.value}
              </p>
              <p className="mt-1 font-mono text-[9.5px] tracking-[0.18em] text-bone uppercase">{tile.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {counts.map((row) => {
          const meta = MARKETPLACES[row.slug];
          const Icon = MARKETPLACE_ICONS[meta.icon];
          return (
            <Link
              key={row.slug}
              href={meta.route}
              className="group flex items-center gap-4 rounded-2xl border-2 border-ink bg-paper p-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[5px_7px_0_0_rgba(11,15,20,1)]"
            >
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ink"
                style={{ backgroundColor: meta.accent }}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-extrabold">{meta.name}</p>
                <p className="font-mono text-[10px] tracking-wider text-ink/55 uppercase">
                  {row.live} live · {row.pending} pending · {row.total} total
                </p>
              </div>
              <ArrowRightIcon className="h-4 w-4 text-ink/40 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
          );
        })}
      </div>

      {toast && (
        <div
          className={`sticky top-24 z-40 mt-5 flex items-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${
            toast.kind === "done" ? "border-teal bg-teal/12 text-teal" : "border-chili bg-chili/12 text-chili"
          }`}
          role="status"
        >
          {toast.kind === "done" ? <CheckIcon className="h-4 w-4" /> : <AlertIcon className="h-4 w-4" />}
          {toast.text}
        </div>
      )}

      <div className="thin-scroll mt-8 flex gap-2 overflow-x-auto border-b-2 border-ink pb-px">
        {TABS.map((item) => {
          const Icon = item.icon;
          const badge =
            item.id === "listings"
              ? listings.length
              : item.id === "received"
                ? received.length
                : item.id === "placed"
                  ? placed.length
                  : saved.ids.length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex shrink-0 items-center gap-2 rounded-t-xl border-2 border-b-0 px-4 py-2.5 text-sm font-bold transition-colors ${
                tab === item.id
                  ? "-mb-px border-ink bg-ink text-paper"
                  : "border-ink/15 bg-paper text-ink/60 hover:border-ink hover:text-ink"
              }`}
              aria-selected={tab === item.id}
              role="tab"
            >
              <Icon className="h-4 w-4" />
              {item.label}
              <span
                className={`rounded-full px-1.5 font-mono text-[10px] ${
                  tab === item.id ? "bg-amber text-ink" : "bg-ink/10 text-ink/60"
                }`}
              >
                {badge}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-64 animate-pulse rounded-2xl border-2 border-ink/10 bg-paper-2" />
            ))}
          </div>
        ) : tab === "listings" ? (
          <ListingsView
            visibleListings={visibleListings}
            filter={filter}
            setFilter={setFilter}
            removeListing={removeListing}
            setConfirmDelete={setConfirmDelete}
            confirmDelete={confirmDelete}
          />
        ) : tab === "saved" ? (
          saved.listings.length === 0 ? (
            <EmptyState
              title="Nothing saved yet"
              body="Tap the heart on any listing to keep it here for later."
              cta={{ href: "/", label: "Browse the marketplaces" }}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {saved.listings.map((listing) => (
                <div key={listing.id} className="relative">
                  <ListingCard listing={listing} showMarketplace />
                  <button
                    type="button"
                    onClick={() => void toggleSave(listing)}
                    className="absolute top-3 right-3 z-10 rounded-full bg-chili px-3 py-1 font-mono text-[9px] tracking-widest text-paper uppercase"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          <OrderTable
            rows={tab === "received" ? received : placed}
            perspective={tab === "received" ? "seller" : "buyer"}
            onUpdate={updateOrder}
            emptyTitle={tab === "received" ? "No orders received yet" : "No orders placed yet"}
            emptyBody={
              tab === "received"
                ? "When a buyer orders your product or books your service, it lands here with status controls."
                : "Orders and booking requests you send appear here so you can track their status."
            }
          />
        )}
      </div>
    </div>
  );
}

function ListingsView({
  visibleListings,
  filter,
  setFilter,
  removeListing,
  setConfirmDelete,
  confirmDelete,
}: {
  visibleListings: NormalizedListing[];
  filter: "all" | "products" | "food" | "services";
  setFilter: (v: "all" | "products" | "food" | "services") => void;
  removeListing: (listing: NormalizedListing) => void;
  setConfirmDelete: (id: string | null) => void;
  confirmDelete: string | null;
}) {
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2">
        {(["all", ...MARKETPLACE_ORDER] as const).map((slug) => (
          <button
            key={slug}
            type="button"
            onClick={() => setFilter(slug as typeof filter)}
            className={`rounded-full border-2 px-4 py-1.5 text-xs font-bold transition-colors ${
              filter === slug ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink"
            }`}
          >
            {slug === "all" ? "All categories" : MARKETPLACES[slug].name}
          </button>
        ))}
      </div>

      {visibleListings.length === 0 ? (
        <EmptyState
          title="No listings here yet"
          body="Publish your first product, dish or service — it takes about two minutes."
          cta={{ href: "/add-listing", label: "Add listing" }}
        />
      ) : (
        <ul className="grid gap-3">
          {visibleListings.map((listing) => {
            const meta = MARKETPLACES[listing.marketplace];
            const Icon = MARKETPLACE_ICONS[meta.icon];
            return (
              <li
                key={listing.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-ink bg-paper p-3 transition-shadow hover:shadow-[4px_5px_0_0_rgba(11,15,20,1)]"
              >
                <Link
                  href={`/${listing.marketplace}/${listing.id}`}
                  className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-ink"
                >
                  {listing.images[0] ? (
                    <img src={listing.images[0]} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full w-full place-items-center" style={{ color: meta.accent }}>
                      <Icon className="h-5 w-5" />
                    </span>
                  )}
                </Link>

                <div className="min-w-[180px] flex-1">
                  <p className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.18em] uppercase" style={{ color: meta.accent }}>
                    {meta.name}
                    {listing.subcategory ? ` · ${listing.subcategory.name}` : ""}
                  </p>
                  <Link
                    href={`/${listing.marketplace}/${listing.id}`}
                    className="mt-0.5 block truncate font-display text-base font-bold hover:underline"
                  >
                    {listing.title}
                  </Link>
                  <p className="mt-0.5 font-mono text-[10px] text-ink/55">
                    {money(listing.price)} · {listing.views} views ·{" "}
                    {listing.reviewCount ? `${listing.rating.toFixed(1)}★ (${listing.reviewCount})` : "no reviews"} ·{" "}
                    {timeAgo(listing.createdAt)}
                  </p>
                  {listing.status !== "approved" && (
                    <p className="mt-1 text-[12px] font-semibold text-chili">
                      {listing.status}
                      {listing.rejectionReason ? ` — ${listing.rejectionReason}` : ""}
                    </p>
                  )}
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 font-mono text-[9.5px] tracking-[0.16em] uppercase ${
                    listing.status === "approved"
                      ? "bg-teal/15 text-teal"
                      : listing.status === "pending"
                        ? "bg-amber/25 text-ink"
                        : "bg-chili/15 text-chili"
                  }`}
                >
                  {listing.status}
                </span>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/${listing.marketplace}/${listing.id}`}
                    className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink/15 hover:border-ink"
                    title="View listing"
                    aria-label="View listing"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/add-listing?edit=${listing.id}&m=${listing.marketplace}`}
                    className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink/15 hover:border-ink"
                    title="Edit listing"
                    aria-label="Edit listing"
                  >
                    <EditIcon className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(listing.id)}
                    className="grid h-9 w-9 place-items-center rounded-full border-2 border-chili/30 text-chili hover:bg-chili hover:text-paper"
                    title="Delete listing"
                    aria-label="Delete listing"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>

                {confirmDelete === listing.id && (
                  <div className="flex w-full items-center justify-between gap-3 rounded-xl border-2 border-chili bg-chili/8 px-4 py-3">
                    <p className="text-sm font-semibold text-chili">
                      Delete “{listing.title}”? This also removes its reviews and orders.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void removeListing(listing)}
                        className="rounded-full bg-chili px-4 py-2 text-xs font-bold text-paper"
                      >
                        Yes, delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(null)}
                        className="rounded-full border-2 border-ink px-4 py-2 text-xs font-bold"
                      >
                        Keep
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function OrderTable({
  rows,
  perspective,
  onUpdate,
  emptyTitle,
  emptyBody,
}: {
  rows: OrderRow[];
  perspective: "seller" | "buyer";
  onUpdate: (id: string, status: string) => Promise<void>;
  emptyTitle: string;
  emptyBody: string;
}) {
  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} body={emptyBody} cta={{ href: "/", label: "Explore marketplaces" }} />;
  }

  return (
    <ul className="grid gap-3">
      {rows.map((order) => {
        const meta = MARKETPLACES[order.marketplace];
        const Icon = MARKETPLACE_ICONS[meta.icon];
        const options = NEXT_STATUS[order.status] ?? [];
        return (
          <li key={order.id} className="rounded-2xl border-2 border-ink bg-paper p-4">
            <div className="flex flex-wrap items-start gap-4">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ink"
                style={{ backgroundColor: meta.accent }}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-[200px] flex-1">
                <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase" style={{ color: meta.accent }}>
                  {meta.name} · {order.type.replace("_", " ")}
                </p>
                <Link
                  href={`/${order.marketplace}/${order.listingId}`}
                  className="mt-0.5 block font-display text-lg font-bold hover:underline"
                >
                  {order.listingTitle}
                </Link>
                <p className="mt-1 text-[12.5px] text-ink/65">
                  {perspective === "seller" ? (
                    <>
                      Buyer <strong>{order.buyerName}</strong> · {order.contactPhone}
                      {order.address ? ` · ${order.address}` : ""}
                    </>
                  ) : (
                    <>
                      {meta.sellerLabel}: <strong>{order.sellerName}</strong>
                      {order.address ? ` · ${order.address}` : ""}
                    </>
                  )}
                </p>
                <p className="mt-1 font-mono text-[10.5px] text-ink/55">
                  {formatDate(order.createdAt)} · {order.quantity} × {money(order.unitPrice)} ·{" "}
                  {order.deliveryOption ? order.deliveryOption.replace("_", " ") : "no delivery option"}
                  {order.scheduledAt ? ` · ${formatDate(order.scheduledAt)}` : ""}
                </p>
                {order.notes && <p className="mt-1.5 text-[12.5px] italic text-ink/60">“{order.notes}”</p>}
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="font-display text-xl font-extrabold">{money(order.total)}</span>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-[9.5px] tracking-[0.16em] uppercase ${
                    order.status === "completed"
                      ? "bg-teal/15 text-teal"
                      : order.status === "cancelled"
                        ? "bg-ink/10 text-ink/60"
                        : "bg-amber/25 text-ink"
                  }`}
                >
                  {ORDER_STATUS_LABEL[order.status] ?? order.status}
                </span>
                {options.length > 0 && (
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {options.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => void onUpdate(order.id, status)}
                        className={`rounded-full border-2 px-3 py-1 font-mono text-[9.5px] tracking-widest uppercase transition-colors ${
                          status === "cancelled"
                            ? "border-chili/40 text-chili hover:bg-chili hover:text-paper"
                            : "border-ink/20 hover:border-ink hover:bg-ink hover:text-paper"
                        }`}
                      >
                        {ORDER_STATUS_LABEL[status]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function EmptyState({
  title,
  body,
  cta,
}: {
  title: string;
  body: string;
  cta: { href: string; label: string };
}) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-ink/25 bg-paper-2 px-6 py-14 text-center">
      <StarIcon className="mx-auto h-8 w-8 text-amber" />
      <h3 className="mt-4 font-display text-2xl font-extrabold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink/65">{body}</p>
      <Link
        href={cta.href}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper"
      >
        {cta.label}
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </div>
  );
}
