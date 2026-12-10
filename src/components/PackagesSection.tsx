"use client";

import React from "react";
import { Check, Clock, Users, Sparkles } from "lucide-react";
import type { BarPackage } from "@/lib/types";
import { formatCurrencyINR } from "@/lib/whatsapp";

interface PackagesSectionProps {
  packages: BarPackage[];
  selectedPackageId: string;
  onSelectPackage: (pkgId: string) => void;
}

export function PackagesSection({
  packages,
  selectedPackageId,
  onSelectPackage,
}: PackagesSectionProps) {
  return (
    <section
      id="packages"
      className="py-16 sm:py-24 px-4 sm:px-6 bg-paper-3 border-y border-rule"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-5xl text-ink">
            Tailored tiers for every soirée
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-2 leading-relaxed">
            Every tier includes portable designer bar counters, crystal
            glassware, house-made mixers, ice logistics, and uniformed
            mixologists.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => {
            const isSelected = selectedPackageId === pkg.id;
            return (
              <div
                key={pkg.id}
                className={`rounded-xl bg-paper-2 p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                  isSelected
                    ? "border-2 border-accent"
                    : pkg.is_popular
                    ? "border-2 border-emerald"
                    : "border border-rule"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl text-ink">
                      {pkg.name}
                    </h3>
                    {pkg.is_popular && (
                      <span className="rounded-md bg-emerald px-2.5 py-1 text-[11px] font-semibold text-emerald-ink flex items-center gap-1 shrink-0">
                        <Sparkles className="w-3 h-3" />
                        Most Booked
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-muted">{pkg.tagline}</p>

                  <div className="mt-5 pb-5 border-b border-rule flex items-baseline gap-2">
                    <span className="font-display text-3xl sm:text-4xl text-accent tabular-nums">
                      {formatCurrencyINR(pkg.base_price)}
                    </span>
                    <span className="text-xs text-ink-2 tabular-nums">
                      setup + {formatCurrencyINR(pkg.per_guest_price)} / guest
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-3 px-2.5 py-1">
                      <Clock className="w-3.5 h-3.5 text-accent" />
                      {pkg.duration_hours} hrs service
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-3 px-2.5 py-1">
                      <Users className="w-3.5 h-3.5 text-accent" />
                      {pkg.bartenders} mixologists (min {pkg.min_guests})
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm text-ink-2">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-4 border-t border-rule">
                  <a
                    href="#booking"
                    onClick={() => onSelectPackage(pkg.id)}
                    className={`w-full rounded-lg px-5 py-3 text-xs font-semibold transition-colors flex items-center justify-center ${
                      isSelected
                        ? "bg-accent text-accent-ink"
                        : "bg-paper-3 text-ink hover:bg-emerald hover:text-emerald-ink"
                    }`}
                  >
                    {isSelected
                      ? "Selected in Quote Builder"
                      : `Select ${pkg.name}`}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
