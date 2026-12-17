import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { foodListings, products, services, users } from "@/db/schema";
import { queryListings } from "@/server/data";
import { getSessionUser } from "@/server/auth";
import { assertAdmin, errorResponse } from "@/server/listings-server";
import { isMarketplace } from "@/lib/marketplaces";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await assertAdmin(await getSessionUser());
    const url = new URL(request.url);
    const marketplace = url.searchParams.get("marketplace");

    if (isMarketplace(marketplace)) {
      const result = await queryListings({
        marketplace,
        q: url.searchParams.get("q") ?? undefined,
        status: url.searchParams.get("status") ?? undefined,
        subcategory: url.searchParams.get("sub") ?? undefined,
        sort: (url.searchParams.get("sort") as any) ?? "newest",
        page: Number(url.searchParams.get("page") ?? 1),
        perPage: Number(url.searchParams.get("per") ?? 24),
      });
      return Response.json({ ok: true, marketplace, ...result });
    }

    const term = url.searchParams.get("q")?.trim();
    const status = url.searchParams.get("status") ?? undefined;
    const search = term ? `%${term}%` : null;

    const [productRows, foodRows, serviceRows] = await Promise.all([
      db
        .select({
          id: products.id,
          title: products.name,
          price: products.price,
          status: products.status,
          createdAt: products.createdAt,
          views: products.views,
          ownerName: users.name,
          ownerEmail: users.email,
          rejectionReason: products.rejectionReason,
        })
        .from(products)
        .leftJoin(users, eq(users.id, products.sellerId))
        .where(
          sql`true
            ${status ? sql`and ${products.status} = ${status}` : sql``}
            ${search ? sql`and (${products.name} ilike ${search} or ${products.description} ilike ${search})` : sql``}`,
        )
        .orderBy(desc(products.createdAt))
        .limit(60),
      db
        .select({
          id: foodListings.id,
          title: foodListings.name,
          price: foodListings.price,
          status: foodListings.status,
          createdAt: foodListings.createdAt,
          views: foodListings.views,
          ownerName: users.name,
          ownerEmail: users.email,
          rejectionReason: foodListings.rejectionReason,
        })
        .from(foodListings)
        .leftJoin(users, eq(users.id, foodListings.sellerId))
        .where(
          sql`true
            ${status ? sql`and ${foodListings.status} = ${status}` : sql``}
            ${search ? sql`and (${foodListings.name} ilike ${search} or ${foodListings.description} ilike ${search})` : sql``}`,
        )
        .orderBy(desc(foodListings.createdAt))
        .limit(60),
      db
        .select({
          id: services.id,
          title: services.title,
          price: services.price,
          status: services.status,
          createdAt: services.createdAt,
          views: services.views,
          ownerName: users.name,
          ownerEmail: users.email,
          rejectionReason: services.rejectionReason,
        })
        .from(services)
        .leftJoin(users, eq(users.id, services.providerId))
        .where(
          sql`true
            ${status ? sql`and ${services.status} = ${status}` : sql``}
            ${search ? sql`and (${services.title} ilike ${search} or ${services.description} ilike ${search})` : sql``}`,
        )
        .orderBy(desc(services.createdAt))
        .limit(60),
    ]);

    const merged = [
      ...productRows.map((row) => ({ ...row, marketplace: "products" as const })),
      ...foodRows.map((row) => ({ ...row, marketplace: "food" as const })),
      ...serviceRows.map((row) => ({ ...row, marketplace: "services" as const })),
    ]
      .map((row) => ({
        ...row,
        price: Number(row.price),
        views: Number(row.views),
        ownerName: row.ownerName ?? "—",
        ownerEmail: row.ownerEmail ?? "—",
      }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return Response.json({ ok: true, items: merged, total: merged.length });
  } catch (error) {
    return errorResponse(error);
  }
}
