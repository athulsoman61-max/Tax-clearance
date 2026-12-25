# Tax Clearance Platform Upgrade Runbook (`upgrade/platform-v5`)

## Branch & Safety
- All upgrades were implemented on safe Git branch **`upgrade/platform-v5`**.
- **Production (`main`) was NOT modified or pushed.** Merge only after staging review and approval.
- All database migrations in `database/migrations.js` are **non-destructive and idempotent** (`CREATE TABLE IF NOT EXISTS` / `ALTER TABLE` ignore-if-exists). Existing articles, categories, users, leads, comments, and views are preserved.

## Phase 1 Baseline Audit Findings
- **Stack:** Express 4 + EJS + Turso (`@libsql/client`) in production / local SQLite (`node-sqlite3-wasm`) in development. Hosted on Render (`render.yaml`).
- **Critical bugs found & fixed on branch:**
  1. `routes/admin.js`: `/admin/fix-images` lacked `authMiddleware` (fixed).
  2. `middleware/auth.js`: `authMiddleware` & `apiAuthMiddleware` verified JWT signature but did not enforce `role === 'admin' | 'editor'` (fixed).
  3. `server.js`: Plaintext admin password was printed to stdout on startup (removed).
  4. `server.js`: Startup seed reset `publish_date = CURRENT_TIMESTAMP` and `views = 1500` on `trump-federal-challenge-new-york-luxury-pied-a-terre-tax`, and threw `ReferenceError: content is not defined` if missing (fixed).
  5. `routes/admin.js` & `routes/auth.js`: Added `sameSite: 'lax'`, production `secure` cookie flags, and sliding-window rate limiting.
  6. Missing `irs_draft_2026_form_1040_citizenship.jpg` 404 image restored locally and committed into `public/uploads/`.
  7. Overlapping duplicate URLs consolidated via **301 permanent redirects** (`irs-draft-2026-form-1040-...-1`, both older Sep 10 IRS/ICE duplicates) and excluded from `sitemap.xml`.
  8. No native IRS Newsroom RSS exists; compliant public-page ingestion + authenticated email webhook built instead.
  9. Placeholder `"Your Name, EA"`, spam Q&A strings, `© 2024` footer, and `1 guides` typo fixed.

## Backup Plan Before Merging to Production
1. Export Turso snapshot or dump SQLite before deploying (`turso db shell <db> ".dump" > backup-YYYY-MM-DD.sql`).
2. Verify `JWT_SECRET`, `ADMIN_PASSWORD`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and `SITE_URL=https://www.taxclearance.space` are set in Render.
3. Optional: configure `IRS_INGEST_SECRET` and a dedicated non-personal alias mailbox forwarding IRS Newswire / Tax Tips / GuideWire bulletins to `POST /api/irs/ingest-email`.

## Google Search Console & Analytics Setup
1. Verify domain property `taxclearance.space` (DNS TXT or `GSC_VERIFICATION` meta tag already supported in `views/partials/head.ejs`).
2. Submit `https://www.taxclearance.space/sitemap.xml` and `https://www.taxclearance.space/rss.xml`.
3. Add `GA_MEASUREMENT_ID` (GA4) or `PLAUSIBLE_DOMAIN` to Render environment variables — zero code changes required.
4. Track organic U.S. clicks, indexed pages, CTR, tool usage, newsletter signups, and private Pro waitlist (`pro_interest` table).

## Ordered Rollout Plan
1. **Safety & Technical SEO:** Merge `upgrade/platform-v5` after staging test; verify 301 redirects, `robots.txt`, `sitemap.xml`, legal pages (`/privacy`, `/terms`, `/editorial-policy`, `/affiliate-disclosure`).
2. **Mobile UX Verification:** Test 360px, 390px, 768px, 1024px, and 1280px viewports + Lighthouse mobile/desktop baseline.
3. **IRS Automation & Editorial Queue:** Open `/admin/irs-updates`, click **Sync Official IRS Sources Now**, review draft queue, then optionally enable scheduled auto-sync kill switch (`IRS_SYNC_ENABLED=true`, keep `IRS_AUTO_PUBLISH=false`).
4. **Verified Calculator Expansion:** Confirm 2026 (`Rev. Proc. 2025-32`) and 2027 (`Rev. Proc. 2026-35`) tables; verify final 2027 SSA wage base and LTCG thresholds when IRS/SSA publish final schedules.
5. **Analytics & Newsletter:** Configure GA4/Plausible + SMTP/ESP provider (e.g., Resend/Brevo free tier) wired to `newsletter` unsubscribe tokens.
6. **Monetization (Flag-Gated):**
   - Enable `ENABLE_ADS=true` + `ADSENSE_PUBLISHER_ID=pub-...` only **after** AdSense approval (activates `/ads.txt` automatically).
   - Enable `ENABLE_AFFILIATES=true` only after adding real approved affiliate links + conspicuous disclosure.
   - Validate demand via `pro_interest` before configuring Stripe sandbox/live billing (`ENABLE_PRO_SUBSCRIPTION=true`, hypothesis `$10/mo`).

## Credentials / Config Required From Owner
- `JWT_SECRET` (strong random secret)
- `ADMIN_PASSWORD` (rotate from old legacy default)
- `IRS_INGEST_SECRET` (optional email webhook bearer token)
- `GA_MEASUREMENT_ID` or `PLAUSIBLE_DOMAIN` (optional analytics)
- `ADSENSE_PUBLISHER_ID` (only after AdSense approval)
- Real brand/support email alias (`BRAND_CONTACT_EMAIL`)
