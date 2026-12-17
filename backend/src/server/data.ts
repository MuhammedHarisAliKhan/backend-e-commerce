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
} from "@/db/schema";
import { MARKETPLACES, type Marketplace } from "@/lib/marketplaces";

export type ListingOwner = {
  id: string;
  name: string;
  email?: string;
  phone?: string | null;
  businessName?: string | null;
  city?: string | null;
  role?: string;
  avatarColor?: string;
  joinedAt?: Date;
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
  owner: ListingOwner;
  rating: number;
  reviewCount: number;
  extras: Record<string, string | number | boolean | string[] | null>;
};

export type ListingQuery = {
  marketplace: Marketplace;
  q?: string;
  subcategory?: string;
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "popular" | "rating";
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  delivery?: string;
  condition?: string;
  availability?: string;
  pricingType?: string;
  status?: string;
  sellerId?: string;
  featuredOnly?: boolean;
  ids?: string[];
  page?: number;
  perPage?: number;
};

const SORTS: Record<string, (alias: { createdAt: any; price: any; views: any }) => any> = {
  newest: (a) => desc(a.createdAt),
  oldest: (a) => sql`${a.createdAt} asc`,
  price_asc: (a) => sql`${a.price} asc`,
  price_desc: (a) => desc(a.price),
  popular: (a) => desc(a.views),
  rating: (a) => desc(a.views),
};

