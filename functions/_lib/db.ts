import type { D1Database } from "./types";
import type {
  BarPackage,
  BlackoutDate,
  Booking,
  BookingStatus,
  Cocktail,
  SiteSettings,
} from "../../src/lib/types";

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(extraHeaders || {}),
    },
  });
}

export async function listCocktails(
  db: D1Database,
  includeUnavailable = false
): Promise<Cocktail[]> {
  const sql = includeUnavailable
    ? "SELECT * FROM cocktails ORDER BY sort_order ASC, name ASC"
    : "SELECT * FROM cocktails WHERE available = 1 ORDER BY sort_order ASC, name ASC";
  const { results } = await db.prepare(sql).all<Record<string, unknown>>();
  return results.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    subtitle: String(r.subtitle),
    spirit: String(r.spirit) as Cocktail["spirit"],
    flavor: String(r.flavor),
    description: String(r.description),
    ingredients: JSON.parse(String(r.ingredients || "[]")) as string[],
    glassware: String(r.glassware),
    garnish: String(r.garnish),
    abv_label: String(r.abv_label),
    price_tier: Number(r.price_tier),
    image_url: String(r.image_url),
    featured: Boolean(r.featured),
    available: Boolean(r.available),
    sort_order: Number(r.sort_order),
  }));
}

export async function upsertCocktail(
  db: D1Database,
  cocktail: Cocktail
): Promise<Cocktail> {
  await db
    .prepare(
      `INSERT INTO cocktails (
        id, name, subtitle, spirit, flavor, description, ingredients,
        glassware, garnish, abv_label, price_tier, image_url, featured, available, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        subtitle = excluded.subtitle,
        spirit = excluded.spirit,
        flavor = excluded.flavor,
        description = excluded.description,
        ingredients = excluded.ingredients,
        glassware = excluded.glassware,
        garnish = excluded.garnish,
        abv_label = excluded.abv_label,
        price_tier = excluded.price_tier,
        image_url = excluded.image_url,
        featured = excluded.featured,
        available = excluded.available,
        sort_order = excluded.sort_order`
    )
    .bind(
      cocktail.id,
      cocktail.name,
      cocktail.subtitle,
      cocktail.spirit,
      cocktail.flavor,
      cocktail.description,
      JSON.stringify(cocktail.ingredients),
      cocktail.glassware,
      cocktail.garnish,
      cocktail.abv_label,
      cocktail.price_tier,
      cocktail.image_url,
      cocktail.featured ? 1 : 0,
      cocktail.available ? 1 : 0,
      cocktail.sort_order
    )
    .run();
  return cocktail;
}

export async function deleteCocktail(db: D1Database, id: string): Promise<void> {
  await db.prepare("DELETE FROM cocktails WHERE id = ?").bind(id).run();
}

export async function listPackages(db: D1Database): Promise<BarPackage[]> {
  const { results } = await db
    .prepare("SELECT * FROM packages ORDER BY base_price ASC")
    .all<Record<string, unknown>>();
  return results.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    tagline: String(r.tagline),
    base_price: Number(r.base_price),
    per_guest_price: Number(r.per_guest_price),
    min_guests: Number(r.min_guests),
    duration_hours: Number(r.duration_hours),
    bartenders: Number(r.bartenders),
    features: JSON.parse(String(r.features || "[]")) as string[],
    is_popular: Boolean(r.is_popular),
  }));
}

export async function upsertPackage(
  db: D1Database,
  pkg: BarPackage
): Promise<BarPackage> {
  await db
    .prepare(
      `INSERT INTO packages (
        id, name, tagline, base_price, per_guest_price, min_guests,
        duration_hours, bartenders, features, is_popular
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        tagline = excluded.tagline,
        base_price = excluded.base_price,
        per_guest_price = excluded.per_guest_price,
        min_guests = excluded.min_guests,
        duration_hours = excluded.duration_hours,
        bartenders = excluded.bartenders,
        features = excluded.features,
        is_popular = excluded.is_popular`
    )
    .bind(
      pkg.id,
      pkg.name,
      pkg.tagline,
      pkg.base_price,
      pkg.per_guest_price,
      pkg.min_guests,
      pkg.duration_hours,
      pkg.bartenders,
      JSON.stringify(pkg.features),
      pkg.is_popular ? 1 : 0
    )
    .run();
  return pkg;
}

export async function listBookings(db: D1Database): Promise<Booking[]> {
  const { results } = await db
    .prepare("SELECT * FROM bookings ORDER BY created_at DESC")
    .all<Record<string, unknown>>();
  return results.map((r) => ({
    id: String(r.id),
    customer_name: String(r.customer_name),
    customer_phone: String(r.customer_phone),
    customer_email: String(r.customer_email || ""),
    event_type: String(r.event_type),
    event_date: String(r.event_date),
    city_venue: String(r.city_venue),
    guest_count: Number(r.guest_count),
    package_id: String(r.package_id),
    package_name: String(r.package_name),
    selected_cocktails: JSON.parse(
      String(r.selected_cocktails || "[]")
    ) as string[],
    addons: JSON.parse(String(r.addons || "[]")) as string[],
    estimated_total: Number(r.estimated_total),
    notes: String(r.notes || ""),
    age_verified_state: String(r.age_verified_state || "Pan-India / Default"),
    dpdpa_consent: Boolean(r.dpdpa_consent),
    status: String(r.status) as BookingStatus,
    created_at: String(r.created_at),
  }));
}

