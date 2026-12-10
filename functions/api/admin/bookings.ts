import type { PagesContext } from "../../_lib/types";
import { isAdminRequestAuthenticated } from "../../_lib/auth";
import {
  deleteBooking,
  jsonResponse,
  updateBookingStatus,
} from "../../_lib/db";
import type { BookingStatus } from "../../../src/lib/types";

const ALLOWED_STATUSES: BookingStatus[] = [
  "New Inquiry",
  "Tasting Scheduled",
  "Quote Sent",
  "Confirmed",
  "Completed",
  "Cancelled",
];

export async function onRequestPatch(context: PagesContext) {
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
      id?: string;
      status?: BookingStatus;
    };
    if (!body.id || !body.status || !ALLOWED_STATUSES.includes(body.status)) {
      return jsonResponse(
        { error: "Valid booking id and status are required." },
        400
      );
    }
    await updateBookingStatus(context.env.DB, body.id, body.status);
    return jsonResponse({ updated: true });
  } catch {
    return jsonResponse({ error: "Failed to update booking." }, 500);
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
    return jsonResponse({ error: "Missing booking id" }, 400);
  }
  await deleteBooking(context.env.DB, id);
  return jsonResponse({ deleted: true });
}