export async function ratingMap(listingIds: string[]): Promise<Record<string, { avg: number; count: number }>> {
  if (listingIds.length === 0) return {};
  const rows = await db
    .select({
      listingId: reviews.listingId,
      avg: sql<number>`avg(${reviews.rating})`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviews)
    .where(inArray(reviews.listingId, listingIds))
    .groupBy(reviews.listingId);

  const map: Record<string, { avg: number; count: number }> = {};
  for (const row of rows) {
    map[row.listingId] = { avg: Number(row.avg) || 0, count: Number(row.count) || 0 };
  }
  return map;
}

function ownerOf(row: Record<string, any>, withContact = false): ListingOwner {
  const base: ListingOwner = {
    id: row.owner_id,
    name: row.owner_name ?? "ZUNAIS member",
    city: row.owner_city ?? null,
    businessName: row.owner_business ?? null,
    avatarColor: row.owner_color ?? "#F2A93B",
  };
  if (withContact) {
    base.email = row.owner_email ?? undefined;
    base.phone = row.owner_phone ?? null;
    base.role = row.owner_role ?? "seller";
    base.joinedAt = row.owner_joined ? new Date(row.owner_joined) : undefined;
  }
  return base;
}

export async function queryListings(opts: ListingQuery): Promise<{
  items: NormalizedListing[];
  total: number;
  page: number;
  pages: number;
}> {
  const perPage = Math.min(Math.max(opts.perPage ?? 12, 1), 48);
  const page = Math.max(opts.page ?? 1, 1);
  const offset = (page - 1) * perPage;
  const searchTerm = opts.q?.trim() ? `%${opts.q.trim()}%` : null;
  const locationTerm = opts.location?.trim() ? `%${opts.location.trim()}%` : null;
  const deliveryTerm = opts.delivery ? `%"${opts.delivery}"%` : null;

  let rows: Record<string, any>[] = [];
  let total = 0;

  const skipStatus = opts.status === "all";

  if (opts.marketplace === "products") {
    const conditions = [
      skipStatus
        ? undefined
        : opts.status
          ? eq(products.status, opts.status as any)
          : eq(products.status, "approved"),
      opts.sellerId ? eq(products.sellerId, opts.sellerId) : undefined,
      opts.subcategory ? eq(products.subcategoryId, opts.subcategory) : undefined,
      opts.featuredOnly ? eq(products.isFeatured, true) : undefined,
      opts.ids ? inArray(products.id, opts.ids) : undefined,
      searchTerm
        ? or(
            ilike(products.name, searchTerm),
            ilike(products.description, searchTerm),
            ilike(products.brand, searchTerm),
            ilike(products.location, searchTerm),
          )
        : undefined,
      locationTerm ? ilike(products.location, locationTerm) : undefined,
      deliveryTerm ? sql`${products.deliveryOptions}::text like ${deliveryTerm}` : undefined,
      opts.condition ? eq(products.condition, opts.condition as any) : undefined,
      typeof opts.minPrice === "number" ? sql`${products.price} >= ${opts.minPrice}` : undefined,
      typeof opts.maxPrice === "number" ? sql`${products.price} <= ${opts.maxPrice}` : undefined,
    ].filter(Boolean) as any[];

    const where = and(...conditions);
    const select = {
      id: products.id,
      title: products.name,
      description: products.description,
      images: products.images,
      price: products.price,
      location: products.location,
      status: products.status,
      isFeatured: products.isFeatured,
      views: products.views,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
      rejectionReason: products.rejectionReason,
      sub_id: subcategories.id,
      sub_name: subcategories.name,
      sub_slug: subcategories.slug,
      owner_id: users.id,
      owner_name: users.name,
      owner_city: users.city,
      owner_business: users.businessName,
      owner_color: users.avatarColor,
      owner_email: users.email,
      owner_phone: users.phone,
      owner_role: users.role,
      owner_joined: users.createdAt,
      brand: products.brand,
      condition: products.condition,
      stock: products.stock,
      deliveryOptions: products.deliveryOptions,
    };

    rows = await db
      .select(select)
      .from(products)
      .leftJoin(users, eq(users.id, products.sellerId))
      .leftJoin(subcategories, eq(subcategories.id, products.subcategoryId))
      .where(where)
      .orderBy(SORTS[opts.sort ?? "newest"]({ createdAt: products.createdAt, price: products.price, views: products.views }))
      .limit(perPage)
      .offset(offset);

    const [countRow] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(products)
      .leftJoin(subcategories, eq(subcategories.id, products.subcategoryId))
      .where(where);
    total = Number(countRow?.total ?? 0);
  } else if (opts.marketplace === "food") {
    const conditions = [
      skipStatus
        ? undefined
        : opts.status
          ? eq(foodListings.status, opts.status as any)
          : eq(foodListings.status, "approved"),
      opts.sellerId ? eq(foodListings.sellerId, opts.sellerId) : undefined,
      opts.subcategory ? eq(foodListings.subcategoryId, opts.subcategory) : undefined,
      opts.featuredOnly ? eq(foodListings.isFeatured, true) : undefined,
      opts.ids ? inArray(foodListings.id, opts.ids) : undefined,
      searchTerm
        ? or(
            ilike(foodListings.name, searchTerm),
            ilike(foodListings.description, searchTerm),
            ilike(foodListings.shopName, searchTerm),
            ilike(foodListings.ingredients, searchTerm),
            ilike(foodListings.location, searchTerm),
          )
        : undefined,
      locationTerm ? ilike(foodListings.location, locationTerm) : undefined,
      deliveryTerm ? sql`${foodListings.deliveryOptions}::text like ${deliveryTerm}` : undefined,
      opts.availability ? eq(foodListings.availability, opts.availability as any) : undefined,
      typeof opts.minPrice === "number" ? sql`${foodListings.price} >= ${opts.minPrice}` : undefined,
      typeof opts.maxPrice === "number" ? sql`${foodListings.price} <= ${opts.maxPrice}` : undefined,
    ].filter(Boolean) as any[];

    const where = and(...conditions);
    rows = await db
      .select({
        id: foodListings.id,
        title: foodListings.name,
        description: foodListings.description,
        images: foodListings.images,
        price: foodListings.price,
        location: foodListings.location,
        status: foodListings.status,
        isFeatured: foodListings.isFeatured,
        views: foodListings.views,
        createdAt: foodListings.createdAt,
        updatedAt: foodListings.updatedAt,
        rejectionReason: foodListings.rejectionReason,
        sub_id: subcategories.id,
        sub_name: subcategories.name,
        sub_slug: subcategories.slug,
        owner_id: users.id,
        owner_name: users.name,
        owner_city: users.city,
        owner_business: users.businessName,
        owner_color: users.avatarColor,
        owner_email: users.email,
        owner_phone: users.phone,
        owner_role: users.role,
        owner_joined: users.createdAt,
        shopName: foodListings.shopName,
        ingredients: foodListings.ingredients,
        prepTimeMinutes: foodListings.prepTimeMinutes,
        availability: foodListings.availability,
        isVeg: foodListings.isVeg,
        deliveryOptions: foodListings.deliveryOptions,
      })
      .from(foodListings)
      .leftJoin(users, eq(users.id, foodListings.sellerId))
      .leftJoin(subcategories, eq(subcategories.id, foodListings.subcategoryId))
      .where(where)
      .orderBy(
        SORTS[opts.sort ?? "newest"]({
          createdAt: foodListings.createdAt,
          price: foodListings.price,
          views: foodListings.views,
        }),
      )
      .limit(perPage)
      .offset(offset);

    const [countRow] = await db.select({ total: sql<number>`count(*)::int` }).from(foodListings).where(where);
    total = Number(countRow?.total ?? 0);
  } else {
    const conditions = [
      skipStatus
        ? undefined
        : opts.status
          ? eq(services.status, opts.status as any)
          : eq(services.status, "approved"),
      opts.sellerId ? eq(services.providerId, opts.sellerId) : undefined,
      opts.subcategory ? eq(services.subcategoryId, opts.subcategory) : undefined,
      opts.featuredOnly ? eq(services.isFeatured, true) : undefined,
      opts.ids ? inArray(services.id, opts.ids) : undefined,
      searchTerm
        ? or(
            ilike(services.title, searchTerm),
            ilike(services.description, searchTerm),
            ilike(services.providerName, searchTerm),
            ilike(services.location, searchTerm),
            ilike(services.availability, searchTerm),
          )
        : undefined,
      locationTerm ? ilike(services.location, locationTerm) : undefined,
      deliveryTerm ? sql`${services.deliveryOptions}::text like ${deliveryTerm}` : undefined,
      opts.pricingType ? eq(services.pricingType, opts.pricingType as any) : undefined,
      typeof opts.minPrice === "number" ? sql`${services.price} >= ${opts.minPrice}` : undefined,
      typeof opts.maxPrice === "number" ? sql`${services.price} <= ${opts.maxPrice}` : undefined,
    ].filter(Boolean) as any[];

    const where = and(...conditions);
    rows = await db
      .select({
        id: services.id,
        title: services.title,
        description: services.description,
        images: services.portfolio,
        price: services.price,
        location: services.location,
        status: services.status,
        isFeatured: services.isFeatured,
        views: services.views,
        createdAt: services.createdAt,
        updatedAt: services.updatedAt,
        rejectionReason: services.rejectionReason,
        sub_id: subcategories.id,
        sub_name: subcategories.name,
        sub_slug: subcategories.slug,
        owner_id: users.id,
        owner_name: users.name,
        owner_city: users.city,
        owner_business: users.businessName,
        owner_color: users.avatarColor,
        owner_email: users.email,
        owner_phone: users.phone,
        owner_role: users.role,
        owner_joined: users.createdAt,
        providerName: services.providerName,
        pricingType: services.pricingType,
        experienceYears: services.experienceYears,
        availability: services.availability,
        contactPhone: services.contactPhone,
        contactEmail: services.contactEmail,
        bookingDetails: services.bookingDetails,
        deliveryOptions: services.deliveryOptions,
      })
      .from(services)
      .leftJoin(users, eq(users.id, services.providerId))
      .leftJoin(subcategories, eq(subcategories.id, services.subcategoryId))
      .where(where)
      .orderBy(
        SORTS[opts.sort ?? "newest"]({
          createdAt: services.createdAt,
          price: services.price,
          views: services.views,
        }),
      )
      .limit(perPage)
      .offset(offset);

    const [countRow] = await db.select({ total: sql<number>`count(*)::int` }).from(services).where(where);
    total = Number(countRow?.total ?? 0);
  }

  const ids = rows.map((row) => row.id as string);
  const ratings = await ratingMap(ids);

  const items: NormalizedListing[] = rows.map((row) => {
    const extras: NormalizedListing["extras"] = {};
    for (const key of [
      "brand",
      "condition",
      "stock",
      "shopName",
      "ingredients",
      "prepTimeMinutes",
      "availability",
      "isVeg",
      "providerName",
      "pricingType",
      "experienceYears",
      "contactPhone",
      "contactEmail",
      "bookingDetails",
    ]) {
      if (row[key] !== undefined) extras[key] = row[key];
    }
    extras.deliveryOptions = (row.deliveryOptions ?? []) as string[];

    return {
      id: row.id,
      marketplace: opts.marketplace,
      title: row.title,
      description: row.description,
      images: (row.images ?? []) as string[],
      price: Number(row.price),
      location: row.location,
      status: row.status,
      isFeatured: Boolean(row.isFeatured),
      views: Number(row.views ?? 0),
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
      rejectionReason: row.rejectionReason ?? null,
      subcategory: row.sub_id ? { id: row.sub_id, name: row.sub_name, slug: row.sub_slug } : null,
      owner: ownerOf(row, true),
      rating: ratings[row.id]?.avg ?? 0,
      reviewCount: ratings[row.id]?.count ?? 0,
      extras,
    };
  });

  return { items, total, page, pages: Math.max(Math.ceil(total / perPage), 1) };
}

export async function getListing(
  marketplace: Marketplace,
  id: string,
  options: { anyStatus?: boolean } = {},
): Promise<NormalizedListing | null> {
  const { items } = await queryListings({
    marketplace,
    ids: [id],
    status: options.anyStatus ? "all" : "approved",
    perPage: 1,
  });
  return items[0] ?? null;
}

export async function bumpViews(marketplace: Marketplace, id: string) {
  const table = marketplace === "products" ? products : marketplace === "food" ? foodListings : services;
  await db.update(table).set({ views: sql`${table.views} + 1` }).where(eq(table.id, id));
}

export async function listSubcategories(marketplace?: Marketplace, onlyActive = true) {
  const rows = await db
    .select()
    .from(subcategories)
    .where(
      and(
        marketplace ? eq(subcategories.marketplace, marketplace) : undefined,
        onlyActive ? eq(subcategories.isActive, true) : undefined,
      ),
    )
    .orderBy(subcategories.marketplace, subcategories.sortOrder, subcategories.name);
  return rows;
}

export async function listCategories() {
  return db.select().from(categories);
}

export async function listingCountsBySubcategory(marketplace: Marketplace) {
  const table =
    marketplace === "products" ? products : marketplace === "food" ? foodListings : services;
  const rows = await db
    .select({ id: table.subcategoryId, total: sql<number>`count(*)::int` })
    .from(table)
    .where(eq(table.status, "approved"))
    .groupBy(table.subcategoryId);
  const map: Record<string, number> = {};
  for (const row of rows) if (row.id) map[row.id] = Number(row.total);
  return map;
}

export async function listReviews(marketplace: Marketplace, listingId: string) {
  const rows = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      authorName: reviews.authorName,
      userId: reviews.userId,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .where(and(eq(reviews.listingId, listingId), eq(reviews.marketplace, marketplace)))
    .orderBy(desc(reviews.createdAt))
    .limit(40);
  return rows;
}

export type AdminOverview = {
  totals: {
    products: number;
    food: number;
    services: number;
    pending: number;
    blocked: number;
    users: number;
    sellers: number;
    orders: number;
    revenue: number;
    reviews: number;
  };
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
    createdAt: Date;
  }[];
  topListings: { id: string; title: string; marketplace: Marketplace; views: number; price: number }[];
};

