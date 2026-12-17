import { and, desc, eq, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { foodListings, orders, products, services, users } from "@/db/schema";
import { getSessionUser } from "@/server/auth";
import { ApiError, errorResponse, findOwnerRow, logAction } from "@/server/listings-server";
import { isMarketplace } from "@/lib/marketplaces";
import { orderSchema } from "@/server/validation";

export const dynamic = "force-dynamic";

const ORDER_TYPE = {
  products: "product_order",
  food: "food_order",
  services: "service_booking",
} as const;

const buyer = alias(users, "orders_buyer");
const seller = alias(users, "orders_seller");

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) throw new ApiError("Sign in to view your orders.", 401, { code: "UNAUTHENTICATED" });

    const url = new URL(request.url);
    const scope = url.searchParams.get("scope") ?? "all";
    const marketplace = url.searchParams.get("marketplace");

    const conditions = [
      scope === "buying" ? eq(orders.buyerId, user.id) : undefined,
      scope === "selling" ? eq(orders.sellerId, user.id) : undefined,
      scope === "all" ? or(eq(orders.buyerId, user.id), eq(orders.sellerId, user.id)) : undefined,
      isMarketplace(marketplace) ? eq(orders.marketplace, marketplace) : undefined,
    ].filter(Boolean);

    const rows = await db
      .select({
        id: orders.id,
        type: orders.type,
        marketplace: orders.marketplace,
        listingId: orders.listingId,
        listingTitle: orders.listingTitle,
        buyerId: orders.buyerId,
        sellerId: orders.sellerId,
        quantity: orders.quantity,
        unitPrice: orders.unitPrice,
        total: orders.total,
        deliveryOption: orders.deliveryOption,
        contactName: orders.contactName,
        contactPhone: orders.contactPhone,
        address: orders.address,
        scheduledAt: orders.scheduledAt,
        notes: orders.notes,
        status: orders.status,
        createdAt: orders.createdAt,
        buyerName: buyer.name,
        sellerName: seller.name,
        sellerBusiness: seller.businessName,
        sellerPhone: seller.phone,
      })
      .from(orders)
      .leftJoin(buyer, eq(buyer.id, orders.buyerId))
      .leftJoin(seller, eq(seller.id, orders.sellerId))
      .where(and(...conditions))
      .orderBy(desc(orders.createdAt))
      .limit(200);

    return Response.json({
      ok: true,
      orders: rows.map((row) => ({
        ...row,
        unitPrice: Number(row.unitPrice),
        total: Number(row.total),
        buyerName: row.buyerName ?? "Member",
        sellerName: row.sellerName ?? "Seller",
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) throw new ApiError("Sign in to place an order or booking.", 401, { code: "UNAUTHENTICATED" });

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Please complete the booking form.", 422, {
        code: "VALIDATION_ERROR",
      });
    }

    const {
      marketplace,
      listingId,
      quantity,
      deliveryOption,
      contactName,
      contactPhone,
      address,
      scheduledAt,
      notes,
    } = parsed.data;

    const listing = await findOwnerRow(marketplace, listingId);
    if (!listing) throw new ApiError("Listing not found.", 404, { code: "NOT_FOUND" });
    if (listing.status !== "approved") {
      throw new ApiError("This listing is not accepting orders right now.", 422);
    }
    if (listing.ownerId === user.id) {
      throw new ApiError("You cannot order from your own listing.", 422, { code: "SELF_ORDER" });
    }

    const isService = marketplace === "services";
    const qty = isService ? 1 : Math.max(1, quantity);

    let unitPrice = 0;
    if (marketplace === "products") {
      const [row] = await db
        .select({ price: products.price, stock: products.stock })
        .from(products)
        .where(eq(products.id, listingId));
      unitPrice = Number(row?.price ?? 0);
      if ((row?.stock ?? 0) < qty) {
        throw new ApiError(`Only ${row?.stock ?? 0} unit(s) left in stock.`, 409, {
          code: "OUT_OF_STOCK",
        });
      }
    } else if (marketplace === "food") {
      const [row] = await db
        .select({ price: foodListings.price, availability: foodListings.availability })
        .from(foodListings)
        .where(eq(foodListings.id, listingId));
      unitPrice = Number(row?.price ?? 0);
      if (row?.availability === "sold_out") {
        throw new ApiError("This dish is sold out right now.", 409, { code: "SOLD_OUT" });
      }
    } else {
      const [row] = await db.select({ price: services.price }).from(services).where(eq(services.id, listingId));
      unitPrice = Number(row?.price ?? 0);
    }

    const total = Number((unitPrice * qty).toFixed(2));

    const [created] = await db
      .insert(orders)
      .values({
        type: ORDER_TYPE[marketplace],
        marketplace,
        listingId,
        listingTitle: listing.title,
        buyerId: user.id,
        sellerId: listing.ownerId,
        quantity: qty,
        unitPrice: String(unitPrice),
        total: String(total),
        deliveryOption: deliveryOption || null,
        contactName,
        contactPhone,
        address: address || null,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        notes: notes || null,
        status: "pending",
      })
      .returning({ id: orders.id });

    if (marketplace === "products") {
      await db
        .update(products)
        .set({ stock: sql`greatest(0, ${products.stock} - ${qty})` })
        .where(eq(products.id, listingId));
    }

    await logAction({
      adminId: user.id,
      adminName: user.name,
      action: "order_created",
      marketplace,
      listingId,
      target: listing.title,
      note: `${qty} × ${total.toFixed(2)} USD`,
    });

    return Response.json(
      {
        ok: true,
        orderId: created.id,
        total,
        message: isService
          ? "Booking request sent to the provider. They will confirm shortly."
          : "Order placed. The seller has been notified.",
      },
      { status: 201 },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
