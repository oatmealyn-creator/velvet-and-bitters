"use client";

import React, { useEffect, useState } from "react";
import { AdminDashboard } from "@/components/AdminDashboard";
import { DEFAULT_SETTINGS } from "@/lib/seed-defaults";
import type {
  BarPackage,
  BlackoutDate,
  Booking,
  Cocktail,
  SiteSettings,
} from "@/lib/types";

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [cocktails, setCocktails] = useState<Cocktail[]>([]);
  const [packages, setPackages] = useState<BarPackage[]>([]);
  const [blackouts, setBlackouts] = useState<BlackoutDate[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [authRes, sfRes] = await Promise.all([
          fetch("/api/admin/auth"),
          fetch("/api/storefront"),
        ]);

        const authData = authRes.ok
          ? ((await authRes.json()) as { authenticated: boolean })
          : { authenticated: false };

        if (sfRes.ok) {
          const sf = (await sfRes.json()) as {
            packages?: BarPackage[];
            blackoutDates?: BlackoutDate[];
            settings?: SiteSettings;
          };
          if (active) {
            if (sf.packages) setPackages(sf.packages);
            if (sf.blackoutDates) setBlackouts(sf.blackoutDates);
            if (sf.settings) setSettings(sf.settings);
          }
        }

        if (authData.authenticated) {
          const [bRes, cRes] = await Promise.all([
            fetch("/api/bookings"),
            fetch("/api/admin/cocktails"),
          ]);
          if (active) {
            setAuthenticated(true);
            if (bRes.ok) {
              const bd = (await bRes.json()) as { bookings: Booking[] };
              setBookings(bd.bookings || []);
            }
            if (cRes.ok) {
              const cd = (await cRes.json()) as { cocktails: Cocktail[] };
              setCocktails(cd.cocktails || []);
            }
          }
        }
      } finally {
        if (active) setReady(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen bg-paper text-ink flex items-center justify-center text-sm text-muted">
        Loading Concierge Operations...
      </div>
    );
  }

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialBookings={bookings}
      initialCocktails={cocktails}
      initialPackages={packages}
      initialBlackouts={blackouts}
      initialSettings={settings}
    />
  );
}
