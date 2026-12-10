"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Sparkles, AlertTriangle } from "lucide-react";
import { INDIAN_STATE_LDA } from "@/lib/types";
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

const STORAGE_KEY = "vb_age_gate_v1";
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
        selectedState: parsed.selectedState || INDIAN_STATE_LDA[0].state,
        requiredAge: parsed.requiredAge || 21,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function calculateExactAge(day: number, month: number, year: number): number {
  const today = new Date();
  const birth = new Date(year, month - 1, day);
  if (
    birth.getFullYear() !== year ||
    birth.getMonth() !== month - 1 ||
    birth.getDate() !== day
  ) {
    return -1;
  }
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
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
  const [selectedState, setSelectedState] = useState(INDIAN_STATE_LDA[0].state);
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [rememberDevice, setRememberDevice] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [underageDenied, setUnderageDenied] = useState(false);

  const stored = isClient ? readStoredVerification() : null;
  const isOpen = isClient && !dismissed && !stored;

  const stateEntry =
    INDIAN_STATE_LDA.find((s) => s.state === selectedState) ||
    INDIAN_STATE_LDA[0];
  const effectiveMinAge = Math.max(stateEntry.minAge, defaultMinAge || 18);

  useEffect(() => {
    if (stored) {
      onVerified(stored);
    }
  }, [stored, onVerified]);

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setUnderageDenied(false);

    const d = Number(day);
    const m = Number(month);
    const y = Number(year);

    if (!d || !m || !y || year.length !== 4 || y < 1920 || y > 2026) {
      setErrorMsg("Enter a valid date of birth (DD / MM / YYYY).");
      return;
    }

    const age = calculateExactAge(d, m, y);
    if (age < 0) {
      setErrorMsg("That calendar date does not exist. Please check your DOB.");
      return;
    }

    if (age < effectiveMinAge) {
      setUnderageDenied(true);
      setErrorMsg(
        `You must be at least ${effectiveMinAge} years old in ${selectedState} to view alcoholic spirit menus.`
      );
      return;
    }

    const result: AgeVerificationState = {
      verified: true,
      zeroProofOnly: false,
      selectedState,
      requiredAge: effectiveMinAge,
    };

    if (rememberDevice) {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            ...result,
            expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 30,
          })
        );
      } catch {
        // Ignore storage write failure
      }
    }

    setDismissed(true);
    onVerified(result);
  };

  const handleZeroProofEnter = () => {
    const result: AgeVerificationState = {
      verified: true,
      zeroProofOnly: true,
      selectedState,
      requiredAge: effectiveMinAge,
    };
    setDismissed(true);
    onVerified(result);
  };

  if (!isClient) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="age-gate-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeInOut" } }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-paper/95 backdrop-blur-xl px-4 py-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="age-gate-title"
        >
          {/* Ambient radial brass vignette */}
          <div
            className="pointer-events-none fixed inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(circle at 50% 35%, oklch(75% 0.13 78 / 0.18), transparent 60%)",
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg rounded-[18px] bg-paper-2 grained border border-rule p-7 sm:p-9 shadow-[var(--shadow-card)]"
          >
            <div className="flex flex-col items-center text-center">
              <motion.div
                initial={{ rotate: -8, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.55 }}
                className="mb-4 text-accent"
              >
                <BrandCrest className="w-12 h-12" />
              </motion.div>

              <p className="text-xs text-muted mb-1">
                Responsible Hospitality &amp; Age Verification
              </p>
              <h2
                id="age-gate-title"
                className="font-display text-3xl sm:text-4xl text-ink tracking-tight"
              >
                {brandName}
              </h2>
              <p className="mt-2.5 text-sm text-ink-2 max-w-md leading-relaxed">
                Our bespoke cocktail portfolio showcases alcoholic mixology.
                Verify your date of birth to enter in accordance with Indian
                state excise norms.
              </p>
            </div>

            <form onSubmit={handleVerifySubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="lda-state"
                  className="block text-xs font-medium text-muted mb-1.5"
                >
                  Event Region / Legal Drinking Age Standard
                </label>
                <select
                  id="lda-state"
                  value={selectedState}
                  onChange={(e) => {
                    setSelectedState(e.target.value);
                    setUnderageDenied(false);
                    setErrorMsg("");
                  }}
                  className="w-full rounded-lg bg-paper border border-rule px-3.5 py-2.5 text-sm text-ink focus:border-accent"
                >
                  {INDIAN_STATE_LDA.map((item) => (
                    <option key={item.state} value={item.state}>
                      {item.state} ({Math.max(item.minAge, defaultMinAge)}+ yrs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-muted mb-1.5">
                  Date of Birth (Minimum {effectiveMinAge} years required)
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label htmlFor="dob-day" className="sr-only">
                      Day
                    </label>
                    <input
                      id="dob-day"
                      type="number"
                      min={1}
                      max={31}
                      placeholder="DD"
                      value={day}
                      onChange={(e) => setDay(e.target.value)}
                      className="w-full rounded-lg bg-paper border border-rule px-3 py-2.5 text-center text-sm text-ink placeholder:text-muted/60 focus:border-accent"
                    />
                  </div>
                  <div>
                    <label htmlFor="dob-month" className="sr-only">
                      Month
                    </label>
                    <input
                      id="dob-month"
                      type="number"
                      min={1}
                      max={12}
                      placeholder="MM"
                      value={month}
                      onChange={(e) => setMonth(e.target.value)}
                      className="w-full rounded-lg bg-paper border border-rule px-3 py-2.5 text-center text-sm text-ink placeholder:text-muted/60 focus:border-accent"
                    />
                  </div>
                  <div>
                    <label htmlFor="dob-year" className="sr-only">
                      Year
                    </label>
                    <input
                      id="dob-year"
                      type="number"
                      min={1920}
                      max={2026}
                      placeholder="YYYY"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-lg bg-paper border border-rule px-3 py-2.5 text-center text-sm text-ink placeholder:text-muted/60 focus:border-accent"
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-ink-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="h-4 w-4 rounded border-rule bg-paper accent-accent"
                />
                Remember my verification on this device for 30 days
              </label>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-crimson/50 bg-crimson/10 px-3.5 py-2.5 text-xs text-ink flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-crimson shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="pt-1 flex flex-col gap-2.5">
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-colors duration-200 hover:bg-accent-2 flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Enter {brandName} ({effectiveMinAge}+)
                </button>

                <button
                  type="button"
                  onClick={handleZeroProofEnter}
                  className="w-full cursor-pointer rounded-full border border-rule bg-transparent px-5 py-2.5 text-xs font-medium text-ink-2 transition-colors duration-200 hover:border-accent hover:text-ink flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-accent" />
                  {underageDenied
                    ? "Switch to Zero-Proof Botanical Experience (0.0%)"
                    : "Browse Zero-Proof Mocktail Menu Only"}
                </button>
              </div>
            </form>

            <p className="mt-5 border-t border-rule pt-4 text-center text-[11px] leading-relaxed text-muted">
              We provide professional bartending &amp; event mixology catering
              only. We do not sell or deliver bottled liquor online. Consume
              responsibly · Do not drink and drive.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
