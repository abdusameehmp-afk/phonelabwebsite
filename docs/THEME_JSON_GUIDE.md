# Phone Lab — Custom Theme JSON Guide

Use this guide in **Admin Dashboard → Site & Branches → Event Theme & Animation Studio → Custom Theme JSON**.  
Every change you save updates the live website (`index.html`) in real time via Supabase Realtime.

> **Important:** Valid JSON requires double quotes (`"..."`) around keys and strings, and no trailing comma after the last item.

---

## 1. Every Field Explained (What Each Change Does)

### A. Color Tokens (Hex codes like `"#1d4ed8"`)

| JSON Key | CSS Variable Applied | Exact Part of Website Changed | Default (`default`) |
| :--- | :--- | :--- | :--- |
| `"topBarBg"` | `--theme-bar` | Top announcement bar (Instagram 5% offer, Free Pickup, Instagram/Facebook links, phone number) | `"#1e3a8a"` |
| `"accent"` | `--theme-accent` | Theme accent used for **bold-border** card outlines and the **glow** pulse animation | `"#1d4ed8"` |
| `"heroA"` | `--theme-hero-a` | Hero section background gradient — **top-left start color** (blends into white) | `"#eff6ff"` |
| `"heroB"` | `--theme-hero-b` | Hero section background gradient — **bottom-right end color** | `"#f0f9ff"` |
| `"ctaBg"` | `--theme-cta` | Final bottom **CTA Banner** background (*"Broken Screen or Battery Problem?"*) | `"#1d4ed8"` |
| `"bannerBg"` | `--theme-banner-bg` | Optional **Event / Festival Banner** strip right under the navbar | `"#1d4ed8"` |
| `"bannerText"` | `--theme-banner-text` | Text color inside the optional **Event Banner** strip | `"#ffffff"` |
| `"sectionAltBg"` | `--theme-section-alt` | Alternate section surface variable (`--theme-section-alt`) for theme styling | `"#f8fafc"` |
| `"cardTint"` | `--theme-card` | Card tint token (`--theme-card`) reserved for theme presets | `"#ffffff"` |

---

### B. Size, Spacing & Card Feel Controls

| JSON Key | Allowed Values | Exact Visual Effect on Website | Default |
| :--- | :--- | :--- | :--- |
| `"fontScale"` | `"normal"`, `"large"`, `"xl"` | Scales root font size & overall UI (`normal` = `100%`, `large` = `106%`, `xl` = `112%`) | `"large"` |
| `"cardStyle"` | `"clean"`, `"elevated"`, `"glass"`, `"bold-border"` | Changes `.brand-card` and `.acc-card` look:<br>• `"elevated"`: soft drop shadow<br>• `"glass"`: translucent frosted glass blur<br>• `"bold-border"`: `2px` border using `"accent"` color<br>• `"clean"`: flat minimal border | `"elevated"` |
| `"radiusMode"` | `"rounded"`, `"pill"`, `"sharp"` | Controls corner roundness:<br>• `"rounded"`: modern rounded corners<br>• `"pill"`: full capsule (`9999px`) on `rounded-xl` buttons/links<br>• `"sharp"`: crisp `6px` corners on cards & buttons | `"rounded"` |
| `"spacingMode"` | `"compact"`, `"spacious"`, `"grand"` | Adjusts top/bottom padding on every `<section>` inside `<main>`:<br>• `"compact"`: `2.75rem`<br>• `"spacious"`: default Tailwind padding<br>• `"grand"`: `5.25rem` (big airy festival look) | `"spacious"` |

> **Note:** In the Admin form, the 5 **Advanced Design** dropdowns (`Text & UI Size`, `Card Feel`, `Corner Style`, `Section Spacing`, `Particle Size`) override `fontScale`, `cardStyle`, `radiusMode`, `spacingMode`, and `particleSize` when you click **Save All Changes**. Use **Load Preset JSON** to sync them all together, or update the dropdowns to match your pasted JSON.

---

### C. Animation & Particle Controls

