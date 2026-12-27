CREATE TABLE IF NOT EXISTS cocktails (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  spirit TEXT NOT NULL,
  flavor TEXT NOT NULL,
  description TEXT NOT NULL,
  ingredients TEXT NOT NULL,
  glassware TEXT NOT NULL,
  garnish TEXT NOT NULL,
  abv_label TEXT NOT NULL,
  price_tier INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  available INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  base_price INTEGER NOT NULL,
  per_guest_price INTEGER NOT NULL,
  min_guests INTEGER NOT NULL,
  duration_hours INTEGER NOT NULL,
  bartenders INTEGER NOT NULL,
  features TEXT NOT NULL,
  is_popular INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  event_type TEXT NOT NULL,
  event_date TEXT NOT NULL,
  city_venue TEXT NOT NULL,
  guest_count INTEGER NOT NULL,
  package_id TEXT NOT NULL,
  package_name TEXT NOT NULL,
  selected_cocktails TEXT NOT NULL,
  addons TEXT NOT NULL,
  estimated_total INTEGER NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  age_verified_state TEXT NOT NULL DEFAULT 'Pan-India / Default',
  dpdpa_consent INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'New Inquiry',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS blackout_dates (
  date TEXT PRIMARY KEY,
  reason TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT OR IGNORE INTO cocktails (
  id, name, subtitle, spirit, flavor, description, ingredients,
  glassware, garnish, abv_label, price_tier, image_url, featured, available, sort_order
) VALUES
  ('amber-ember', 'Amber & Ember', 'Small-batch bourbon · toasted cinnamon smoke', 'Bourbon', 'Smoky', 'Slow-stirred Kentucky bourbon infused with burnt jaggery, house aromatic bitters, and a rosemary-cinnamon smoke veil poured over hand-carved crystal ice.', '["Small-Batch Bourbon","Burnt Palm Jaggery","House Cardamom Bitters","Torched Rosemary"]', 'Heavy Crystal Rocks', 'Charred Seville Orange Peel', '24% ABV', 750, '/images/cocktail-smoked-amber.jpg', 1, 1, 1),
  ('crimson-botanica', 'Crimson Botanica', 'Dry craft gin · hibiscus & rosewater air', 'Gin', 'Botanical', 'Himalayan juniper gin shaken bright with sun-dried hibiscus reduction, Gondhoraj lime, and delicate rosewater mist crowned in an etched coupe.', '["Craft Botanical Gin","Hibiscus Reduction","Gondhoraj Lime","Velvet Rose Foam"]', 'Etched Crystal Coupe', 'Dehydrated Blood Orange Wheel', '18% ABV', 680, '/images/cocktail-smoked-amber.jpg', 1, 1, 2),
  ('velvet-nocturne', 'Velvet Nocturne', 'Single-origin Chikmagalur espresso · dark cacao', 'Vodka', 'Velvety', 'Triple-distilled vodka hard-shaken with fresh cold-brew espresso concentrate, roasted cacao nib liqueur, and a salted tonka-bean crema.', '["Artisan Vodka","Chikmagalur Espresso","Roasted Cacao Liqueur","Tonka Bean Syrup"]', 'Chilled Nick & Nora', 'Gold-Dusted Espresso Beans', '20% ABV', 650, '/images/hero-bar.jpg', 1, 1, 3),
  ('oaxacan-mirage', 'Oaxacan Mirage', 'Reposado agave · charred pineapple & chili', 'Agave', 'Spiced', 'Fire-charred pineapple cordial balanced with reposado agave, smoked sea salt, and bird''s-eye chili tincture for late-night dance floors.', '["Reposado Agave","Charred Pineapple Cordial","Fresh Key Lime","Smoked Chili Salt"]', 'Fluted Highball', 'Caramelized Pineapple Leaf', '21% ABV', 720, '/images/hero-bar.jpg', 0, 1, 4),
  ('saffron-negroni', 'Saffron Reserve', 'Kashmiri kesar gin · aged sweet vermouth', 'Gin', 'Bitter-Sweet', 'A silky nocturnal take on the classic Negroni macerated with Kashmiri saffron strands, bitter aperitivo, and barrel-aged vermouth.', '["Saffron-Infused Gin","Red Bitter Aperitivo","Aged Sweet Vermouth","Orange Oil Mist"]', 'Faceted Old Fashioned', 'Expressed Mandarin Zest', '25% ABV', 740, '/images/cocktail-smoked-amber.jpg', 0, 1, 5),
  ('garden-ether', 'Garden Ether', 'Zero-proof distilled botanicals · elderflower & basil', 'Zero-Proof', 'Citrus', 'Steam-distilled cucumber-coriander hydrosol lifted with wild elderflower tonic, crushed sweet basil, and crisp verjus — zero alcohol, full ritual.', '["Botanical Hydrosol","Elderflower Cordial","Crushed Sweet Basil","Sparkling Verjus"]', 'Tall Stemmed Collins', 'Cucumber Ribbon & Star Anise', '0.0% Zero-Proof', 480, '/images/cocktail-smoked-amber.jpg', 1, 1, 6);

INSERT OR IGNORE INTO packages (
  id, name, tagline, base_price, per_guest_price, min_guests,
  duration_hours, bartenders, features, is_popular
) VALUES
  ('the-salon', 'The Salon Pour', 'Intimate villa gatherings & milestone dinners', 22000, 650, 25, 4, 2, '["Portable walnut & brushed-brass bar counter","4 curated menu cocktails + 2 zero-proof infusions","Crystal glassware, artisanal syrups & fresh cold-pressed juices","2 senior mixologists in tailored evening attire"]', 0),
  ('the-atelier', 'The Bespoke Atelier', 'Flagship cocktail theatre for weddings & soirées', 38000, 850, 50, 5, 3, '["Dual backlit amber-stone & brass mobile bar stations","6 signature & smoked cocktails + custom monogram menu print","Hand-carved crystal ice blocks, bitters library & dehydrated garnishes","Lead Bar Captain + 2 craft mixologists + dedicated bar-back"]', 1),
  ('nocturne-gala', 'Nocturne Grand Gala', 'Large-scale corporate galas & multi-day celebrations', 65000, 980, 100, 6, 5, '["24-ft modular speakeasy bar with custom lighting rig","8 bespoke cocktails including molecular foams & table-side smoke","Pre-event private tasting session for 4 guests","5 mixologists, 2 bar-backs & full excise permit advisory"]', 0);

INSERT OR IGNORE INTO bookings (
  id, customer_name, customer_phone, customer_email, event_type,
  event_date, city_venue, guest_count, package_id, package_name,
  selected_cocktails, addons, estimated_total, notes, age_verified_state,
  dpdpa_consent, status, created_at
) VALUES
  ('VB-1041', 'Aarav Menon', '9845012345', 'aarav.m@example.com', 'Wedding Sangeet', '2026-12-26', 'Kochi · Bolgatty Palace Lawn', 120, 'the-atelier', 'The Bespoke Atelier', '["Amber & Ember","Crimson Botanica","Garden Ether"]', '["Table-Side Smoked Glass Domes","Hand-Carved Clear Monogram Ice"]', 152000, 'Outdoor waterfront setup; host arranging IMFL permit.', 'Kerala', 1, 'Confirmed', '2026-12-07T12:00:00.000Z'),
  ('VB-1042', 'Diya Kapoor', '9820198765', 'diya.k@example.com', 'Private Villa Soirée', '2026-12-31', 'Assagao, Goa · Private Estate', 45, 'the-salon', 'The Salon Pour', '["Oaxacan Mirage","Velvet Nocturne","Crimson Botanica"]', '["4-Tier Coupe Welcome Tower"]', 60750, 'NYE sunset welcome pours starting 7:30 PM.', 'Goa / Rajasthan / Himachal / Sikkim / Puducherry', 1, 'Tasting Scheduled', '2026-12-09T12:00:00.000Z');

INSERT OR IGNORE INTO blackout_dates (date, reason) VALUES
  ('2026-12-26', 'Booked: Bolgatty Palace Wedding'),
  ('2026-12-31', 'New Year''s Eve Full Capacity');

INSERT OR IGNORE INTO settings (key, value) VALUES
  ('brand_name', 'Velvet & Bitters'),
  ('whatsapp_number', '917306983080'),
  ('display_phone', '+91 73069 83080'),
  ('min_age_default', '21'),
  ('hero_announcement', '2026–2027 Private Soirées, Weddings & Corporate Bars · Now Booking');

-- The admin PIN is intentionally NOT seeded here. There is no default PIN.
-- Set one before the first admin login:
--   INSERT INTO settings (key, value) VALUES ('admin_pin', 'your-strong-pin')
--   ON CONFLICT(key) DO UPDATE SET value = excluded.value;
-- See the README ("Deploy your own", step 3).
