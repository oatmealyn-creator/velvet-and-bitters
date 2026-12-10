import type { PagesContext } from "../../_lib/types";
import { isAdminRequestAuthenticated } from "../../_lib/auth";
import {
  addBlackoutDate,
  jsonResponse,
  listBlackoutDates,
  removeBlackoutDate,
} from "../../_lib/db";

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
      date?: string;
      reason?: string;
    };
    if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
      return jsonResponse({ error: "Valid YYYY-MM-DD date required." }, 400);
    }
    await addBlackoutDate(
      context.env.DB,
      body.date,
      String(body.reason || "Booked / Unavailable").trim()
    );
    const blackoutDates = await listBlackoutDates(context.env.DB);
    return jsonResponse({ blackoutDates });
  } catch {
    return jsonResponse({ error: "Failed to save blackout date." }, 500);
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
  const date = url.searchParams.get("date");
  if (!date) {
    return jsonResponse({ error: "Missing date" }, 400);
  }
  await removeBlackoutDate(context.env.DB, date);
  const blackoutDates = await listBlackoutDates(context.env.DB);
  return jsonResponse({ blackoutDates });
}
