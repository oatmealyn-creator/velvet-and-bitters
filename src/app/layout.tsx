import type { Metadata } from "next";
import { Instrument_Sans, Young_Serif } from "next/font/google";
import "./globals.css";

const youngSerif = Young_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-young-serif",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Velvet & Bitters — Bespoke Cocktail Atelier & Mobile Bar",
  description:
    "Luxury mobile cocktail bar, smoked craft mixology, and bespoke event bartending across India. Instant quote builder & WhatsApp concierge.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${youngSerif.variable} ${instrumentSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-paper text-ink selection:bg-accent selection:text-accent-ink">
        {children}
      </body>
    </html>
  );
}
