import { eq } from "drizzle-orm";
import { db } from "@/db";
import { subcategories } from "@/db/schema";
import { getSessionUser } from "@/server/auth";
import { ApiError, assertAdmin, errorResponse, logAction } from "@/server/listings-server";
import { slugify } from "@/lib/marketplaces";
import { subcategorySchema } from "@/server/validation";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    const admin = await assertAdmin(await getSessionUser());
    const { id } = await context.params;
    const body = await request.json();
    const parsed = subcategorySchema.partial().safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid subcategory update.", 422);
    }

    const [existing] = await db.select().from(subcategories).where(eq(subcategories.id, id)).limit(1);
    if (!existing) throw new ApiError("Subcategory not found.", 404);

    const data = parsed.data;
    if (data.marketplace && data.marketplace !== existing.marketplace) {
      throw new ApiError(
        "A subcategory cannot move to another marketplace. Delete it and create a new one.",
        422,
        { code: "CATEGORY_MISMATCH" },
      );
    }

    const nextName = data.name?.trim() ?? existing.name;
    const nextSlug = `${existing.marketplace}-${slugify(nextName)}`;

    await db
      .update(subcategories)
      .set({
        name: nextName,
        slug: nextSlug,
        description: data.description !== undefined ? data.description || null : existing.description,
        sortOrder: data.sortOrder ?? existing.sortOrder,
        isActive: data.isActive ?? existing.isActive,
      })
      .where(eq(subcategories.id, id));

    await logAction({
      adminId: admin.id,
      adminName: admin.name,
      action: "subcategory_updated",
      marketplace: existing.marketplace,
      target: nextName,
    });

    const [updated] = await db.select().from(subcategories).where(eq(subcategories.id, id));
    return Response.json({ ok: true, subcategory: updated });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const admin = await assertAdmin(await getSessionUser());
    const { id } = await context.params;

    const [existing] = await db.select().from(subcategories).where(eq(subcategories.id, id)).limit(1);
    if (!existing) throw new ApiError("Subcategory not found.", 404);

    await db.delete(subcategories).where(eq(subcategories.id, id));

    await logAction({
      adminId: admin.id,
      adminName: admin.name,
      action: "subcategory_deleted",
      marketplace: existing.marketplace,
      target: existing.name,
    });

    return Response.json({ ok: true, id, message: `"${existing.name}" deleted.` });
  } catch (error) {
    return errorResponse(error);
  }
}