| JSON Key | Allowed Values / Range | Exact Effect | Default |
| :--- | :--- | :--- | :--- |
| `"animationMode"` | `"none"`, `"subtle"`, `"festive"`, `"confetti"`, `"sparkles"`, `"glow"` | Controls animation behavior:<br>• `"none"`: completely static (no particles/motion)<br>• `"subtle"`: gentle floating motion hook<br>• `"festive"`: emojis fall down the hero top strip<br>• `"confetti"`: faster celebration fall in the hero top strip<br>• `"sparkles"`: icons twinkle in place across the hero top strip<br>• `"glow"`: pulsing colored glow around the top bar & event banner | `"subtle"` |
| `"particleGlyphs"` | Array of emojis/symbols, e.g. `["🌼", "🌺", "✨"]` | Symbols used in `"festive"`, `"confetti"`, and `"sparkles"` modes | `["✨"]` |
| `"particleCount"` | Number (`4` to `24`) | How many animated icons render across the hero top strip (clamped to `4–24`) | `10` |
| `"particleSpeed"` | Number (`3`+) | Base animation duration in seconds (lower = faster, higher = slower float) | `7` |
| `"particleSize"` | Number (`14` to `44`) | Font size of each animated icon in pixels (`px`) | `24` |

> **Accessibility:** Visitors with *"Reduce motion"* enabled on their phone/PC automatically have animations and particles hidden (`prefers-reduced-motion: reduce`).

---

## 2. Section-by-Section Visual Map (`index.html`)

Here is what changes on each section of the homepage when you switch themes:

| Order | Section | What Theme JSON Changes |
| :---: | :--- | :--- |
| 1 | **Top Announcement Bar** | Background color (`topBarBg`) + glow animation (`glow` mode) |
| 2 | **Sticky Navbar** | Clean crisp white glass surface (keeps logo & links readable in all themes) |
| 3 | **Event Banner** *(optional)* | Shown only when *Event Banner (EN/ML)* text is filled in; uses `bannerBg` + `bannerText` + optional `glow` |
| 4 | **Hero Section** | Gradient background (`heroA` → white → `heroB`) + top particle strip (`animationMode`, `particleGlyphs`, `particleCount`, `particleSpeed`, `particleSize`) |
| 5 | **Select Your Brand** (`#brands`) | Card feel (`cardStyle`), corner style (`radiusMode`), spacing (`spacingMode`), and brand list (managed in **Admin → Brands**) |
| 6 | **Book Your Repair & Live Quote** (`#book`) | Section padding (`spacingMode`), button corners (`radiusMode`), text scale (`fontScale`) |
| 7 | **Track Your Repair** (`#track`) | Section padding (`spacingMode`), button corners (`radiusMode`), text scale (`fontScale`) |
| 8 | **Services Grid** (`#services`) | Section padding (`spacingMode`), text scale (`fontScale`) |
| 9 | **Mobile Accessories / Products** (`#accessories`) | Card feel (`cardStyle`), corner style (`radiusMode`), spacing (`spacingMode`), text scale (`fontScale`) |
| 10 | **Why Phone Lab** | Dark high-contrast section for readability; inherits `fontScale` & `spacingMode` |
| 11 | **How It Works (5 Steps)** | Section padding (`spacingMode`), text scale (`fontScale`) |
| 12 | **Branches** (`#branches`) | Dynamic cards from **Branches Manager**; inherits `radiusMode`, `spacingMode`, `fontScale` |
| 13 | **FAQ Accordion** (`#faq`) | Section padding (`spacingMode`), text scale (`fontScale`) |
| 14 | **Bottom CTA Banner** | Background color (`ctaBg`) + button corners (`radiusMode`) |
| 15 | **Footer & Floating Action Dock** | Text scale (`fontScale`) + live WhatsApp/Call numbers |

---

## 3. Ready-to-Use Sample JSON Templates

Copy any template below, paste into **Custom Theme JSON** in Admin, match the dropdowns if needed, and click **Save Site & Branch Settings**.

### Sample 1: Onam Festival (Gold & Kasavu)
```json
{
  "topBarBg": "#78350f",
  "accent": "#b45309",
  "heroA": "#fffbeb",
  "heroB": "#fef3c7",
  "ctaBg": "#b45309",
  "bannerBg": "#d97706",
  "bannerText": "#ffffff",
  "sectionAltBg": "#fffbeb",
  "cardTint": "#fffdf5",
  "fontScale": "large",
  "cardStyle": "elevated",
  "radiusMode": "rounded",
  "spacingMode": "grand",
  "animationMode": "festive",
  "particleGlyphs": ["🌼", "🌺", "✨", "🎊"],
  "particleCount": 16,
  "particleSpeed": 7,
  "particleSize": 26
}
```
*Suggested Event Banner (EN):* `Happy Onam! Special festive offers on screen & battery repairs.`  
*Suggested Event Banner (ML):* `എല്ലാവർക്കും ഹൃദയം നിറഞ്ഞ ഓണാശംസകൾ! സ്പെഷ്യൽ ഓഫറുകൾ ലഭ്യം.`

