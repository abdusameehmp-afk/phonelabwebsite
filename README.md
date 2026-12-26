# Phone Lab Website

Official website for **Phone Lab — Your Perfect Mobile Care Partner** (Alappuzha, Kerala).

## Features

- **Customer Homepage (`index.html`)**
  - Bilingual (**English / Malayalam**) UI with saved language preference
  - Brand selector with live search (18 smartphone & laptop brands)
  - Interactive repair booking form with optional customer phone number, live WhatsApp message preview, and copy-to-clipboard
  - Filterable bilingual Mobile Accessories catalog
  - Three Alappuzha branch cards with Call, WhatsApp, timings note, and Google Maps links
  - SEO meta tags, Open Graph/Twitter cards, favicon, and compressed images in `assets/`
- **Admin Dashboard (`admin.html`)**
  - **First-time Email + Password + Google Authenticator (RFC 6238 TOTP 2FA)** setup with locally generated QR codes and 6 single-use recovery codes
  - **Enquiries & Numbers tracker** (auto-logs WhatsApp, Call, Maps, Repair form, and Accessory order clicks; supports manual walk-in entries, status updates, and CSV export)
  - **Bilingual Accessories manager** and **Site & Branches settings** (live-synced to `index.html` via `assets/store.js`)
  - **Admin Activity Log** and **JSON Backup / Restore**

> **Note:** Current admin authentication and data tracking run locally in the browser (`localStorage` / `sessionStorage`). Do **not** commit exported customer CSV/JSON backups (already ignored by `.gitignore`). For true server-enforced login, MFA, and multi-device sync, connect **Supabase** or **Firebase** via `assets/auth.js` and `assets/store.js`.

## Local Preview

Serve the folder with any static HTTP server (e.g., VS Code Live Server) and open:

- Homepage: `http://localhost:<port>/`
- Admin Dashboard: `http://localhost:<port>/admin.html`

## Project Structure

```text
phonelabwebsite/
├── index.html
├── admin.html
├── assets/
│   ├── auth.js
│   ├── store.js
│   ├── supabase-config.js
│   ├── logo.jpg
│   ├── logo-mark.png
│   ├── favicon.png
│   ├── apple-touch-icon.png
│   ├── favicon.svg
│   ├── hero-workbench.jpg
│   └── live-repair.jpg
├── .gitignore
└── README.md
```
