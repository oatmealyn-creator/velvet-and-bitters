"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Sparkles,
  Users,
} from "lucide-react";
import {
  ADDON_OPTIONS,
  type BarPackage,
  type BlackoutDate,
  type Cocktail,
} from "@/lib/types";
import { formatCurrencyINR } from "@/lib/whatsapp";

interface WhatsAppBookingSectionProps {
  packages: BarPackage[];
  cocktails: Cocktail[];
  blackoutDates: BlackoutDate[];
  selectedPackageId: string;
  selectedCocktails: string[];
  zeroProofOnly: boolean;
  ageVerifiedState: string;
  displayPhone: string;
  onSelectPackage: (id: string) => void;
  onToggleCocktail: (name: string) => void;
  onOpenLegalModal: (tab: "privacy" | "terms") => void;
}

const EVENT_TYPES = [
  "Wedding Sangeet / Reception",
  "Private Villa Soirée",
  "Corporate Gala / Launch",
  "Milestone Birthday",
  "House Party",
];

export function WhatsAppBookingSection({
  packages,
  cocktails,
  blackoutDates,
  selectedPackageId,
  selectedCocktails,
  zeroProofOnly,
  ageVerifiedState,
  displayPhone,
  onSelectPackage,
  onToggleCocktail,
  onOpenLegalModal,
}: WhatsAppBookingSectionProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [eventDate, setEventDate] = useState("");
  const [cityVenue, setCityVenue] = useState("");
  const [guestCount, setGuestCount] = useState(65);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([
    "Table-Side Smoked Glass Domes",
  ]);
  const [notes, setNotes] = useState("");
  const [dpdpaConsent, setDpdpaConsent] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedResult, setSubmittedResult] = useState<{
    bookingId: string;
    whatsappUrl: string;
    estimatedTotal: number;
  } | null>(null);

  const activePackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) || packages[0],
    [packages, selectedPackageId]
  );

  const dateConflict = useMemo(
    () => blackoutDates.find((b) => b.date === eventDate),
    [blackoutDates, eventDate]
  );

  const billableGuests = activePackage
    ? Math.max(guestCount, activePackage.min_guests)
    : guestCount;

  const addonsCost = useMemo(
    () =>
      selectedAddons.reduce((sum, name) => {
        const item = ADDON_OPTIONS.find((a) => a.name === name);
        return sum + (item ? item.price : 0);
      }, 0),
    [selectedAddons]
  );

  const estimatedTotal = activePackage
    ? activePackage.base_price +
      billableGuests * activePackage.per_guest_price +
      addonsCost
    : 0;

  const availableMenu = useMemo(
    () =>
      zeroProofOnly
        ? cocktails.filter((c) => c.spirit === "Zero-Proof")
        : cocktails,
    [cocktails, zeroProofOnly]
  );

  const toggleAddon = (name: string) => {
    setSelectedAddons((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (dateConflict) {
      setErrorMsg(
        `Date unavailable (${dateConflict.date}): ${dateConflict.reason}. Please pick another date.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          event_type: eventType,
          event_date: eventDate,
          city_venue: cityVenue,
          guest_count: guestCount,
          package_id: activePackage?.id,
          selected_cocktails: selectedCocktails,
          addons: selectedAddons,
          notes,
          age_verified_state: ageVerifiedState,
          dpdpa_consent: dpdpaConsent,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        booking?: { id: string; estimated_total: number };
        whatsappUrl?: string;
      };

      if (!res.ok || !data.booking || !data.whatsappUrl) {
        setErrorMsg(data.error || "Unable to create booking inquiry.");
        return;
      }

      setSubmittedResult({
        bookingId: data.booking.id,
        whatsappUrl: data.whatsappUrl,
        estimatedTotal: data.booking.estimated_total,
      });

      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setErrorMsg("Network error submitting booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="py-16 sm:py-24 px-4 sm:px-6 bg-paper">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-5xl text-ink">
            Reserve your bar on WhatsApp
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-2 leading-relaxed">
            Configure your guest count, signature drinks, and bar upgrades. Your
            inquiry saves straight to our concierge calendar and opens a
            pre-filled WhatsApp chat with{" "}
            <span className="text-accent font-semibold">{displayPhone}</span>.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left 7 cols: Configuration Inputs */}
          <div className="lg:col-span-7 space-y-6 rounded-xl border border-rule bg-paper-2 p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="event-type"
                  className="block text-xs font-semibold text-ink-2 mb-1.5"
                >
                  Occasion Type *
                </label>
                <select
                  id="event-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2.5 text-sm text-ink focus:border-accent"
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-date"
                  className="block text-xs font-semibold text-ink-2 mb-1.5"
                >
                  Event Date *
                </label>
                <input
                  id="event-date"
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2.5 text-sm text-ink focus:border-accent"
                />
                {dateConflict && (
                  <p className="mt-1.5 text-xs text-crimson flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    Unavailable: {dateConflict.reason}
                  </p>
                )}
              </div>
            </div>

            {/* Guest Count Slider */}
            <div className="rounded-xl border border-rule bg-paper p-4">
              <div className="flex items-center justify-between gap-4 mb-2">
                <label
                  htmlFor="guest-range"
                  className="text-xs font-semibold text-ink-2 flex items-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-accent" />
                  Estimated Guest Count
                </label>
                <span className="font-display text-2xl text-accent tabular-nums">
                  {guestCount} guests
                </span>
              </div>
              <input
                id="guest-range"
                type="range"
                min={15}
                max={400}
                step={5}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full accent-accent cursor-pointer"
              />
              {activePackage && guestCount < activePackage.min_guests && (
                <p className="mt-1.5 text-xs text-muted">
                  Minimum billing for {activePackage.name} is{" "}
                  {activePackage.min_guests} guests.
                </p>
              )}
            </div>

            {/* Package Selection */}
            <div>
              <span className="block text-xs font-semibold text-ink-2 mb-2">
                Bar Tier
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {packages.map((pkg) => {
                  const active = pkg.id === activePackage?.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => onSelectPackage(pkg.id)}
                      className={`cursor-pointer rounded-lg border p-3.5 text-left transition-colors ${
                        active
                          ? "border-accent bg-accent/10"
                          : "border-rule bg-paper hover:border-ink-2"
                      }`}
                    >
                      <p className="font-display text-base text-ink">
                        {pkg.name}
                      </p>
                      <p className="text-xs font-semibold text-accent mt-0.5 tabular-nums">
                        {formatCurrencyINR(pkg.per_guest_price)} / guest
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cocktail Multi-Select */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-ink-2">
                  Cocktail Menu Picks ({selectedCocktails.length} selected)
                </span>
                <a
                  href="#menu"
                  className="text-xs font-semibold text-accent hover:underline underline-offset-4"
                >
                  View tasting notes
                </a>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableMenu.map((drink) => {
                  const chosen = selectedCocktails.includes(drink.name);
                  return (
                    <button
                      key={drink.id}
                      type="button"
                      onClick={() => onToggleCocktail(drink.name)}
                      className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-medium transition-colors border ${
                        chosen
                          ? "bg-emerald text-emerald-ink border-emerald"
                          : "bg-paper border-rule text-ink-2 hover:border-ink"
                      }`}
                    >
                      {drink.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add-ons */}
            <div>
              <span className="block text-xs font-semibold text-ink-2 mb-2">
                Theatrical Add-Ons
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ADDON_OPTIONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.name);
                  return (
                    <label
                      key={addon.id}
                      className={`cursor-pointer rounded-lg border p-3 flex items-start gap-2.5 transition-colors ${
                        checked
                          ? "border-accent bg-accent/5"
                          : "border-rule bg-paper hover:border-ink-2"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.name)}
                        className="mt-0.5 h-4 w-4 accent-accent"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink">
                            {addon.name}
                          </span>
                          <span className="text-xs font-semibold text-accent shrink-0 tabular-nums">
                            +{formatCurrencyINR(addon.price)}
                          </span>
                        </div>
                        <p className="text-xs text-muted mt-0.5">
                          {addon.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Host Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-rule">
              <div>
                <label
                  htmlFor="host-name"
                  className="block text-xs font-semibold text-ink-2 mb-1.5"
                >
                  Your Full Name *
                </label>
                <input
                  id="host-name"
                  type="text"
                  required
                  placeholder="Rohan Nair"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="host-phone"
                  className="block text-xs font-semibold text-ink-2 mb-1.5"
                >
                  WhatsApp / Mobile Number *
                </label>
                <input
                  id="host-phone"
                  type="tel"
                  required
                  placeholder="+91 98XXXXXXXX"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="host-city"
                  className="block text-xs font-semibold text-ink-2 mb-1.5"
                >
                  City &amp; Venue Name *
                </label>
                <input
                  id="host-city"
                  type="text"
                  required
                  placeholder="Kochi, Waterfront Courtyard"
                  value={cityVenue}
                  onChange={(e) => setCityVenue(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="host-email"
                  className="block text-xs font-semibold text-ink-2 mb-1.5"
                >
                  Email (Optional)
                </label>
                <input
                  id="host-email"
                  type="email"
                  placeholder="rohan@example.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="event-notes"
                className="block text-xs font-semibold text-ink-2 mb-1.5"
              >
                Theme, Spirit Preferences or Timing Notes
              </label>
              <textarea
                id="event-notes"
                rows={2}
                placeholder="Outdoor terrace setup at 7 PM, requesting custom monogram menu cards..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-ink-2 cursor-pointer">
              <input
                type="checkbox"
                checked={dpdpaConsent}
                onChange={(e) => setDpdpaConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              <span>
                I consent to Velvet &amp; Bitters storing my event inquiry and
                contacting me via WhatsApp in line with the{" "}
                <button
                  type="button"
                  onClick={() => onOpenLegalModal("privacy")}
                  className="cursor-pointer text-accent font-medium underline underline-offset-4"
                >
                  DPDPA Privacy Notice
                </button>{" "}
                and{" "}
                <button
                  type="button"
                  onClick={() => onOpenLegalModal("terms")}
                  className="cursor-pointer text-accent font-medium underline underline-offset-4"
                >
                  Excise Catering Terms
                </button>
                .
              </span>
            </label>
          </div>

          {/* Right 5 cols: Sticky Estimate Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-xl bg-emerald text-emerald-ink p-6 sm:p-8 shadow-[var(--shadow-elevated)]">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-emerald-ink/15">
                <span className="text-xs font-semibold text-emerald-ink/85 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-accent" />
                  Live Bar Estimate
                </span>
                {eventDate && (
                  <span className="text-xs text-emerald-ink/90 flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-accent" />
                    {eventDate}
                  </span>
                )}
              </div>

              <div className="mt-5">
                <p className="text-xs text-emerald-ink/75">
                  Estimated Total (Excl. Spirits)
                </p>
                <motion.p
                  key={estimatedTotal}
                  initial={{ opacity: 0.65, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="font-display text-4xl sm:text-5xl text-emerald-ink mt-1 tabular-nums"
                >
                  {formatCurrencyINR(estimatedTotal)}
                </motion.p>
              </div>

              {activePackage && (
                <dl className="mt-6 space-y-2.5 text-xs border-t border-emerald-ink/15 pt-4">
                  <div className="flex justify-between">
                    <dt className="text-emerald-ink/75">
                      {activePackage.name} (Base Counter &amp; Crew)
                    </dt>
                    <dd className="font-semibold tabular-nums">
                      {formatCurrencyINR(activePackage.base_price)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-emerald-ink/75">
                      Mixology Service ({billableGuests} ×{" "}
                      {formatCurrencyINR(activePackage.per_guest_price)})
                    </dt>
                    <dd className="font-semibold tabular-nums">
                      {formatCurrencyINR(
                        billableGuests * activePackage.per_guest_price
                      )}
                    </dd>
                  </div>
                  {addonsCost > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-emerald-ink/75">
                        Selected Add-ons ({selectedAddons.length})
                      </dt>
                      <dd className="font-semibold tabular-nums">
                        {formatCurrencyINR(addonsCost)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-emerald-ink/15">
                    <dt className="text-emerald-ink/75">Selected Menu</dt>
                    <dd className="text-emerald-ink text-right max-w-[55%]">
                      {selectedCocktails.length > 0
                        ? selectedCocktails.join(", ")
                        : "Bartender's Choice"}
                    </dd>
                  </div>
                </dl>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg bg-crimson/20 border border-crimson/50 p-3 text-xs text-emerald-ink flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || Boolean(dateConflict)}
                className="mt-6 w-full cursor-pointer rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold text-accent-ink hover:bg-accent-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                {submitting
                  ? "Saving & Launching WhatsApp..."
                  : "Save Inquiry & Book on WhatsApp"}
              </button>

              <p className="mt-3 text-center text-xs text-emerald-ink/70">
                Sends formatted inquiry to {displayPhone} and logs it in our
                concierge queue.
              </p>

              <AnimatePresence>
                {submittedResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-5 rounded-lg bg-paper-2 text-ink p-4 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold">
                          Inquiry Logged ({submittedResult.bookingId})
                        </p>
                        <p className="text-xs text-ink-2 mt-0.5">
                          If WhatsApp did not open automatically, click below to
                          send your pre-filled bar brief.
                        </p>
                      </div>
                    </div>
                    <a
                      href={submittedResult.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors flex items-center justify-center gap-1.5"
                    >
                      Open WhatsApp Summary
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="rounded-xl border border-rule bg-paper-2 p-4 text-xs text-ink-2 leading-relaxed">
              <strong className="text-ink">Excise &amp; Permit Note:</strong>{" "}
              Quote covers mobile bar hardware, mixologists, crystal glassware,
              craft syrups, fresh juices, and ice. Hosts provide licensed spirits
              and applicable one-day state event permits.
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
