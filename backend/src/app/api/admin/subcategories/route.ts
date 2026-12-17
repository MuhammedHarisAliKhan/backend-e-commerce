import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, subcategories } from "@/db/schema";
import { getSessionUser } from "@/server/auth";
import { ApiError, assertAdmin, errorResponse, logAction } from "@/server/listings-server";
import { MARKETPLACES, slugify } from "@/lib/marketplaces";
import { subcategorySchema } from "@/server/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await assertAdmin(await getSessionUser());
    const rows = await db
      .select()
      .from(subcategories)
      .orderBy(subcategories.marketplace, asc(subcategories.sortOrder), asc(subcategories.name));
    return Response.json({ ok: true, subcategories: rows });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await assertAdmin(await getSessionUser());
    const body = await request.json();
    const parsed = subcategorySchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid subcategory.", 422, {
        code: "VALIDATION_ERROR",
      });
    }

    const { marketplace, name, description, sortOrder, isActive } = parsed.data;
    const slug = `${marketplace}-${slugify(name)}`;

    const [existing] = await db.select({ id: subcategories.id }).from(subcategories).where(eq(subcategories.slug, slug));
    if (existing) {
      throw new ApiError(`"${name}" already exists under ${MARKETPLACES[marketplace].title}.`, 409);
    }

    const [category] = await db.select().from(categories).where(eq(categories.marketplace, marketplace));
    if (!category) throw new ApiError("Parent category is missing. Run the database seed.", 500);

    const [created] = await db
      .insert(subcategories)
      .values({
        marketplace,
        categoryId: category.id,
        name,
        slug,
        description: description || null,
        sortOrder,
        isActive,
      })
      .returning();

    await logAction({
      adminId: admin.id,
      adminName: admin.name,
      action: "subcategory_created",
      marketplace,
      target: name,
    });

    return Response.json({ ok: true, subcategory: created }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
