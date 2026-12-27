# Velvet & Bitters

A complete website for a small event bar: an age-gated storefront, an editable cocktail and packages menu, an event inquiry flow that hands off to WhatsApp, and an owner admin panel.

Built as a static Next.js export on Cloudflare Pages, with the API in Pages Functions and data in Cloudflare D1. No server to babysit, and it fits on Cloudflare's free tier.

- **Live site:** https://velvet-and-bitters.pages.dev
- **Admin panel:** https://velvet-and-bitters.pages.dev/admin/

## What it does

- **Age gate** - one-tap "Yes, I'm 21+" or "Zero-Proof Only", plus region-aware legal modals.
- **Storefront** - hero, cocktail menu with spirit/flavor filters, packages, craft philosophy, gallery, FAQ.
- **Event inquiry** - pick a package, cocktails and add-ons, see a live estimate, submit a booking, then continue to WhatsApp with the whole inquiry pre-filled.
- **Owner admin** - PIN login with a signed HttpOnly cookie session. Manage cocktails, packages, bookings and statuses, blackout dates, and site settings (brand, phone, WhatsApp number, announcement, min age, admin PIN).
- **API** - public `/api/storefront` read, `/api/bookings`, and `/api/admin/*` routes protected by the session cookie.

## Stack

| Layer | Tech |
| --- | --- |
| Frontend | Next.js 16 (App Router, static export), React 19, Tailwind CSS 4, Framer Motion, TypeScript |
| Hosting | Cloudflare Pages + Pages Functions |
| Database | Cloudflare D1 (SQLite) |
| Integrations | WhatsApp deep links (no API keys needed) |

## Project layout

```
src/app/            routes (/, /admin) and root layout
src/components/     storefront and admin UI
src/lib/            shared types, seed defaults, WhatsApp message builders
functions/api/      Pages Functions API routes
functions/_lib/     D1 queries and admin session/auth helpers
schema.sql          D1 schema + demo seed data
wrangler.jsonc      Pages + D1 binding config
public/images/      hero and cocktail photos
```

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev
```

That serves the UI at `http://localhost:3000`. API routes live in Cloudflare Pages Functions, so to test the full stack locally:

```bash
npm run build
npx wrangler d1 execute velvet-bitters-db --local --file=./schema.sql
npx wrangler d1 execute velvet-bitters-db --local --command "INSERT INTO settings (key, value) VALUES ('admin_pin', 'your-local-pin') ON CONFLICT(key) DO UPDATE SET value = excluded.value"
```

Create a `.dev.vars` file (git-ignored) with a secret, then start the stack:

```bash
# .dev.vars
ADMIN_SESSION_SECRET=some-long-random-string

npx wrangler pages dev out
```

Without `ADMIN_SESSION_SECRET` the admin panel refuses to log in (there is no fallback secret).

## Deploy your own

1. Create a D1 database and copy its `database_id` into `wrangler.jsonc`:

   ```bash
   npx wrangler d1 create velvet-bitters-db
   ```

2. Load the schema and demo data:

   ```bash
   npx wrangler d1 execute velvet-bitters-db --remote --file=./schema.sql
   ```

3. Set the initial admin PIN (required - there is no default PIN):

   ```bash
   npx wrangler d1 execute velvet-bitters-db --remote --command "INSERT INTO settings (key, value) VALUES ('admin_pin', 'choose-a-strong-pin') ON CONFLICT(key) DO UPDATE SET value = excluded.value"
   ```

4. Set an admin session secret (required - see notes below):

   ```bash
   npx wrangler pages secret put ADMIN_SESSION_SECRET
   ```

   Or add `ADMIN_SESSION_SECRET` in the Cloudflare dashboard under your Pages project -> Settings -> Variables and Secrets.

5. Build and deploy:

   ```bash
   npm run build
   npx wrangler pages deploy out
   ```

Using Pages Git integration instead? Build command `npm run build`, output directory `out`. Then add the D1 binding named `DB` and the `ADMIN_SESSION_SECRET` variable in the dashboard, and run steps 2-3 against the remote database.

## Security notes

- **`ADMIN_SESSION_SECRET` is required.** Admin login returns a configuration error and all admin API routes reject requests when it is missing. There is no fallback secret. Use a long random value (e.g. `openssl rand -hex 32`).
- **No default admin PIN.** A fresh database has no `admin_pin` row and login stays locked until you set one (step 3 above). Set this before deploying. PINs must be 6+ characters when rotated in Admin -> Settings.
- **Session cookies** are `HttpOnly`, `Secure`, `SameSite=Lax`, expire after 12 hours, and are signed with HMAC-SHA256.
- **PIN checks** compare SHA-256 digests in constant time. The PIN is still stored as plain text in the D1 `settings` table (it is a simple owner gate, not multi-user auth), and there is no login rate limiting yet - use a long PIN and keep the admin URL private.
- **Clear the demo data.** `schema.sql` seeds sample cocktails, packages, and two sample bookings (`VB-1041`, `VB-1042`). Delete or replace them before real use.
- **Replace the branding.** WhatsApp number, phone, copy, and photos are for the demo venue - swap in your own.

## License

MIT. See [LICENSE](LICENSE).
