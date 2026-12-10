export type CocktailSpirit = "Bourbon" | "Gin" | "Agave" | "Vodka" | "Zero-Proof";

export interface Cocktail {
  id: string;
  name: string;
  subtitle: string;
  spirit: CocktailSpirit;
  flavor: string;
  description: string;
  ingredients: string[];
  glassware: string;
  garnish: string;
  abv_label: string;
  price_tier: number;
  image_url: string;
  featured: boolean;
  available: boolean;
  sort_order: number;
}

export interface BarPackage {
  id: string;
  name: string;
  tagline: string;
  base_price: number;
  per_guest_price: number;
  min_guests: number;
  duration_hours: number;
  bartenders: number;
  features: string[];
  is_popular: boolean;
}

export type BookingStatus =
  | "New Inquiry"
  | "Tasting Scheduled"
  | "Quote Sent"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface Booking {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  event_type: string;
  event_date: string;
  city_venue: string;
  guest_count: number;
  package_id: string;
  package_name: string;
  selected_cocktails: string[];
  addons: string[];
  estimated_total: number;
  notes: string;
  age_verified_state: string;
  dpdpa_consent: boolean;
  status: BookingStatus;
  created_at: string;
}

export interface BlackoutDate {
  date: string;
  reason: string;
}

export interface SiteSettings {
  brand_name: string;
  whatsapp_number: string;
  display_phone: string;
  min_age_default: number;
  hero_announcement: string;
}

export interface AddonOption {
  id: string;
  name: string;
  price: number;
  unit: string;
  description: string;
}

export const ADDON_OPTIONS: AddonOption[] = [
  {
    id: "smoked-dome",
    name: "Table-Side Smoked Glass Domes",
    price: 6500,
    unit: "flat",
    description: "Rosemary, applewood & cinnamon torch-smoked presentation.",
  },
  {
    id: "monogram-ice",
    name: "Hand-Carved Clear Monogram Ice",
    price: 5500,
    unit: "flat",
    description: "Crystal-clear hand-stamped 2-inch cubes for rocks pours.",
  },
  {
    id: "champagne-tower",
    name: "4-Tier Coupe Welcome Tower",
    price: 9500,
    unit: "flat",
    description: "Sparkling dry-ice mist pour on arrival with crystal coupes.",
  },
  {
    id: "zero-proof-station",
    name: "Dedicated Zero-Proof Botanical Bar",
    price: 7500,
    unit: "flat",
    description: "Distilled non-alcoholic botanicals, shrubs & house ferments.",
  },
];

export const INDIAN_STATE_LDA: { state: string; minAge: number; note?: string }[] = [
  { state: "Pan-India / Default", minAge: 21 },
  { state: "Goa / Rajasthan / Himachal / Sikkim / Puducherry", minAge: 18 },
  { state: "Karnataka / Telangana / Tamil Nadu / West Bengal / UP", minAge: 21 },
  { state: "Kerala", minAge: 23 },
  { state: "Delhi / Punjab / Chandigarh / Haryana / Maharashtra (Spirits)", minAge: 25 },
];