---

### Sample 2: Christmas & Winter Holiday
```json
{
  "topBarBg": "#14532d",
  "accent": "#b91c1c",
  "heroA": "#f0fdf4",
  "heroB": "#fef2f2",
  "ctaBg": "#15803d",
  "bannerBg": "#b91c1c",
  "bannerText": "#ffffff",
  "sectionAltBg": "#f8fafc",
  "cardTint": "#ffffff",
  "fontScale": "large",
  "cardStyle": "elevated",
  "radiusMode": "rounded",
  "spacingMode": "grand",
  "animationMode": "festive",
  "particleGlyphs": ["❄️", "✨", "🎄", "⭐"],
  "particleCount": 18,
  "particleSpeed": 8,
  "particleSize": 24
}
```

---

### Sample 3: Diwali Lights
```json
{
  "topBarBg": "#4c1d95",
  "accent": "#d97706",
  "heroA": "#fff7ed",
  "heroB": "#f5f3ff",
  "ctaBg": "#6d28d9",
  "bannerBg": "#d97706",
  "bannerText": "#ffffff",
  "sectionAltBg": "#fdf4ff",
  "cardTint": "#ffffff",
  "fontScale": "large",
  "cardStyle": "glass",
  "radiusMode": "rounded",
  "spacingMode": "grand",
  "animationMode": "sparkles",
  "particleGlyphs": ["🪔", "✨", "⭐", "💫"],
  "particleCount": 16,
  "particleSpeed": 5,
  "particleSize": 26
}
```

---

### Sample 4: Eid Mubarak (Royal Emerald)
```json
{
  "topBarBg": "#064e3b",
  "accent": "#047857",
  "heroA": "#ecfdf5",
  "heroB": "#f0fdfa",
  "ctaBg": "#047857",
  "bannerBg": "#065f46",
  "bannerText": "#ffffff",
  "sectionAltBg": "#f0fdf4",
  "cardTint": "#ffffff",
  "fontScale": "large",
  "cardStyle": "elevated",
  "radiusMode": "pill",
  "spacingMode": "grand",
  "animationMode": "sparkles",
  "particleGlyphs": ["🌙", "✨", "⭐"],
  "particleCount": 14,
  "particleSpeed": 6,
  "particleSize": 26
}
```

---

### Sample 5: New Year Celebration (Extra Bold)
```json
{
  "topBarBg": "#0f172a",
  "accent": "#4338ca",
  "heroA": "#eef2ff",
  "heroB": "#fefce8",
  "ctaBg": "#3730a3",
  "bannerBg": "#4338ca",
  "bannerText": "#ffffff",
  "sectionAltBg": "#f8fafc",
  "cardTint": "#ffffff",
  "fontScale": "xl",
  "cardStyle": "bold-border",
  "radiusMode": "rounded",
  "spacingMode": "grand",
  "animationMode": "confetti",
  "particleGlyphs": ["🎉", "✨", "🎊", "⭐"],
  "particleCount": 22,
  "particleSpeed": 5,
  "particleSize": 26
}
```

---

### Sample 6: Clean Default Phone Lab Blue (Everyday)
```json
{
  "topBarBg": "#1e3a8a",
  "accent": "#1d4ed8",
  "heroA": "#eff6ff",
  "heroB": "#f0f9ff",
  "ctaBg": "#1d4ed8",
  "bannerBg": "#1d4ed8",
  "bannerText": "#ffffff",
  "sectionAltBg": "#f8fafc",
  "cardTint": "#ffffff",
  "fontScale": "large",
  "cardStyle": "elevated",
  "radiusMode": "rounded",
  "spacingMode": "spacious",
  "animationMode": "subtle",
  "particleGlyphs": ["✨"],
  "particleCount": 10,
  "particleSpeed": 7,
  "particleSize": 22
}
```

---

## 4. Quick Checklist for Creating Your Own Theme
1. Pick a dark color for `"topBarBg"` and `"ctaBg"` so **white text stays readable**.
2. Pick very light pastel colors for `"heroA"` and `"heroB"` so **dark headings stay readable**.
3. Keep `"particleCount"` around `12–18` for smooth performance on budget Android phones.
4. Set `"Event Banner (EN)"` and `"Event Banner (ML)"` to empty if you want to hide the announcement strip.
5. Click **Save Site & Branch Settings** — changes push instantly to all open customer tabs!
