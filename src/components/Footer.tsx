"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { BrandCrest } from "./BrandCrest";
import type { LegalTab } from "./LegalModals";

interface FooterProps {
  brandName: string;
  whatsappNumber: string;
  displayPhone: string;
  onOpenLegalModal: (tab: LegalTab) => void;
  onReopenAgeGate: () => void;
}

export function Footer({
  brandName,
  whatsappNumber,
  displayPhone,
  onOpenLegalModal,
  onReopenAgeGate,
}: FooterProps) {
  const cleanWa = whatsappNumber.replace(/\D/g, "") || "917306983080";
  const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello ${brandName}, I'd like to discuss a cocktail bar booking.`
  )}`;

  return (
    <footer className="border-t border-rule bg-paper-2 py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <BrandCrest className="w-9 h-9 text-accent" />
            <div>
              <p className="font-display text-xl text-ink">{brandName}</p>
              <p className="text-xs text-muted">
                Bespoke Mobile Cocktail Bars &amp; Craft Mixology Catering
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-ink-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-rule bg-paper px-4 py-2 hover:border-accent hover:text-accent transition-colors flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5 text-accent" />
              WhatsApp {displayPhone}
            </a>
            <button
              type="button"
              onClick={onReopenAgeGate}
              className="cursor-pointer rounded-full border border-rule bg-paper px-4 py-2 hover:border-accent hover:text-accent transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              Age Verification
            </button>
            <Link
              href="/admin"
              prefetch={false}
              className="rounded-full border border-rule bg-paper px-4 py-2 text-muted hover:border-accent hover:text-ink transition-colors"
            >
              Admin Concierge Panel
            </Link>
          </div>
        </div>

        <div className="border-t border-rule pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-muted">
          <p className="max-w-2xl leading-relaxed">
            Statutory Notice: Services strictly follow State Legal Drinking Age
            laws (18 / 21 / 23 / 25 yrs) and local excise permits. We do not
            sell or deliver bottled alcohol online. Consume responsibly · Do
            not drink and drive.
          </p>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onOpenLegalModal("privacy")}
              className="cursor-pointer hover:text-accent underline underline-offset-4"
            >
              Privacy (DPDPA)
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal("terms")}
              className="cursor-pointer hover:text-accent underline underline-offset-4"
            >
              Excise &amp; Terms
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal("responsible")}
              className="cursor-pointer hover:text-accent underline underline-offset-4"
            >
              Responsible Service
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
