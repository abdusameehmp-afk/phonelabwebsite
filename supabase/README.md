# Supabase Directory Guide

- **`migrations/`** — Single source of truth for Postgres schema, indexes, RLS policies, RPCs, and Realtime publication. Applied in chronological order on merge to `main` (or run manually in Supabase SQL Editor).
- **`functions/sync-google-reviews/`** — Optional Edge Function to fetch live Google Maps reviews via Places API v1 using a server-side `GOOGLE_PLACES_API_KEY` secret.
- **`optional_enable_mfa_rls.sql`** — Kept **outside** `migrations/` intentionally so admins aren't locked out before enrolling Google Authenticator. Run manually in SQL Editor only after every account in `public.admin_users` has verified TOTP MFA.
- **`schema.sql`** — Initial snapshot from launch; refer to `migrations/` for the complete, current schema.
