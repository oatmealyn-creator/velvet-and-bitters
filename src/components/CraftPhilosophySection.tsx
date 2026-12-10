"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Snowflake, Droplets } from "lucide-react";

const RITUALS = [
  {
    id: "smoke",
    step: "01",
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
    step: "02",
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
    step: "03",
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
      className="py-16 sm:py-24 px-4 sm:px-6 border-t border-rule"
    >
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs text-accent font-medium mb-2">
              Bar Craft &amp; Theatre
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              Three rituals behind every pour.
            </h2>
          </div>

          <div className="space-y-2.5">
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
                      ? "border-accent bg-paper-3"
                      : "border-rule bg-paper-2 hover:border-ink-2/40"
                  }`}
                >
                  <span
                    className={`rounded-lg p-2 shrink-0 ${
                      active
                        ? "bg-accent text-accent-ink"
                        : "bg-paper text-accent border border-rule"
                    }`}
                  >
                    <ItemIcon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs text-muted">
                      {ritual.step} · {ritual.detailValue}
                    </p>
                    <p className="font-display text-lg text-ink mt-0.5">
                      {ritual.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative rounded-[18px] border border-rule bg-paper-2 grained overflow-hidden shadow-[var(--shadow-card)] grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-paper">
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
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28 }}
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper px-3 py-1 text-xs text-accent">
                    <Icon className="w-3.5 h-3.5" />
                    Ritual {current.step}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl text-ink mt-4">
                    {current.title}
                  </h3>
                  <p className="text-xs italic text-muted mt-1">
                    {current.subtitle}
                  </p>
                  <p className="mt-4 text-sm text-ink-2 leading-relaxed">
                    {current.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 pt-4 border-t border-rule flex items-center justify-between text-xs">
                <span className="text-muted">{current.detailLabel}</span>
                <span className="text-accent font-medium">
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
