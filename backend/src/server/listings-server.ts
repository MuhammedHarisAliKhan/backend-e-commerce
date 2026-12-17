import { and, desc, eq, gte, ilike, inArray, lte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  foodListings,
  moderationLogs,
  orders,
  products,
  reviews,
  services,
  subcategories,
  users,
  favorites,
} from "@/db/schema";
import { MARKETPLACES, type Marketplace } from "@/lib/marketplaces";
import type { SessionUser } from "./auth";

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;
  suggestedMarketplace?: Marketplace;

  constructor(
    message: string,
    status = 400,
    extra: { code?: string; fields?: Record<string, string>; suggestedMarketplace?: Marketplace } = {},
  ) {
    super(message);
    this.status = status;
    this.code = extra.code ?? "BAD_REQUEST";
    this.fields = extra.fields;
    this.suggestedMarketplace = extra.suggestedMarketplace;
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json(
      {
        ok: false,
        message: error.message,
        code: error.code,
        fields: error.fields,
        suggestedMarketplace: error.suggestedMarketplace,
      },
      { status: error.status },
    );
  }
  console.error("[zunais]", error);
  return Response.json({ ok: false, message: "Something went wrong on our side." }, { status: 500 });
}

const TABLES = { products, food: foodListings, services } as const;

export type AnyListingTable = (typeof TABLES)[Marketplace];

export async function assertSubcategory(marketplace: Marketplace, subcategoryId: string) {
  const [sub] = await db
    .select()
    .from(subcategories)
    .where(eq(subcategories.id, subcategoryId))
    .limit(1);

  if (!sub) {
    throw new ApiError(`That ${MARKETPLACES[marketplace].name.toLowerCase()} category does not exist.`, 422, {
      fields: { subcategoryId: "Choose a valid category." },
    });
  }
  if (sub.marketplace !== marketplace || !sub.isActive) {
    throw new ApiError(
      `"${sub.name}" belongs to the ${MARKETPLACES[sub.marketplace].title} marketplace and cannot be used for a ${MARKETPLACES[marketplace].title} listing.`,
      422,
      {
        code: "CATEGORY_MISMATCH",
        fields: { subcategoryId: "Category does not match the selected marketplace." },
        suggestedMarketplace: sub.marketplace,
      },
    );
  }
  return sub;
}

async function trustedSeller(userId: string): Promise<boolean> {
  const owned = await Promise.all([
    db.select({ status: products.status }).from(products).where(eq(products.sellerId, userId)),
    db.select({ status: foodListings.status }).from(foodListings).where(eq(foodListings.sellerId, userId)),
    db.select({ status: services.status }).from(services).where(eq(services.providerId, userId)),
  ]);
  const all = owned.flat();
  if (all.length === 0) return false;
  return all.every((row) => row.status === "approved");
}

export async function createListing(
  marketplace: Marketplace,
  data: Record<string, any>,
  user: SessionUser,
) {
  await assertSubcategory(marketplace, data.subcategoryId);

  const autoApprove = user.role === "admin" || user.role === "seller" || (await trustedSeller(user.id));
  const status = autoApprove ? "approved" : "pending";

  let id: string;
  if (marketplace === "products") {
    const [row] = await db
      .insert(products)
      .values({
        sellerId: user.id,
        subcategoryId: data.subcategoryId,
        name: data.name,
        description: data.description,
        images: data.images ?? [],
        price: String(data.price),
        brand: data.brand || null,
        condition: data.condition,
        stock: data.stock ?? 1,
        location: data.location,
        deliveryOptions: data.deliveryOptions ?? [],
        status,
      })
      .returning({ id: products.id });
    id = row.id;
  } else if (marketplace === "food") {
    const [row] = await db
      .insert(foodListings)
      .values({
        sellerId: user.id,
        subcategoryId: data.subcategoryId,
        name: data.name,
        description: data.description,
        images: data.images ?? [],
        price: String(data.price),
        ingredients: data.ingredients || null,
        prepTimeMinutes: data.prepTimeMinutes ?? 20,
        availability: data.availability,
        shopName: data.shopName,
        location: data.location,
        deliveryOptions: data.deliveryOptions ?? [],
        isVeg: Boolean(data.isVeg),
        status,
      })
      .returning({ id: foodListings.id });
    id = row.id;
  } else {
    const [row] = await db
      .insert(services)
      .values({
        providerId: user.id,
        subcategoryId: data.subcategoryId,
        title: data.title,
        description: data.description,
        providerName: data.providerName,
        portfolio: data.portfolio ?? [],
        price: String(data.price),
        pricingType: data.pricingType,
        location: data.location,
        availability: data.availability,
        deliveryOptions: data.deliveryOptions ?? [],
        experienceYears: data.experienceYears ?? 1,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail || null,
        bookingDetails: data.bookingDetails || null,
        status,
      })
      .returning({ id: services.id });
    id = row.id;
  }

  await logAction({
    adminId: user.id,
    adminName: user.name,
    action: "created",
    marketplace,
    listingId: id,
    target: String(data.name ?? data.title),
    note: status === "approved" ? "Auto-approved" : "Queued for review",
  });

  return { id, status };
}

