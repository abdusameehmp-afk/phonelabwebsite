# Phone Lab — Mobile & Laptop Repair Website

Official website and cloud-synced admin dashboard for **Phone Lab** (Alappuzha, Kerala — Kumarakodi Pallana Main Branch, Panoor Pallimukku, and KV Jetty Pallana).

## Features

- **Public Website (`index.html`)**
  - Bilingual (**English / Malayalam**) UI with saved language preference
  - Official Phone Lab logo, favicon, Apple touch icon, and Open Graph / Twitter share cards
  - Dynamic **Brands**, **Catalogs**, **Sub-Catalogs**, and **Products** (MRP vs offer price, `% OFF`, live stock qty, Google Drive image URL auto-conversion, live search)
  - Instant **Repair Cost Estimator** (spare rate + service charge + optional Instagram 5% preview)
  - Online **Repair & Free Doorstep Pickup Booking** with live **Reference # Tracking** (`#track`, privacy-safe RPC returning no customer PII)
  - Auto-opening **Quick Free Doorstep Pickup & Delivery Popup** + persistent floating **Free Pickup** dock button
  - Full-website **Event / Festival Theme & Animation Engine** (7 presets + custom JSON + site-wide particles + scroll reveal)
  - Configurable **Event / New Year Countdown Card** with auto-hide when the timer ends or celebration message
  - Dynamic branch cards with per-branch Call, WhatsApp, timings, and Google Maps links
- **Admin Dashboard (`admin.html`)**
  - **Supabase Auth** Email/Password login with show/hide eye toggles, Forgot Password recovery, and **Google Authenticator (TOTP MFA)** setup
  - **Supabase Realtime** live sync across phones and PCs (`LIVE` status badge)
  - Full CRUD for **Enquiries**, **Catalogs & Sub-Catalogs**, **Products**, **Brands**, **Repair Rates**, **Branches**, **Branch Staff Logins**, and **WhatsApp Message Templates**
  - **Event Theme & Animation Studio** with Overview active-theme bar, instant live mini-preview, auto-synced JSON editor, **Sample Theme Downloads & Import**, **Key Guide JSON**, **Pickup Popup** toggle, and **Countdown Card** builder
  - Append-only cloud **Admin Audit Log** (`public.admin_audit_logs`)
  - **CSV & JSON exports** with formula-injection neutralization
- **Database (`supabase/`)**
  - Single source of truth: ordered, idempotent migrations in `supabase/migrations/`
  - Row Level Security (RLS) enabled on every table (`private.is_admin()`, `private.is_owner()`, `private.can_access_enquiry()`)
  - Optional post-MFA hardening script at `supabase/optional_enable_mfa_rls.sql` (run manually only after every admin account enables Google Authenticator)

## Branching & Deployment Policy

- **`main`** — Production / live website only (GitHub Pages, Netlify, and Supabase production deploy from `main`).
- **`dev`** — Development & testing branch. All changes go to `dev` first and are only merged into `main` when approved.

## Project Structure

```text
phonelabwebsite/
├── index.html
├── admin.html
├── .gitattributes
├── .gitignore
├── README.md
├── assets/
│   ├── supabase-config.js
│   ├── auth.js
│   ├── store.js
│   ├── logo.jpg
│   ├── logo-mark.png
│   ├── favicon.png
│   ├── apple-touch-icon.png
│   ├── hero-workbench.jpg
│   └── live-repair.jpg
└── supabase/
    ├── optional_enable_mfa_rls.sql
    ├── schema.sql (initial snapshot — see supabase/migrations/ for latest)
    └── migrations/
        ├── 20261226190000_init_phonelab.sql
        ├── 20261226191000_fix_branches_anon_rls.sql
        ├── 20261226193500_enable_realtime.sql
        ├── 20261226195000_catalog_subcatalog_brands.sql
        ├── 20261226200500_quotes_tracking_themes.sql
        ├── 20261226202000_branches_staff_whatsapp_themes.sql
        └── 20261227140000_hardening_staff_rls_and_ref.sql
```
