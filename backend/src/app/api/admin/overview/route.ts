import { adminOverview } from "@/server/data";
import { getSessionUser } from "@/server/auth";
import { assertAdmin, errorResponse } from "@/server/listings-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await assertAdmin(await getSessionUser());
    const overview = await adminOverview();
    return Response.json({ ok: true, ...overview });
  } catch (error) {
    return errorResponse(error);
  }
}
