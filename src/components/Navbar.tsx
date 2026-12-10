"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  Menu,
  X,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import { BrandCrest } from "./BrandCrest";
import type { AgeVerificationState } from "./AgeGateModal";

interface NavbarProps {
  brandName: string;
  whatsappNumber: string;
  displayPhone: string;
  ageState: AgeVerificationState | null;
  selectedCocktailCount: number;
  onReopenAgeGate: () => void;
}

export function Navbar({
  brandName,
  whatsappNumber,
  displayPhone,
  ageState,
  selectedCocktailCount,
  onReopenAgeGate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const cleanWa = whatsappNumber.replace(/\D/g, "") || "917306983080";
  const quickWaUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello ${brandName}, I'd like to inquire about booking a bespoke cocktail bar for an upcoming event.`
  )}`;

  return (
    <header className="fixed top-4 left-4 right-4 z-40 mx-auto max-w-7xl">
      {/* Smooth GPU scroll pour line */}
      <div className="relative overflow-hidden rounded-full border border-rule bg-paper-2/85 backdrop-blur-xl shadow-[var(--shadow-card)]">
        <motion.div
          style={{ scaleX, transformOrigin: "0% 50%" }}
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent pointer-events-none"
        />

        <div className="flex items-center justify-between px-4 sm:px-6 py-3 gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-ink hover:text-accent transition-colors shrink-0"
          >
            <BrandCrest className="w-8 h-8 text-accent" />
            <span className="font-display text-lg sm:text-xl tracking-tight">
              {brandName}
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 text-sm text-ink-2 whitespace-nowrap"
          >
            <a
              href="#menu"
              className="hover:text-accent transition-colors flex items-center gap-1.5"
            >
              The Menu
              {selectedCocktailCount > 0 && (
                <span className="inline-flex items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-accent-ink">
                  {selectedCocktailCount}
                </span>
              )}
            </a>
            <a href="#craft" className="hover:text-accent transition-colors">
              The Craft
            </a>
            <a href="#packages" className="hover:text-accent transition-colors">
              Packages
            </a>
            <a href="#booking" className="hover:text-accent transition-colors">
              Book Bar
            </a>
            <Link
              href="/admin"
              prefetch={false}
              className="hover:text-accent transition-colors flex items-center gap-1.5 text-muted whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Admin
            </Link>
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {ageState && (
              <button
                type="button"
                onClick={onReopenAgeGate}
                className="cursor-pointer rounded-full border border-rule px-3 py-1.5 text-xs text-ink-2 hover:border-accent hover:text-ink transition-colors flex items-center gap-1.5"
                title="Change region or age verification"
              >
                {ageState.zeroProofOnly ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-accent" />
                    Zero-Proof Mode
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                    {ageState.requiredAge}+ Verified
                  </>
                )}
              </button>
            )}

            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{displayPhone}</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden cursor-pointer rounded-full border border-rule p-2 text-ink hover:border-accent transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 rounded-2xl border border-rule bg-paper-2/95 backdrop-blur-xl p-5 shadow-[var(--shadow-card)] lg:hidden space-y-4"
        >
          <div className="flex flex-col gap-3 text-sm text-ink-2">
            <a
              href="#menu"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-accent transition-colors"
            >
              The Cocktail Menu{" "}
              {selectedCocktailCount > 0 ? `(${selectedCocktailCount} chosen)` : ""}
            </a>
            <a
              href="#craft"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-accent transition-colors"
            >
              The Craft &amp; Rituals
            </a>
            <a
              href="#packages"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-accent transition-colors"
            >
              Bar Packages
            </a>
            <a
              href="#booking"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-accent transition-colors"
            >
              Quote &amp; WhatsApp Booking
            </a>
            <Link
              href="/admin"
              prefetch={false}
              onClick={() => setMobileOpen(false)}
              className="py-1 text-muted hover:text-accent transition-colors flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Admin Panel
            </Link>
          </div>

          <div className="border-t border-rule pt-3 flex flex-col gap-2">
            {ageState && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onReopenAgeGate();
                }}
                className="cursor-pointer w-full rounded-full border border-rule px-4 py-2 text-xs text-ink-2 flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                {ageState.zeroProofOnly
                  ? "Zero-Proof Mode (Switch)"
                  : `Age Verified (${ageState.requiredAge}+)`}
              </button>
            )}
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-full bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Concierge ({displayPhone})
            </a>
          </div>
        </motion.div>
      )}
    </header>
  );
}
