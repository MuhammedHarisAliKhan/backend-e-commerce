"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { SessionUser } from "@/server/auth";
import {
  LISTING_STATUS_LABEL,
  MARKETPLACES,
  MARKETPLACE_ORDER,
  type Marketplace,
} from "@/lib/marketplaces";
import { formatDate, initials, money, timeAgo } from "@/lib/format";
import {
  AlertIcon,
  ArrowUpRightIcon,
  BagIcon,
  BriefcaseIcon,
  CheckIcon,
  ChartIcon,
  CloseIcon,
  GridIcon,
  MARKETPLACE_ICONS,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  SparkIcon,
  StarIcon,
  TagIcon,
  TrashIcon,
  UsersIcon,
  UtensilsIcon,
} from "./icons";

type QueueRow = {
  id: string;
  title: string;
  price: number;
  status: string;
  createdAt: string;
  views: number;
  ownerName: string;
  ownerEmail: string;
  rejectionReason: string | null;
  marketplace: Marketplace;
};

type SubRow = {
  id: string;
  marketplace: Marketplace;
  categoryId: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "seller" | "admin";
  phone: string | null;
  city: string | null;
  businessName: string | null;
  isBlocked: boolean;
  avatarColor: string;
  createdAt: string;
  productCount: number;
  foodCount: number;
  serviceCount: number;
};

type Overview = {
  totals: Record<string, number>;
  byMarketplace: {
    marketplace: Marketplace;
    label: string;
    approved: number;
    pending: number;
    rejected: number;
    blocked: number;
    featured: number;
    revenue: number;
    orders: number;
    avgRating: number;
    sellers: number;
  }[];
  recentLogs: {
    id: string;
    action: string;
    marketplace: string;
    target: string;
    note: string | null;
    adminName: string;
    createdAt: string;
  }[];
  topListings: { id: string; title: string; marketplace: Marketplace; views: number; price: number }[];
};