export async function findOwnerRow(marketplace: Marketplace, id: string) {
  if (marketplace === "products") {
    const [row] = await db
      .select({ id: products.id, ownerId: products.sellerId, title: products.name, status: products.status })
      .from(products)
      .where(eq(products.id, id))
      .limit(1);
    return row ?? null;
  }
  if (marketplace === "food") {
    const [row] = await db
      .select({ id: foodListings.id, ownerId: foodListings.sellerId, title: foodListings.name, status: foodListings.status })
      .from(foodListings)
      .where(eq(foodListings.id, id))
      .limit(1);
    return row ?? null;
  }
  const [row] = await db
    .select({ id: services.id, ownerId: services.providerId, title: services.title, status: services.status })
    .from(services)
    .where(eq(services.id, id))
    .limit(1);
  return row ?? null;
}

export async function assertOwnership(
  marketplace: Marketplace,
  id: string,
  user: SessionUser,
) {
  const row = await findOwnerRow(marketplace, id);
  if (!row) throw new ApiError("Listing not found.", 404, { code: "NOT_FOUND" });
  if (row.ownerId !== user.id && user.role !== "admin") {
    throw new ApiError("You can only manage your own listings.", 403, { code: "FORBIDDEN" });
  }
  return row;
}

export async function updateListing(
  marketplace: Marketplace,
  id: string,
  data: Record<string, any>,
  user: SessionUser,
) {
  const row = await assertOwnership(marketplace, id, user);
  if (data.subcategoryId && data.subcategoryId !== row.id) {
    await assertSubcategory(marketplace, data.subcategoryId);
  }

  const now = new Date();
  if (marketplace === "products") {
    await db
      .update(products)
      .set({
        name: data.name,
        description: data.description,
        images: data.images,
        price: String(data.price),
        subcategoryId: data.subcategoryId,
        brand: data.brand || null,
        condition: data.condition,
        stock: data.stock,
        location: data.location,
        deliveryOptions: data.deliveryOptions,
        updatedAt: now,
      })
      .where(eq(products.id, id));
  } else if (marketplace === "food") {
    await db
      .update(foodListings)
      .set({
        name: data.name,
        description: data.description,
        images: data.images,
        price: String(data.price),
        subcategoryId: data.subcategoryId,
        ingredients: data.ingredients || null,
        prepTimeMinutes: data.prepTimeMinutes,
        availability: data.availability,
        shopName: data.shopName,
        location: data.location,
        deliveryOptions: data.deliveryOptions,
        isVeg: Boolean(data.isVeg),
        updatedAt: now,
      })
      .where(eq(foodListings.id, id));
  } else {
    await db
      .update(services)
      .set({
        title: data.title,
        description: data.description,
        providerName: data.providerName,
        subcategoryId: data.subcategoryId,
        portfolio: data.portfolio,
        price: String(data.price),
        pricingType: data.pricingType,
        location: data.location,
        availability: data.availability,
        deliveryOptions: data.deliveryOptions,
        experienceYears: data.experienceYears,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail || null,
        bookingDetails: data.bookingDetails || null,
        updatedAt: now,
      })
      .where(eq(services.id, id));
  }

  await logAction({
    adminId: user.id,
    adminName: user.name,
    action: "updated",
    marketplace,
    listingId: id,
    target: String(data.name ?? data.title ?? row.title),
  });

  return row;
}

