/* Phone Lab — Shared Supabase Cloud + Local Cache Data Store
 * Tables: site_settings, branches, categories, subcategories, accessories, brands, enquiries, admin_audit_logs
 */
(function (global) {
  'use strict';

  const KEYS = {
    settings: 'phoneLabSettings_v1',
    categories: 'phoneLabCategories_v1',
    subcategories: 'phoneLabSubcategories_v1',
    accessories: 'phoneLabAccessories_v1',
    brands: 'phoneLabBrands_v1',
    enquiries: 'phoneLabEnquiries_v1',
    adminLog: 'phoneLabAdminLog_v1',
    repairRates: 'phoneLabRepairRates_v1'
  };

  const EVENT_THEMES = [
    { id: 'default', label: 'Default — Phone Lab Blue' },
    { id: 'onam', label: 'Onam — Festival Gold & Kasavu' },
    { id: 'christmas', label: 'Christmas — Pine & Crimson' },
    { id: 'diwali', label: 'Diwali — Festive Amber Lights' },
    { id: 'eid', label: 'Eid Mubarak — Royal Emerald' },
    { id: 'newyear', label: 'New Year — Midnight Sparkle' },
    { id: 'summer', label: 'Summer Sale — Ocean Breeze' },
    { id: 'custom', label: 'Custom JSON Theme' }
  ];

  const THEME_PRESETS = {
    default: {
      topBarBg: '#1e3a8a', accent: '#1d4ed8', heroA: '#eff6ff', heroB: '#f0f9ff',
      ctaBg: '#1d4ed8', bannerBg: '#1d4ed8', bannerText: '#ffffff',
      sectionAltBg: '#f8fafc', cardTint: '#ffffff',
      fontScale: 'large', cardStyle: 'elevated', radiusMode: 'rounded', spacingMode: 'spacious',
      animationMode: 'subtle', particleGlyphs: ['✨'], particleCount: 10, particleSpeed: 7, particleSize: 22
    },
    onam: {
      topBarBg: '#78350f', accent: '#b45309', heroA: '#fffbeb', heroB: '#fef3c7',
      ctaBg: '#b45309', bannerBg: '#d97706', bannerText: '#ffffff',
      sectionAltBg: '#fffbeb', cardTint: '#fffdf5',
      fontScale: 'large', cardStyle: 'elevated', radiusMode: 'rounded', spacingMode: 'grand',
      animationMode: 'festive', particleGlyphs: ['🌼', '🌺', '✨', '🎊'], particleCount: 16, particleSpeed: 7, particleSize: 26
    },
    christmas: {
      topBarBg: '#14532d', accent: '#b91c1c', heroA: '#f0fdf4', heroB: '#fef2f2',
      ctaBg: '#15803d', bannerBg: '#b91c1c', bannerText: '#ffffff',
      sectionAltBg: '#f8fafc', cardTint: '#ffffff',
      fontScale: 'large', cardStyle: 'elevated', radiusMode: 'rounded', spacingMode: 'grand',
      animationMode: 'festive', particleGlyphs: ['❄️', '✨', '🎄', '⭐'], particleCount: 18, particleSpeed: 8, particleSize: 24
    },
    diwali: {
      topBarBg: '#4c1d95', accent: '#d97706', heroA: '#fff7ed', heroB: '#f5f3ff',
      ctaBg: '#6d28d9', bannerBg: '#d97706', bannerText: '#ffffff',
      sectionAltBg: '#fdf4ff', cardTint: '#ffffff',
      fontScale: 'large', cardStyle: 'glass', radiusMode: 'rounded', spacingMode: 'grand',
      animationMode: 'sparkles', particleGlyphs: ['🪔', '✨', '⭐', '💫'], particleCount: 16, particleSpeed: 5, particleSize: 26
    },
    eid: {
      topBarBg: '#064e3b', accent: '#047857', heroA: '#ecfdf5', heroB: '#f0fdfa',
      ctaBg: '#047857', bannerBg: '#065f46', bannerText: '#ffffff',
      sectionAltBg: '#f0fdf4', cardTint: '#ffffff',
      fontScale: 'large', cardStyle: 'elevated', radiusMode: 'pill', spacingMode: 'grand',
      animationMode: 'sparkles', particleGlyphs: ['🌙', '✨', '⭐'], particleCount: 14, particleSpeed: 6, particleSize: 26
    },
    newyear: {
      topBarBg: '#0f172a', accent: '#4338ca', heroA: '#eef2ff', heroB: '#fefce8',
      ctaBg: '#3730a3', bannerBg: '#4338ca', bannerText: '#ffffff',
      sectionAltBg: '#f8fafc', cardTint: '#ffffff',
      fontScale: 'xl', cardStyle: 'bold-border', radiusMode: 'rounded', spacingMode: 'grand',
      animationMode: 'confetti', particleGlyphs: ['🎉', '✨', '🎊', '⭐', '🥂'], particleCount: 22, particleSpeed: 5, particleSize: 26
    },
    summer: {
      topBarBg: '#0c4a6e', accent: '#0284c7', heroA: '#ecfeff', heroB: '#fff7ed',
      ctaBg: '#0369a1', bannerBg: '#0284c7', bannerText: '#ffffff',
      sectionAltBg: '#f0f9ff', cardTint: '#ffffff',
      fontScale: 'large', cardStyle: 'glass', radiusMode: 'pill', spacingMode: 'spacious',
      animationMode: 'glow', particleGlyphs: ['☀️', '✨'], particleCount: 10, particleSpeed: 8, particleSize: 26
    }
  };

  const DEFAULT_WA_TEMPLATES = {
    bookingEn: 'Hi Phone Lab, I would like to book a repair / get a quote:\n{details}',
    bookingMl: 'നമസ്കാരം Phone Lab, എനിക്കൊരു റിപ്പയർ ക്വോട്ട് / ബുക്കിംഗ് വേണം:\n{details}',
    replyEn: 'Hi {name}, thank you for contacting Phone Lab regarding your {brand} {model} ({issues}). Ref #: {ref}. Current status: {status}. {note}',
    replyMl: 'നമസ്കാരം {name}, Phone Lab-ലേക്ക് ബന്ധപ്പെട്ടതിന് നന്ദി ({brand} {model} — {issues}). Ref #: {ref}. നിലവിലെ സ്റ്റാറ്റസ്: {status}. {note}',
    readyEn: 'Hi {name}! Your {brand} {model} (Ref #: {ref}) is READY for pickup/delivery at Phone Lab. Amount: {estimate}. Call us anytime!'
  };

  function renderTemplate(tpl, vars) {
    return String(tpl || '').replace(/\{([a-zA-Z0-9_]+)\}/g, function (_, k) {
      return vars && vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : '';
    }).replace(/\s{2,}/g, ' ').replace(/\n\s+/g, '\n').trim();
  }

  const REPAIR_ISSUE_OPTIONS = [
    { id: 'display', label: 'Screen / Display' },
    { id: 'battery', label: 'Battery Replacement' },
    { id: 'charging', label: 'Charging Port' },
    { id: 'backglass', label: 'Back Glass' },
    { id: 'water', label: 'Water Damage' },
    { id: 'camera', label: 'Camera Issue' },
    { id: 'speaker', label: 'Speaker / Mic' },
    { id: 'board', label: 'Motherboard / Power' },
    { id: 'software', label: 'Software / OS Fix' },
    { id: 'laptop', label: 'Laptop Service' }
  ];

  const DEFAULT_SETTINGS = {
    brandName: 'Phone Lab',
    callNumber: '9744110848',
    whatsappNumber: '919645650560',
    whatsappDisplay: '9645650560',
    instagramHandle: 'phone_lab_00',
    instagramUrl: 'https://www.instagram.com/phone_lab_00/',
    facebookUrl: 'https://www.facebook.com/profile.php?id=61581004570133',
    discountPercent: 5,
    websiteDisplay: 'phoneslabsince2018.com',
    heroBadgeEn: 'Live Repair & Free Doorstep Pickup in Alappuzha',
    heroBadgeMl: 'ആലപ്പുഴയിൽ തത്സമയ റിപ്പയർ & ഫ്രീ ഡോർസ്റ്റെപ്പ് പിക്കപ്പ്',
    activeTheme: 'default',
    animationMode: 'subtle',
    eventBannerEn: '',
    eventBannerMl: '',
    waTemplates: Object.assign({}, DEFAULT_WA_TEMPLATES),
    customThemeJson: {},
    branches: [
      {
        id: 'pallana', badgeEn: 'Main Branch', badgeMl: 'പ്രധാന ബ്രാഞ്ച്',
        titleEn: 'Phone Lab — Kumarakodi, Pallana', titleMl: 'Phone Lab — കുമരകോടി, പല്ലന',
        addrEn: 'Kumarakodi Junction, Pallana, Alappuzha District, Kerala', addrMl: 'കുമരകോടി ജംഗ്ഷൻ, പല്ലന, ആലപ്പുഴ ജില്ല, കേരളം',
        hoursEn: 'Timings: Call or WhatsApp to confirm', hoursMl: 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=Kumarakodi+Junction+Pallana+Alappuzha+Kerala',
        waLabel: 'Kumarakodi Pallana - Main Branch'
      },
      {
        id: 'panoor', badgeEn: 'Branch 2', badgeMl: 'ബ്രാഞ്ച് 2',
        titleEn: 'Phone Lab — Panoor Pallimukku', titleMl: 'Phone Lab — പനൂർ പള്ളിമുക്ക്',
        addrEn: 'Karthikappally Taluk, Alappuzha District, Kerala', addrMl: 'കാർത്തികപ്പള്ളി താലൂക്ക്, ആലപ്പുഴ ജില്ല, കേരളം',
        hoursEn: 'Timings: Call or WhatsApp to confirm', hoursMl: 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=Panoor+Pallimukku+Karthikappally+Alappuzha+Kerala',
        waLabel: 'Panoor Pallimukku'
      },
      {
        id: 'kvjetty', badgeEn: 'Branch 3', badgeMl: 'ബ്രാഞ്ച് 3',
        titleEn: 'Phone Lab — KV Jetty, Pallana', titleMl: 'Phone Lab — KV ജെട്ടി, പല്ലന',
        addrEn: 'KV Jetty, Pallana, Alappuzha District, Kerala', addrMl: 'KV ജെട്ടി, പല്ലന, ആലപ്പുഴ ജില്ല, കേരളം',
        hoursEn: 'Timings: Call or WhatsApp to confirm', hoursMl: 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=KV+Jetty+Pallana+Alappuzha+Kerala',
        waLabel: 'KV Jetty, Pallana'
      }
    ]
  };

  const DEFAULT_CATEGORIES = [
    { id: 'charger', slug: 'charger', nameEn: 'Chargers', nameMl: 'ചാർജറുകൾ', icon: 'plug-zap', sortOrder: 1, isActive: true },
    { id: 'headphone', slug: 'headphone', nameEn: 'Headphones', nameMl: 'ഹെഡ്‍ഫോണുകൾ', icon: 'headphones', sortOrder: 2, isActive: true },
    { id: 'cable', slug: 'cable', nameEn: 'Cables', nameMl: 'കേബിളുകൾ', icon: 'cable', sortOrder: 3, isActive: true },
    { id: 'bt-speaker', slug: 'bt-speaker', nameEn: 'Bluetooth Speakers', nameMl: 'ബ്ലൂടൂത്ത് സ്പീക്കറുകൾ', icon: 'speaker', sortOrder: 4, isActive: true },
    { id: 'bt-headset', slug: 'bt-headset', nameEn: 'Bluetooth Headsets', nameMl: 'ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റുകൾ', icon: 'bluetooth', sortOrder: 5, isActive: true },
    { id: 'other', slug: 'other', nameEn: 'Other', nameMl: 'മറ്റുള്ളവ', icon: 'package', sortOrder: 6, isActive: true }
  ];

  const ACC_CATEGORIES = [
    { id: 'all', en: 'All', ml: 'എല്ലാം', icon: 'layout-grid' },
    { id: 'charger', en: 'Chargers', ml: 'ചാർജറുകൾ', icon: 'plug-zap' },
    { id: 'headphone', en: 'Headphones', ml: 'ഹെഡ്‍ഫോണുകൾ', icon: 'headphones' },
    { id: 'cable', en: 'Cables', ml: 'കേബിളുകൾ', icon: 'cable' },
    { id: 'bt-speaker', en: 'Bluetooth Speakers', ml: 'ബ്ലൂടൂത്ത് സ്പീക്കറുകൾ', icon: 'speaker' },
    { id: 'bt-headset', en: 'Bluetooth Headsets', ml: 'ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റുകൾ', icon: 'bluetooth' },
    { id: 'other', en: 'Other', ml: 'മറ്റുള്ളവ', icon: 'package' }
  ];

  const DEFAULT_ACCESSORIES = [
    { id: 'def-charger', name: 'Mobile Charger', nameMl: 'മൊബൈൽ ചാർജർ', category: 'charger', subcategoryId: null, imageUrl: '', stockQty: null, mrpPrice: '', offerPrice: '', price: '', description: 'Fast & standard chargers for Android & iPhone. Available across all 3 branches.', descriptionMl: 'Android & iPhone ഫോണുകൾക്കുള്ള ഫാസ്റ്റ് & സാധാരണ ചാർജറുകൾ. മൂന്ന് ബ്രാഞ്ചിലും ലഭ്യം.', inStock: true },
    { id: 'def-headphone', name: 'Headphone / Wired Earphone', nameMl: 'ഹെഡ്‍ഫോൺ / വയേർഡ് ഇയർഫോൺ', category: 'headphone', subcategoryId: null, imageUrl: '', stockQty: null, mrpPrice: '', offerPrice: '', price: '', description: '3.5mm & Type-C wired headphones with clear sound and mic.', descriptionMl: 'വ്യക്തമായ ശബ്ദവും മൈക്കുമുള്ള 3.5mm & Type-C വയേർഡ് ഹെഡ്‍ഫോണുകൾ.', inStock: true },
    { id: 'def-cable', name: 'Charging & Data Cable', nameMl: 'ചാർജിംഗ് & ഡാറ്റ കേബിൾ', category: 'cable', subcategoryId: null, imageUrl: '', stockQty: null, mrpPrice: '', offerPrice: '', price: '', description: 'USB-C, Lightning & Micro-USB durable fast-charging cables.', descriptionMl: 'ഈടുനിൽക്കുന്ന USB-C, Lightning, Micro-USB ഫാസ്റ്റ് ചാർജിംഗ് കേബിളുകൾ.', inStock: true },
    { id: 'def-bt-speaker', name: 'Bluetooth Speaker', nameMl: 'ബ്ലൂടൂത്ത് സ്പീക്കർ', category: 'bt-speaker', subcategoryId: null, imageUrl: '', stockQty: null, mrpPrice: '', offerPrice: '', price: '', description: 'Portable wireless Bluetooth speakers with rich bass and long battery life.', descriptionMl: 'മികച്ച ബാസും ദീർഘമായ ബാറ്ററി ബാക്കപ്പുമുള്ള പോർട്ടബിൾ ബ്ലൂടൂത്ത് സ്പീക്കറുകൾ.', inStock: true },
    { id: 'def-bt-headset', name: 'Bluetooth Headset / Neckband', nameMl: 'ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റ് / നെക്ക്ബാൻഡ്', category: 'bt-headset', subcategoryId: null, imageUrl: '', stockQty: null, mrpPrice: '', offerPrice: '', price: '', description: 'Wireless Bluetooth headsets, neckbands & earbuds for calls and music.', descriptionMl: 'കോളുകൾക്കും പാട്ടിനുമായി വയർലെസ് ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റ്, നെക്ക്ബാൻഡ് & ഇയർബഡ്സ്.', inStock: true }
  ];

  const DEFAULT_BRANDS = [
    { id: 'apple', slug: 'apple', name: 'Apple', tag: 'iPhone', color: 'from-slate-800 to-slate-950', logoUrl: '', sortOrder: 1, isActive: true },
    { id: 'samsung', slug: 'samsung', name: 'Samsung', tag: 'Galaxy', color: 'from-blue-600 to-blue-800', logoUrl: '', sortOrder: 2, isActive: true },
    { id: 'xiaomi-redmi', slug: 'xiaomi-redmi', name: 'Xiaomi / Redmi', tag: 'Mi & Note', color: 'from-orange-500 to-orange-600', logoUrl: '', sortOrder: 3, isActive: true },
    { id: 'oneplus', slug: 'oneplus', name: 'OnePlus', tag: 'Nord & R', color: 'from-red-600 to-red-700', logoUrl: '', sortOrder: 4, isActive: true },
    { id: 'vivo', slug: 'vivo', name: 'Vivo', tag: 'V, Y & X', color: 'from-sky-500 to-blue-700', logoUrl: '', sortOrder: 5, isActive: true },
    { id: 'oppo', slug: 'oppo', name: 'Oppo', tag: 'Reno & A', color: 'from-emerald-600 to-teal-700', logoUrl: '', sortOrder: 6, isActive: true },
    { id: 'realme', slug: 'realme', name: 'Realme', tag: 'Narzo & GT', color: 'from-amber-500 to-yellow-600', logoUrl: '', sortOrder: 7, isActive: true },
    { id: 'google-pixel', slug: 'google-pixel', name: 'Google Pixel', tag: 'Pixel', color: 'from-indigo-500 to-blue-600', logoUrl: '', sortOrder: 8, isActive: true },
    { id: 'motorola', slug: 'motorola', name: 'Motorola', tag: 'Edge & G', color: 'from-slate-700 to-blue-900', logoUrl: '', sortOrder: 9, isActive: true },
    { id: 'poco', slug: 'poco', name: 'Poco', tag: 'X, F & M', color: 'from-yellow-500 to-amber-600', logoUrl: '', sortOrder: 10, isActive: true },
    { id: 'iqoo', slug: 'iqoo', name: 'iQOO', tag: 'Neo & Z', color: 'from-amber-600 to-slate-900', logoUrl: '', sortOrder: 11, isActive: true },
    { id: 'nothing', slug: 'nothing', name: 'Nothing', tag: 'Phone', color: 'from-zinc-700 to-zinc-900', logoUrl: '', sortOrder: 12, isActive: true },
    { id: 'tecno', slug: 'tecno', name: 'Tecno', tag: 'Spark & Camon', color: 'from-blue-500 to-indigo-700', logoUrl: '', sortOrder: 13, isActive: true },
    { id: 'nokia', slug: 'nokia', name: 'Nokia', tag: 'Classic & G', color: 'from-blue-700 to-sky-800', logoUrl: '', sortOrder: 14, isActive: true },
    { id: 'honor', slug: 'honor', name: 'Honor', tag: 'Magic & X', color: 'from-cyan-600 to-blue-700', logoUrl: '', sortOrder: 15, isActive: true },
    { id: 'asus', slug: 'asus', name: 'Asus', tag: 'ROG & Zen', color: 'from-slate-800 to-indigo-900', logoUrl: '', sortOrder: 16, isActive: true },
    { id: 'huawei', slug: 'huawei', name: 'Huawei', tag: 'P & Nova', color: 'from-rose-600 to-red-800', logoUrl: '', sortOrder: 17, isActive: true },
    { id: 'laptop', slug: 'laptop', name: 'Laptop', tag: 'All Brands', color: 'from-brand-700 to-brand-900', logoUrl: '', sortOrder: 18, isActive: true }
  ];

  const BRAND_COLORS = [
    { label: 'Phone Lab Blue', value: 'from-brand-600 to-brand-800' },
    { label: 'Deep Blue', value: 'from-blue-600 to-blue-800' },
    { label: 'Midnight Slate', value: 'from-slate-800 to-slate-950' },
    { label: 'Emerald Green', value: 'from-emerald-600 to-teal-700' },
    { label: 'Orange Glow', value: 'from-orange-500 to-orange-600' },
    { label: 'Ruby Red', value: 'from-red-600 to-red-700' },
    { label: 'Amber Gold', value: 'from-amber-500 to-yellow-600' },
    { label: 'Indigo Sky', value: 'from-indigo-500 to-blue-600' },
    { label: 'Rose Crimson', value: 'from-rose-600 to-red-800' },
    { label: 'Cyan Blue', value: 'from-cyan-600 to-blue-700' },
    { label: 'Zinc Charcoal', value: 'from-zinc-700 to-zinc-900' }
  ];

  function sb() { return global.PhoneLabSupabase && global.PhoneLabSupabase.getClient(); }
  function sbConfig() { return global.PhoneLabSupabase && global.PhoneLabSupabase.CONFIG; }
  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function safeRead(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  function safeWrite(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function makeId(prefix) { return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6); }
  function sanitizeDigits(val) { return String(val || '').replace(/\D+/g, ''); }
  function slugify(str) {
    return String(str || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || ('item-' + Date.now());
  }
  function fmtMoney(v) {
    if (v === null || v === undefined || v === '') return '';
    return String(v).replace(/\.00$/, '');
  }
  function safeHttpUrl(url) {
    const clean = String(url || '').trim();
    if (!clean) return '';
    return /^https?:\/\//i.test(clean) ? clean : '';
  }
  function safeImgUrl(url) {
    const clean = String(url || '').trim();
    if (!clean) return '';
    // Auto-convert Google Drive share/viewer links to a direct thumbnail image URL
    const gdFileMatch = clean.match(/^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
    if (gdFileMatch) return 'https://drive.google.com/thumbnail?id=' + gdFileMatch[1] + '&sz=w1000';
    const gdIdMatch = clean.match(/^https?:\/\/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i);
    if (gdIdMatch) return 'https://drive.google.com/thumbnail?id=' + gdIdMatch[1] + '&sz=w1000';
    if (/^https?:\/\//i.test(clean) || clean.startsWith('assets/')) return clean;
    return '';
  }
  function parseMediaUrl(url, preferredType) {
    const clean = String(url || '').trim();
    if (!clean) return { kind: 'invalid', src: '', embedUrl: '', origUrl: '' };
    const safeOrig = safeHttpUrl(clean) || (clean.startsWith('assets/') ? clean : '');
    if (!safeOrig) return { kind: 'invalid', src: '', embedUrl: '', origUrl: '' };

    const igMatch = clean.match(/^https?:\/\/(?:www\.)?instagram\.com\/(?:[a-zA-Z0-9._-]+\/)?(p|reel|tv)\/([a-zA-Z0-9_-]+)/i);
    if (igMatch && (preferredType === 'auto' || !preferredType || preferredType === 'instagram')) {
      return {
        kind: 'instagram',
        src: '',
        embedUrl: 'https://www.instagram.com/' + igMatch[1].toLowerCase() + '/' + igMatch[2] + '/embed/captioned/',
        origUrl: 'https://www.instagram.com/' + igMatch[1].toLowerCase() + '/' + igMatch[2] + '/'
      };
    }
    const ytMatch = clean.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/i);
    if (ytMatch && (preferredType === 'auto' || !preferredType || preferredType === 'video' || preferredType === 'youtube')) {
      return {
        kind: 'youtube',
        src: '',
        embedUrl: 'https://www.youtube-nocookie.com/embed/' + ytMatch[1],
        origUrl: safeOrig
      };
    }
    if (preferredType === 'video' || /\.(mp4|webm|ogg|mov)(?:[?#]|$)/i.test(clean)) {
      return { kind: 'video', src: safeOrig, embedUrl: '', origUrl: safeOrig };
    }
    const imgSrc = safeImgUrl(clean);
    if (imgSrc) {
      return { kind: 'image', src: imgSrc, embedUrl: '', origUrl: safeOrig };
    }
    return { kind: 'invalid', src: '', embedUrl: '', origUrl: '' };
  }
  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  // ---- Mappers ----
  function mapSettingsFromDb(row, branches) {
    const base = deepClone(DEFAULT_SETTINGS);
    if (row) {
      base.brandName = row.brand_name || base.brandName;
      base.callNumber = row.call_number || base.callNumber;
      base.whatsappNumber = row.whatsapp_number || base.whatsappNumber;
      base.whatsappDisplay = row.whatsapp_display || base.whatsappDisplay;
      base.instagramHandle = row.instagram_handle || base.instagramHandle;
      base.instagramUrl = row.instagram_url || base.instagramUrl;
      base.facebookUrl = row.facebook_url || base.facebookUrl;
      base.discountPercent = row.discount_percent !== null && row.discount_percent !== undefined ? Number(row.discount_percent) : base.discountPercent;
      base.websiteDisplay = row.website_display || base.websiteDisplay;
      base.heroBadgeEn = row.hero_badge_en || base.heroBadgeEn;
      base.heroBadgeMl = row.hero_badge_ml || base.heroBadgeMl;
      base.activeTheme = row.active_theme || 'default';
      base.animationMode = row.animation_mode || 'subtle';
      base.eventBannerEn = row.event_banner_en || '';
      base.eventBannerMl = row.event_banner_ml || '';
      base.waTemplates = Object.assign({}, DEFAULT_WA_TEMPLATES, (row.wa_templates && typeof row.wa_templates === 'object') ? row.wa_templates : {});
      base.customThemeJson = (row.custom_theme_json && typeof row.custom_theme_json === 'object') ? row.custom_theme_json : {};
    }
    if (Array.isArray(branches) && branches.length) {
      base.branches = branches.map(function (b) {
        return {
          id: b.id, sortOrder: b.sort_order || 0, isActive: b.is_active !== false,
          badgeEn: b.badge_en || '', badgeMl: b.badge_ml || '',
          titleEn: b.title_en || '', titleMl: b.title_ml || '',
          addrEn: b.addr_en || '', addrMl: b.addr_ml || '',
          hoursEn: b.hours_en || '', hoursMl: b.hours_ml || '',
          mapUrl: b.map_url || '', waLabel: b.wa_label || b.title_en || b.id,
          callNumber: b.call_number || '', whatsappNumber: b.whatsapp_number || ''
        };
      });
    }
    return base;
  }

  function mapCategoryFromDb(r) {
    return {
      id: String(r.id), dbId: r.id, slug: r.slug,
      nameEn: r.name_en || '', nameMl: r.name_ml || '',
      icon: r.icon || 'package', sortOrder: r.sort_order || 0, isActive: r.is_active !== false
    };
  }

  function mapSubcategoryFromDb(r) {
    return {
      id: String(r.id), dbId: r.id, categoryId: String(r.category_id), slug: r.slug,
      nameEn: r.name_en || '', nameMl: r.name_ml || '',
      sortOrder: r.sort_order || 0, isActive: r.is_active !== false
    };
  }

  function mapAccessoryFromDb(r) {
    const offer = r.offer_price !== null && r.offer_price !== undefined ? fmtMoney(r.offer_price) : fmtMoney(r.price);
    const mrp = r.mrp_price !== null && r.mrp_price !== undefined ? fmtMoney(r.mrp_price) : '';
    return {
      id: String(r.id), dbId: r.id, slug: r.slug || null,
      name: r.name_en || '', nameMl: r.name_ml || '',
      category: r.category || 'other',
      subcategoryId: r.subcategory_id !== null && r.subcategory_id !== undefined ? String(r.subcategory_id) : null,
      imageUrl: safeImgUrl(r.image_url),
      stockQty: r.stock_qty !== null && r.stock_qty !== undefined ? Number(r.stock_qty) : null,
      mrpPrice: mrp,
      offerPrice: offer,
      price: offer || mrp || '',
      description: r.description_en || '', descriptionMl: r.description_ml || '',
      inStock: r.in_stock !== false && (r.stock_qty === null || r.stock_qty === undefined || Number(r.stock_qty) > 0),
      sortOrder: r.sort_order || 0
    };
  }

  function mapBrandFromDb(r) {
    return {
      id: String(r.id), dbId: r.id, slug: r.slug,
      name: r.name || '', tag: r.tag || '',
      color: r.color || 'from-brand-600 to-brand-800',
      logoUrl: safeImgUrl(r.logo_url),
      sortOrder: r.sort_order || 0, isActive: r.is_active !== false
    };
  }

  function mapRepairRateFromDb(r) {
    const spare = r.spare_rate !== null && r.spare_rate !== undefined ? Number(r.spare_rate) : 0;
    const service = r.service_rate !== null && r.service_rate !== undefined ? Number(r.service_rate) : 0;
    return {
      id: String(r.id), dbId: r.id,
      brand: r.brand || '', model: r.model || '', issueId: r.issue_id || 'display',
      spareQuality: r.spare_quality || 'Standard / OEM',
      spareRate: spare, serviceRate: service, totalRate: spare + service,
      warrantyText: r.warranty_text || '', turnaroundText: r.turnaround_text || '',
      isActive: r.is_active !== false
    };
  }

  function mapEnquiryFromDb(r) {
    return {
      id: String(r.id), dbId: r.id, timestamp: r.created_at, updatedAt: r.updated_at,
      refCode: r.ref_code || '',
      source: r.source || 'website', type: r.type, status: r.status || 'New', lang: r.lang || 'en',
      customerName: r.customer_name || '', customerPhone: r.customer_phone || '', place: r.place || '',
      brand: r.brand || '', model: r.model || '', issues: Array.isArray(r.issues) ? r.issues : [],
      serviceMode: r.service_mode || '', branchId: r.branch_id || '',
      accessoryId: r.accessory_id || null, accessoryName: r.accessory_name || '',
      targetNumber: r.target_number || '', instaDiscount: Boolean(r.insta_discount),
      estimatedAmount: fmtMoney(r.estimated_amount),
      preferredSlot: r.preferred_slot || '', pickupAddress: r.pickup_address || '',
      deviceCondition: r.device_condition || '', statusNote: r.status_note || '',
      notes: r.notes || ''
    };
  }

  function mapLogFromDb(r) {
    return {
      id: String(r.id), timestamp: r.created_at,
      section: r.section || 'Admin', action: r.action || 'update',
      details: r.details || '', metadata: r.metadata || {}
    };
  }

  // ---- Local cache reads ----
  function getSettings() {
    const saved = safeRead(KEYS.settings, null);
    const merged = deepClone(DEFAULT_SETTINGS);
    if (saved && typeof saved === 'object') {
      Object.keys(merged).forEach(function (k) {
        if (k === 'branches') return;
        if (saved[k] !== undefined && saved[k] !== null && saved[k] !== '') merged[k] = saved[k];
      });
      if (Array.isArray(saved.branches)) {
        merged.branches = merged.branches.map(function (defBr) {
          const found = saved.branches.find(function (b) { return b && b.id === defBr.id; });
          return found ? Object.assign({}, defBr, found) : defBr;
        });
      }
    }
    return merged;
  }
  function saveSettings(next) { return safeWrite(KEYS.settings, next); }
  function getCategories() { const s = safeRead(KEYS.categories, null); return Array.isArray(s) && s.length ? s : deepClone(DEFAULT_CATEGORIES); }
  function getSubcategories() { const s = safeRead(KEYS.subcategories, []); return Array.isArray(s) ? s : []; }
  function getBrands() { const s = safeRead(KEYS.brands, null); return Array.isArray(s) && s.length ? s : deepClone(DEFAULT_BRANDS); }
  function getAccessories() {
    const saved = safeRead(KEYS.accessories, null);
    if (Array.isArray(saved)) {
      const defMap = {};
      DEFAULT_ACCESSORIES.forEach(function (d) { defMap[d.id] = d; });
      return saved.map(function (item) {
        const def = item && defMap[item.id];
        if (!def) return item;
        return Object.assign({}, item, { nameMl: item.nameMl || def.nameMl, descriptionMl: item.descriptionMl || def.descriptionMl });
      });
    }
    return deepClone(DEFAULT_ACCESSORIES);
  }
  function saveAccessories(list) { return safeWrite(KEYS.accessories, list); }
  function getEnquiries() { const s = safeRead(KEYS.enquiries, []); return Array.isArray(s) ? s : []; }
  function getAdminLog() { const s = safeRead(KEYS.adminLog, []); return Array.isArray(s) ? s : []; }
  function getRepairRates() { const s = safeRead(KEYS.repairRates, []); return Array.isArray(s) ? s : []; }

  // ---- Public sync & tracking ----
  async function syncPublicData() {
    const client = sb();
    if (!client) return null;
    try {
      const [setRes, brRes, catRes, subRes, accRes, brandRes, rateRes] = await Promise.all([
        client.from('site_settings').select('*').eq('singleton_key', 'default').maybeSingle(),
        client.from('branches').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
        client.from('categories').select('*').eq('is_active', true).order('sort_order', { ascending: true }).order('id', { ascending: true }),
        client.from('subcategories').select('*').eq('is_active', true).order('sort_order', { ascending: true }).order('id', { ascending: true }),
        client.from('accessories').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
        client.from('brands').select('*').eq('is_active', true).order('sort_order', { ascending: true }).order('id', { ascending: true }),
        client.from('repair_rates').select('*').eq('is_active', true).order('brand', { ascending: true }).order('model', { ascending: true })
      ]);

      const settings = (!setRes.error || !brRes.error) ? mapSettingsFromDb(setRes.data, brRes.error ? null : brRes.data) : getSettings();
      if (!setRes.error) safeWrite(KEYS.settings, settings);

      let categories = getCategories();
      if (!catRes.error && Array.isArray(catRes.data) && catRes.data.length) {
        categories = catRes.data.map(mapCategoryFromDb);
        safeWrite(KEYS.categories, categories);
      }

      let subcategories = getSubcategories();
      if (!subRes.error && Array.isArray(subRes.data)) {
        subcategories = subRes.data.map(mapSubcategoryFromDb);
        safeWrite(KEYS.subcategories, subcategories);
      }

      let accessories = getAccessories();
      if (!accRes.error && Array.isArray(accRes.data)) {
        accessories = accRes.data.map(mapAccessoryFromDb);
        safeWrite(KEYS.accessories, accessories);
      }

      let brands = getBrands();
      if (!brandRes.error && Array.isArray(brandRes.data) && brandRes.data.length) {
        brands = brandRes.data.map(mapBrandFromDb);
        safeWrite(KEYS.brands, brands);
      }

      let repairRates = getRepairRates();
      if (!rateRes.error && Array.isArray(rateRes.data)) {
        repairRates = rateRes.data.map(mapRepairRateFromDb);
        safeWrite(KEYS.repairRates, repairRates);
      }

      return { settings, categories, subcategories, accessories, brands, repairRates };
    } catch (e) {
      return null;
    }
  }

  async function submitWebsiteBookingCloud(entry) {
    const client = sb();
    if (!client) throw new Error('Supabase client is not ready.');
    const branchId = entry.branchId && entry.branchId !== 'pickup' ? entry.branchId : null;
    const estNum = entry.estimatedAmount !== '' && entry.estimatedAmount !== null && entry.estimatedAmount !== undefined
      ? Number(entry.estimatedAmount) : null;
    const { data, error } = await client.rpc('submit_website_booking', {
      p_lang: entry.lang === 'ml' ? 'ml' : 'en',
      p_customer_name: entry.customerName || null,
      p_customer_phone: entry.customerPhone || null,
      p_place: entry.place || null,
      p_brand: entry.brand || null,
      p_model: entry.model || null,
      p_issues: Array.isArray(entry.issues) ? entry.issues : [],
      p_service_mode: entry.serviceMode || null,
      p_branch_id: branchId,
      p_insta_discount: Boolean(entry.instaDiscount),
      p_estimated_amount: Number.isFinite(estNum) ? estNum : null,
      p_preferred_slot: entry.preferredSlot || null,
      p_pickup_address: entry.pickupAddress || null,
      p_device_condition: entry.deviceCondition || null
    });
    if (error) throw new Error(error.message);
    return data; // returns generated ref_code e.g. PL-2612-A7K9F
  }

  async function trackRepairByRefCloud(refCode) {
    const client = sb();
    if (!client) throw new Error('Supabase client is not ready.');
    const clean = String(refCode || '').trim().toUpperCase();
    if (!clean) throw new Error('Please enter your Reference Number.');
    const { data, error } = await client.rpc('track_repair_by_ref', { p_ref: clean });
    if (error) throw new Error(error.message);
    return Array.isArray(data) && data.length ? data[0] : null;
  }

  function recordEnquiry(entry) {
    const branchId = entry.branchId && entry.branchId !== 'pickup' ? entry.branchId : null;
    const accIdNum = entry.accessoryId && /^\d+$/.test(String(entry.accessoryId)) ? Number(entry.accessoryId) : null;
    const payload = {
      source: 'website',
      type: entry.type || 'repair_whatsapp',
      status: 'New',
      lang: entry.lang === 'ml' ? 'ml' : 'en',
      customer_name: entry.customerName || null,
      customer_phone: entry.customerPhone || null,
      place: entry.place || null,
      brand: entry.brand || null,
      model: entry.model || null,
      issues: Array.isArray(entry.issues) ? entry.issues : [],
      service_mode: entry.serviceMode || null,
      branch_id: branchId,
      accessory_id: accIdNum,
      accessory_name: entry.accessoryName || null,
      target_number: entry.targetNumber || null,
      insta_discount: Boolean(entry.instaDiscount)
    };
    const cfg = sbConfig();
    if (cfg && cfg.url && cfg.publishableKey && typeof fetch === 'function') {
      fetch(cfg.url + '/rest/v1/enquiries', {
        method: 'POST',
        keepalive: true,
        headers: { 'apikey': cfg.publishableKey, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify(payload)
      }).catch(function () {});
    }
    return payload;
  }

  // ---- Admin Cloud Bundle & CRUD ----
  async function fetchAdminBundle() {
    const client = sb();
    const [setRes, brRes, catRes, subRes, accRes, brandRes, rateRes, enqRes, logRes, staffRes] = await Promise.all([
      client.from('site_settings').select('*').eq('singleton_key', 'default').maybeSingle(),
      client.from('branches').select('*').order('sort_order', { ascending: true }),
      client.from('categories').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('subcategories').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('accessories').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('brands').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('repair_rates').select('*').order('brand', { ascending: true }).order('model', { ascending: true }),
      client.from('enquiries').select('*').order('created_at', { ascending: false }).limit(500),
      client.from('admin_audit_logs').select('*').order('created_at', { ascending: false }).limit(300),
      client.from('admin_users').select('user_id, email, role, branch_id, display_name, created_at').order('created_at', { ascending: true })
    ]);

    if (setRes.error) throw new Error('Settings load failed: ' + setRes.error.message);
    if (brRes.error) throw new Error('Branches load failed: ' + brRes.error.message);
    if (accRes.error) throw new Error('Accessories load failed: ' + accRes.error.message);
    if (enqRes.error) throw new Error('Enquiries load failed: ' + enqRes.error.message);
    if (logRes.error) throw new Error('Audit log load failed: ' + logRes.error.message);

    const needsCatalogMigration = Boolean(catRes.error || subRes.error || brandRes.error);
    const needsQuotesMigration = Boolean(rateRes.error);
    const settings = mapSettingsFromDb(setRes.data, brRes.data);
    const categories = (!catRes.error && Array.isArray(catRes.data)) ? catRes.data.map(mapCategoryFromDb) : [];
    const subcategories = (!subRes.error && Array.isArray(subRes.data)) ? subRes.data.map(mapSubcategoryFromDb) : [];
    const accessories = (accRes.data || []).map(mapAccessoryFromDb);
    const brands = (!brandRes.error && Array.isArray(brandRes.data)) ? brandRes.data.map(mapBrandFromDb) : [];
    const repairRates = (!rateRes.error && Array.isArray(rateRes.data)) ? rateRes.data.map(mapRepairRateFromDb) : [];
    const enquiries = (enqRes.data || []).map(mapEnquiryFromDb);
    const logs = (logRes.data || []).map(mapLogFromDb);
    const staff = (!staffRes.error && Array.isArray(staffRes.data)) ? staffRes.data : [];

    safeWrite(KEYS.settings, settings);
    if (categories.length) safeWrite(KEYS.categories, categories);
    safeWrite(KEYS.subcategories, subcategories);
    safeWrite(KEYS.accessories, accessories);
    if (brands.length) safeWrite(KEYS.brands, brands);
    safeWrite(KEYS.repairRates, repairRates);
    safeWrite(KEYS.enquiries, enquiries);
    safeWrite(KEYS.adminLog, logs);

    return { settings, categories, subcategories, accessories, brands, repairRates, enquiries, logs, staff, needsCatalogMigration, needsQuotesMigration };
  }

  async function logAdminActionCloud(action, details, section, metadata) {
    const client = sb();
    if (!client) return;
    await client.from('admin_audit_logs').insert({
      action: action || 'update',
      section: section || 'Admin',
      details: details || '',
      metadata: metadata || {}
    });
  }

  // Catalogs (Categories)
  async function saveCategoryCloud(editId, data) {
    const client = sb();
    const row = {
      name_en: data.nameEn,
      name_ml: data.nameMl || null,
      icon: data.icon || 'package',
      sort_order: Number(data.sortOrder) || 0,
      is_active: data.isActive !== false
    };
    if (editId && /^\d+$/.test(String(editId))) {
      const { error } = await client.from('categories').update(row).eq('id', Number(editId));
      if (error) throw new Error(error.message);
      await logAdminActionCloud('catalog_edit', `Updated catalog "${data.nameEn}"`, 'Catalogs');
    } else {
      row.slug = slugify(data.slug || data.nameEn);
      const { error } = await client.from('categories').insert(row);
      if (error) throw new Error(error.message);
      await logAdminActionCloud('catalog_add', `Created catalog "${data.nameEn}"`, 'Catalogs');
    }
  }

  async function deleteCategoryCloud(id, name) {
    const client = sb();
    const { error } = await client.from('categories').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('catalog_delete', `Deleted catalog "${name}"`, 'Catalogs');
  }

  // Sub-Catalogs (Subcategories)
  async function saveSubcategoryCloud(editId, data) {
    const client = sb();
    const row = {
      category_id: Number(data.categoryId),
      name_en: data.nameEn,
      name_ml: data.nameMl || null,
      sort_order: Number(data.sortOrder) || 0,
      is_active: data.isActive !== false
    };
    if (editId && /^\d+$/.test(String(editId))) {
      const { error } = await client.from('subcategories').update(row).eq('id', Number(editId));
      if (error) throw new Error(error.message);
      await logAdminActionCloud('subcatalog_edit', `Updated sub-catalog "${data.nameEn}"`, 'Catalogs');
    } else {
      row.slug = slugify(data.slug || data.nameEn);
      const { error } = await client.from('subcategories').insert(row);
      if (error) throw new Error(error.message);
      await logAdminActionCloud('subcatalog_add', `Created sub-catalog "${data.nameEn}"`, 'Catalogs');
    }
  }

  async function deleteSubcategoryCloud(id, name) {
    const client = sb();
    const { error } = await client.from('subcategories').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('subcatalog_delete', `Deleted sub-catalog "${name}"`, 'Catalogs');
  }

  // Brands
  async function saveBrandCloud(editId, data) {
    const client = sb();
    const row = {
      name: data.name,
      tag: data.tag || '',
      color: data.color || 'from-brand-600 to-brand-800',
      logo_url: safeImgUrl(data.logoUrl) || null,
      sort_order: Number(data.sortOrder) || 0,
      is_active: data.isActive !== false
    };
    if (editId && /^\d+$/.test(String(editId))) {
      const { error } = await client.from('brands').update(row).eq('id', Number(editId));
      if (error) throw new Error(error.message);
      await logAdminActionCloud('brand_edit', `Updated brand "${data.name}"`, 'Brands');
    } else {
      row.slug = slugify(data.slug || data.name);
      const { error } = await client.from('brands').insert(row);
      if (error) throw new Error(error.message);
      await logAdminActionCloud('brand_add', `Added brand "${data.name}"`, 'Brands');
    }
  }

  async function deleteBrandCloud(id, name) {
    const client = sb();
    const { error } = await client.from('brands').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('brand_delete', `Deleted brand "${name}"`, 'Brands');
  }

  // Repair Rates (Spare Part Rate + Service Rate)
  async function saveRepairRateCloud(editId, data) {
    const client = sb();
    const row = {
      brand: data.brand,
      model: data.model,
      issue_id: data.issueId || 'display',
      spare_quality: data.spareQuality || 'Standard / OEM',
      spare_rate: Number(data.spareRate) || 0,
      service_rate: Number(data.serviceRate) || 0,
      warranty_text: data.warrantyText || '',
      turnaround_text: data.turnaroundText || '',
      is_active: data.isActive !== false
    };
    if (editId && /^\d+$/.test(String(editId))) {
      const { error } = await client.from('repair_rates').update(row).eq('id', Number(editId));
      if (error) throw new Error(error.message);
      await logAdminActionCloud('rate_edit', `Updated repair rate: ${data.brand} ${data.model} (${data.issueId})`, 'Rates');
    } else {
      const { error } = await client.from('repair_rates').insert(row);
      if (error) throw new Error(error.message);
      await logAdminActionCloud('rate_add', `Added repair rate: ${data.brand} ${data.model} (${data.issueId})`, 'Rates');
    }
  }

  async function deleteRepairRateCloud(id, label) {
    const client = sb();
    const { error } = await client.from('repair_rates').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('rate_delete', `Deleted repair rate: ${label}`, 'Rates');
  }

  // Enquiries
  async function createEnquiryCloud(entry) {
    const client = sb();
    const refCode = 'PL-' + new Date().toISOString().slice(2, 7).replace('-', '') + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    const { data, error } = await client.from('enquiries').insert({
      source: 'manual', type: entry.type || 'walkin', status: entry.status || 'New', lang: entry.lang || 'en',
      ref_code: refCode,
      customer_name: entry.customerName || null, customer_phone: entry.customerPhone || null, place: entry.place || null,
      brand: entry.brand || null, model: entry.model || null, issues: Array.isArray(entry.issues) ? entry.issues : [],
      estimated_amount: entry.estimatedAmount !== '' && entry.estimatedAmount !== null ? Number(entry.estimatedAmount) : null,
      status_note: entry.statusNote || null,
      notes: entry.notes || null
    }).select().single();
    if (error) throw new Error(error.message);
    await logAdminActionCloud('enquiry_add', `Logged enquiry ${refCode} for ${entry.customerPhone || entry.customerName || 'customer'}`, 'Enquiries');
    return mapEnquiryFromDb(data);
  }

  async function updateEnquiryNoteCloud(id, statusNote, label) {
    const client = sb();
    const { error } = await client.from('enquiries').update({ status_note: statusNote || null }).eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('enquiry_note', `Updated tracking note for ${label}`, 'Enquiries');
  }

  async function updateEnquiryStatusCloud(id, status, label) {
    const client = sb();
    const { error } = await client.from('enquiries').update({ status }).eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('enquiry_status', `Updated status to "${status}" for ${label}`, 'Enquiries');
  }

  async function deleteEnquiryCloud(id, label) {
    const client = sb();
    const { error } = await client.from('enquiries').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('enquiry_delete', `Deleted enquiry ${label}`, 'Enquiries');
  }

  // Accessories / Products (with image URL, stock qty, real price MRP, offer price & sub-catalog)
  async function saveAccessoryCloud(editId, itemData) {
    const client = sb();
    const mrp = itemData.mrpPrice !== '' && itemData.mrpPrice !== null && itemData.mrpPrice !== undefined ? Number(itemData.mrpPrice) : null;
    const offer = itemData.offerPrice !== '' && itemData.offerPrice !== null && itemData.offerPrice !== undefined ? Number(itemData.offerPrice) : null;
    const stockQty = itemData.stockQty !== '' && itemData.stockQty !== null && itemData.stockQty !== undefined ? Number(itemData.stockQty) : null;
    const effectiveInStock = stockQty !== null ? (stockQty > 0 && itemData.inStock !== false) : (itemData.inStock !== false);

    const row = {
      name_en: itemData.name,
      name_ml: itemData.nameMl || null,
      category: itemData.category || 'other',
      subcategory_id: itemData.subcategoryId && /^\d+$/.test(String(itemData.subcategoryId)) ? Number(itemData.subcategoryId) : null,
      image_url: safeImgUrl(itemData.imageUrl) || null,
      stock_qty: stockQty,
      mrp_price: mrp,
      offer_price: offer,
      price: offer !== null ? offer : mrp,
      in_stock: effectiveInStock,
      description_en: itemData.description || null,
      description_ml: itemData.descriptionMl || null
    };
    if (editId && /^\d+$/.test(String(editId))) {
      const { error } = await client.from('accessories').update(row).eq('id', Number(editId));
      if (error) throw new Error(error.message);
      await logAdminActionCloud('accessory_edit', `Edited product "${itemData.name}"`, 'Accessories');
    } else {
      const { error } = await client.from('accessories').insert(row);
      if (error) throw new Error(error.message);
      await logAdminActionCloud('accessory_add', `Added product "${itemData.name}"`, 'Accessories');
    }
  }

  async function toggleAccessoryStockCloud(id, nextInStock, name) {
    const client = sb();
    const { error } = await client.from('accessories').update({ in_stock: nextInStock }).eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('accessory_stock', `Set "${name}" to ${nextInStock ? 'In Stock' : 'Out of Stock'}`, 'Accessories');
  }

  async function deleteAccessoryCloud(id, name) {
    const client = sb();
    const { error } = await client.from('accessories').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    await logAdminActionCloud('accessory_delete', `Deleted product "${name}"`, 'Accessories');
  }

  // Dynamic Branches CRUD
  async function saveBranchCloud(isEdit, b) {
    const client = sb();
    const id = isEdit ? b.id : slugify(b.id || b.titleEn);
    const row = {
      id,
      sort_order: Number(b.sortOrder) || 0,
      is_active: b.isActive !== false,
      badge_en: b.badgeEn || 'Branch',
      badge_ml: b.badgeMl || 'ബ്രാഞ്ച്',
      title_en: b.titleEn,
      title_ml: b.titleMl || b.titleEn,
      addr_en: b.addrEn || '',
      addr_ml: b.addrMl || b.addrEn || '',
      hours_en: b.hoursEn || 'Timings: Call or WhatsApp to confirm',
      hours_ml: b.hoursMl || 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
      map_url: safeHttpUrl(b.mapUrl) || 'https://maps.google.com',
      wa_label: b.waLabel || b.titleEn,
      call_number: sanitizeDigits(b.callNumber) || null,
      whatsapp_number: sanitizeDigits(b.whatsappNumber) || null
    };
    if (isEdit) {
      const { error } = await client.from('branches').update(row).eq('id', id);
      if (error) throw new Error(error.message);
      await logAdminActionCloud('branch_edit', `Updated branch "${b.titleEn}"`, 'Branches');
    } else {
      const { error } = await client.from('branches').insert(row);
      if (error) throw new Error(error.message);
      await logAdminActionCloud('branch_add', `Created new branch "${b.titleEn}" (${id})`, 'Branches');
    }
  }

  async function deleteBranchCloud(id, title) {
    const client = sb();
    const { error } = await client.from('branches').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await logAdminActionCloud('branch_delete', `Deleted branch "${title}"`, 'Branches');
  }

  // Multi-Branch Staff Accounts (Owner only)
  async function saveStaffCloud(data) {
    const client = sb();
    const row = {
      user_id: String(data.userId || '').trim(),
      email: String(data.email || '').trim().toLowerCase(),
      role: data.role === 'owner' ? 'owner' : 'staff',
      branch_id: data.branchId || null,
      display_name: String(data.displayName || '').trim()
    };
    const { error } = await client.from('admin_users').upsert(row, { onConflict: 'user_id' });
    if (error) throw new Error(error.message);
    await logAdminActionCloud('staff_save', `Saved staff access for ${row.email} (${row.role})`, 'Security');
  }

  async function deleteStaffCloud(userId, email) {
    const client = sb();
    const { error } = await client.from('admin_users').delete().eq('user_id', userId);
    if (error) throw new Error(error.message);
    await logAdminActionCloud('staff_delete', `Removed staff access for ${email}`, 'Security');
  }

  // Settings & Branches
  async function saveSettingsCloud(next) {
    const client = sb();
    const { error: setErr } = await client.from('site_settings').update({
      call_number: sanitizeDigits(next.callNumber),
      whatsapp_number: sanitizeDigits(next.whatsappNumber),
      whatsapp_display: sanitizeDigits(next.whatsappDisplay),
      instagram_handle: next.instagramHandle,
      instagram_url: next.instagramUrl,
      facebook_url: next.facebookUrl,
      discount_percent: Number(next.discountPercent) || 0,
      website_display: next.websiteDisplay,
      hero_badge_en: next.heroBadgeEn,
      hero_badge_ml: next.heroBadgeMl,
      active_theme: next.activeTheme || 'default',
      animation_mode: next.animationMode || 'subtle',
      event_banner_en: next.eventBannerEn || '',
      event_banner_ml: next.eventBannerMl || '',
      wa_templates: next.waTemplates || DEFAULT_WA_TEMPLATES,
      custom_theme_json: next.customThemeJson || {}
    }).eq('singleton_key', 'default');
    if (setErr) throw new Error(setErr.message);

    safeWrite(KEYS.settings, next);
    await logAdminActionCloud('settings_update', 'Updated live site settings, WhatsApp templates & theme', 'Settings');
  }

  function exportAllData(bundle) {
    return {
      app: 'Phone Lab Website Data',
      version: 3,
      exportedAt: new Date().toISOString(),
      settings: (bundle && bundle.settings) || getSettings(),
      categories: (bundle && bundle.categories) || getCategories(),
      subcategories: (bundle && bundle.subcategories) || getSubcategories(),
      brands: (bundle && bundle.brands) || getBrands(),
      accessories: (bundle && bundle.accessories) || getAccessories(),
      enquiries: (bundle && bundle.enquiries) || getEnquiries(),
      adminLog: (bundle && bundle.logs) || getAdminLog()
    };
  }

  function csvCell(v) {
    let s = String(v === null || v === undefined ? '' : v);
    // Neutralize spreadsheet formula injection (Excel / Google Sheets)
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function buildEnquiriesCsv(rows) {
    const header = ['ID','Ref Code','Timestamp','Source','Type','Status','Language','Customer Name','Customer Phone','Place','Brand','Model','Issues','Service Mode','Branch ID','Preferred Slot','Pickup Address','Device Condition','Live Status Note','Accessory','Target Number','Instagram Discount','Estimated Amount','Notes'];
    const lines = [header.map(csvCell).join(',')];
    rows.forEach(function (r) {
      lines.push([r.id,r.refCode||'',r.timestamp,r.source,r.type,r.status,r.lang,r.customerName,r.customerPhone,r.place,r.brand,r.model,Array.isArray(r.issues)?r.issues.join('; '):r.issues,r.serviceMode,r.branchId,r.preferredSlot||'',r.pickupAddress||'',r.deviceCondition||'',r.statusNote||'',r.accessoryName,r.targetNumber,r.instaDiscount?'Yes':'No',r.estimatedAmount,r.notes].map(csvCell).join(','));
    });
    return lines.join('\r\n');
  }

  // ---- Supabase Realtime Subscriptions ----
  let publicChannel = null;
  let adminChannel = null;

  function subscribePublicRealtime(onChange) {
    const client = sb();
    if (!client || typeof client.channel !== 'function') return null;
    if (publicChannel) { try { client.removeChannel(publicChannel); } catch (e) {} publicChannel = null; }
    publicChannel = client
      .channel('phonelab-public-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'branches' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'subcategories' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accessories' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'brands' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'repair_rates' }, onChange)
      .subscribe();
    return publicChannel;
  }

  function subscribeAdminRealtime(onChange, onStatus) {
    const client = sb();
    if (!client || typeof client.channel !== 'function') return null;
    if (adminChannel) { try { client.removeChannel(adminChannel); } catch (e) {} adminChannel = null; }
    adminChannel = client
      .channel('phonelab-admin-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enquiries' }, p => onChange('enquiries', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, p => onChange('categories', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'subcategories' }, p => onChange('subcategories', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accessories' }, p => onChange('accessories', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'brands' }, p => onChange('brands', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'repair_rates' }, p => onChange('repair_rates', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, p => onChange('site_settings', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'branches' }, p => onChange('branches', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'admin_audit_logs' }, p => onChange('admin_audit_logs', p))
      .subscribe(status => { if (typeof onStatus === 'function') onStatus(status); });
    return adminChannel;
  }

  function unsubscribeAdminRealtime() {
    const client = sb();
    if (client && adminChannel) { try { client.removeChannel(adminChannel); } catch (e) {} adminChannel = null; }
  }

  global.PhoneLabStore = {
    KEYS, DEFAULT_SETTINGS, DEFAULT_CATEGORIES, ACC_CATEGORIES, DEFAULT_ACCESSORIES, DEFAULT_BRANDS, BRAND_COLORS, EVENT_THEMES, THEME_PRESETS, DEFAULT_WA_TEMPLATES, REPAIR_ISSUE_OPTIONS,
    sanitizeDigits, slugify, makeId, escapeHtml, safeHttpUrl, safeImgUrl, parseMediaUrl, fmtMoney, renderTemplate,
    getSettings, saveSettings, getCategories, getSubcategories, getBrands, getAccessories, saveAccessories, getEnquiries, getAdminLog, getRepairRates,
    syncPublicData, recordEnquiry, submitWebsiteBookingCloud, trackRepairByRefCloud, fetchAdminBundle, logAdminActionCloud,
    saveCategoryCloud, deleteCategoryCloud,
    saveSubcategoryCloud, deleteSubcategoryCloud,
    saveBrandCloud, deleteBrandCloud,
    saveRepairRateCloud, deleteRepairRateCloud,
    saveBranchCloud, deleteBranchCloud,
    saveStaffCloud, deleteStaffCloud,
    createEnquiryCloud, updateEnquiryStatusCloud, updateEnquiryNoteCloud, deleteEnquiryCloud,
    saveAccessoryCloud, toggleAccessoryStockCloud, deleteAccessoryCloud,
    saveSettingsCloud, exportAllData, buildEnquiriesCsv,
    subscribePublicRealtime, subscribeAdminRealtime, unsubscribeAdminRealtime
  };
})(window);