const TABS = [
  { id: "overview", label: "Overview & reports", icon: ChartIcon },
  { id: "moderation", label: "Moderation queue", icon: ShieldIcon },
  { id: "subcategories", label: "Subcategories", icon: TagIcon },
  { id: "members", label: "Members", icon: UsersIcon },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminShell({ admin }: { admin: SessionUser }) {
  const [tab, setTab] = useState<TabId>("overview");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [queue, setQueue] = useState<QueueRow[]>([]);
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [members, setMembers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ kind: "done" | "error"; text: string } | null>(null);

  const [queueMarket, setQueueMarket] = useState<"all" | Marketplace>("all");
  const [queueStatus, setQueueStatus] = useState("pending");
  const [queueQuery, setQueueQuery] = useState("");
  const [memberQuery, setMemberQuery] = useState("");

  const notify = (kind: "done" | "error", text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const loadOverview = useCallback(async () => {
    const response = await fetch("/api/admin/overview");
    if (response.ok) setOverview(await response.json());
  }, []);

  const loadQueue = useCallback(async () => {
    const search = new URLSearchParams();
    if (queueMarket !== "all") search.set("marketplace", queueMarket);
    if (queueStatus !== "all") search.set("status", queueStatus);
    if (queueQuery.trim()) search.set("q", queueQuery.trim());
    const response = await fetch(`/api/admin/listings?${search.toString()}`);
    if (!response.ok) return;
    const payload = await response.json();
    setQueue(
      (payload.items ?? []).map((row: any) => ({
        ...row,
        createdAt: new Date(row.createdAt).toISOString(),
      })),
    );
  }, [queueMarket, queueStatus, queueQuery]);

  const loadSubs = useCallback(async () => {
    const response = await fetch("/api/admin/subcategories");
    if (response.ok) {
      const payload = await response.json();
      setSubs(payload.subcategories ?? []);
    }
  }, []);

  const loadMembers = useCallback(async () => {
    const search = new URLSearchParams();
    if (memberQuery.trim()) search.set("q", memberQuery.trim());
    const response = await fetch(`/api/admin/users?${search.toString()}`);
    if (response.ok) {
      const payload = await response.json();
      setMembers(payload.users ?? []);
    }
  }, [memberQuery]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      await Promise.all([loadOverview(), loadQueue(), loadSubs(), loadMembers()]);
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [loadOverview, loadQueue, loadSubs, loadMembers]);

  const moderate = async (row: QueueRow, action: string, note?: string) => {
    const isRemove = action === "remove";
    const response = await fetch(
      isRemove
        ? `/api/admin/listings/${row.id}?marketplace=${row.marketplace}`
        : `/api/admin/listings/${row.id}`,
      {
        method: isRemove ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: isRemove ? undefined : JSON.stringify({ marketplace: row.marketplace, action, note }),
      },
    );
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      notify("error", payload.message ?? "Moderation action failed.");
      return;
    }
    setQueue((current) =>
      action === "remove"
        ? current.filter((item) => item.id !== row.id)
        : current.map((item) =>
            item.id === row.id
              ? {
                  ...item,
                  status:
                    action === "approve"
                      ? "approved"
                      : action === "reject"
                        ? "rejected"
                        : action === "block"
                          ? "blocked"
                          : item.status,
                }
              : item,
          ),
    );
    notify("done", payload.message ?? `${action} applied.`);
    void loadOverview();
  };

  const patchMember = async (member: UserRow, patch: { isBlocked?: boolean; role?: string }) => {
    const response = await fetch(`/api/admin/users/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...patch, marketplace: "products" }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      notify("error", payload.message ?? "Could not update that member.");
      return;
    }
    setMembers((current) =>
      current.map((row) =>
        row.id === member.id
          ? { ...row, isBlocked: patch.isBlocked ?? row.isBlocked, role: (patch.role as any) ?? row.role }
          : row,
      ),
    );
    notify("done", payload.message ?? "Member updated.");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 md:px-8 lg:py-14">
      <div className="overflow-hidden rounded-3xl border-2 border-ink bg-ink text-paper">
        <div className="flex flex-wrap items-center gap-5 p-6 sm:p-8">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-amber text-ink">
            <ShieldIcon className="h-8 w-8" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] tracking-[0.26em] text-bone uppercase">
              ZUNAIS SHOP · admin control room
            </p>
            <h1 className="mt-1 font-display text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-none">
              Three marketplaces, one moderation desk
            </h1>
            <p className="mt-2 text-sm text-bone">
              Signed in as {admin.name} · {admin.email}
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-full border-2 border-ink-line px-5 py-3 text-sm font-bold transition-colors hover:border-amber hover:text-amber"
          >
            Seller dashboard
          </Link>
        </div>
        <div className="grid gap-px border-t border-ink-line bg-ink-line sm:grid-cols-2 lg:grid-cols-4">
          {MARKETPLACE_ORDER.map((slug) => {
            const meta = MARKETPLACES[slug];
            const row = overview?.byMarketplace.find((item) => item.marketplace === slug);
            return (
              <div key={slug} className="bg-ink px-5 py-4">
                <p className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.18em] uppercase" style={{ color: meta.accent }}>
                  {meta.name}
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-paper">
                  {row?.approved ?? 0}
                  <span className="ml-2 font-mono text-[11px] text-bone">
                    live · {row?.pending ?? 0} pending
                  </span>
                </p>
              </div>
            );
          })}
          <div className="bg-ink px-5 py-4">
            <p className="font-mono text-[9.5px] tracking-[0.18em] text-bone uppercase">Gross volume</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-amber">
              {money(overview?.totals.revenue ?? 0)}
            </p>
          </div>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`sticky top-24 z-40 mt-5 flex items-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${
            toast.kind === "done" ? "border-teal bg-teal/12 text-teal" : "border-chili bg-chili/12 text-chili"
          }`}
        >
          {toast.kind === "done" ? <CheckIcon className="h-4 w-4" /> : <AlertIcon className="h-4 w-4" />}
          {toast.text}
        </div>
      )}

      <div className="thin-scroll mt-8 flex gap-2 overflow-x-auto border-b-2 border-ink pb-px">
        {TABS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`flex shrink-0 items-center gap-2 rounded-t-xl border-2 border-b-0 px-4 py-2.5 text-sm font-bold transition-colors ${
                tab === item.id
                  ? "-mb-px border-ink bg-ink text-paper"
                  : "border-ink/15 bg-paper text-ink/60 hover:border-ink hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {loading && !overview ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-40 animate-pulse rounded-2xl border-2 border-ink/10 bg-paper-2" />
            ))}
          </div>
        ) : tab === "overview" ? (
          <OverviewTab overview={overview} subs={subs} members={members} />
        ) : tab === "moderation" ? (
          <ModerationTab queue={queue} queueMarket={queueMarket} queueStatus={queueStatus} queueQuery={queueQuery} setQueueMarket={setQueueMarket} setQueueStatus={setQueueStatus} setQueueQuery={setQueueQuery} moderate={moderate} loadOverview={loadOverview} />
        ) : tab === "subcategories" ? (
          <SubcategoryManager subs={subs} reload={loadSubs} notify={notify} />
        ) : (
          <MembersTab members={members} memberQuery={memberQuery} setMemberQuery={setMemberQuery} patchMember={patchMember} />
        )}
      </div>
    </div>
  );
}

