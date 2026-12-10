"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, ChevronRight, MessageCircle } from "lucide-react";
import type { Cocktail } from "@/lib/types";

interface HeroSectionProps {
  brandName: string;
  announcement: string;
  whatsappNumber: string;
  cocktails: Cocktail[];
}

const MARQUEE_BOTANICALS = [
  "Torched Rosemary",
  "Kashmiri Saffron",
  "Gondhoraj Lime",
  "Hibiscus Reduction",
  "Hand-Carved Clear Ice",
  "Chikmagalur Espresso",
  "Burnt Palm Jaggery",
  "Wild Elderflower Hydrosol",
];

export function HeroSection({
  brandName,
  announcement,
  whatsappNumber,
  cocktails,
}: HeroSectionProps) {
  const featured = cocktails.slice(0, 3);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const activeSpotlight = featured[spotlightIdx] || cocktails[0];

  const cleanWa = whatsappNumber.replace(/\D/g, "") || "917306983080";
  const conciergeUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello ${brandName}! I'd love to check availability and menus for an upcoming event.`
  )}`;

  return (
    <section className="relative bg-paper pt-10 sm:pt-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pb-14 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Editorial Copy & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <p className="inline-block rounded-md bg-paper-3 px-3 py-1.5 text-xs font-medium text-ink-2 border border-rule">
            {announcement}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl xl:text-[62px] leading-[1.03] text-ink">
            Bespoke cocktail bars, poured at your table.
          </h1>

          <p className="text-base sm:text-lg text-ink-2 leading-relaxed max-w-xl">
            Mobile walnut-and-brass bars, hand-carved crystal ice, and smoked
            craft mixology for weddings, villa soirées, and private celebrations
            across India.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#booking"
              className="rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold text-accent-ink hover:bg-accent-2 transition-colors flex items-center gap-2"
            >
              <CalendarCheck className="w-4 h-4" />
              Build Your Bar Quote
            </a>

            <a
              href="#menu"
              className="rounded-lg border border-rule bg-paper-2 px-6 py-3.5 text-sm font-semibold text-ink hover:border-ink transition-colors flex items-center gap-1.5"
            >
              Explore the Menu
              <ChevronRight className="w-4 h-4 text-accent" />
            </a>
          </div>

          {/* Interactive Signature Pour Switcher */}
          {featured.length > 0 && activeSpotlight && (
            <div className="pt-4 border-t border-rule">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-muted">
                  Tonight&apos;s Spotlight Pour
                </span>
                <div className="flex items-center gap-1.5">
                  {featured.map((drink, i) => (
                    <button
                      key={drink.id}
                      type="button"
                      onClick={() => setSpotlightIdx(i)}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        i === spotlightIdx
                          ? "bg-emerald text-emerald-ink"
                          : "bg-paper-3 text-ink-2 hover:text-ink"
                      }`}
                    >
                      {drink.name}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSpotlight.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-between gap-4 rounded-xl border border-rule bg-paper-2 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-display text-lg text-ink truncate">
                      {activeSpotlight.name}
                    </p>
                    <p className="text-xs text-muted truncate">
                      {activeSpotlight.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-paper-3 px-2.5 py-1 text-xs font-semibold text-accent">
                    {activeSpotlight.spirit}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* Right: Focal Aperture Reveal Stage */}
        <motion.div
          initial={{ clipPath: "inset(6% 0% 6% 0% round 12px)", opacity: 0.85 }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 12px)", opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <div className="relative rounded-xl overflow-hidden border border-rule bg-emerald aspect-[4/3] lg:aspect-[5/4] shadow-[var(--shadow-elevated)]">
            <motion.img
              initial={{ scale: 1.06 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              src={
                activeSpotlight?.image_url || "/images/hero-bar.jpg"
              }
              alt={
                activeSpotlight
                  ? `${activeSpotlight.name} served at Velvet & Bitters`
                  : "Velvet & Bitters cocktail bar"
              }
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, transparent 48%, rgba(21, 27, 24, 0.86) 100%)",
              }}
            />

            <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-paper-2/95 backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-rule">
              <div>
                <p className="text-xs font-semibold text-accent">
                  Direct WhatsApp Concierge
                </p>
                <p className="text-sm font-medium text-ink mt-0.5">
                  Instant date check &amp; tasting coordination
                </p>
              </div>
              <a
                href={conciergeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-lg bg-emerald px-4 py-2.5 text-xs font-semibold text-emerald-ink hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Message Us
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Continuous GPU Botanicals Marquee */}
      <div className="marquee-wrap border-y border-rule bg-emerald text-emerald-ink overflow-hidden py-3">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs font-medium">
          {[...MARQUEE_BOTANICALS, ...MARQUEE_BOTANICALS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="flex items-center gap-10">
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent inline-block" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