export async function adminOverview(): Promise<AdminOverview> {
  const [productRows, foodRows, serviceRows] = await Promise.all([
    db
      .select({
        status: products.status,
        featured: products.isFeatured,
        total: sql<number>`count(*)::int`,
        distinctSellers: sql<number>`count(distinct ${products.sellerId})::int`,
      })
      .from(products)
      .groupBy(products.status, products.isFeatured),
    db
      .select({
        status: foodListings.status,
        featured: foodListings.isFeatured,
        total: sql<number>`count(*)::int`,
        distinctSellers: sql<number>`count(distinct ${foodListings.sellerId})::int`,
      })
      .from(foodListings)
      .groupBy(foodListings.status, foodListings.isFeatured),
    db
      .select({
        status: services.status,
        featured: services.isFeatured,
        total: sql<number>`count(*)::int`,
        distinctSellers: sql<number>`count(distinct ${services.providerId})::int`,
      })
      .from(services)
      .groupBy(services.status, services.isFeatured),
  ]);

  const shape = (rows: typeof productRows) => {
    const base = {
      approved: 0,
      pending: 0,
      rejected: 0,
      blocked: 0,
      featured: 0,
      sellers: 0,
    };
    for (const row of rows) {
      if (row.status === "approved") base.approved += Number(row.total);
      if (row.status === "pending") base.pending += Number(row.total);
      if (row.status === "rejected") base.rejected += Number(row.total);
      if (row.status === "blocked") base.blocked += Number(row.total);
      if (row.featured && row.status === "approved") base.featured += Number(row.total);
      base.sellers = Math.max(base.sellers, Number(row.distinctSellers));
    }
    return base;
  };

  const [orderAgg] = await db
    .select({
      total: sql<number>`coalesce(sum(${orders.total}), 0)::float`,
      count: sql<number>`count(*)::int`,
    })
    .from(orders);

  const ordersByMarket = await db
    .select({
      marketplace: orders.marketplace,
      total: sql<number>`coalesce(sum(${orders.total}), 0)::float`,
      count: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(sql`${orders.status} <> 'cancelled'`)
    .groupBy(orders.marketplace);

  const ratingsByMarket = await db
    .select({
      marketplace: reviews.marketplace,
      avg: sql<number>`coalesce(avg(${reviews.rating}), 0)::float`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviews)
    .groupBy(reviews.marketplace);

  const [userAgg] = await db
    .select({
      total: sql<number>`count(*)::int`,
      sellers: sql<number>`count(*) filter (where ${users.role} <> 'customer')::int`,
    })
    .from(users);

  const [reviewAgg] = await db.select({ total: sql<number>`count(*)::int` }).from(reviews);

  const pendingAgg =
    shape(productRows).pending + shape(foodRows).pending + shape(serviceRows).pending;
  const blockedAgg =
    shape(productRows).blocked + shape(foodRows).blocked + shape(serviceRows).blocked;

  const byMarketplace = (["products", "food", "services"] as Marketplace[]).map((marketplace) => {
    const shaped = shape(
      marketplace === "products" ? productRows : marketplace === "food" ? foodRows : serviceRows,
    );
    const order = ordersByMarket.find((row) => row.marketplace === marketplace);
    const rating = ratingsByMarket.find((row) => row.marketplace === marketplace);
    return {
      marketplace,
      label: MARKETPLACES[marketplace].name,
      ...shaped,
      revenue: Number(order?.total ?? 0),
      orders: Number(order?.count ?? 0),
      avgRating: Number(rating?.avg ?? 0),
    };
  });

  const [topProducts, topFood, topServices] = await Promise.all([
    db
      .select({ id: products.id, title: products.name, views: products.views, price: products.price })
      .from(products)
      .where(eq(products.status, "approved"))
      .orderBy(desc(products.views))
      .limit(3),
    db
      .select({ id: foodListings.id, title: foodListings.name, views: foodListings.views, price: foodListings.price })
      .from(foodListings)
      .where(eq(foodListings.status, "approved"))
      .orderBy(desc(foodListings.views))
      .limit(3),
    db
      .select({ id: services.id, title: services.title, views: services.views, price: services.price })
      .from(services)
      .where(eq(services.status, "approved"))
      .orderBy(desc(services.views))
      .limit(3),
  ]);

  const logs = await db
    .select()
    .from(moderationLogs)
    .orderBy(desc(moderationLogs.createdAt))
    .limit(12);

  return {
    totals: {
      products: shape(productRows).approved,
      food: shape(foodRows).approved,
      services: shape(serviceRows).approved,
      pending: pendingAgg,
      blocked: blockedAgg,
      users: Number(userAgg?.total ?? 0),
      sellers: Number(userAgg?.sellers ?? 0),
      orders: Number(orderAgg?.count ?? 0),
      revenue: Number(orderAgg?.total ?? 0),
      reviews: Number(reviewAgg?.total ?? 0),
    },
    byMarketplace,
    recentLogs: logs.map((log) => ({
      id: log.id,
      action: log.action,
      marketplace: log.marketplace,
      target: log.target,
      note: log.note,
      adminName: log.adminName,
      createdAt: log.createdAt,
    })),
    topListings: [
      ...topProducts.map((row) => ({ ...row, marketplace: "products" as Marketplace, views: Number(row.views), price: Number(row.price) })),
      ...topFood.map((row) => ({ ...row, marketplace: "food" as Marketplace, views: Number(row.views), price: Number(row.price) })),
      ...topServices.map((row) => ({ ...row, marketplace: "services" as Marketplace, views: Number(row.views), price: Number(row.price) })),
    ]
      .sort((a, b) => b.views - a.views)
      .slice(0, 6),
  };
}

export async function siteStats() {
  const [p] = await db.select({ total: sql<number>`count(*)::int` }).from(products).where(eq(products.status, "approved"));
  const [f] = await db.select({ total: sql<number>`count(*)::int` }).from(foodListings).where(eq(foodListings.status, "approved"));
  const [s] = await db.select({ total: sql<number>`count(*)::int` }).from(services).where(eq(services.status, "approved"));
  const [u] = await db.select({ total: sql<number>`count(*)::int` }).from(users);
  const [o] = await db.select({ total: sql<number>`count(*)::int` }).from(orders);
  return {
    products: Number(p?.total ?? 0),
    food: Number(f?.total ?? 0),
    services: Number(s?.total ?? 0),
    members: Number(u?.total ?? 0),
    orders: Number(o?.total ?? 0),
  };
}

export async function tickerItems(): Promise<{ marketplace: Marketplace; title: string; price: number; when: Date; kind: string }[]> {
  const [latestProducts, latestFood, latestServices, latestOrders] = await Promise.all([
    db
      .select({ title: products.name, price: products.price, when: products.createdAt })
      .from(products)
      .where(eq(products.status, "approved"))
      .orderBy(desc(products.createdAt))
      .limit(5),
    db
      .select({ title: foodListings.name, price: foodListings.price, when: foodListings.createdAt })
      .from(foodListings)
      .where(eq(foodListings.status, "approved"))
      .orderBy(desc(foodListings.createdAt))
      .limit(5),
    db
      .select({ title: services.title, price: services.price, when: services.createdAt })
      .from(services)
      .where(eq(services.status, "approved"))
      .orderBy(desc(services.createdAt))
      .limit(5),
    db
      .select({
        title: orders.listingTitle,
        price: orders.total,
        when: orders.createdAt,
        marketplace: orders.marketplace,
      })
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(5),
  ]);

  const items: { marketplace: Marketplace; title: string; price: number; when: Date; kind: string }[] = [
    ...latestProducts.map((row) => ({ marketplace: "products" as Marketplace, title: row.title, price: Number(row.price), when: row.when, kind: "listed" })),
    ...latestFood.map((row) => ({ marketplace: "food" as Marketplace, title: row.title, price: Number(row.price), when: row.when, kind: "on the menu" })),
    ...latestServices.map((row) => ({ marketplace: "services" as Marketplace, title: row.title, price: Number(row.price), when: row.when, kind: "available for hire" })),
    ...latestOrders.map((row) => ({ marketplace: row.marketplace, title: row.title, price: Number(row.price), when: row.when, kind: "booked" })),
  ];

  return items.sort((a, b) => b.when.getTime() - a.when.getTime()).slice(0, 12);
}
