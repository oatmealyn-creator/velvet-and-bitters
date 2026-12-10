"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  GlassWater,
  Plus,
  Sparkles,
  X,
  Wine,
} from "lucide-react";
import type { Cocktail } from "@/lib/types";
import { formatCurrencyINR } from "@/lib/whatsapp";

interface CocktailMenuSectionProps {
  cocktails: Cocktail[];
  zeroProofOnly: boolean;
  selectedCocktails: string[];
  onToggleSelectCocktail: (name: string) => void;
  onReopenAgeGate: () => void;
}

const SPIRIT_TABS = [
  "All",
  "Bourbon",
  "Gin",
  "Agave",
  "Vodka",
  "Zero-Proof",
] as const;

export function CocktailMenuSection({
  cocktails,
  zeroProofOnly,
  selectedCocktails,
  onToggleSelectCocktail,
  onReopenAgeGate,
}: CocktailMenuSectionProps) {
  const [activeSpirit, setActiveSpirit] = useState<string>(
    zeroProofOnly ? "Zero-Proof" : "All"
  );
  const [activeDrink, setActiveDrink] = useState<Cocktail | null>(null);

  const visibleCocktails = useMemo(() => {
    const base = zeroProofOnly
      ? cocktails.filter((c) => c.spirit === "Zero-Proof")
      : cocktails;

    if (activeSpirit === "All" || zeroProofOnly) return base;
    return base.filter((c) => c.spirit === activeSpirit);
  }, [cocktails, activeSpirit, zeroProofOnly]);

  return (
    <section
      id="menu"
      className="py-16 sm:py-24 px-4 sm:px-6 border-t border-rule"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs text-accent font-medium mb-2">
              The Liquid Archive
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              Signature pours &amp; botanical zero-proofs.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-2 leading-relaxed">
              Select drinks to add them straight to your event bar quote.
              Every syrup, shrub, and tincture is house-macerated 48 hours
              before service.
            </p>
          </div>

          {zeroProofOnly ? (
            <div className="rounded-xl border border-accent/40 bg-paper-2 px-4 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-ink-2">
                <Sparkles className="w-4 h-4 text-accent shrink-0" />
                <span>
                  Viewing Zero-Proof Botanicals (0.0% ABV) only.
                </span>
              </div>
              <button
                type="button"
                onClick={onReopenAgeGate}
                className="cursor-pointer shrink-0 text-xs font-semibold text-accent underline underline-offset-4 hover:text-accent-2"
              >
                Verify Age
              </button>
            </div>
          ) : (
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-full border border-rule bg-paper-2 p-1.5"
              role="tablist"
              aria-label="Filter cocktails by spirit"
            >
              {SPIRIT_TABS.map((spirit) => {
                const isActive = activeSpirit === spirit;
                return (
                  <button
                    key={spirit}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSpirit(spirit)}
                    className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? "text-accent-ink"
                        : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="spirit-pill-highlight"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-accent"
                      />
                    )}
                    <span className="relative z-10">{spirit}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cocktail Grid */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {visibleCocktails.map((drink) => {
              const isSelected = selectedCocktails.includes(drink.name);
              return (
                <motion.article
                  key={drink.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.32 }}
                  whileHover={{ y: -4 }}
                  className={`group rounded-[16px] border overflow-hidden flex flex-col justify-between transition-colors ${
                    isSelected
                      ? "border-accent bg-paper-3"
                      : "border-rule bg-paper-2 hover:border-ink-2/40"
                  }`}
                >
                  <div>
                    <div
                      onClick={() => setActiveDrink(drink)}
                      className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-paper"
                    >
                      <img
                        src={drink.image_url}
                        alt={drink.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            "linear-gradient(180deg, transparent 50%, oklch(12% 0.008 60 / 0.85) 100%)",
                        }}
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="rounded-full bg-paper/85 backdrop-blur-md border border-rule px-2.5 py-1 text-[11px] font-medium text-ink">
                          {drink.spirit}
                        </span>
                        <span className="rounded-full bg-paper/85 backdrop-blur-md border border-rule px-2.5 py-1 text-[11px] text-accent">
                          {drink.flavor}
                        </span>
                      </div>
                      <span className="absolute bottom-3 right-3 rounded-full bg-paper/85 backdrop-blur-md border border-rule px-2.5 py-1 text-[11px] text-ink-2">
                        {drink.abv_label}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3
                            onClick={() => setActiveDrink(drink)}
                            className="font-display text-2xl text-ink cursor-pointer group-hover:text-accent transition-colors"
                          >
                            {drink.name}
                          </h3>
                          <p className="text-xs italic text-muted mt-0.5">
                            {drink.subtitle}
                          </p>
                        </div>
                        <span className="font-display text-lg text-accent shrink-0">
                          {formatCurrencyINR(drink.price_tier)}
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-ink-2 line-clamp-2 leading-relaxed">
                        {drink.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {drink.ingredients.slice(0, 3).map((ing) => (
                          <span
                            key={ing}
                            className="rounded-md bg-paper px-2 py-1 text-[11px] text-ink-2 border border-rule/70"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-rule/60">
                    <button
                      type="button"
                      onClick={() => setActiveDrink(drink)}
                      className="cursor-pointer text-xs font-medium text-ink-2 hover:text-accent underline underline-offset-4 transition-colors"
                    >
                      Tasting Notes
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSelectCocktail(drink.name)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-accent text-accent-ink"
                          : "border border-rule text-ink hover:border-accent hover:text-accent"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          In Event Menu
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          Add to Quote
                        </>
                      )}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {visibleCocktails.length === 0 && (
          <div className="mt-8 rounded-2xl border border-rule bg-paper-2 p-8 text-center text-sm text-muted">
            No drinks match this filter right now. Try selecting All spirits.
          </div>
        )}
      </div>

      {/* Tasting Notes Detail Drawer/Modal */}
      <AnimatePresence>
        {activeDrink && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveDrink(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-paper/85 backdrop-blur-md px-4 py-6"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-[18px] bg-paper-2 border border-rule overflow-hidden shadow-[var(--shadow-card)] grid grid-cols-1 md:grid-cols-12"
            >
              <div className="md:col-span-5 relative min-h-[240px] bg-paper">
                <img
                  src={activeDrink.image_url}
                  alt={activeDrink.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs text-accent font-medium">
                        {activeDrink.spirit} · {activeDrink.flavor} ·{" "}
                        {activeDrink.abv_label}
                      </span>
                      <h3 className="font-display text-3xl text-ink mt-1">
                        {activeDrink.name}
                      </h3>
                      <p className="text-xs italic text-muted mt-0.5">
                        {activeDrink.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveDrink(null)}
                      className="cursor-pointer rounded-full p-1.5 text-muted hover:bg-paper-3 hover:text-ink"
                      aria-label="Close tasting notes"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="mt-4 text-sm text-ink-2 leading-relaxed">
                    {activeDrink.description}
                  </p>

                  <div className="mt-5 space-y-2.5 border-t border-rule pt-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted flex items-center gap-1.5">
                        <Wine className="w-3.5 h-3.5 text-accent" />
                        Glassware
                      </span>
                      <span className="text-ink font-medium">
                        {activeDrink.glassware}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted flex items-center gap-1.5">
                        <GlassWater className="w-3.5 h-3.5 text-accent" />
                        Garnish
                      </span>
                      <span className="text-ink font-medium">
                        {activeDrink.garnish}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs text-muted mb-2">
                      Botanicals &amp; House Prep
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDrink.ingredients.map((ing) => (
                        <span
                          key={ing}
                          className="rounded-full border border-rule bg-paper px-3 py-1 text-xs text-ink-2"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-rule flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-muted">Ala-carte guide</p>
                    <p className="font-display text-xl text-accent">
                      {formatCurrencyINR(activeDrink.price_tier)} / serve
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleSelectCocktail(activeDrink.name);
                      setActiveDrink(null);
                    }}
                    className="cursor-pointer rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors"
                  >
                    {selectedCocktails.includes(activeDrink.name)
                      ? "Remove from Event"
                      : "Select for My Event"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
