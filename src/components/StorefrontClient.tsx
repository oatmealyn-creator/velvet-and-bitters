"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import type {
  BarPackage,
  BlackoutDate,
  Cocktail,
  SiteSettings,
} from "@/lib/types";
import {
  AgeGateModal,
  type AgeVerificationState,
} from "./AgeGateModal";
import { CocktailMenuSection } from "./CocktailMenuSection";
import { CraftPhilosophySection } from "./CraftPhilosophySection";
import { Footer } from "./Footer";
import { HeroSection } from "./HeroSection";
import { LegalModals, type LegalTab } from "./LegalModals";
import { Navbar } from "./Navbar";
import { PackagesSection } from "./PackagesSection";
import { WhatsAppBookingSection } from "./WhatsAppBookingSection";

interface StorefrontClientProps {
  cocktails: Cocktail[];
  packages: BarPackage[];
  blackoutDates: BlackoutDate[];
  settings: SiteSettings;
}

export function StorefrontClient({
  cocktails,
  packages,
  blackoutDates,
  settings,
}: StorefrontClientProps) {
  const [ageState, setAgeState] = useState<AgeVerificationState | null>(null);
  const [ageGateKey, setAgeGateKey] = useState(0);
  const [legalModal, setLegalModal] = useState<LegalTab>(null);

  const defaultPkg =
    packages.find((p) => p.is_popular)?.id || packages[0]?.id || "the-atelier";
  const [selectedPackageId, setSelectedPackageId] = useState<string>(defaultPkg);

  const [selectedCocktails, setSelectedCocktails] = useState<string[]>(() =>
    cocktails.filter((c) => c.featured).slice(0, 3).map((c) => c.name)
  );

  const handleAgeVerified = useCallback((state: AgeVerificationState) => {
    setAgeState(state);
    if (state.zeroProofOnly) {
      setSelectedCocktails(
        cocktails
          .filter((c) => c.spirit === "Zero-Proof")
          .map((c) => c.name)
      );
    }
  }, [cocktails]);

  const handleReopenAgeGate = () => {
    try {
      window.localStorage.removeItem("vb_age_gate_v1");
    } catch {
      // Ignore storage error
    }
    setAgeState(null);
    setAgeGateKey((k) => k + 1);
  };

  const handleToggleCocktail = (name: string) => {
    setSelectedCocktails((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const cleanWa = settings.whatsapp_number.replace(/\D/g, "") || "917306983080";
  const floatingWaUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello ${settings.brand_name}! I'm browsing your website and would like to plan a cocktail bar.`
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <AgeGateModal
        key={ageGateKey}
        brandName={settings.brand_name}
        defaultMinAge={settings.min_age_default}
        onVerified={handleAgeVerified}
      />

      <Navbar
        brandName={settings.brand_name}
        whatsappNumber={settings.whatsapp_number}
        displayPhone={settings.display_phone}
        ageState={ageState}
        selectedCocktailCount={selectedCocktails.length}
        onReopenAgeGate={handleReopenAgeGate}
      />

      <main className="flex-1">
        <HeroSection
          brandName={settings.brand_name}
          announcement={settings.hero_announcement}
          whatsappNumber={settings.whatsapp_number}
          menuCount={cocktails.length}
        />

        <CocktailMenuSection
          cocktails={cocktails}
          zeroProofOnly={Boolean(ageState?.zeroProofOnly)}
          selectedCocktails={selectedCocktails}
          onToggleSelectCocktail={handleToggleCocktail}
          onReopenAgeGate={handleReopenAgeGate}
        />

        <CraftPhilosophySection />

        <PackagesSection
          packages={packages}
          selectedPackageId={selectedPackageId}
          onSelectPackage={setSelectedPackageId}
        />

        <WhatsAppBookingSection
          packages={packages}
          cocktails={cocktails}
          blackoutDates={blackoutDates}
          selectedPackageId={selectedPackageId}
          selectedCocktails={selectedCocktails}
          zeroProofOnly={Boolean(ageState?.zeroProofOnly)}
          ageVerifiedState={
            ageState?.selectedState || "Pan-India / Default"
          }
          displayPhone={settings.display_phone}
          onSelectPackage={setSelectedPackageId}
          onToggleCocktail={handleToggleCocktail}
          onOpenLegalModal={(tab) => setLegalModal(tab)}
        />
      </main>

      <Footer
        brandName={settings.brand_name}
        whatsappNumber={settings.whatsapp_number}
        displayPhone={settings.display_phone}
        onOpenLegalModal={setLegalModal}
        onReopenAgeGate={handleReopenAgeGate}
      />

      <LegalModals
        activeTab={legalModal}
        brandName={settings.brand_name}
        displayPhone={settings.display_phone}
        onClose={() => setLegalModal(null)}
      />

      {/* Floating WhatsApp Concierge Pill */}
      <motion.a
        href={floatingWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        whileHover={{ y: -2 }}
        className="fixed bottom-5 right-5 z-30 rounded-full bg-accent text-accent-ink px-4 py-3 shadow-[var(--shadow-card)] flex items-center gap-2 text-xs font-semibold hover:bg-accent-2 transition-colors"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp Concierge</span>
      </motion.a>
    </div>
  );
}
