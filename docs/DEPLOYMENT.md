# Deployment Runbook — `phonelabonline.com`

## 1. Branch & Release Policy
- **`dev`** — Development & testing branch. All code edits commit and push to `origin/dev` first.
- **`main`** — Production / live branch. GitHub Pages and Supabase production migrations deploy **only** from `main`.
- **Rule:** Never push untested work directly to `main`. Merge `dev` → `main` only when ready to publish live.

## 2. Custom Domain (Namecheap → GitHub Pages)
**Namecheap → Domain List → `phonelabonline.com` → Advanced DNS**

| Type | Host | Value | TTL |
|---|---|---|---|
| A Record | `@` | `185.199.108.153` | Automatic |
| A Record | `@` | `185.199.109.153` | Automatic |
| A Record | `@` | `185.199.110.153` | Automatic |
| A Record | `@` | `185.199.111.153` | Automatic |
| CNAME Record | `www` | `abdusameehmp-afk.github.io.` | Automatic |

**GitHub → Settings → Pages**
- Source: `main` branch, `/` (root)
- Custom domain: `phonelabonline.com` (matches root `CNAME` file)
- Check **Enforce HTTPS** once the TLS certificate finishes provisioning.

## 3. Supabase Configuration
- Project ref: `xfeequazdrbbqndzigca`
- GitHub Integration: `abdusameehmp-afk/phonelabwebsite`, working directory `.`, production branch `main`
- **Authentication → URL Configuration**
  - Site URL: `https://phonelabonline.com`
  - Redirect URLs:
    - `https://phonelabonline.com/admin.html`
    - `https://www.phonelabonline.com/admin.html`
    - `https://abdusameehmp-afk.github.io/phonelabwebsite/admin.html` (optional fallback)

## 4. Google Search Console & AI Discovery
- Verification file: `/google28b7b991c1c8f36e.html` (**do not remove**)
- Submit sitemap: `https://phonelabonline.com/sitemap.xml`
- AI discovery files: `https://phonelabonline.com/llms.txt` and `https://phonelabonline.com/llms-full.txt`
- Admin panel is blocked from search & AI crawlers via `robots.txt` and `noindex, nofollow`.

## 5. Optional Edge Function — Google Maps Reviews Sync
```bash
supabase secrets set GOOGLE_PLACES_API_KEY="YOUR_RESTRICTED_KEY"
supabase functions deploy sync-google-reviews
```
Then paste your Google Place ID in **Admin → Reviews & FAQ** and click **Sync Google API**.
