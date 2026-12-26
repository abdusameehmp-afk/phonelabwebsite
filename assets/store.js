/* Phone Lab — Shared Local Data, Settings, Enquiry Tracking & Admin Log Store
 * Note: Data is stored in browser localStorage (same origin across index.html & admin.html).
 * For multi-device live sync and server-enforced authentication, connect a backend such as Supabase or Firebase.
 */
(function (global) {
  'use strict';

  const KEYS = {
    settings: 'phoneLabSettings_v1',
    accessories: 'phoneLabAccessories_v1',
    enquiries: 'phoneLabEnquiries_v1',
    adminLog: 'phoneLabAdminLog_v1',
    adminPin: 'phoneLabAdminPin_v1'
  };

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
    branches: [
      {
        id: 'pallana',
        badgeEn: 'Main Branch',
        badgeMl: 'പ്രധാന ബ്രാഞ്ച്',
        titleEn: 'Phone Lab — Kumarakodi, Pallana',
        titleMl: 'Phone Lab — കുമരകോടി, പല്ലന',
        addrEn: 'Kumarakodi Junction, Pallana, Alappuzha District, Kerala',
        addrMl: 'കുമരകോടി ജംഗ്ഷൻ, പല്ലന, ആലപ്പുഴ ജില്ല, കേരളം',
        hoursEn: 'Timings: Call or WhatsApp to confirm',
        hoursMl: 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=Kumarakodi+Junction+Pallana+Alappuzha+Kerala',
        waLabel: 'Kumarakodi Pallana - Main Branch'
      },
      {
        id: 'panoor',
        badgeEn: 'Branch 2',
        badgeMl: 'ബ്രാഞ്ച് 2',
        titleEn: 'Phone Lab — Panoor Pallimukku',
        titleMl: 'Phone Lab — പനൂർ പള്ളിമുക്ക്',
        addrEn: 'Karthikappally Taluk, Alappuzha District, Kerala',
        addrMl: 'കാർത്തികപ്പള്ളി താലൂക്ക്, ആലപ്പുഴ ജില്ല, കേരളം',
        hoursEn: 'Timings: Call or WhatsApp to confirm',
        hoursMl: 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=Panoor+Pallimukku+Karthikappally+Alappuzha+Kerala',
        waLabel: 'Panoor Pallimukku'
      },
      {
        id: 'kvjetty',
        badgeEn: 'Branch 3',
        badgeMl: 'ബ്രാഞ്ച് 3',
        titleEn: 'Phone Lab — KV Jetty, Pallana',
        titleMl: 'Phone Lab — KV ജെട്ടി, പല്ലന',
        addrEn: 'KV Jetty, Pallana, Alappuzha District, Kerala',
        addrMl: 'KV ജെട്ടി, പല്ലന, ആലപ്പുഴ ജില്ല, കേരളം',
        hoursEn: 'Timings: Call or WhatsApp to confirm',
        hoursMl: 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=KV+Jetty+Pallana+Alappuzha+Kerala',
        waLabel: 'KV Jetty, Pallana'
      }
    ]
  };

  const DEFAULT_ACCESSORIES = [
    {
      id: 'def-charger',
      name: 'Mobile Charger',
      nameMl: 'മൊബൈൽ ചാർജർ',
      category: 'charger',
      price: '',
      description: 'Fast & standard chargers for Android & iPhone. Available across all 3 branches.',
      descriptionMl: 'Android & iPhone ഫോണുകൾക്കുള്ള ഫാസ്റ്റ് & സാധാരണ ചാർജറുകൾ. മൂന്ന് ബ്രാഞ്ചിലും ലഭ്യം.',
      inStock: true
    },
    {
      id: 'def-headphone',
      name: 'Headphone / Wired Earphone',
      nameMl: 'ഹെഡ്‍ഫോൺ / വയേർഡ് ഇയർഫോൺ',
      category: 'headphone',
      price: '',
      description: '3.5mm & Type-C wired headphones with clear sound and mic.',
      descriptionMl: 'വ്യക്തമായ ശബ്ദവും മൈക്കുമുള്ള 3.5mm & Type-C വയേർഡ് ഹെഡ്‍ഫോണുകൾ.',
      inStock: true
    },
    {
      id: 'def-cable',
      name: 'Charging & Data Cable',
      nameMl: 'ചാർജിംഗ് & ഡാറ്റ കേബിൾ',
      category: 'cable',
      price: '',
      description: 'USB-C, Lightning & Micro-USB durable fast-charging cables.',
      descriptionMl: 'ഈടുനിൽക്കുന്ന USB-C, Lightning, Micro-USB ഫാസ്റ്റ് ചാർജിംഗ് കേബിളുകൾ.',
      inStock: true
    },
    {
      id: 'def-bt-speaker',
      name: 'Bluetooth Speaker',
      nameMl: 'ബ്ലൂടൂത്ത് സ്പീക്കർ',
      category: 'bt-speaker',
      price: '',
      description: 'Portable wireless Bluetooth speakers with rich bass and long battery life.',
      descriptionMl: 'മികച്ച ബാസും ദീർഘമായ ബാറ്ററി ബാക്കപ്പുമുള്ള പോർട്ടബിൾ ബ്ലൂടൂത്ത് സ്പീക്കറുകൾ.',
      inStock: true
    },
    {
      id: 'def-bt-headset',
      name: 'Bluetooth Headset / Neckband',
      nameMl: 'ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റ് / നെക്ക്ബാൻഡ്',
      category: 'bt-headset',
      price: '',
      description: 'Wireless Bluetooth headsets, neckbands & earbuds for calls and music.',
      descriptionMl: 'കോളുകൾക്കും പാട്ടിനുമായി വയർലെസ് ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റ്, നെക്ക്ബാൻഡ് & ഇയർബഡ്സ്.',
      inStock: true
    }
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

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function makeId(prefix) {
    return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  }

  function sanitizeDigits(val) {
    return String(val || '').replace(/\D+/g, '');
  }

  function getSettings() {
    const saved = safeRead(KEYS.settings, null);
    const merged = deepClone(DEFAULT_SETTINGS);
    if (saved && typeof saved === 'object') {
      Object.keys(merged).forEach(function (k) {
        if (k === 'branches') return;
        if (saved[k] !== undefined && saved[k] !== null && saved[k] !== '') {
          merged[k] = saved[k];
        }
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

  function saveSettings(next) {
    const ok = safeWrite(KEYS.settings, next);
    if (ok) logAdminAction('settings_update', 'Updated site settings & branch details', 'Settings');
    return ok;
  }

  function getAccessories() {
    const saved = safeRead(KEYS.accessories, null);
    if (Array.isArray(saved)) {
      // Backfill Malayalam defaults for built-in items created by older versions
      const defMap = {};
      DEFAULT_ACCESSORIES.forEach(function (d) { defMap[d.id] = d; });
      return saved.map(function (item) {
        const def = item && defMap[item.id];
        if (!def) return item;
        return Object.assign({}, item, {
          nameMl: item.nameMl || def.nameMl,
          descriptionMl: item.descriptionMl || def.descriptionMl
        });
      });
    }
    return deepClone(DEFAULT_ACCESSORIES);
  }

  function saveAccessories(list) {
    return safeWrite(KEYS.accessories, list);
  }

  function getEnquiries() {
    const saved = safeRead(KEYS.enquiries, []);
    return Array.isArray(saved) ? saved : [];
  }

  function saveEnquiries(list) {
    return safeWrite(KEYS.enquiries, list.slice(0, 1000));
  }

  function recordEnquiry(entry) {
    const list = getEnquiries();
    const record = {
      id: makeId('enq'),
      timestamp: new Date().toISOString(),
      source: entry.source || 'website', // website | manual
      type: entry.type || 'repair_whatsapp', // repair_whatsapp | repair_copy | branch_whatsapp | accessory_order | call_click | maps_click | nav_whatsapp | cta_whatsapp | social_click | walkin
      status: entry.status || 'New', // New | Quoted | In Progress | Completed | Cancelled
      lang: entry.lang || 'en',
      brand: entry.brand || '',
      model: entry.model || '',
      issues: Array.isArray(entry.issues) ? entry.issues : (entry.issues ? [entry.issues] : []),
      serviceMode: entry.serviceMode || '',
      branchId: entry.branchId || '',
      customerName: entry.customerName || '',
      customerPhone: entry.customerPhone || '',
      place: entry.place || '',
      targetNumber: entry.targetNumber || '',
      accessoryName: entry.accessoryName || '',
      instaDiscount: Boolean(entry.instaDiscount),
      estimatedAmount: entry.estimatedAmount !== undefined && entry.estimatedAmount !== null ? String(entry.estimatedAmount) : '',
      notes: entry.notes || ''
    };
    list.unshift(record);
    saveEnquiries(list);
    return record;
  }

  function updateEnquiry(id, patch) {
    const list = getEnquiries();
    const idx = list.findIndex(function (e) { return e.id === id; });
    if (idx < 0) return null;
    list[idx] = Object.assign({}, list[idx], patch, { updatedAt: new Date().toISOString() });
    saveEnquiries(list);
    return list[idx];
  }

  function deleteEnquiry(id) {
    const list = getEnquiries();
    const target = list.find(function (e) { return e.id === id; });
    const next = list.filter(function (e) { return e.id !== id; });
    saveEnquiries(next);
    if (target) {
      logAdminAction('enquiry_delete', 'Deleted enquiry ' + (target.customerPhone || target.customerName || target.type), 'Enquiries');
    }
    return next;
  }

  function clearEnquiries() {
    const count = getEnquiries().length;
    saveEnquiries([]);
    logAdminAction('enquiry_clear', 'Cleared ' + count + ' enquiry record(s)', 'Enquiries');
  }

  function getAdminLog() {
    const saved = safeRead(KEYS.adminLog, []);
    return Array.isArray(saved) ? saved : [];
  }

  function logAdminAction(action, details, section) {
    const list = getAdminLog();
    const entry = {
      id: makeId('log'),
      timestamp: new Date().toISOString(),
      action: action || 'update',
      section: section || 'Admin',
      details: details || ''
    };
    list.unshift(entry);
    safeWrite(KEYS.adminLog, list.slice(0, 500));
    return entry;
  }

  function clearAdminLog() {
    safeWrite(KEYS.adminLog, []);
  }

  function getAdminPin() {
    try {
      return localStorage.getItem(KEYS.adminPin) || '';
    } catch (e) {
      return '';
    }
  }

  function setAdminPin(pin) {
    const cleaned = String(pin || '').trim();
    try {
      if (!cleaned) {
        localStorage.removeItem(KEYS.adminPin);
        logAdminAction('pin_removed', 'Removed optional local access PIN', 'Security');
      } else {
        localStorage.setItem(KEYS.adminPin, cleaned);
        logAdminAction('pin_updated', 'Updated optional local access PIN', 'Security');
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function exportAllData() {
    return {
      app: 'Phone Lab Website Data',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: getSettings(),
      accessories: getAccessories(),
      enquiries: getEnquiries(),
      adminLog: getAdminLog()
    };
  }

  function importAllData(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid backup file format.');
    }
    if (payload.settings && typeof payload.settings === 'object') {
      safeWrite(KEYS.settings, payload.settings);
    }
    if (Array.isArray(payload.accessories)) {
      safeWrite(KEYS.accessories, payload.accessories);
    }
    if (Array.isArray(payload.enquiries)) {
      safeWrite(KEYS.enquiries, payload.enquiries);
    }
    if (Array.isArray(payload.adminLog)) {
      safeWrite(KEYS.adminLog, payload.adminLog);
    }
    logAdminAction('backup_import', 'Imported backup JSON data', 'Backup');
  }

  function resetAllData() {
    try {
      localStorage.removeItem(KEYS.settings);
      localStorage.removeItem(KEYS.accessories);
      localStorage.removeItem(KEYS.enquiries);
      localStorage.removeItem(KEYS.adminLog);
    } catch (e) {}
  }

  function csvCell(v) {
    const s = String(v === null || v === undefined ? '' : v).replace(/"/g, '""');
    return '"' + s + '"';
  }

  function buildEnquiriesCsv(rows) {
    const header = [
      'ID', 'Timestamp', 'Source', 'Type', 'Status', 'Language',
      'Customer Name', 'Customer Phone', 'Place', 'Brand', 'Model',
      'Issues', 'Service Mode', 'Branch ID', 'Accessory', 'Target Number',
      'Instagram Discount', 'Estimated Amount', 'Notes'
    ];
    const lines = [header.map(csvCell).join(',')];
    rows.forEach(function (r) {
      lines.push([
        r.id,
        r.timestamp,
        r.source,
        r.type,
        r.status,
        r.lang,
        r.customerName,
        r.customerPhone,
        r.place,
        r.brand,
        r.model,
        Array.isArray(r.issues) ? r.issues.join('; ') : r.issues,
        r.serviceMode,
        r.branchId,
        r.accessoryName,
        r.targetNumber,
        r.instaDiscount ? 'Yes' : 'No',
        r.estimatedAmount,
        r.notes
      ].map(csvCell).join(','));
    });
    return lines.join('\r\n');
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  global.PhoneLabStore = {
    KEYS: KEYS,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    DEFAULT_ACCESSORIES: DEFAULT_ACCESSORIES,
    ACC_CATEGORIES: ACC_CATEGORIES,
    sanitizeDigits: sanitizeDigits,
    makeId: makeId,
    escapeHtml: escapeHtml,
    getSettings: getSettings,
    saveSettings: saveSettings,
    getAccessories: getAccessories,
    saveAccessories: saveAccessories,
    getEnquiries: getEnquiries,
    saveEnquiries: saveEnquiries,
    recordEnquiry: recordEnquiry,
    updateEnquiry: updateEnquiry,
    deleteEnquiry: deleteEnquiry,
    clearEnquiries: clearEnquiries,
    getAdminLog: getAdminLog,
    logAdminAction: logAdminAction,
    clearAdminLog: clearAdminLog,
    getAdminPin: getAdminPin,
    setAdminPin: setAdminPin,
    exportAllData: exportAllData,
    importAllData: importAllData,
    resetAllData: resetAllData,
    buildEnquiriesCsv: buildEnquiriesCsv
  };
})(window);
