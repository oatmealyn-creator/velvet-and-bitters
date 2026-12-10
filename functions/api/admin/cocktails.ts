import type { PagesContext } from "../../_lib/types";
import { isAdminRequestAuthenticated } from "../../_lib/auth";
import {
  deleteCocktail,
  jsonResponse,
  listCocktails,
  upsertCocktail,
} from "../../_lib/db";
import type { Cocktail } from "../../../src/lib/types";

export async function onRequestGet(context: PagesContext) {
  if (
    !(await isAdminRequestAuthenticated(
      context.request,
      context.env.ADMIN_SESSION_SECRET
    ))
  ) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }
  const cocktails = await listCocktails(context.env.DB, true);
  return jsonResponse({ cocktails });
}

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
    const body = (await context.request.json()) as Partial<Cocktail>;
    if (!body.name || !body.spirit) {
      return jsonResponse(
        { error: "Cocktail name and spirit are required." },
        400
      );
    }

    const slug =
      body.id ||
      body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString().slice(-3);

    const cocktail: Cocktail = {
      id: slug,
      name: String(body.name).trim(),
      subtitle: String(body.subtitle || "").trim() || "House craft infusion",
      spirit: body.spirit,
      flavor: String(body.flavor || "Balanced").trim(),
      description: String(body.description || "").trim(),
      ingredients: Array.isArray(body.ingredients)
        ? body.ingredients.map((i) => String(i).trim()).filter(Boolean)
        : [],
      glassware: String(body.glassware || "Crystal Coupe").trim(),
      garnish: String(body.garnish || "Expressed Citrus Peel").trim(),
      abv_label: String(body.abv_label || "18% ABV").trim(),
      price_tier: Number(body.price_tier || 650),
      image_url: String(
        body.image_url || "/images/cocktail-smoked-amber.jpg"
      ).trim(),
      featured: Boolean(body.featured),
      available: body.available !== undefined ? Boolean(body.available) : true,
      sort_order: Number(body.sort_order || 99),
    };

    const saved = await upsertCocktail(context.env.DB, cocktail);
    return jsonResponse({ cocktail: saved });
  } catch (error) {
    console.error("Failed to save cocktail:", error);
    return jsonResponse({ error: "Failed to save cocktail." }, 500);
  }
}

export async function onRequestDelete(context: PagesContext) {
  if (
    !(await isAdminRequestAuthenticated(
      context.request,
      context.env.ADMIN_SESSION_SECRET
    ))
  ) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }
  const url = new URL(context.request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return jsonResponse({ error: "Missing cocktail id" }, 400);
  }
  await deleteCocktail(context.env.DB, id);
  return jsonResponse({ deleted: true });
}
