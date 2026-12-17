import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { foodListings, products, services, users } from "@/db/schema";
import { getSessionUser } from "@/server/auth";
import { assertAdmin, errorResponse } from "@/server/listings-server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await assertAdmin(await getSessionUser());
    const url = new URL(request.url);
    const term = url.searchParams.get("q")?.trim();
    const role = url.searchParams.get("role");
    const search = term ? `%${term}%` : null;

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        phone: users.phone,
        city: users.city,
        businessName: users.businessName,
        isBlocked: users.isBlocked,
        avatarColor: users.avatarColor,
        createdAt: users.createdAt,
        productCount: sql<number>`(select count(*)::int from products where products.seller_id = ${users.id})`,
        foodCount: sql<number>`(select count(*)::int from food_listings where food_listings.seller_id = ${users.id})`,
        serviceCount: sql<number>`(select count(*)::int from services where services.provider_id = ${users.id})`,
      })
      .from(users)
      .where(
        and(
          search
            ? or(ilike(users.name, search), ilike(users.email, search), ilike(users.businessName, search))
            : undefined,
          role && ["customer", "seller", "admin"].includes(role) ? eq(users.role, role as any) : undefined,
        ),
      )
      .orderBy(desc(users.createdAt))
      .limit(200);

    return Response.json({ ok: true, users: rows });
  } catch (error) {
    return errorResponse(error);
  }
}
