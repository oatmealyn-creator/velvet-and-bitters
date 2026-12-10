import type { PagesContext } from "../../_lib/types";
import { isAdminRequestAuthenticated } from "../../_lib/auth";
import { jsonResponse, upsertPackage } from "../../_lib/db";
import type { BarPackage } from "../../../src/lib/types";

export async function onRequestPost(context: PagesContext) {
  if (
    !(await isAdminRequestAuthenticated(
      context.request,
      context.env.ADMIN_SESSION_SECRET
    ))
  ) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }
  try {
    const body = (await context.request.json()) as Partial<BarPackage>;
    if (!body.id || !body.name) {
      return jsonResponse(
        { error: "Package id and name are required." },
        400
      );
    }
    const saved = await upsertPackage(context.env.DB, {
      id: body.id,
      name: String(body.name).trim(),
      tagline: String(body.tagline || "").trim(),
      base_price: Number(body.base_price || 0),
      per_guest_price: Number(body.per_guest_price || 0),
      min_guests: Number(body.min_guests || 25),
      duration_hours: Number(body.duration_hours || 4),
      bartenders: Number(body.bartenders || 2),
      features: Array.isArray(body.features)
        ? body.features.map((f) => String(f).trim()).filter(Boolean)
        : [],
      is_popular: Boolean(body.is_popular),
    });
    return jsonResponse({ package: saved });
  } catch {
    return jsonResponse({ error: "Failed to update package." }, 500);
  }
}
