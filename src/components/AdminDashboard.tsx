"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarOff,
  Check,
  ClipboardList,
  Edit3,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Wine,
  X,
} from "lucide-react";
import type {
  BarPackage,
  BlackoutDate,
  Booking,
  BookingStatus,
  Cocktail,
  CocktailSpirit,
  SiteSettings,
} from "@/lib/types";
import {
  buildClientReplyWhatsAppUrl,
  formatCurrencyINR,
} from "@/lib/whatsapp";
import { BrandCrest } from "./BrandCrest";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialBookings: Booking[];
  initialCocktails: Cocktail[];
  initialPackages: BarPackage[];
  initialBlackouts: BlackoutDate[];
  initialSettings: SiteSettings;
}

type AdminTab = "bookings" | "menu" | "packages" | "blackout" | "settings";

const STATUS_OPTIONS: BookingStatus[] = [
  "New Inquiry",
  "Tasting Scheduled",
  "Quote Sent",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const SPIRIT_OPTIONS: CocktailSpirit[] = [
  "Bourbon",
  "Gin",
  "Agave",
  "Vodka",
  "Zero-Proof",
];

export function AdminDashboard({
  initialAuthenticated,
  initialBookings,
  initialCocktails,
  initialPackages,
  initialBlackouts,
  initialSettings,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [pinInput, setPinInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("bookings");
  const [toast, setToast] = useState<string | null>(null);

  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [cocktails, setCocktails] = useState<Cocktail[]>(initialCocktails);
  const [packages, setPackages] = useState<BarPackage[]>(initialPackages);
  const [blackouts, setBlackouts] = useState<BlackoutDate[]>(initialBlackouts);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [prepBooking, setPrepBooking] = useState<Booking | null>(null);

  const [editingCocktail, setEditingCocktail] = useState<Cocktail | null>(null);
  const [ingredientsText, setIngredientsText] = useState("");

  const [newBlackoutDate, setNewBlackoutDate] = useState("");
  const [newBlackoutReason, setNewBlackoutReason] = useState("");

  const [newAdminPin, setNewAdminPin] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const refreshAdminData = async () => {
    const [bRes, cRes, sRes] = await Promise.all([
      fetch("/api/bookings"),
      fetch("/api/admin/cocktails"),
      fetch("/api/storefront"),
    ]);
    if (bRes.ok) {
      const bData = (await bRes.json()) as { bookings: Booking[] };
      setBookings(bData.bookings);
    }
    if (cRes.ok) {
      const cData = (await cRes.json()) as { cocktails: Cocktail[] };
      setCocktails(cData.cocktails);
    }
    if (sRes.ok) {
      const sData = (await sRes.json()) as {
        packages: BarPackage[];
        blackoutDates: BlackoutDate[];
        settings: SiteSettings;
      };
      setPackages(sData.packages);
      setBlackouts(sData.blackoutDates);
      setSettings(sData.settings);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setAuthError(d.error || "Invalid PIN.");
        return;
      }
      setAuthenticated(true);
      setPinInput("");
      await refreshAdminData();
    } catch {
      setAuthError("Authentication request failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const kpis = useMemo(() => {
    const active = bookings.filter((b) => b.status !== "Cancelled");
    const confirmed = bookings.filter(
      (b) => b.status === "Confirmed" || b.status === "Completed"
    );
    const pipelineRevenue = active.reduce(
      (sum, b) => sum + b.estimated_total,
      0
    );
    const confirmedRevenue = confirmed.reduce(
      (sum, b) => sum + b.estimated_total,
      0
    );
    const totalGuests = active.reduce((sum, b) => sum + b.guest_count, 0);
    return {
      totalInquiries: bookings.length,
      confirmedCount: confirmed.length,
      pipelineRevenue,
      confirmedRevenue,
      totalGuests,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus =
        statusFilter === "All" || b.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        b.customer_name.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        b.city_venue.toLowerCase().includes(q) ||
        b.customer_phone.includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [bookings, statusFilter, searchQuery]);

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    const res = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );
      showToast(`Booking ${id} updated to ${status}`);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    const res = await fetch(`/api/admin/bookings?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
      showToast(`Deleted booking ${id}`);
    }
  };

  const openNewCocktailModal = () => {
    const blank: Cocktail = {
      id: "",
      name: "",
      subtitle: "",
      spirit: "Gin",
      flavor: "Botanical",
      description: "",
      ingredients: [],
      glassware: "Etched Crystal Coupe",
      garnish: "Dehydrated Citrus Wheel",
      abv_label: "18% ABV",
      price_tier: 650,
      image_url: "/images/cocktail-smoked-amber.jpg",
      featured: false,
      available: true,
      sort_order: cocktails.length + 1,
    };
    setEditingCocktail(blank);
    setIngredientsText("Craft Gin, Botanical Cordial, Fresh Lime");
  };

  const openEditCocktailModal = (drink: Cocktail) => {
    setEditingCocktail({ ...drink });
    setIngredientsText(drink.ingredients.join(", "));
  };

  const handleSaveCocktail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCocktail) return;

    const payload: Cocktail = {
      ...editingCocktail,
      ingredients: ingredientsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const res = await fetch("/api/admin/cocktails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = (await res.json()) as { cocktail: Cocktail };
      setCocktails((prev) => {
        const exists = prev.some((c) => c.id === data.cocktail.id);
        if (exists) {
          return prev.map((c) =>
            c.id === data.cocktail.id ? data.cocktail : c
          );
        }
        return [...prev, data.cocktail];
      });
      setEditingCocktail(null);
      showToast(`Saved "${data.cocktail.name}" to menu`);
    }
  };

  const handleToggleCocktailFlag = async (
    drink: Cocktail,
    field: "available" | "featured"
  ) => {
    const updated = { ...drink, [field]: !drink[field] };
    const res = await fetch("/api/admin/cocktails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    if (res.ok) {
      setCocktails((prev) =>
        prev.map((c) => (c.id === drink.id ? updated : c))
      );
      showToast(`Updated ${drink.name}`);
    }
  };

  const handleDeleteCocktail = async (id: string) => {
    const res = await fetch(
      `/api/admin/cocktails?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setCocktails((prev) => prev.filter((c) => c.id !== id));
      showToast("Removed cocktail from menu");
    }
  };

  const handleSavePackage = async (pkg: BarPackage) => {
    const res = await fetch("/api/admin/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pkg),
    });
    if (res.ok) {
      showToast(`Saved package "${pkg.name}"`);
    }
  };

  const handleAddBlackout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlackoutDate) return;
    const res = await fetch("/api/admin/blackout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: newBlackoutDate,
        reason: newBlackoutReason || "Booked / Unavailable",
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { blackoutDates: BlackoutDate[] };
      setBlackouts(data.blackoutDates);
      setNewBlackoutDate("");
      setNewBlackoutReason("");
      showToast("Blocked date added to calendar");
    }
  };

  const handleRemoveBlackout = async (date: string) => {
    const res = await fetch(
      `/api/admin/blackout?date=${encodeURIComponent(date)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      const data = (await res.json()) as { blackoutDates: BlackoutDate[] };
      setBlackouts(data.blackoutDates);
      showToast(`Unblocked ${date}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...settings,
        new_admin_pin: newAdminPin || undefined,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { settings: SiteSettings };
      setSettings(data.settings);
      setNewAdminPin("");
      showToast("Site & Age Gate settings saved");
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-paper text-ink flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-xl border border-rule bg-paper-2 p-8 shadow-[var(--shadow-elevated)]"
        >
          <div className="flex flex-col items-center text-center">
            <BrandCrest className="w-10 h-10 text-accent mb-3" />
            <h1 className="font-display text-3xl text-ink">
              {settings.brand_name} Admin
            </h1>
            <p className="mt-2 text-xs text-ink-2">
              Enter your Bar Captain PIN to manage bookings, menu items,
              blackout dates, and Age Gate settings.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-pin"
                className="block text-xs font-semibold text-ink-2 mb-1.5"
              >
                Admin PIN
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-pin"
                  type="password"
                  required
                  autoFocus
                  placeholder="Enter PIN (default: 2026)"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule pl-10 pr-4 py-2.5 text-sm text-ink focus:border-accent"
                />
              </div>
            </div>

            {authError && (
              <p className="text-xs text-crimson" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full cursor-pointer rounded-lg bg-accent px-5 py-3 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors"
            >
              {authLoading ? "Verifying..." : "Unlock Operations Panel"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-rule flex items-center justify-between text-xs text-muted">
            <Link
              href="/"
              prefetch={false}
              className="hover:text-accent flex items-center gap-1.5 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Storefront
            </Link>
            <span>PIN configurable in Settings</span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink pb-20">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-rule bg-paper-2/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandCrest className="w-8 h-8 text-accent" />
            <div>
              <h1 className="font-display text-xl text-ink">
                {settings.brand_name} Operations
              </h1>
              <p className="text-xs text-muted">
                WhatsApp: {settings.display_phone} · Age Gate:{" "}
                {settings.min_age_default}+
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              prefetch={false}
              className="rounded-lg border border-rule bg-paper px-4 py-2 text-xs font-semibold text-ink hover:border-ink transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-lg border border-rule bg-paper px-4 py-2 text-xs font-medium text-muted hover:border-crimson hover:text-crimson transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-20 right-5 z-50 rounded-lg bg-emerald text-emerald-ink px-4 py-2.5 text-xs font-semibold shadow-[var(--shadow-elevated)] flex items-center gap-2"
          >
            <Check className="w-3.5 h-3.5 text-accent" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 space-y-8">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-rule bg-paper-2 p-5">
            <p className="text-xs font-medium text-muted">Total Inquiries</p>
            <p className="font-display text-3xl text-ink mt-1 tabular-nums">
              {kpis.totalInquiries}
            </p>
            <p className="text-xs text-sage font-medium mt-1">
              {kpis.confirmedCount} confirmed / completed
            </p>
          </div>
          <div className="rounded-xl border border-rule bg-paper-2 p-5">
            <p className="text-xs font-medium text-muted">
              Active Pipeline Value
            </p>
            <p className="font-display text-3xl text-accent mt-1 tabular-nums">
              {formatCurrencyINR(kpis.pipelineRevenue)}
            </p>
            <p className="text-xs text-muted mt-1 tabular-nums">
              Confirmed: {formatCurrencyINR(kpis.confirmedRevenue)}
            </p>
          </div>
          <div className="rounded-xl border border-rule bg-paper-2 p-5">
            <p className="text-xs font-medium text-muted">
              Active Guests Queued
            </p>
            <p className="font-display text-3xl text-ink mt-1 tabular-nums">
              {kpis.totalGuests}
            </p>
            <p className="text-xs text-muted mt-1">Across upcoming bookings</p>
          </div>
          <div className="rounded-xl border border-rule bg-paper-2 p-5">
            <p className="text-xs font-medium text-muted">
              Live Menu &amp; Calendar
            </p>
            <p className="font-display text-3xl text-ink mt-1 tabular-nums">
              {cocktails.filter((c) => c.available).length} pours
            </p>
            <p className="text-xs text-muted mt-1">
              {blackouts.length} blackout dates set
            </p>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2 border-b border-rule pb-4">
          {(
            [
              { id: "bookings", label: "Bookings CRM", icon: ClipboardList },
              { id: "menu", label: "Cocktail Menu CMS", icon: Wine },
              { id: "packages", label: "Bar Packages", icon: Package },
              { id: "blackout", label: "Blackout Dates", icon: CalendarOff },
              { id: "settings", label: "Age Gate & Settings", icon: Settings },
            ] as const
          ).map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors flex items-center gap-2 ${
                  active
                    ? "bg-emerald text-emerald-ink"
                    : "border border-rule bg-paper-2 text-ink-2 hover:border-ink hover:text-ink"
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: BOOKINGS CRM */}
        {activeTab === "bookings" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search host, venue, phone or ref (VB-...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg bg-paper-2 border border-rule pl-10 pr-4 py-2 text-xs text-ink focus:border-accent"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["All", ...STATUS_OPTIONS].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      statusFilter === st
                        ? "bg-accent text-accent-ink"
                        : "bg-paper-2 border border-rule text-ink-2 hover:border-ink"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredBookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-rule bg-paper-2 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-md bg-paper-3 px-2.5 py-0.5 text-xs font-semibold text-accent">
                        {b.id}
                      </span>
                      <h2 className="font-display text-xl text-ink">
                        {b.customer_name}
                      </h2>
                      <span className="text-xs text-muted tabular-nums">
                        {b.customer_phone}
                      </span>
                    </div>

                    <p className="text-sm text-ink-2">
                      <strong className="text-ink">{b.event_type}</strong> on{" "}
                      <span className="text-accent font-semibold">
                        {b.event_date}
                      </span>{" "}
                      · {b.city_venue} · {b.guest_count} guests
                    </p>

                    <p className="text-xs text-muted">
                      Tier:{" "}
                      <span className="text-ink font-medium">
                        {b.package_name}
                      </span>{" "}
                      · Menu:{" "}
                      <span className="text-ink-2">
                        {b.selected_cocktails.join(", ") || "Bartender's Choice"}
                      </span>
                    </p>

                    {b.addons.length > 0 && (
                      <p className="text-xs text-muted">
                        Add-ons:{" "}
                        <span className="text-ink-2">{b.addons.join(", ")}</span>
                      </p>
                    )}

                    {b.notes && (
                      <p className="text-xs italic text-muted">
                        &ldquo;{b.notes}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
                    <div className="text-left lg:text-right">
                      <p className="text-xs text-muted">Estimated Quote</p>
                      <p className="font-display text-2xl text-accent tabular-nums">
                        {formatCurrencyINR(b.estimated_total)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Status for ${b.id}`}
                        value={b.status}
                        onChange={(e) =>
                          handleStatusChange(
                            b.id,
                            e.target.value as BookingStatus
                          )
                        }
                        className="rounded-lg bg-paper border border-rule px-3 py-2 text-xs font-medium text-ink focus:border-accent"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setPrepBooking(b)}
                        className="cursor-pointer rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink hover:border-ink transition-colors flex items-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-accent" />
                        Prep Sheet
                      </button>

                      <a
                        href={buildClientReplyWhatsAppUrl({
                          clientPhone: b.customer_phone,
                          customerName: b.customer_name,
                          bookingId: b.id,
                          eventDate: b.event_date,
                          status: b.status,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-emerald px-3.5 py-2 text-xs font-semibold text-emerald-ink hover:opacity-90 transition-opacity flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(b.id)}
                        className="cursor-pointer rounded-lg border border-rule p-2 text-muted hover:border-crimson hover:text-crimson transition-colors"
                        aria-label={`Delete booking ${b.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {filteredBookings.length === 0 && (
                <div className="rounded-xl border border-rule bg-paper-2 p-10 text-center text-sm text-muted">
                  No bookings match the current filter.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: COCKTAIL MENU CMS */}
        {activeTab === "menu" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-ink-2">
                Add, edit, feature, or pause signature cocktails synced live
                with the storefront.
              </p>
              <button
                type="button"
                onClick={openNewCocktailModal}
                className="cursor-pointer rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add Cocktail
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {cocktails.map((drink) => (
                <div
                  key={drink.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between gap-4 bg-paper-2 ${
                    drink.available ? "border-rule" : "border-rule opacity-65"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-semibold text-accent">
                          {drink.spirit} · {drink.flavor}
                        </span>
                        <h3 className="font-display text-xl text-ink mt-0.5">
                          {drink.name}
                        </h3>
                        <p className="text-xs text-muted">{drink.subtitle}</p>
                      </div>
                      <span className="font-display text-lg text-accent tabular-nums">
                        {formatCurrencyINR(drink.price_tier)}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-ink-2 line-clamp-2">
                      {drink.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleCocktailFlag(drink, "available")
                        }
                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium border ${
                          drink.available
                            ? "border-sage/40 text-sage bg-sage/10"
                            : "border-rule text-muted"
                        }`}
                      >
                        {drink.available ? "Live" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleCocktailFlag(drink, "featured")
                        }
                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium border ${
                          drink.featured
                            ? "border-accent/50 text-accent bg-accent/10"
                            : "border-rule text-muted"
                        }`}
                      >
                        {drink.featured ? "Featured" : "Standard"}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditCocktailModal(drink)}
                        className="cursor-pointer rounded-lg border border-rule p-1.5 text-ink-2 hover:border-ink hover:text-ink"
                        aria-label={`Edit ${drink.name}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCocktail(drink.id)}
                        className="cursor-pointer rounded-lg border border-rule p-1.5 text-muted hover:border-crimson hover:text-crimson"
                        aria-label={`Delete ${drink.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PACKAGES EDITOR */}
        {activeTab === "packages" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl border border-rule bg-paper-2 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl text-ink">{pkg.name}</h3>
                  <span className="text-xs text-muted">{pkg.id}</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-medium text-ink-2 mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={pkg.tagline}
                      onChange={(e) =>
                        setPackages((prev) =>
                          prev.map((p) =>
                            p.id === pkg.id
                              ? { ...p, tagline: e.target.value }
                              : p
                          )
                        )
                      }
                      className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-medium text-ink-2 mb-1">
                        Base Price (₹)
                      </label>
                      <input
                        type="number"
                        value={pkg.base_price}
                        onChange={(e) =>
                          setPackages((prev) =>
                            prev.map((p) =>
                              p.id === pkg.id
                                ? { ...p, base_price: Number(e.target.value) }
                                : p
                            )
                          )
                        }
                        className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-ink-2 mb-1">
                        Per Guest (₹)
                      </label>
                      <input
                        type="number"
                        value={pkg.per_guest_price}
                        onChange={(e) =>
                          setPackages((prev) =>
                            prev.map((p) =>
                              p.id === pkg.id
                                ? {
                                    ...p,
                                    per_guest_price: Number(e.target.value),
                                  }
                                : p
                            )
                          )
                        }
                        className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-medium text-ink-2 mb-1">
                        Min Guests
                      </label>
                      <input
                        type="number"
                        value={pkg.min_guests}
                        onChange={(e) =>
                          setPackages((prev) =>
                            prev.map((p) =>
                              p.id === pkg.id
                                ? { ...p, min_guests: Number(e.target.value) }
                                : p
                            )
                          )
                        }
                        className="w-full rounded-lg bg-paper border border-rule px-2.5 py-2 text-ink tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-ink-2 mb-1">
                        Hours
                      </label>
                      <input
                        type="number"
                        value={pkg.duration_hours}
                        onChange={(e) =>
                          setPackages((prev) =>
                            prev.map((p) =>
                              p.id === pkg.id
                                ? {
                                    ...p,
                                    duration_hours: Number(e.target.value),
                                  }
                                : p
                            )
                          )
                        }
                        className="w-full rounded-lg bg-paper border border-rule px-2.5 py-2 text-ink tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-ink-2 mb-1">
                        Crew
                      </label>
                      <input
                        type="number"
                        value={pkg.bartenders}
                        onChange={(e) =>
                          setPackages((prev) =>
                            prev.map((p) =>
                              p.id === pkg.id
                                ? { ...p, bartenders: Number(e.target.value) }
                                : p
                            )
                          )
                        }
                        className="w-full rounded-lg bg-paper border border-rule px-2.5 py-2 text-ink tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSavePackage(pkg)}
                  className="w-full cursor-pointer rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors"
                >
                  Save {pkg.name}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: BLACKOUT DATES */}
        {activeTab === "blackout" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddBlackout}
              className="lg:col-span-5 rounded-xl border border-rule bg-paper-2 p-6 space-y-4"
            >
              <h2 className="font-display text-xl text-ink">
                Block Event Date
              </h2>
              <p className="text-xs text-muted">
                Blocked dates immediately show as unavailable on the public
                booking form.
              </p>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={newBlackoutDate}
                  onChange={(e) => setNewBlackoutDate(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-sm text-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Reason
                </label>
                <input
                  type="text"
                  required
                  placeholder="Booked: Private Estate Wedding"
                  value={newBlackoutReason}
                  onChange={(e) => setNewBlackoutReason(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-sm text-ink"
                />
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors"
              >
                Block Date on Calendar
              </button>
            </form>

            <div className="lg:col-span-7 rounded-xl border border-rule bg-paper-2 p-6 space-y-3">
              <h2 className="font-display text-xl text-ink">
                Unavailable Dates ({blackouts.length})
              </h2>
              {blackouts.map((b) => (
                <div
                  key={b.date}
                  className="flex items-center justify-between gap-4 rounded-lg border border-rule bg-paper px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-accent tabular-nums">
                      {b.date}
                    </p>
                    <p className="text-xs text-ink-2">{b.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveBlackout(b.date)}
                    className="cursor-pointer rounded-lg border border-rule px-3 py-1.5 text-xs font-medium text-muted hover:border-crimson hover:text-crimson"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: AGE GATE & SITE SETTINGS */}
        {activeTab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-2xl rounded-xl border border-rule bg-paper-2 p-6 sm:p-8 space-y-5"
          >
            <div>
              <h2 className="font-display text-2xl text-ink">
                Site, WhatsApp &amp; Age Gate Controls
              </h2>
              <p className="text-xs text-muted mt-1">
                Changes apply immediately to the public storefront and WhatsApp
                booking links.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={settings.brand_name}
                  onChange={(e) =>
                    setSettings({ ...settings, brand_name: e.target.value })
                  }
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2 text-sm text-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Default Age Gate Minimum
                </label>
                <select
                  value={settings.min_age_default}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      min_age_default: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2 text-sm text-ink"
                >
                  <option value={18}>18+ (Goa / Rajasthan / HP / Sikkim)</option>
                  <option value={21}>21+ (Pan-India Default)</option>
                  <option value={23}>23+ (Kerala)</option>
                  <option value={25}>25+ (Delhi / Punjab / MH Spirits)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  WhatsApp Digits (Country + Number)
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      whatsapp_number: e.target.value,
                    })
                  }
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2 text-sm text-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Display Phone
                </label>
                <input
                  type="text"
                  value={settings.display_phone}
                  onChange={(e) =>
                    setSettings({ ...settings, display_phone: e.target.value })
                  }
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">
                Hero Announcement Pill
              </label>
              <input
                type="text"
                value={settings.hero_announcement}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero_announcement: e.target.value,
                  })
                }
                className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2 text-sm text-ink"
              />
            </div>

            <div className="border-t border-rule pt-4">
              <label className="block text-xs font-medium text-ink-2 mb-1">
                Rotate Admin PIN (Optional, min 4 characters)
              </label>
              <input
                type="password"
                placeholder="Leave blank to keep current PIN"
                value={newAdminPin}
                onChange={(e) => setNewAdminPin(e.target.value)}
                className="w-full sm:w-64 rounded-lg bg-paper border border-rule px-3.5 py-2 text-sm text-ink"
              />
            </div>

            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-accent px-6 py-3 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors"
            >
              Save Settings
            </button>
          </form>
        )}
      </main>

      {/* Bar Prep & Inventory Calculator Modal */}
      <AnimatePresence>
        {prepBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPrepBooking(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-sm px-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-xl border border-rule bg-paper-2 p-6 sm:p-7 shadow-[var(--shadow-elevated)] space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-rule pb-4">
                <div>
                  <span className="text-xs font-semibold text-accent">
                    Event Bar Prep Sheet ({prepBooking.id})
                  </span>
                  <h3 className="font-display text-2xl text-ink mt-0.5">
                    {prepBooking.customer_name} ({prepBooking.guest_count} guests)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPrepBooking(null)}
                  className="cursor-pointer rounded-lg p-1.5 text-muted hover:text-ink"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-rule bg-paper p-3.5">
                  <p className="text-muted">Estimated Total Pours</p>
                  <p className="font-display text-2xl text-accent mt-1 tabular-nums">
                    {Math.ceil(prepBooking.guest_count * 3.5)} drinks
                  </p>
                </div>
                <div className="rounded-lg border border-rule bg-paper p-3.5">
                  <p className="text-muted">Crystal &amp; Cube Ice</p>
                  <p className="font-display text-2xl text-ink mt-1 tabular-nums">
                    {Math.ceil(prepBooking.guest_count * 0.85)} kg
                  </p>
                </div>
                <div className="rounded-lg border border-rule bg-paper p-3.5">
                  <p className="text-muted">Glassware Pack (1.6x)</p>
                  <p className="font-display text-2xl text-ink mt-1 tabular-nums">
                    {Math.ceil(prepBooking.guest_count * 1.6)} pcs
                  </p>
                </div>
                <div className="rounded-lg border border-rule bg-paper p-3.5">
                  <p className="text-muted">Syrups &amp; Citrus Batch</p>
                  <p className="font-display text-2xl text-ink mt-1 tabular-nums">
                    {Math.ceil((prepBooking.guest_count * 3.5 * 30) / 1000)} L
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-rule bg-paper p-4 text-xs space-y-1.5">
                <p className="font-semibold text-ink">Packing Checklist</p>
                <p className="text-ink-2">
                  Menu:{" "}
                  {prepBooking.selected_cocktails.join(", ") ||
                    "Standard Atelier Menu"}
                </p>
                <p className="text-ink-2">
                  Add-ons:{" "}
                  {prepBooking.addons.length > 0
                    ? prepBooking.addons.join(", ")
                    : "None"}
                </p>
                <p className="text-muted">
                  Venue: {prepBooking.city_venue} on {prepBooking.event_date}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add / Edit Cocktail Modal */}
      <AnimatePresence>
        {editingCocktail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingCocktail(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-sm px-4 py-6"
            role="dialog"
            aria-modal="true"
          >
            <motion.form
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveCocktail}
              className="w-full max-w-xl rounded-xl border border-rule bg-paper-2 p-6 sm:p-7 shadow-[var(--shadow-elevated)] space-y-4 max-h-[88vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <h3 className="font-display text-2xl text-ink">
                  {editingCocktail.id ? "Edit Cocktail" : "New Signature Cocktail"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingCocktail(null)}
                  className="cursor-pointer rounded-lg p-1.5 text-muted hover:text-ink"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-medium text-ink-2 mb-1">
                    Cocktail Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCocktail.name}
                    onChange={(e) =>
                      setEditingCocktail({
                        ...editingCocktail,
                        name: e.target.value,
                      })
                    }
                    className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink-2 mb-1">
                    Subtitle *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCocktail.subtitle}
                    onChange={(e) =>
                      setEditingCocktail({
                        ...editingCocktail,
                        subtitle: e.target.value,
                      })
                    }
                    className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink-2 mb-1">
                    Spirit Base
                  </label>
                  <select
                    value={editingCocktail.spirit}
                    onChange={(e) =>
                      setEditingCocktail({
                        ...editingCocktail,
                        spirit: e.target.value as CocktailSpirit,
                      })
                    }
                    className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                  >
                    {SPIRIT_OPTIONS.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-ink-2 mb-1">
                    Flavor Profile
                  </label>
                  <input
                    type="text"
                    value={editingCocktail.flavor}
                    onChange={(e) =>
                      setEditingCocktail({
                        ...editingCocktail,
                        flavor: e.target.value,
                      })
                    }
                    className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink-2 mb-1">
                    Glassware
                  </label>
                  <input
                    type="text"
                    value={editingCocktail.glassware}
                    onChange={(e) =>
                      setEditingCocktail({
                        ...editingCocktail,
                        glassware: e.target.value,
                      })
                    }
                    className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink-2 mb-1">
                    Garnish
                  </label>
                  <input
                    type="text"
                    value={editingCocktail.garnish}
                    onChange={(e) =>
                      setEditingCocktail({
                        ...editingCocktail,
                        garnish: e.target.value,
                      })
                    }
                    className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink-2 mb-1">
                    ABV Label
                  </label>
                  <input
                    type="text"
                    value={editingCocktail.abv_label}
                    onChange={(e) =>
                      setEditingCocktail({
                        ...editingCocktail,
                        abv_label: e.target.value,
                      })
                    }
                    className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink-2 mb-1">
                    Guide Price (₹)
                  </label>
                  <input
                    type="number"
                    value={editingCocktail.price_tier}
                    onChange={(e) =>
                      setEditingCocktail({
                        ...editingCocktail,
                        price_tier: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink tabular-nums"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-medium text-ink-2 mb-1">
                  Ingredients (comma-separated)
                </label>
                <input
                  type="text"
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                />
              </div>

              <div className="text-xs">
                <label className="block font-medium text-ink-2 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingCocktail.description}
                  onChange={(e) =>
                    setEditingCocktail({
                      ...editingCocktail,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                />
              </div>

              <div className="text-xs">
                <label className="block font-medium text-ink-2 mb-1">
                  Photo Asset
                </label>
                <select
                  value={editingCocktail.image_url}
                  onChange={(e) =>
                    setEditingCocktail({
                      ...editingCocktail,
                      image_url: e.target.value,
                    })
                  }
                  className="w-full rounded-lg bg-paper border border-rule px-3 py-2 text-ink"
                >
                  <option value="/images/cocktail-smoked-amber.jpg">
                    Smoked Amber Rocks Photo
                  </option>
                  <option value="/images/hero-bar.jpg">
                    Candlelit Bar Counter Photo
                  </option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCocktail(null)}
                  className="cursor-pointer rounded-lg border border-rule px-4 py-2 text-xs font-medium text-ink-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-2"
                >
                  Save Cocktail
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
