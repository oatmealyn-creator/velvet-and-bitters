"use client";

import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, CalendarCheck, Flame, MessageCircle } from "lucide-react";

interface HeroSectionProps {
  brandName: string;
  announcement: string;
  whatsappNumber: string;
  menuCount: number;
}

export function HeroSection({
  brandName,
  announcement,
  whatsappNumber,
  menuCount,
}: HeroSectionProps) {
  const { scrollY } = useScroll();
  const imageY = useTransform(scrollY, [0, 700], [0, 48]);
  const cleanWa = whatsappNumber.replace(/\D/g, "") || "917306983080";
  const conciergeUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello ${brandName}! I'd love to check availability and menus for my upcoming event.`
  )}`;

  return (
    <section className="relative pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-hidden">
      {/* Subtle warm radial brass ambiance */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[500px] opacity-30"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(75% 0.13 78 / 0.22), transparent 68%)",
        }}
      />

      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Editorial Headline & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper-2/90 px-3.5 py-1.5 text-xs text-ink-2">
            <Flame className="w-3.5 h-3.5 text-accent shrink-0" />
            <span>{announcement}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl xl:text-[64px] leading-[1.02] text-ink">
            Smoked botanicals, poured after dark.
          </h1>

          <p className="text-base sm:text-lg text-ink-2 leading-relaxed max-w-xl">
            Bespoke mobile cocktail bars, hand-carved crystal ice, and
            theatrical craft mixology tailored for weddings, private soirées,
            and executive galas.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <a
              href="#booking"
              className="rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-accent-ink hover:bg-accent-2 transition-colors flex items-center gap-2"
            >
              <CalendarCheck className="w-4 h-4" />
              Build Bar Quote
            </a>

            <a
              href="#menu"
              className="rounded-full border border-ink-2/60 px-6 py-3.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors flex items-center gap-2"
            >
              Explore {menuCount} Signature Pours
              <ArrowDownRight className="w-4 h-4" />
            </a>
          </div>

          <div className="pt-4 border-t border-rule grid grid-cols-3 gap-4 max-w-lg">
            <div>
              <p className="font-display text-2xl sm:text-3xl text-accent">
                {menuCount}
              </p>
              <p className="text-xs text-muted mt-0.5">House cocktails</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl text-ink">
                100%
              </p>
              <p className="text-xs text-muted mt-0.5">Fresh cold-pressed</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl text-ink">
                1 min
              </p>
              <p className="text-xs text-muted mt-0.5">WhatsApp quote sync</p>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Candlelit Bar Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 relative"
        >
          <div className="relative rounded-[18px] overflow-hidden border border-rule bg-paper-2 shadow-[var(--shadow-card)] aspect-[4/3] lg:aspect-[5/4]">
            <motion.img
              style={{ y: imageY }}
              src="/images/hero-bar.jpg"
              alt="Candlelit Velvet & Bitters bar counter with smoked rosemary old fashioned cocktail"
              className="w-full h-[112%] -mt-[6%] object-cover"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, transparent 40%, oklch(12% 0.008 60 / 0.88) 100%)",
              }}
            />

            {/* Floating Live Concierge Strip */}
            <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-rule/80 bg-paper/85 backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-accent font-medium">
                  Direct Mixology Concierge
                </p>
                <p className="text-sm text-ink mt-0.5">
                  Need a custom wedding or villa bar tonight?
                </p>
              </div>
              <a
                href={conciergeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full bg-paper-3 border border-accent/40 px-4 py-2 text-xs font-semibold text-ink hover:bg-accent hover:text-accent-ink transition-colors flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 text-accent" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
