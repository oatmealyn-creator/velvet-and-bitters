"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Droplets, Flame, Snowflake } from "lucide-react";

const RITUALS = [
  {
    id: "smoke",
    title: "Table-Side Smoked Aromatics",
    subtitle: "Rosemary, cinnamon bark & applewood torched to order",
    description:
      "Every amber-spirit serve finishes beneath a crystal cloche infused with charred botanicals, locking warm aromatic smoke directly onto expressed citrus oils.",
    detailLabel: "Infusion window",
    detailValue: "48-hour house maceration",
    icon: Flame,
  },
  {
    id: "ice",
    title: "Directional Crystal Ice",
    subtitle: "Hand-carved 2-inch cubes & custom brass monograms",
    description:
      "Slow-frozen directional blocks cut crystal-clear so dilution stays silky and slow across humid coastal evenings and outdoor garden receptions.",
    detailLabel: "Melt profile",
    detailValue: "Zero cloudy air pockets",
    icon: Snowflake,
  },
  {
    id: "zero-proof",
    title: "Distilled Zero-Proof Botanicals",
    subtitle: "Non-alcoholic hydrosols crafted with equal theatre",
    description:
      "Guests skipping spirits still enjoy copper-shaker theatre — wild elderflower, Gondhoraj lime, basil hydrosols, and house-fermented berry shrubs.",
    detailLabel: "ABV",
    detailValue: "0.0% full botanical ritual",
    icon: Droplets,
  },
];

export function CraftPhilosophySection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = RITUALS[activeIdx];
  const Icon = current.icon;

  return (
    <section
      id="craft"
      className="py-16 sm:py-24 px-4 sm:px-6 bg-emerald text-emerald-ink"
    >
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-6">
          <h2 className="font-display text-3xl sm:text-5xl text-emerald-ink">
            Three rituals behind every pour
          </h2>

          <div className="space-y-3">
            {RITUALS.map((ritual, idx) => {
              const active = idx === activeIdx;
              const ItemIcon = ritual.icon;
              return (
                <button
                  key={ritual.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`w-full cursor-pointer text-left rounded-xl border p-4 transition-colors flex items-start gap-3.5 ${
                    active
                      ? "border-accent bg-emerald-ink/10"
                      : "border-emerald-ink/15 bg-transparent hover:border-emerald-ink/35"
                  }`}
                >
                  <span
                    className={`rounded-lg p-2 shrink-0 ${
                      active
                        ? "bg-accent text-accent-ink"
                        : "bg-emerald-ink/10 text-emerald-ink"
                    }`}
                  >
                    <ItemIcon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-display text-lg text-emerald-ink">
                      {ritual.title}
                    </p>
                    <p className="text-xs text-emerald-ink/75 mt-0.5">
                      {ritual.detailValue}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-emerald-ink/15 bg-paper-2 text-ink overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-paper-3">
              <img
                src="/images/cocktail-smoked-amber.jpg"
                alt="Hand-carved crystal ice cube in smoked cocktail glass"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="sm:col-span-7 p-7 sm:p-9 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, clipPath: "inset(0 0 12% 0)" }}
                  animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-3 px-2.5 py-1 text-xs font-semibold text-accent">
                    <Icon className="w-3.5 h-3.5" />
                    House Craft
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl text-ink mt-4">
                    {current.title}
                  </h3>
                  <p className="text-xs text-muted mt-1">{current.subtitle}</p>
                  <p className="mt-4 text-sm text-ink-2 leading-relaxed">
                    {current.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 pt-4 border-t border-rule flex items-center justify-between text-xs">
                <span className="text-muted">{current.detailLabel}</span>
                <span className="text-ink font-semibold">
                  {current.detailValue}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
