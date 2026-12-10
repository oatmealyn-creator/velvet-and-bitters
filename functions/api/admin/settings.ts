import type { PagesContext } from "../../_lib/types";
import { isAdminRequestAuthenticated } from "../../_lib/auth";
import { jsonResponse, updateSettings } from "../../_lib/db";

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
    const body = (await context.request.json()) as {
      brand_name?: string;
      whatsapp_number?: string;
      display_phone?: string;
      min_age_default?: number;
      hero_announcement?: string;
      new_admin_pin?: string;
    };

    const settings = await updateSettings(context.env.DB, {
      brand_name: body.brand_name,
      whatsapp_number: body.whatsapp_number,
      display_phone: body.display_phone,
      min_age_default:
        body.min_age_default !== undefined
          ? Number(body.min_age_default)
          : undefined,
      hero_announcement: body.hero_announcement,
      new_admin_pin: body.new_admin_pin,
    });

    return jsonResponse({ settings });
  } catch {
    return jsonResponse({ error: "Failed to update settings." }, 500);
  }
}
