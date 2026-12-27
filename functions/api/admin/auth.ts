import type { PagesContext } from "../../_lib/types";
import {
  clearAdminSetCookie,
  createAdminSetCookie,
  isAdminAuthConfigured,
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
  if (!isAdminAuthConfigured(context.env.ADMIN_SESSION_SECRET)) {
    return jsonResponse(
      {
        error:
          "Admin is not configured. Set ADMIN_SESSION_SECRET in your Pages environment.",
      },
      500
    );
  }

  let pin = "";
  try {
    const body = (await context.request.json()) as { pin?: string };
    pin = String(body.pin || "");
  } catch {
    return jsonResponse({ error: "Invalid request" }, 400);
  }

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
}

export async function onRequestDelete() {
  return jsonResponse({ authenticated: false }, 200, {
    "Set-Cookie": clearAdminSetCookie(),
  });
}
