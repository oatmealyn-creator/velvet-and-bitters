"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Scale, Lock, WineOff } from "lucide-react";

export type LegalTab = "privacy" | "terms" | "responsible" | null;

interface LegalModalsProps {
  activeTab: LegalTab;
  brandName: string;
  displayPhone: string;
  onClose: () => void;
}

export function LegalModals({
  activeTab,
  brandName,
  displayPhone,
  onClose,
}: LegalModalsProps) {
  return (
    <AnimatePresence>
      {activeTab && (
        <motion.div
          key="legal-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-paper/85 backdrop-blur-md px-4 py-6"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[16px] bg-paper-2 border border-rule p-6 sm:p-8 shadow-[var(--shadow-card)] max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
              <div className="flex items-center gap-2.5 text-accent">
                {activeTab === "privacy" && <Lock className="w-5 h-5" />}
                {activeTab === "terms" && <Scale className="w-5 h-5" />}
                {activeTab === "responsible" && <WineOff className="w-5 h-5" />}
                <h3 className="font-display text-2xl text-ink">
                  {activeTab === "privacy" && "Privacy & DPDPA 2023 Notice"}
                  {activeTab === "terms" && "Catering & Excise Compliance"}
                  {activeTab === "responsible" && "Responsible Service Charter"}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full p-1.5 text-muted hover:bg-paper-3 hover:text-ink transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-ink-2 leading-relaxed">
              {activeTab === "privacy" && (
                <>
                  <p>
                    <strong className="text-ink">{brandName}</strong> collects
                    your name, phone number, email (optional), event date,
                    venue city, and menu preferences strictly to prepare your
                    event quote, coordinate via WhatsApp ({displayPhone}), and
                    manage bar logistics.
                  </p>
                  <p>
                    Under India&apos;s{" "}
                    <strong className="text-ink">
                      Digital Personal Data Protection Act (DPDPA) 2023
                    </strong>
                    , we process booking records solely with your explicit
                    consent. We never sell or share guest lists or contact
                    details with third-party advertisers.
                  </p>
                  <p>
                    To request correction or erasure of your inquiry record,
                    message us on WhatsApp at{" "}
                    <span className="text-accent">{displayPhone}</span> with
                    your booking reference.
                  </p>
                </>
              )}

              {activeTab === "terms" && (
                <>
                  <p>
                    <strong className="text-ink">
                      Service Model Disclaimer:
                    </strong>{" "}
                    {brandName} operates exclusively as a bespoke mobile
                    bartending, mixology, glassware, ice, and bar-setup catering
                    atelier. We do not sell, retail, or deliver alcoholic
                    bottles online.
                  </p>
                  <p>
                    <strong className="text-ink">
                      Client Liquor &amp; Permit Responsibility:
                    </strong>{" "}
                    Event hosts are responsible for procuring licensed spirits
                    from authorised state vends and obtaining any required
                    one-day State Excise party/liquor permits (FL-4 / P-13 /
                    local equivalent) prior to service.
                  </p>
                  <p>
                    Services are unavailable in prohibited dry jurisdictions
                    and remain subject to local municipal timings.
                  </p>
                </>
              )}

              {activeTab === "responsible" && (
                <>
                  <p>
                    Our bar captains enforce strict age verification at every
                    event in compliance with the host state&apos;s legal
                    drinking age (18 / 21 / 23 / 25 years). Guests unable to
                    present valid government photo ID upon request are served
                    Zero-Proof craft botanicals.
                  </p>
                  <p>
                    We reserve the right to pause or refuse alcohol service to
                    intoxicated guests and actively encourage designated
                    drivers or chauffeur arrangements.{" "}
                    <strong className="text-ink">
                      Do not drink and drive.
                    </strong>
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full bg-accent px-5 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-2 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
