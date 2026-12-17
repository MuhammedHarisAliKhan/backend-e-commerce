import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, verifyPassword } from "@/server/auth";
import { flattenZodError, loginSchema } from "@/server/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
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

  const { email, password } = parsed.data;
  const [user] = await db.select().from(users).where(eq(users.email, email));

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return Response.json(
      { ok: false, message: "Incorrect email or password." },
      { status: 401 },
    );
  }

  if (user.isBlocked) {
    return Response.json(
      { ok: false, message: "This account has been blocked by the ZUNAIS SHOP moderation team." },
      { status: 403 },
    );
  }

  await createSession(user.id);

  return Response.json({
    ok: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarColor: user.avatarColor,
      businessName: user.businessName,
      city: user.city,
      phone: user.phone,
      isBlocked: user.isBlocked,
    },
  });
}
