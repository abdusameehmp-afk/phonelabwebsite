# Security Checklist — Phone Lab

## Code & Repository
- [x] Zero `sb_secret_`, `service_role`, database passwords, or private keys in code or Git history
- [x] `.gitignore` excludes `.env*` and exported customer CSV/JSON backups
- [x] `admin.html` uses `<meta name="robots" content="noindex, nofollow">` and is disallowed in `robots.txt`
- [x] Safe URL guards (`safeHttpUrl`, `safeImgUrl`, `parseMediaUrl`) prevent `javascript:` / `data:` injection
- [x] CSV export (`buildEnquiriesCsv`) neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`)
- [x] Public repair tracker (`track_repair_by_ref`) returns non-PII fields only

## Supabase Dashboard Checks
- [ ] **Authentication → Sign In / Providers:** Turn **Allow new users to sign up** OFF
- [ ] Rotate admin password from any password previously shared in chat
- [ ] Enroll **Google Authenticator (TOTP MFA)** for every admin account in `admin.html → Security`
- [ ] Confirm all migrations in `supabase/migrations/` are applied on `xfeequazdrbbqndzigca`
- [ ] **After** every admin has enrolled MFA, run `supabase/optional_enable_mfa_rls.sql` in SQL Editor to enforce `aal2` in Postgres RLS

## GitHub & Domain Checks
- [ ] Enable **Enforce HTTPS** in GitHub Pages Settings
- [ ] Protect `main` branch (Settings → Branches → Require a pull request before merging)
- [ ] Keep Namecheap account login & sharing access private
