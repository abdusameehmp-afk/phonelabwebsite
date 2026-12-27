# Phone Lab — Official Website & Admin Dashboard

Production website for **Phone Lab** (`https://phonelabonline.com/`) — mobile & laptop sales, live screen/battery replacement, free doorstep pickup & delivery, accessories, SIM services, Instagram gallery, Google Reviews, and real-time Supabase-synced Admin Dashboard.

## Live & Branch URLs
- **Production (`main`):** https://phonelabonline.com/
- **Admin Dashboard (`main`):** https://phonelabonline.com/admin.html
- **AI Discovery:** https://phonelabonline.com/llms.txt · https://phonelabonline.com/llms-full.txt
- **Sitemap:** https://phonelabonline.com/sitemap.xml

## Branching Policy
- **`dev`** — Development & testing branch. All changes go here first.
- **`main`** — Live website branch. GitHub Pages and Supabase production deploy only from `main`.

## Folder Structure

```text
phonelabwebsite/
├── index.html                        # Public website (EN/ML, SEO, Theme Engine, Booking, Tracker)
├── admin.html                        # Modern SaaS Admin Dashboard (Supabase Auth + TOTP MFA)
├── CNAME                             # Custom domain binding (phonelabonline.com)
├── google28b7b991c1c8f36e.html       # Google Search Console ownership verification
├── robots.txt                        # Search & AI crawler rules (/admin.html blocked)
├── sitemap.xml                       # XML sitemap
├── site.webmanifest                  # Mobile / PWA manifest
├── llms.txt                          # Concise AI answer-engine context
├── llms-full.txt                     # Expanded AI context & FAQ
├── .gitattributes                    # LF line-ending normalization
├── .gitignore                        # Excludes OS, env, and exported customer backup files
├── .github/
│   └── workflows/
│       └── ci.yml                    # Automated validation (JSON-LD, XML, assets, secrets)
├── assets/
│   ├── branding/
│   │   ├── logo.jpg                  # Official full Phone Lab logo (512×512)
│   │   ├── logo-mark.png             # Emblem-only mark (256×256)
│   │   ├── apple-touch-icon.png      # Home-screen icon (180×180)
│   │   └── favicon.png               # Browser tab favicon (64×64)
│   ├── images/
│   │   ├── hero-workbench.jpg        # Hero studio photo
│   │   └── live-repair.jpg           # Live repair photo
│   └── js/
│       ├── supabase-config.js        # Public Supabase URL & publishable key
│       ├── store.js                  # Supabase CRUD, Realtime, theme presets & media parser
│       └── auth.js                   # Supabase Auth, TOTP MFA & password recovery
├── docs/
│   ├── DEPLOYMENT.md                 # Namecheap DNS, GitHub Pages, Supabase & GSC runbook
│   ├── SECURITY_CHECKLIST.md         # Security & RLS verification checklist
│   └── THEME_JSON_GUIDE.md           # Custom Theme JSON reference & festival templates
└── supabase/
    ├── README.md                     # Database & Edge Function guide
    ├── optional_enable_mfa_rls.sql   # Post-MFA SQL hardening script (run manually)
    ├── schema.sql                    # Legacy initial snapshot
    ├── functions/
    │   └── sync-google-reviews/
    │       └── index.ts              # Optional Google Places API Edge Function
    └── migrations/                   # Single source of truth (auto-deployed from main)
```

## Documentation
- [Deployment Runbook](docs/DEPLOYMENT.md)
- [Security Checklist](docs/SECURITY_CHECKLIST.md)
- [Custom Theme JSON Guide](docs/THEME_JSON_GUIDE.md)
- [Supabase Guide](supabase/README.md)
