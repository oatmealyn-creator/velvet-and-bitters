import type { PagesContext } from "../_lib/types";
import { isAdminRequestAuthenticated } from "../_lib/auth";
import {
  createBooking,
  getSettings,
  jsonResponse,
  listBlackoutDates,
  listBookings,
  listPackages,
} from "../_lib/db";
import { ADDON_OPTIONS } from "../../src/lib/types";
import { buildBookingWhatsAppUrl } from "../../src/lib/whatsapp";

export async function onRequestGet(context: PagesContext) {
  const ok = await isAdminRequestAuthenticated(
    context.request,
    context.env.ADMIN_SESSION_SECRET
  );
  if (!ok) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }
  const bookings = await listBookings(context.env.DB);
  return jsonResponse({ bookings });
}

export async function onRequestPost(context: PagesContext) {
  try {
    const db = context.env.DB;
    const body = (await context.request.json()) as Record<string, unknown>;

    const customerName = String(body.customer_name || "").trim();
    const customerPhone = String(body.customer_phone || "").trim();
    const customerEmail = String(body.customer_email || "").trim();
    const eventType = String(body.event_type || "").trim();
    const eventDate = String(body.event_date || "").trim();
    const cityVenue = String(body.city_venue || "").trim();
    const guestCount = Number(body.guest_count || 0);
    const packageId = String(body.package_id || "").trim();
    const selectedCocktails = Array.isArray(body.selected_cocktails)
      ? body.selected_cocktails.map(String)
      : [];
    const addons = Array.isArray(body.addons) ? body.addons.map(String) : [];
    const notes = String(body.notes || "").trim();
    const ageVerifiedState = String(
      body.age_verified_state || "Pan-India / Default"
    );
    const dpdpaConsent = Boolean(body.dpdpa_consent);

    if (
      !customerName ||
      !customerPhone ||
      !eventType ||
      !eventDate ||
      !cityVenue
    ) {
      return jsonResponse(
        { error: "Please fill in all required event and contact fields." },
        400
      );
    }

    if (!dpdpaConsent) {
      return jsonResponse(
        { error: "Please accept the data consent policy before booking." },
        400
      );
    }

    if (!Number.isFinite(guestCount) || guestCount < 10 || guestCount > 2000) {
      return jsonResponse(
        { error: "Guest count must be between 10 and 2,000." },
        400
      );
    }

    const blackouts = await listBlackoutDates(db);
    const blocked = blackouts.find((b) => b.date === eventDate);
    if (blocked) {
      return jsonResponse(
        {
          error: `Selected date (${eventDate}) is currently unavailable: ${blocked.reason}`,
        },
        409
      );
    }

    const packages = await listPackages(db);
    const pkg = packages.find((p) => p.id === packageId) || packages[0];
    if (!pkg) {
      return jsonResponse({ error: "No bar package found." }, 400);
    }

    const billableGuests = Math.max(guestCount, pkg.min_guests);
    const addonsTotal = addons.reduce((sum, addonName) => {
      const found = ADDON_OPTIONS.find((a) => a.name === addonName);
      return sum + (found ? found.price : 0);
    }, 0);
    const estimatedTotal =
      pkg.base_price + billableGuests * pkg.per_guest_price + addonsTotal;

    const booking = await createBooking(db, {
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail,
      event_type: eventType,
      event_date: eventDate,
      city_venue: cityVenue,
      guest_count: guestCount,
      package_id: pkg.id,
      package_name: pkg.name,
      selected_cocktails: selectedCocktails,
      addons,
      estimated_total: estimatedTotal,
      notes,
      age_verified_state: ageVerifiedState,
      dpdpa_consent: dpdpaConsent,
    });

    const settings = await getSettings(db);
    const whatsappUrl = buildBookingWhatsAppUrl({
      whatsappNumber: settings.whatsapp_number,
      bookingId: booking.id,
      customerName: booking.customer_name,
      customerPhone: booking.customer_phone,
      eventType: booking.event_type,
      eventDate: booking.event_date,
      cityVenue: booking.city_venue,
      guestCount: booking.guest_count,
      packageName: booking.package_name,
      selectedCocktails: booking.selected_cocktails,
      addons: booking.addons,
      estimatedTotal: booking.estimated_total,
      notes: booking.notes,
    });

    return jsonResponse({ booking, whatsappUrl }, 201);
  } catch (error) {
    console.error("Failed to create booking:", error);
    return jsonResponse({ error: "Failed to submit booking inquiry." }, 500);
  }
}