function OverviewTab({
  overview,
  subs,
  members,
}: {
  overview: Overview | null;
  subs: SubRow[];
  members: UserRow[];
}) {
  if (!overview) return <Empty title="Loading report" body="Fetching category-wise statistics…" />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
      <div className="space-y-6">
        <div className="rounded-3xl border-2 border-ink bg-paper p-5">
          <h2 className="font-display text-xl font-extrabold">Category-wise report</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-ink text-left font-mono text-[9.5px] tracking-[0.16em] uppercase">
                  <th className="py-2 pr-3">Marketplace</th>
                  <th className="py-2 pr-3">Live</th>
                  <th className="py-2 pr-3">Pending</th>
                  <th className="py-2 pr-3">Rejected</th>
                  <th className="py-2 pr-3">Blocked</th>
                  <th className="py-2 pr-3">Featured</th>
                  <th className="py-2 pr-3">Orders</th>
                  <th className="py-2 pr-3">Volume</th>
                  <th className="py-2">Avg rating</th>
                </tr>
              </thead>
              <tbody>
                {overview.byMarketplace.map((row) => {
                  const meta = MARKETPLACES[row.marketplace];
                  const Icon = MARKETPLACE_ICONS[meta.icon];
                  return (
                    <tr key={row.marketplace} className="border-b border-ink/10">
                      <td className="py-2.5 pr-3">
                        <span className="flex items-center gap-2 font-bold">
                          <Icon className="h-4 w-4" style={{ color: meta.accent }} />
                          {meta.name}
                          <span className="font-mono text-[9.5px] text-ink/45">
                            {subs.filter((sub) => sub.marketplace === row.marketplace).length} subs
                          </span>
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-bold">{row.approved}</td>
                      <td className="py-2.5 pr-3">{row.pending}</td>
                      <td className="py-2.5 pr-3">{row.rejected}</td>
                      <td className="py-2.5 pr-3">{row.blocked}</td>
                      <td className="py-2.5 pr-3">{row.featured}</td>
                      <td className="py-2.5 pr-3">{row.orders}</td>
                      <td className="py-2.5 pr-3 font-semibold">{money(row.revenue)}</td>
                      <td className="py-2.5 flex items-center gap-1">
                        <StarIcon className="h-3.5 w-3.5 fill-amber text-amber" strokeWidth={1.4} />
                        {row.avgRating ? row.avgRating.toFixed(2) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="font-display text-base font-extrabold">
                  <td className="py-3 pr-3">All marketplaces</td>
                  <td className="py-3 pr-3">{overview.totals.products + overview.totals.food + overview.totals.services}</td>
                  <td className="py-3 pr-3">{overview.totals.pending}</td>
                  <td className="py-3 pr-3">—</td>
                  <td className="py-3 pr-3">{overview.totals.blocked}</td>
                  <td className="py-3 pr-3">—</td>
                  <td className="py-3 pr-3">{overview.totals.orders}</td>
                  <td className="py-3 pr-3">{money(overview.totals.revenue)}</td>
                  <td className="py-3">{overview.totals.reviews} reviews</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="rounded-3xl border-2 border-ink bg-paper p-5">
          <h2 className="font-display text-xl font-extrabold">Most viewed listings</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {overview.topListings.map((row) => {
              const meta = MARKETPLACES[row.marketplace];
              return (
                <li key={`${row.marketplace}-${row.id}`}>
                  <Link
                    href={`/${row.marketplace}/${row.id}`}
                    className="group flex items-center gap-3 rounded-2xl border-2 border-ink/12 bg-paper-2 p-3 transition-colors hover:border-ink"
                  >
                    <span className="h-8 w-1 rounded-full" style={{ backgroundColor: meta.accent }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{row.title}</span>
                      <span className="font-mono text-[10px] tracking-wider text-ink/55 uppercase">
                        {meta.name} · {row.views} views · {money(row.price)}
                      </span>
                    </span>
                    <ArrowUpRightIcon className="h-4 w-4 text-ink/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-3xl border-2 border-ink bg-ink p-5 text-paper">
          <p className="font-mono text-[10px] tracking-[0.22em] text-bone uppercase">Platform totals</p>
          <dl className="mt-4 space-y-3 text-sm">
            {[
              { label: "Members", value: overview.totals.users },
              { label: "Sellers & providers", value: overview.totals.sellers },
              { label: "Orders & bookings", value: overview.totals.orders },
              { label: "Reviews written", value: overview.totals.reviews },
              { label: "Awaiting review", value: overview.totals.pending },
              { label: "Blocked listings", value: overview.totals.blocked },
              { label: "Subcategories", value: subs.length },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 border-b border-ink-line pb-2">
                <dt className="text-bone">{row.label}</dt>
                <dd className="font-display text-xl font-extrabold text-amber">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {MARKETPLACE_ORDER.map((slug) => {
              const meta = MARKETPLACES[slug];
              const count = members.filter(
                (member) =>
                  member.role !== "customer" &&
                  (slug === "products"
                    ? member.productCount > 0
                    : slug === "food"
                      ? member.foodCount > 0
                      : member.serviceCount > 0),
              ).length;
              return (
                <div key={slug} className="rounded-xl bg-ink-soft p-3 text-center">
                  <p className="font-display text-xl font-extrabold" style={{ color: meta.accent }}>
                    {count}
                  </p>
                  <p className="font-mono text-[9px] tracking-wider text-bone uppercase">{meta.name} sellers</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border-2 border-ink bg-paper p-5">
          <p className="font-mono text-[10px] tracking-[0.22em] text-ink/55 uppercase">Moderation log</p>
          <ul className="mt-4 space-y-3">
            {overview.recentLogs.length === 0 && (
              <li className="text-sm text-ink/60">No moderation activity yet.</li>
            )}
            {overview.recentLogs.map((log) => {
              const meta = MARKETPLACES[log.marketplace as Marketplace];
              return (
                <li key={log.id} className="border-l-2 pl-3" style={{ borderColor: meta?.accent ?? "#0b0f14" }}>
                  <p className="text-[13px] font-bold">
                    {log.action.replace(/_/g, " ")} · <span className="text-ink/60">{log.target}</span>
                  </p>
                  <p className="font-mono text-[10px] tracking-wider text-ink/50 uppercase">
                    {log.adminName} · {timeAgo(log.createdAt)}
                    {log.note ? ` · ${log.note}` : ""}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ModerationTab({
  queue,
  queueMarket,
  queueStatus,
  queueQuery,
  setQueueMarket,
  setQueueStatus,
  setQueueQuery,
  moderate,
  loadOverview,
}: {
  queue: QueueRow[];
  queueMarket: "all" | Marketplace;
  queueStatus: string;
  queueQuery: string;
  setQueueMarket: (v: "all" | Marketplace) => void;
  setQueueStatus: (v: string) => void;
  setQueueQuery: (v: string) => void;
  moderate: (row: QueueRow, action: string, note?: string) => void;
  loadOverview: () => void;
}) {
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink bg-paper p-3">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border-2 border-ink/20 px-3 py-2">
          <SearchIcon className="h-4 w-4 text-ink/50" />
          <input
            value={queueQuery}
            onChange={(event) => setQueueQuery(event.target.value)}
            placeholder="Search every marketplace…"
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </label>
        <select
          value={queueMarket}
          onChange={(event) => setQueueMarket(event.target.value as any)}
          className="cursor-pointer rounded-full border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider"
          aria-label="Filter by marketplace"
        >
          <option value="all">All categories</option>
          {MARKETPLACE_ORDER.map((slug) => (
            <option key={slug} value={slug}>
              {MARKETPLACES[slug].name}
            </option>
          ))}
        </select>
        <select
          value={queueStatus}
          onChange={(event) => setQueueStatus(event.target.value)}
          className="cursor-pointer rounded-full border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider"
          aria-label="Filter by status"
        >
          {["pending", "approved", "rejected", "blocked", "all"].map((status) => (
            <option key={status} value={status}>
              {LISTING_STATUS_LABEL[status] ?? "All statuses"}
            </option>
          ))}
        </select>
        <p className="ml-auto font-mono text-[10px] tracking-wider text-ink/55 uppercase">
          {queue.length} in view
        </p>
      </div>

      {queue.length === 0 ? (
        <Empty title="Queue is clear" body="No listings match this filter. Nothing to moderate right now." />
      ) : (
        <ul className="grid gap-3">
          {queue.map((row) => {
            const meta = MARKETPLACES[row.marketplace];
            const Icon = MARKETPLACE_ICONS[meta.icon];
            return (
              <li key={`${row.marketplace}-${row.id}`} className="rounded-2xl border-2 border-ink bg-paper p-4">
                <div className="flex flex-wrap items-start gap-4">
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ink"
                    style={{ backgroundColor: meta.accent }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-[220px] flex-1">
                    <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase" style={{ color: meta.accent }}>
                      {meta.name}
                    </p>
                    <Link
                      href={`/${row.marketplace}/${row.id}`}
                      className="mt-0.5 block font-display text-lg font-bold hover:underline"
                    >
                      {row.title}
                    </Link>
                    <p className="mt-1 text-[12.5px] text-ink/65">
                      {row.ownerName} · {row.ownerEmail} · {money(row.price)} · {row.views} views ·{" "}
                      {timeAgo(row.createdAt)}
                    </p>
                    {row.rejectionReason && (
                      <p className="mt-1 text-[12px] font-semibold text-chili">{row.rejectionReason}</p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 font-mono text-[9.5px] tracking-[0.16em] uppercase ${
                      row.status === "approved"
                        ? "bg-teal/15 text-teal"
                        : row.status === "pending"
                          ? "bg-amber/25"
                          : "bg-chili/15 text-chili"
                    }`}
                  >
                    {LISTING_STATUS_LABEL[row.status]}
                  </span>
                  <div className="flex w-full flex-wrap gap-2 lg:w-auto">
                    <ActionButton tone="ok" onClick={() => void moderate(row, "approve")}>
                      <CheckIcon className="h-3.5 w-3.5" /> Approve
                    </ActionButton>
                    <ActionButton tone="warn" onClick={() => void moderate(row, "reject", "Does not meet listing quality standards.")}>
                      <CloseIcon className="h-3.5 w-3.5" /> Reject
                    </ActionButton>
                    <ActionButton tone="bad" onClick={() => void moderate(row, "block", "Flagged as fake or inappropriate.")}>
                      <AlertIcon className="h-3.5 w-3.5" /> Block
                    </ActionButton>
                    <ActionButton tone="neutral" onClick={() => void moderate(row, "feature")}>
                      <SparkIcon className="h-3.5 w-3.5" /> Feature
                    </ActionButton>
                    <ActionButton tone="danger" onClick={() => void moderate(row, "remove")}>
                      <TrashIcon className="h-3.5 w-3.5" /> Remove
                    </ActionButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function SubcategoryManager({
  subs,
  reload,
  notify,
}: {
  subs: SubRow[];
  reload: () => Promise<void>;
  notify: (kind: "done" | "error", text: string) => void;
}) {
  const [marketplace, setMarketplace] = useState<Marketplace>("products");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<SubRow | null>(null);
  const [editName, setEditName] = useState("");

  const meta = MARKETPLACES[marketplace];
  const list = subs.filter((sub) => sub.marketplace === marketplace);

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      notify("error", "Enter a subcategory name.");
      return;
    }
    setBusy(true);
    const response = await fetch("/api/admin/subcategories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketplace, name, description, sortOrder, isActive: true }),
    });
    const payload = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      notify("error", payload.message ?? "Could not create the subcategory.");
      return;
    }
    setName("");
    setDescription("");
    notify("done", `"${payload.subcategory.name}" added to ${meta.name}.`);
    await reload();
  };

  const saveEdit = async () => {
    if (!editing) return;
    const response = await fetch(`/api/admin/subcategories/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketplace: editing.marketplace, name: editName }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      notify("error", payload.message ?? "Could not update the subcategory.");
      return;
    }
    notify("done", `"${editName}" updated.`);
    setEditing(null);
    await reload();
  };

  const toggleActive = async (sub: SubRow) => {
    const response = await fetch(`/api/admin/subcategories/${sub.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketplace: sub.marketplace, isActive: !sub.isActive }),
    });
    if (!response.ok) {
      notify("error", "Could not change visibility.");
      return;
    }
    notify("done", `"${sub.name}" is now ${sub.isActive ? "hidden" : "visible"}.`);
    await reload();
  };

  const remove = async (sub: SubRow) => {
    const response = await fetch(`/api/admin/subcategories/${sub.id}`, { method: "DELETE" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      notify("error", payload.message ?? "Could not delete the subcategory.");
      return;
    }
    notify("done", payload.message ?? "Subcategory deleted.");
    await reload();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <form onSubmit={create} className="rounded-3xl border-2 border-ink bg-paper p-5 lg:sticky lg:top-28 lg:self-start">
        <h2 className="font-display text-xl font-extrabold">Add a subcategory</h2>
        <p className="mt-2 text-[13px] text-ink/65">
          Subcategories are locked to their parent marketplace — a Food subcategory can never appear in
          the Products form.
        </p>

        <div className="mt-4 grid gap-2">
          {MARKETPLACE_ORDER.map((slug) => {
            const optionMeta = MARKETPLACES[slug];
            const Icon = MARKETPLACE_ICONS[optionMeta.icon];
            const active = slug === marketplace;
            return (
              <button
                key={slug}
                type="button"
                onClick={() => setMarketplace(slug)}
                className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                  active ? "border-ink" : "border-ink/15 hover:border-ink/40"
                }`}
                style={active ? { backgroundColor: optionMeta.accentSoft } : undefined}
              >
                <Icon className="h-5 w-5" style={{ color: optionMeta.accent }} />
                <span className="min-w-0">
                  <span className="block font-display text-base font-extrabold">{optionMeta.name}</span>
                  <span className="block font-mono text-[9.5px] tracking-wider text-ink/55 uppercase">
                    {optionMeta.subtitle}
                  </span>
                </span>
                {active && <CheckIcon className="ml-auto h-4 w-4" />}
              </button>
            );
          })}
        </div>

        <label className="mt-4 block">
          <span className="font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">Name</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={marketplace === "food" ? "Street Food" : marketplace === "services" ? "SEO Consulting" : "Gaming PCs"}
            className="mt-1 w-full rounded-xl border-2 border-ink/20 bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </label>
        <label className="mt-3 block">
          <span className="font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">
            Description (optional)
          </span>
          <textarea
            rows={2}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-1 w-full resize-none rounded-xl border-2 border-ink/20 bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </label>
        <label className="mt-3 block">
          <span className="font-mono text-[10px] tracking-[0.16em] text-ink/60 uppercase">Sort order</span>
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(event) => setSortOrder(Number(event.target.value))}
            className="mt-1 w-full rounded-xl border-2 border-ink/20 bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="mt-4 w-full rounded-full px-5 py-3 text-sm font-extrabold text-ink disabled:opacity-60"
          style={{ backgroundColor: meta.accent }}
        >
          {busy ? "Adding…" : `Add to ${meta.name}`}
        </button>
      </form>

      <div className="space-y-6">
        {MARKETPLACE_ORDER.map((slug) => {
          const optionMeta = MARKETPLACES[slug];
          const rows = subs.filter((sub) => sub.marketplace === slug);
          const Icon = MARKETPLACE_ICONS[optionMeta.icon];
          return (
            <section key={slug} className="rounded-3xl border-2 border-ink bg-paper p-5">
              <h3 className="flex items-center gap-2 font-display text-xl font-extrabold">
                <Icon className="h-5 w-5" style={{ color: optionMeta.accent }} />
                {optionMeta.name}
                <span className="ml-auto font-mono text-[10px] tracking-wider text-ink/50 uppercase">
                  {rows.length} subcategories
                </span>
              </h3>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {rows.map((sub) => (
                  <li
                    key={sub.id}
                    className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2 ${
                      sub.isActive ? "border-ink/12 bg-paper-2" : "border-dashed border-ink/20 bg-paper opacity-70"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      {editing?.id === sub.id ? (
                        <input
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          className="w-full rounded-lg border-2 border-ink bg-paper px-2 py-1 text-sm focus:outline-none"
                          autoFocus
                        />
                      ) : (
                        <span className="block truncate text-sm font-bold">{sub.name}</span>
                      )}
                      <span className="block truncate font-mono text-[9.5px] tracking-wider text-ink/50 uppercase">
                        {sub.slug} · order {sub.sortOrder}
                      </span>
                    </span>
                    {editing?.id === sub.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void saveEdit()}
                          className="rounded-full bg-ink px-3 py-1 font-mono text-[9px] tracking-widest text-paper uppercase"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="rounded-full border-2 border-ink px-3 py-1 font-mono text-[9px] tracking-widest uppercase"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(sub);
                            setEditName(sub.name);
                          }}
                          className="rounded-full border-2 border-ink/15 px-3 py-1 font-mono text-[9px] tracking-widest uppercase hover:border-ink"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleActive(sub)}
                          className="rounded-full border-2 border-ink/15 px-3 py-1 font-mono text-[9px] tracking-widest uppercase hover:border-ink"
                        >
                          {sub.isActive ? "Hide" : "Show"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void remove(sub)}
                          className="grid h-7 w-7 place-items-center rounded-full border-2 border-chili/30 text-chili hover:bg-chili hover:text-paper"
                          aria-label={`Delete ${sub.name}`}
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function MembersTab({
  members,
  memberQuery,
  setMemberQuery,
  patchMember,
}: {
  members: UserRow[];
  memberQuery: string;
  setMemberQuery: (v: string) => void;
  patchMember: (member: UserRow, patch: { isBlocked?: boolean; role?: string }) => void;
}) {
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink bg-paper p-3">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border-2 border-ink/20 px-3 py-2">
          <SearchIcon className="h-4 w-4 text-ink/50" />
          <input
            value={memberQuery}
            onChange={(event) => setMemberQuery(event.target.value)}
            placeholder="Search members by name, email or business…"
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </label>
        <p className="font-mono text-[10px] tracking-wider text-ink/55 uppercase">{members.length} members</p>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {members.map((member) => (
          <li key={member.id} className="rounded-2xl border-2 border-ink bg-paper p-4">
            <div className="flex items-center gap-3">
              <span
                className="grid h-11 w-11 place-items-center rounded-full font-display text-sm font-extrabold text-ink"
                style={{ backgroundColor: member.avatarColor }}
              >
                {initials(member.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-bold">{member.name}</p>
                <p className="truncate font-mono text-[10px] text-ink/55">{member.email}</p>
              </div>
              {member.isBlocked && (
                <span className="rounded-full bg-chili px-2.5 py-1 font-mono text-[9px] tracking-widest text-paper uppercase">
                  Blocked
                </span>
              )}
            </div>
            <p className="mt-3 text-[12.5px] text-ink/65">
              {member.businessName ?? "Individual member"}
              {member.city ? ` · ${member.city}` : ""} · joined {formatDate(member.createdAt)}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-ink/10 pt-3 text-center">
              {[
                { label: "Products", value: member.productCount, icon: BagIcon },
                { label: "Food", value: member.foodCount, icon: UtensilsIcon },
                { label: "Services", value: member.serviceCount, icon: BriefcaseIcon },
              ].map((cell) => {
                const Icon = cell.icon;
                return (
                  <div key={cell.label} className="rounded-xl bg-paper-2 px-2 py-2">
                    <Icon className="mx-auto h-4 w-4 text-ink/60" />
                    <p className="mt-1 font-display text-base font-extrabold">{cell.value}</p>
                    <p className="font-mono text-[9px] tracking-wider text-ink/50 uppercase">{cell.label}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select
                value={member.role}
                onChange={(event) => void patchMember(member, { role: event.target.value })}
                className="cursor-pointer rounded-full border-2 border-ink px-3 py-1.5 text-xs font-bold uppercase"
                aria-label={`Role for ${member.name}`}
              >
                <option value="customer">Customer</option>
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>
              <button
                type="button"
                onClick={() => void patchMember(member, { isBlocked: !member.isBlocked })}
                className={`rounded-full border-2 px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${
                  member.isBlocked
                    ? "border-teal text-teal hover:bg-teal hover:text-paper"
                    : "border-chili text-chili hover:bg-chili hover:text-paper"
                }`}
              >
                {member.isBlocked ? "Unblock" : "Block"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ActionButton({
  children,
  onClick,
  tone,
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone: "ok" | "warn" | "bad" | "neutral" | "danger";
}) {
  const styles: Record<string, string> = {
    ok: "border-teal text-teal hover:bg-teal hover:text-paper",
    warn: "border-amber text-ink hover:bg-amber",
    bad: "border-chili text-chili hover:bg-chili hover:text-paper",
    neutral: "border-ink/20 text-ink/70 hover:border-ink hover:bg-ink hover:text-paper",
    danger: "border-ink bg-ink text-paper hover:bg-chili",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 font-mono text-[9.5px] tracking-[0.14em] uppercase transition-colors ${styles[tone]}`}
    >
      {children}
    </button>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-ink/25 bg-paper-2 px-6 py-14 text-center">
      <StarIcon className="mx-auto h-8 w-8 text-amber" />
      <h3 className="mt-4 font-display text-2xl font-extrabold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink/65">{body}</p>
    </div>
  );
}


