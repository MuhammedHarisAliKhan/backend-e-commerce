import { guardMarketplace, MARKETPLACES, MARKETPLACE_ORDER, type Marketplace } from "@/lib/marketplaces";
import { ApiError, errorResponse } from "@/server/listings-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { text?: string };
    const text = body.text?.trim() ?? "";
    if (!text) throw new ApiError("Type something to classify.", 422);

    const results = MARKETPLACE_ORDER.map((marketplace) => {
      const guard = guardMarketplace(marketplace, [text]);
      return {
        marketplace,
        allowed: guard.ok,
        reason: guard.ok ? null : guard.message,
      };
    });

    const allowed = results.filter((row) => row.allowed).map((row) => row.marketplace);
    const best: Marketplace | null = allowed.length === 1 ? allowed[0] : allowed[0] ?? null;

    return Response.json({
      ok: true,
      best,
      allowed,
      results: results.map((row) => ({
        ...row,
        label: MARKETPLACES[row.marketplace].name,
        subtitle: MARKETPLACES[row.marketplace].subtitle,
        route: MARKETPLACES[row.marketplace].route,
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
