import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { getSessionUser } from "@/server/auth";
import { ApiError, errorResponse, logAction } from "@/server/listings-server";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

const STATUSES = ["pending", "confirmed", "in_progress", "completed", "cancelled"] as const;

export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) throw new ApiError("Sign in to manage this order.", 401, { code: "UNAUTHENTICATED" });

    const body = (await request.json()) as { status?: string };
    const status = body.status as (typeof STATUSES)[number] | undefined;
    if (!status || !STATUSES.includes(status)) {
      throw new ApiError("Unknown order status.", 422, { code: "VALIDATION_ERROR" });
    }

    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) throw new ApiError("Order not found.", 404, { code: "NOT_FOUND" });

    const isSeller = order.sellerId === user.id;
    const isBuyer = order.buyerId === user.id;
    if (!isSeller && !isBuyer && user.role !== "admin") {
      throw new ApiError("You cannot manage this order.", 403, { code: "FORBIDDEN" });
    }
    if (isBuyer && !isSeller && user.role !== "admin" && status !== "cancelled") {
      throw new ApiError("Buyers can only cancel an order.", 403, { code: "FORBIDDEN" });
    }

    await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id));

    if (status === "cancelled" && order.marketplace === "products") {
      await db
        .update(products)
        .set({ stock: sql`greatest(0, ${products.stock} + ${order.quantity})` })
        .where(eq(products.id, order.listingId));
    }

    await logAction({
      adminId: user.id,
      adminName: user.name,
      action: `order_${status}`,
      marketplace: order.marketplace,
      listingId: order.listingId,
      target: order.listingTitle,
    });

    return Response.json({ ok: true, id, status });
  } catch (error) {
    return errorResponse(error);
  }
}