export async function deleteListing(marketplace: Marketplace, id: string, user: SessionUser) {
  const row = await assertOwnership(marketplace, id, user);
  const table = TABLES[marketplace];
  await db.delete(reviews).where(and(eq(reviews.listingId, id), eq(reviews.marketplace, marketplace)));
  await db.delete(favorites).where(eq(favorites.listingId, id));
  await db.delete(orders).where(eq(orders.listingId, id));
  await db.delete(table).where(eq(table.id as any, id));
  await logAction({
    adminId: user.id,
    adminName: user.name,
    action: "deleted",
    marketplace,
    listingId: id,
    target: row.title,
  });
  return row;
}

export type ModerationAction =
  | "approve"
  | "reject"
  | "block"
  | "feature"
  | "unfeature"
  | "remove";

export async function moderateListing(
  marketplace: Marketplace,
  id: string,
  action: ModerationAction,
  admin: SessionUser,
  note?: string,
) {
  const row = await findOwnerRow(marketplace, id);
  if (!row) throw new ApiError("Listing not found.", 404, { code: "NOT_FOUND" });

  const table = TABLES[marketplace];

  if (action === "remove") {
    await db.delete(reviews).where(and(eq(reviews.listingId, id), eq(reviews.marketplace, marketplace)));
    await db.delete(favorites).where(eq(favorites.listingId, id));
    await db.delete(orders).where(eq(orders.listingId, id));
    await db.delete(table).where(eq(table.id as any, id));
  } else if (action === "feature" || action === "unfeature") {
    await db
      .update(table)
      .set({ isFeatured: action === "feature" } as any)
      .where(eq(table.id as any, id));
  } else {
    const status = action === "approve" ? "approved" : action === "reject" ? "rejected" : "blocked";
    await db
      .update(table)
      .set({
        status,
        rejectionReason: status === "approved" ? null : (note ?? "Violates ZUNAIS SHOP listing policy."),
        updatedAt: new Date(),
      } as any)
      .where(eq(table.id as any, id));
  }

  await logAction({
    adminId: admin.id,
    adminName: admin.name,
    action,
    marketplace,
    listingId: id,
    target: row.title,
    note,
  });

  return row;
}

export async function logAction(entry: {
  adminId?: string | null;
  adminName: string;
  action: string;
  marketplace: Marketplace;
  listingId?: string | null;
  target: string;
  note?: string | null;
}) {
  await db.insert(moderationLogs).values({
    adminId: entry.adminId ?? null,
    adminName: entry.adminName,
    action: entry.action,
    marketplace: entry.marketplace,
    listingId: entry.listingId ?? null,
    target: entry.target.slice(0, 200),
    note: entry.note ?? null,
  });
}

export async function assertAdmin(user: SessionUser | null): Promise<SessionUser> {
  if (!user) throw new ApiError("Sign in to continue.", 401, { code: "UNAUTHENTICATED" });
  if (user.role !== "admin") {
    throw new ApiError("Admin access only.", 403, { code: "FORBIDDEN" });
  }
  return user;
}

export async function assertUser(user: SessionUser | null): Promise<SessionUser> {
  if (!user) throw new ApiError("Sign in to continue.", 401, { code: "UNAUTHENTICATED" });
  return user;
}

export async function markSeller(userId: string) {
  const [user] = await db.select({ role: users.role }).from(users).where(eq(users.id, userId));
  if (user && user.role === "customer") {
    await db.update(users).set({ role: "seller", updatedAt: new Date() }).where(eq(users.id, userId));
  }
}
