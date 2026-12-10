import type { PagesContext } from "../../_lib/types";
import {
  clearAdminSetCookie,
  createAdminSetCookie,
  isAdminRequestAuthenticated,
} from "../../_lib/auth";
import { jsonResponse, verifyAdminPin } from "../../_lib/db";

export async function onRequestGet(context: PagesContext) {
  const authenticated = await isAdminRequestAuthenticated(
    context.request,
    context.env.ADMIN_SESSION_SECRET
  );
  return jsonResponse({ authenticated });
}

export async function onRequestPost(context: PagesContext) {
  try {
    const body = (await context.request.json()) as { pin?: string };
    const pin = String(body.pin || "");
    const valid = await verifyAdminPin(context.env.DB, pin);
    if (!valid) {
      return jsonResponse({ error: "Invalid Admin PIN." }, 401);
    }

    const setCookie = await createAdminSetCookie(
      context.env.ADMIN_SESSION_SECRET
    );
    return jsonResponse({ authenticated: true }, 200, {
      "Set-Cookie": setCookie,
    });
  } catch {
    return jsonResponse({ error: "Invalid request" }, 400);
  }
}

export async function onRequestDelete() {
  return jsonResponse({ authenticated: false }, 200, {
    "Set-Cookie": clearAdminSetCookie(),
  });
}
