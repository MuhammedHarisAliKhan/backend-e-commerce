import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword, pickAvatarColor } from "@/server/auth";
import { flattenZodError, registerSchema } from "@/server/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Please fix the highlighted fields.",
        fields: flattenZodError(parsed.error),
      },
      { status: 422 },
    );
  }

  const { name, email, password, phone, city, businessName, accountType } = parsed.data;

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (existing) {
    return Response.json(
      { ok: false, message: "An account with this email already exists.", fields: { email: "Already registered." } },
      { status: 409 },
    );
  }

  const [created] = await db
    .insert(users)
    .values({
      email,
      name,
      passwordHash: hashPassword(password),
      phone: phone || null,
      city: city || null,
      businessName: businessName || null,
      role: accountType,
      avatarColor: pickAvatarColor(email),
    })
    .returning({ id: users.id, name: users.name, email: users.email, role: users.role });

  await createSession(created.id);

  return Response.json(
    {
      ok: true,
      user: { id: created.id, name: created.name, email: created.email, role: created.role },
    },
    { status: 201 },
  );
}
