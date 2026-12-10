"use client";

import React from "react";
import { motion } from "framer-motion";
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
      className="py-16 sm:py-24 px-4 sm:px-6 border-t border-rule"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-xs text-accent font-medium mb-2">
            Mobile Bar Configurations
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-ink">
            Tailored tiers for every soirée.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-2 leading-relaxed">
            Every tier includes portable designer bar counters, crystal
            glassware, house-made mixers, ice logistics, and uniformed
            mixologists.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {packages.map((pkg, index) => {
            const isSelected = selectedPackageId === pkg.id;
            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className={`rounded-[18px] border p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                  pkg.is_popular || isSelected
                    ? "border-accent bg-paper-3 grained"
                    : "border-rule bg-paper-2"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl text-ink">
                      {pkg.name}
                    </h3>
                    {pkg.is_popular && (
                      <span className="rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-accent-ink flex items-center gap-1 shrink-0">
                        <Sparkles className="w-3 h-3" />
                        Most Booked
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-muted">{pkg.tagline}</p>

                  <div className="mt-5 pb-5 border-b border-rule flex items-baseline gap-2">
                    <span className="font-display text-3xl sm:text-4xl text-accent">
                      {formatCurrencyINR(pkg.base_price)}
                    </span>
                    <span className="text-xs text-ink-2">
                      setup + {formatCurrencyINR(pkg.per_guest_price)} / guest
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-ink-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 border border-rule">
                      <Clock className="w-3.5 h-3.5 text-accent" />
                      {pkg.duration_hours} hrs service
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 border border-rule">
                      <Users className="w-3.5 h-3.5 text-accent" />
                      {pkg.bartenders} mixologists · min {pkg.min_guests} guests
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm text-ink-2">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-4 border-t border-rule">
                  <a
                    href="#booking"
                    onClick={() => onSelectPackage(pkg.id)}
                    className={`w-full rounded-full px-5 py-3 text-xs font-semibold transition-colors flex items-center justify-center ${
                      isSelected
                        ? "bg-accent text-accent-ink"
                        : "border border-ink-2/60 text-ink hover:bg-accent hover:text-accent-ink hover:border-accent"
                    }`}
                  >
                    {isSelected ? "Selected in Quote Builder" : `Select ${pkg.name}`}
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
