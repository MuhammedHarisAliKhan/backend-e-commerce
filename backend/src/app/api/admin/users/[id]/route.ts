import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { getSessionUser } from "@/server/auth";
import { ApiError, assertAdmin, errorResponse, logAction } from "@/server/listings-server";
import { isMarketplace } from "@/lib/marketplaces";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    const admin = await assertAdmin(await getSessionUser());
    const { id } = await context.params;

    if (id === admin.id) {
      throw new ApiError("You cannot change your own admin status.", 422);
    }

    const body = (await request.json()) as {
      isBlocked?: boolean;
      role?: string;
      marketplace?: string;
      note?: string;
    };

    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) throw new ApiError("Member not found.", 404);
    if (target.role === "admin" && body.isBlocked) {
      throw new ApiError("Admins cannot be blocked from this panel.", 403);
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    const actions: string[] = [];

    if (typeof body.isBlocked === "boolean") {
      updates.isBlocked = body.isBlocked;
      actions.push(body.isBlocked ? "member_blocked" : "member_unblocked");
      if (body.isBlocked) {
        await db.delete(sessions).where(eq(sessions.userId, id));
      }
    }

    if (body.role && ["customer", "seller", "admin"].includes(body.role)) {
      updates.role = body.role;
      actions.push(`role_${body.role}`);
    }

    await db.update(users).set(updates).where(eq(users.id, id));

    const marketplace = isMarketplace(body.marketplace) ? body.marketplace : "products";
    for (const action of actions) {
      await logAction({
        adminId: admin.id,
        adminName: admin.name,
        action,
        marketplace,
        target: `${target.name} (${target.email})`,
        note: body.note ?? null,
      });
    }

    const [updated] = await db.select().from(users).where(eq(users.id, id));
    return Response.json({
      ok: true,
      user: { ...updated, passwordHash: undefined },
      message: actions.length ? `Member updated: ${actions.join(", ")}` : "No changes requested.",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
