import { getSessionUser } from "@/server/auth";
import {
  ApiError,
  assertAdmin,
  errorResponse,
  moderateListing,
  type ModerationAction,
} from "@/server/listings-server";
import { isMarketplace } from "@/lib/marketplaces";
import { z } from "zod";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

const ACTIONS: ModerationAction[] = ["approve", "reject", "block", "feature", "unfeature", "remove"];

const patchSchema = z.object({
  marketplace: z.string(),
  action: z.string(),
  note: z.string().trim().max(500).optional(),
});

export async function PATCH(request: Request, context: Context) {
  try {
    const admin = await assertAdmin(await getSessionUser());
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) throw new ApiError("Invalid moderation request.", 422);

    const { marketplace, action, note } = parsed.data;
    if (!isMarketplace(marketplace)) throw new ApiError("Unknown marketplace.", 422);
    if (!ACTIONS.includes(action as ModerationAction)) throw new ApiError("Unknown moderation action.", 422);

    const row = await moderateListing(marketplace, id, action as ModerationAction, admin, note);

    const messages: Record<string, string> = {
      approve: "approved and published",
      reject: "rejected",
      block: "blocked as inappropriate or fake",
      feature: "marked as featured",
      unfeature: "removed from featured",
      remove: "removed permanently with linked orders and reviews",
    };

    return Response.json({
      ok: true,
      id,
      marketplace,
      action,
      message: `"${row.title}" ${messages[action] ?? action}.`,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const admin = await assertAdmin(await getSessionUser());
    const { id } = await context.params;
    const url = new URL(request.url);
    const marketplace = url.searchParams.get("marketplace");
    if (!isMarketplace(marketplace)) throw new ApiError("marketplace query parameter is required.", 422);

    await moderateListing(marketplace, id, "remove", admin, "Removed from admin panel");
    return Response.json({ ok: true, id, marketplace, message: "Listing removed permanently." });
  } catch (error) {
    return errorResponse(error);
  }
}
