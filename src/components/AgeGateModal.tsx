"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Sparkles } from "lucide-react";
import { BrandCrest } from "./BrandCrest";

export interface AgeVerificationState {
  verified: boolean;
  zeroProofOnly: boolean;
  selectedState: string;
  requiredAge: number;
}

interface AgeGateModalProps {
  brandName: string;
  defaultMinAge: number;
  onVerified: (state: AgeVerificationState) => void;
}

const STORAGE_KEY = "vb_age_gate_v2";
const emptySubscribe = () => () => {};

function readStoredVerification(): AgeVerificationState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AgeVerificationState & {
      expiresAt: number;
    };
    if (parsed.expiresAt > Date.now() && parsed.verified) {
      return {
        verified: true,
        zeroProofOnly: Boolean(parsed.zeroProofOnly),
        selectedState: parsed.selectedState || "Pan-India / Default",
        requiredAge: parsed.requiredAge || 21,
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function AgeGateModal({
  brandName,
  defaultMinAge,
  onVerified,
}: AgeGateModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);

  const stored = isClient ? readStoredVerification() : null;
  const isOpen = isClient && !dismissed && !stored;
  const requiredAge = defaultMinAge || 21;

  useEffect(() => {
    if (stored) {
      onVerified(stored);
    }
  }, [stored, onVerified]);

  const handleConfirm = (zeroProofOnly: boolean) => {
    const result: AgeVerificationState = {
      verified: true,
      zeroProofOnly,
      selectedState: "Pan-India / Default",
      requiredAge,
    };

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...result,
          expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 30,
        })
      );
    } catch {
      // Ignore storage error
    }

    setDismissed(true);
    onVerified(result);
  };

  if (!isClient) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="age-gate-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 backdrop-blur-md px-4 py-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="age-gate-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md overflow-hidden rounded-xl border border-rule bg-paper-2 shadow-[var(--shadow-elevated)]"
          >
            <div className="bg-emerald px-7 py-6 text-emerald-ink flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BrandCrest className="w-8 h-8 text-emerald-ink" />
                <span className="font-display text-xl tracking-tight">
                  {brandName}
                </span>
              </div>
              <span className="rounded-md bg-emerald-ink/15 px-2.5 py-1 text-xs font-medium">
                {requiredAge}+
              </span>
            </div>

            <div className="p-7 sm:p-8 space-y-5">
              <div>
                <h2
                  id="age-gate-title"
                  className="font-display text-2xl sm:text-3xl text-ink leading-tight"
                >
                  Confirm you are of legal drinking age
                </h2>
                <p className="mt-2.5 text-sm text-ink-2 leading-relaxed">
                  You must be at least {requiredAge} years old (or the legal
                  age in your state) to browse our spirit-forward cocktail menus
                  and mobile bar packages.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleConfirm(false)}
                  className="cursor-pointer rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-accent-ink hover:bg-accent-2 transition-colors flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Yes, I&apos;m {requiredAge}+
                </button>

                <button
                  type="button"
                  onClick={() => handleConfirm(true)}
                  className="cursor-pointer rounded-lg border border-rule bg-paper px-4 py-3 text-sm font-medium text-ink hover:border-ink transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-sage" />
                  Zero-Proof Only
                </button>
              </div>

              <p className="border-t border-rule pt-4 text-xs text-muted leading-relaxed">
                Bartending &amp; event bar catering only. No direct liquor
                delivery. Valid govt ID checked at events (18+ / 21+ / 23+ / 25+
                by state). Drink responsibly.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
