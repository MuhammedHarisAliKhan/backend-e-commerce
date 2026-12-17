import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ *
 * Enums
 * ------------------------------------------------------------------ */

export const marketplaceEnum = pgEnum("marketplace", ["products", "food", "services"]);
export const userRoleEnum = pgEnum("user_role", ["customer", "seller", "admin"]);
export const listingStatusEnum = pgEnum("listing_status", [
  "pending",
  "approved",
  "rejected",
  "blocked",
]);
export const productConditionEnum = pgEnum("product_condition", [
  "new",
  "like_new",
  "refurbished",
  "used",
]);
export const foodAvailabilityEnum = pgEnum("food_availability", [
  "available",
  "pre_order",
  "sold_out",
]);
export const pricingTypeEnum = pgEnum("pricing_type", [
  "fixed",
  "hourly",
  "starting_at",
  "custom_quote",
]);
export const orderTypeEnum = pgEnum("order_type", [
  "product_order",
  "food_order",
  "service_booking",
]);
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
]);

/* ------------------------------------------------------------------ *
 * Accounts + sessions
 * ------------------------------------------------------------------ */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 190 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    role: userRoleEnum("role").notNull().default("customer"),
    businessName: varchar("business_name", { length: 160 }),
    city: varchar("city", { length: 120 }),
    bio: text("bio"),
    avatarColor: varchar("avatar_color", { length: 16 }).notNull().default("#F2A93B"),
    isBlocked: boolean("is_blocked").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("users_email_idx").on(table.email)],
);

export const sessions = pgTable("sessions", {
  token: uuid("token").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ *
 * Categories (3 marketplaces) + subcategories
 * ------------------------------------------------------------------ */

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    marketplace: marketplaceEnum("marketplace").notNull(),
    name: varchar("name", { length: 80 }).notNull(),
    subtitle: varchar("subtitle", { length: 160 }).notNull(),
    description: text("description").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("categories_marketplace_idx").on(table.marketplace)],
);

export const subcategories = pgTable(
  "subcategories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    marketplace: marketplaceEnum("marketplace").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 140 }).notNull(),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("subcategories_slug_idx").on(table.slug)],
);

/* ------------------------------------------------------------------ *
 * Marketplace 1 — PRODUCTS (physical goods, no food/drink)
 * ------------------------------------------------------------------ */

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  marketplace: marketplaceEnum("marketplace").notNull().default("products"),
  sellerId: uuid("seller_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subcategoryId: uuid("subcategory_id").references(() => subcategories.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description").notNull(),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  brand: varchar("brand", { length: 120 }),
  condition: productConditionEnum("condition").notNull().default("new"),
  stock: integer("stock").notNull().default(1),
  location: varchar("location", { length: 160 }).notNull(),
  deliveryOptions: jsonb("delivery_options").$type<string[]>().notNull().default([]),
  status: listingStatusEnum("status").notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  isFeatured: boolean("is_featured").notNull().default(false),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ *
 * Marketplace 2 — FOOD (edible food + beverages only)
 * ------------------------------------------------------------------ */

export const foodListings = pgTable("food_listings", {
  id: uuid("id").primaryKey().defaultRandom(),
  marketplace: marketplaceEnum("marketplace").notNull().default("food"),
  sellerId: uuid("seller_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subcategoryId: uuid("subcategory_id").references(() => subcategories.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description").notNull(),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  ingredients: text("ingredients"),
  prepTimeMinutes: integer("prep_time_minutes").notNull().default(20),
  availability: foodAvailabilityEnum("availability").notNull().default("available"),
  shopName: varchar("shop_name", { length: 160 }).notNull(),
  location: varchar("location", { length: 160 }).notNull(),
  deliveryOptions: jsonb("delivery_options").$type<string[]>().notNull().default([]),
  isVeg: boolean("is_veg").notNull().default(false),
  status: listingStatusEnum("status").notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  isFeatured: boolean("is_featured").notNull().default(false),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ *
 * Marketplace 3 — SERVICES (real professionals only)
 * ------------------------------------------------------------------ */

export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  marketplace: marketplaceEnum("marketplace").notNull().default("services"),
  providerId: uuid("provider_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subcategoryId: uuid("subcategory_id").references(() => subcategories.id, {
    onDelete: "set null",
  }),
  title: varchar("title", { length: 160 }).notNull(),
  description: text("description").notNull(),
  providerName: varchar("provider_name", { length: 160 }).notNull(),
  portfolio: jsonb("portfolio").$type<string[]>().notNull().default([]),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  pricingType: pricingTypeEnum("pricing_type").notNull().default("fixed"),
  location: varchar("location", { length: 160 }).notNull(),
  availability: varchar("availability", { length: 160 }).notNull(),
  deliveryOptions: jsonb("delivery_options").$type<string[]>().notNull().default([]),
  experienceYears: integer("experience_years").notNull().default(1),
  contactPhone: varchar("contact_phone", { length: 40 }).notNull(),
  contactEmail: varchar("contact_email", { length: 190 }),
  bookingDetails: text("booking_details"),
  status: listingStatusEnum("status").notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  isFeatured: boolean("is_featured").notNull().default(false),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ *
 * Social proof, commerce and moderation
 * ------------------------------------------------------------------ */

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    marketplace: marketplaceEnum("marketplace").notNull(),
    listingId: uuid("listing_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("reviews_listing_user_idx").on(table.listingId, table.userId)],
);

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: orderTypeEnum("type").notNull(),
  marketplace: marketplaceEnum("marketplace").notNull(),
  listingId: uuid("listing_id").notNull(),
  listingTitle: varchar("listing_title", { length: 200 }).notNull(),
  buyerId: uuid("buyer_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sellerId: uuid("seller_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
  total: numeric("total", { precision: 12, scale: 2 }).notNull(),
  deliveryOption: varchar("delivery_option", { length: 60 }),
  contactName: varchar("contact_name", { length: 120 }).notNull(),
  contactPhone: varchar("contact_phone", { length: 40 }).notNull(),
  address: text("address"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  notes: text("notes"),
  status: orderStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const favorites = pgTable(
  "favorites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    marketplace: marketplaceEnum("marketplace").notNull(),
    listingId: uuid("listing_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("favorites_user_listing_idx").on(table.userId, table.listingId)],
);

export const moderationLogs = pgTable("moderation_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  adminId: uuid("admin_id").references(() => users.id, { onDelete: "set null" }),
  adminName: varchar("admin_name", { length: 120 }).notNull().default("system"),
  action: varchar("action", { length: 60 }).notNull(),
  marketplace: marketplaceEnum("marketplace").notNull(),
  listingId: uuid("listing_id"),
  target: varchar("target", { length: 200 }).notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Subcategory = typeof subcategories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type FoodListing = typeof foodListings.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Marketplace = "products" | "food" | "services";
