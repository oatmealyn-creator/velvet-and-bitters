"use client";

import React, { useEffect, useState } from "react";
import { StorefrontClient } from "@/components/StorefrontClient";
import {
  DEFAULT_BLACKOUTS,
  DEFAULT_COCKTAILS,
  DEFAULT_PACKAGES,
  DEFAULT_SETTINGS,
} from "@/lib/seed-defaults";
import type {
  BarPackage,
  BlackoutDate,
  Cocktail,
  SiteSettings,
} from "@/lib/types";

export default function HomePage() {
  const [cocktails, setCocktails] = useState<Cocktail[]>(DEFAULT_COCKTAILS);
  const [packages, setPackages] = useState<BarPackage[]>(DEFAULT_PACKAGES);
  const [blackoutDates, setBlackoutDates] =
    useState<BlackoutDate[]>(DEFAULT_BLACKOUTS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    fetch("/api/storefront")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            cocktails?: Cocktail[];
            packages?: BarPackage[];
            blackoutDates?: BlackoutDate[];
            settings?: SiteSettings;
          } | null
        ) => {
          if (!active || !data) return;
          if (Array.isArray(data.cocktails) && data.cocktails.length > 0)
            setCocktails(data.cocktails);
          if (Array.isArray(data.packages) && data.packages.length > 0)
            setPackages(data.packages);
          if (Array.isArray(data.blackoutDates))
            setBlackoutDates(data.blackoutDates);
          if (data.settings) setSettings(data.settings);
        }
      )
      .catch(() => {
        // Fallback to default seed data if offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <StorefrontClient
      cocktails={cocktails}
      packages={packages}
      blackoutDates={blackoutDates}
      settings={settings}
    />
  );
}