export async function createBooking(
  db: D1Database,
  input: Omit<Booking, "id" | "status" | "created_at">
): Promise<Booking> {
  const countRow = await db
    .prepare("SELECT COUNT(*) as count FROM bookings")
    .first<{ count: number }>();
  const refNumber = 1041 + Number(countRow?.count || 0);
  const id = `VB-${refNumber}-${Date.now().toString().slice(-3)}`;
  const created_at = new Date().toISOString();
  const status: BookingStatus = "New Inquiry";

  await db
    .prepare(
      `INSERT INTO bookings (
        id, customer_name, customer_phone, customer_email, event_type,
        event_date, city_venue, guest_count, package_id, package_name,
        selected_cocktails, addons, estimated_total, notes, age_verified_state,
        dpdpa_consent, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      input.customer_name,
      input.customer_phone,
      input.customer_email,
      input.event_type,
      input.event_date,
      input.city_venue,
      input.guest_count,
      input.package_id,
      input.package_name,
      JSON.stringify(input.selected_cocktails),
      JSON.stringify(input.addons),
      input.estimated_total,
      input.notes,
      input.age_verified_state,
      input.dpdpa_consent ? 1 : 0,
      status,
      created_at
    )
    .run();

  return { ...input, id, status, created_at };
}

export async function updateBookingStatus(
  db: D1Database,
  id: string,
  status: BookingStatus
): Promise<void> {
  await db
    .prepare("UPDATE bookings SET status = ? WHERE id = ?")
    .bind(status, id)
    .run();
}

export async function deleteBooking(db: D1Database, id: string): Promise<void> {
  await db.prepare("DELETE FROM bookings WHERE id = ?").bind(id).run();
}

export async function listBlackoutDates(db: D1Database): Promise<BlackoutDate[]> {
  const { results } = await db
    .prepare("SELECT date, reason FROM blackout_dates ORDER BY date ASC")
    .all<Record<string, unknown>>();
  return results.map((r) => ({
    date: String(r.date),
    reason: String(r.reason),
  }));
}

export async function addBlackoutDate(
  db: D1Database,
  date: string,
  reason: string
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO blackout_dates (date, reason) VALUES (?, ?) ON CONFLICT(date) DO UPDATE SET reason = excluded.reason"
    )
    .bind(date, reason)
    .run();
}

export async function removeBlackoutDate(
  db: D1Database,
  date: string
): Promise<void> {
  await db.prepare("DELETE FROM blackout_dates WHERE date = ?").bind(date).run();
}

export async function getSettings(db: D1Database): Promise<SiteSettings> {
  const { results } = await db
    .prepare("SELECT key, value FROM settings")
    .all<{ key: string; value: string }>();
  const map = new Map(results.map((r) => [r.key, r.value]));
  return {
    brand_name: map.get("brand_name") || "Velvet & Bitters",
    whatsapp_number: map.get("whatsapp_number") || "917306983080",
    display_phone: map.get("display_phone") || "+91 73069 83080",
    min_age_default: Number(map.get("min_age_default") || "21"),
    hero_announcement:
      map.get("hero_announcement") ||
      "2026–2027 Private Soirées, Weddings & Corporate Bars · Now Booking",
  };
}

export async function updateSettings(
  db: D1Database,
  updates: Partial<SiteSettings> & { new_admin_pin?: string }
): Promise<SiteSettings> {
  const sql =
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value";

  if (updates.brand_name !== undefined)
    await db.prepare(sql).bind("brand_name", updates.brand_name).run();
  if (updates.whatsapp_number !== undefined)
    await db
      .prepare(sql)
      .bind("whatsapp_number", updates.whatsapp_number.replace(/\D/g, ""))
      .run();
  if (updates.display_phone !== undefined)
    await db.prepare(sql).bind("display_phone", updates.display_phone).run();
  if (updates.min_age_default !== undefined)
    await db
      .prepare(sql)
      .bind("min_age_default", String(updates.min_age_default))
      .run();
  if (updates.hero_announcement !== undefined)
    await db
      .prepare(sql)
      .bind("hero_announcement", updates.hero_announcement)
      .run();
  const newPin = updates.new_admin_pin?.trim();
  if (newPin && newPin.length >= 6 && newPin.length <= 128)
    await db.prepare(sql).bind("admin_pin", newPin).run();

  return getSettings(db);
}

export async function verifyAdminPin(
  db: D1Database,
  pin: string
): Promise<boolean> {
  const row = await db
    .prepare("SELECT value FROM settings WHERE key = 'admin_pin'")
    .first<{ value: string }>();
  const expected = (row?.value || "").trim();
  const given = pin.trim();
  // No default PIN: admin login stays locked until a PIN is explicitly set.
  if (!expected || !given) return false;

  // Hash both sides and compare in constant time so neither length nor
  // prefix of the stored PIN leaks through timing.
  const enc = new TextEncoder();
  const [givenDigest, expectedDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(given)),
    crypto.subtle.digest("SHA-256", enc.encode(expected)),
  ]);
  const a = new Uint8Array(givenDigest);
  const b = new Uint8Array(expectedDigest);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
