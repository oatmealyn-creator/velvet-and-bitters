"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  GlassWater,
  Plus,
  Sparkles,
  Wine,
  X,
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
    <section id="menu" className="py-16 sm:py-24 px-4 sm:px-6 bg-paper">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-rule pb-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              Signature pours &amp; zero-proof botanicals
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-2 leading-relaxed">
              Tap any drink for full tasting notes, or add selections straight
              into your event bar quote.
            </p>
          </div>

          {zeroProofOnly ? (
            <div className="rounded-lg border border-rule bg-paper-2 px-4 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-medium text-ink">
                <Sparkles className="w-4 h-4 text-sage shrink-0" />
                <span>Showing Zero-Proof Botanicals (0.0% ABV) only.</span>
              </div>
              <button
                type="button"
                onClick={onReopenAgeGate}
                className="cursor-pointer shrink-0 text-xs font-semibold text-accent underline underline-offset-4 hover:text-accent-2"
              >
                Switch Mode
              </button>
            </div>
          ) : (
            <div
              className="flex flex-wrap items-center gap-5"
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
                    className={`relative cursor-pointer pb-2 text-sm font-semibold transition-colors ${
                      isActive ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {spirit}
                    {isActive && (
                      <motion.span
                        layoutId="spirit-tab-underline"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute left-0 right-0 bottom-0 h-[2px] bg-accent"
                      />
                    )}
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
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`group rounded-xl border bg-paper-2 overflow-hidden flex flex-col justify-between transition-colors ${
                    isSelected
                      ? "border-accent ring-1 ring-accent"
                      : "border-rule hover:border-ink-2/50"
                  }`}
                >
                  <div>
                    <div
                      onClick={() => setActiveDrink(drink)}
                      className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-paper-3"
                    >
                      <img
                        src={drink.image_url}
                        alt={drink.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="rounded-md bg-paper-2/95 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-ink border border-rule">
                          {drink.spirit}
                        </span>
                        <span className="rounded-md bg-emerald/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-emerald-ink">
                          {drink.flavor}
                        </span>
                      </div>
                      <span className="absolute bottom-3 right-3 rounded-md bg-ink/80 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-paper">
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
                          <p className="text-xs text-muted mt-0.5">
                            {drink.subtitle}
                          </p>
                        </div>
                        <span className="font-display text-lg text-accent tabular-nums shrink-0">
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
                            className="rounded-md bg-paper-3 px-2 py-1 text-[11px] font-medium text-ink-2"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 flex items-center justify-between gap-3 border-t border-rule">
                    <button
                      type="button"
                      onClick={() => setActiveDrink(drink)}
                      className="cursor-pointer text-xs font-semibold text-ink-2 hover:text-accent underline underline-offset-4 transition-colors"
                    >
                      Tasting Notes
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSelectCocktail(drink.name)}
                      className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-accent text-accent-ink"
                          : "bg-paper-3 text-ink hover:bg-emerald hover:text-emerald-ink"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Selected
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
          <div className="mt-8 rounded-xl border border-rule bg-paper-2 p-8 text-center text-sm text-muted">
            No drinks match this filter right now. Select All to browse the
            complete menu.
          </div>
        )}
      </div>

      {/* Slide-Over Tasting Notes Drawer */}
      <AnimatePresence>
        {activeDrink && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setActiveDrink(null)}
            className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full bg-paper-2 border-l border-rule shadow-[var(--shadow-elevated)] flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="relative aspect-[4/3] bg-paper-3">
                  <img
                    src={activeDrink.image_url}
                    alt={activeDrink.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setActiveDrink(null)}
                    className="cursor-pointer absolute top-4 right-4 rounded-lg bg-paper-2/90 p-2 text-ink hover:bg-paper-2 transition-colors"
                    aria-label="Close tasting notes"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 sm:p-7 space-y-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-accent">
                      <span>{activeDrink.spirit}</span>
                      <span>/</span>
                      <span>{activeDrink.flavor}</span>
                      <span>/</span>
                      <span>{activeDrink.abv_label}</span>
                    </div>
                    <h3 className="font-display text-3xl text-ink mt-1.5">
                      {activeDrink.name}
                    </h3>
                    <p className="text-sm text-muted mt-0.5">
                      {activeDrink.subtitle}
                    </p>
                  </div>

                  <p className="text-sm text-ink-2 leading-relaxed">
                    {activeDrink.description}
                  </p>

                  <div className="space-y-3 border-t border-rule pt-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted flex items-center gap-1.5">
                        <Wine className="w-3.5 h-3.5 text-accent" />
                        Glassware
                      </span>
                      <span className="text-ink font-semibold">
                        {activeDrink.glassware}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted flex items-center gap-1.5">
                        <GlassWater className="w-3.5 h-3.5 text-accent" />
                        Garnish
                      </span>
                      <span className="text-ink font-semibold">
                        {activeDrink.garnish}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-rule pt-4">
                    <p className="text-xs font-semibold text-muted mb-2.5">
                      Botanicals &amp; House Prep
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDrink.ingredients.map((ing) => (
                        <span
                          key={ing}
                          className="rounded-md bg-paper-3 px-3 py-1.5 text-xs font-medium text-ink"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-rule bg-paper flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-muted">Ala-carte guide</p>
                  <p className="font-display text-2xl text-accent tabular-nums">
                    {formatCurrencyINR(activeDrink.price_tier)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onToggleSelectCocktail(activeDrink.name);
                    setActiveDrink(null);
                  }}
                  className="cursor-pointer rounded-lg bg-accent px-5 py-3 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors"
                >
                  {selectedCocktails.includes(activeDrink.name)
                    ? "Remove from Quote"
                    : "Select for My Event"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
