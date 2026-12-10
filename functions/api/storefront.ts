import type { PagesContext } from "../_lib/types";
import {
  getSettings,
  jsonResponse,
  listBlackoutDates,
  listCocktails,
  listPackages,
} from "../_lib/db";

export async function onRequestGet(context: PagesContext) {
  try {
    const db = context.env.DB;
    const [cocktails, packages, blackoutDates, settings] = await Promise.all([
      listCocktails(db, false),
      listPackages(db),
      listBlackoutDates(db),
      getSettings(db),
    ]);

    return jsonResponse({
      cocktails,
      packages,
      blackoutDates,
      settings,
    });
  } catch (error) {
    console.error("Storefront error:", error);
    return jsonResponse({ error: "Failed to load storefront data" }, 500);
  }
}
