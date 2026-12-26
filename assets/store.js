/* Phone Lab — Shared Supabase Cloud + Local Cache Data Store
 * Uses Supabase Postgres (RLS protected) as the primary source of truth,
 * with localStorage cache for instant zero-flicker homepage rendering.
 */
(function (global) {
  'use strict';

  const KEYS = {
    settings: 'phoneLabSettings_v1',
    accessories: 'phoneLabAccessories_v1',
    enquiries: 'phoneLabEnquiries_v1',
    adminLog: 'phoneLabAdminLog_v1'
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

  const VALID_BRANCH_IDS = new Set(['pallana', 'panoor', 'kvjetty']);

  function sb() {
    return global.PhoneLabSupabase && global.PhoneLabSupabase.getClient();
  }

  function sbConfig() {
    return global.PhoneLabSupabase && global.PhoneLabSupabase.CONFIG;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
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

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  // ---- Mapping helpers (DB snake_case <-> UI camelCase) ----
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
    }
    if (Array.isArray(branches) && branches.length) {
      base.branches = branches.map(function (b) {
        return {
          id: b.id,
          sortOrder: b.sort_order || 0,
          badgeEn: b.badge_en || '',
          badgeMl: b.badge_ml || '',
          titleEn: b.title_en || '',
          titleMl: b.title_ml || '',
          addrEn: b.addr_en || '',
          addrMl: b.addr_ml || '',
          hoursEn: b.hours_en || '',
          hoursMl: b.hours_ml || '',
          mapUrl: b.map_url || '',
          waLabel: b.wa_label || b.title_en || b.id
        };
      });
    }
    return base;
  }

  function mapAccessoryFromDb(r) {
    return {
      id: String(r.id),
      dbId: r.id,
      slug: r.slug || null,
      name: r.name_en || '',
      nameMl: r.name_ml || '',
      category: r.category || 'other',
      price: r.price !== null && r.price !== undefined ? String(r.price).replace(/\.00$/, '') : '',
      description: r.description_en || '',
      descriptionMl: r.description_ml || '',
      inStock: r.in_stock !== false,
      sortOrder: r.sort_order || 0
    };
  }

  function mapEnquiryFromDb(r) {
    return {
      id: String(r.id),
      dbId: r.id,
      timestamp: r.created_at,
      source: r.source || 'website',
      type: r.type,
      status: r.status || 'New',
      lang: r.lang || 'en',
      customerName: r.customer_name || '',
      customerPhone: r.customer_phone || '',
      place: r.place || '',
      brand: r.brand || '',
      model: r.model || '',
      issues: Array.isArray(r.issues) ? r.issues : [],
      serviceMode: r.service_mode || '',
      branchId: r.branch_id || '',
      accessoryId: r.accessory_id || null,
      accessoryName: r.accessory_name || '',
      targetNumber: r.target_number || '',
      instaDiscount: Boolean(r.insta_discount),
      estimatedAmount: r.estimated_amount !== null && r.estimated_amount !== undefined ? String(r.estimated_amount).replace(/\.00$/, '') : '',
      notes: r.notes || ''
    };
  }

  function mapLogFromDb(r) {
    return {
      id: String(r.id),
      timestamp: r.created_at,
      section: r.section || 'Admin',
      action: r.action || 'update',
      details: r.details || '',
      metadata: r.metadata || {}
    };
  }

  // ---- Local cache reads (instant paint) ----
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

  function saveSettings(next) {
    return safeWrite(KEYS.settings, next);
  }

  function getAccessories() {
    const saved = safeRead(KEYS.accessories, null);
    if (Array.isArray(saved)) {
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

  function getAdminLog() {
    const saved = safeRead(KEYS.adminLog, []);
    return Array.isArray(saved) ? saved : [];
  }

  // ---- Public website cloud sync & fire-and-forget tracking ----
  async function syncPublicData() {
    const client = sb();
    if (!client) return null;
    try {
      const [setRes, brRes, accRes] = await Promise.all([
        client.from('site_settings').select('*').eq('singleton_key', 'default').maybeSingle(),
        client.from('branches').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
        client.from('accessories').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true })
      ]);

      const settings = (!setRes.error || !brRes.error)
        ? mapSettingsFromDb(setRes.data, brRes.error ? null : brRes.data)
        : getSettings();
      if (!setRes.error) safeWrite(KEYS.settings, settings);

      let accessories = getAccessories();
      if (!accRes.error && Array.isArray(accRes.data)) {
        accessories = accRes.data.map(mapAccessoryFromDb);
        safeWrite(KEYS.accessories, accessories);
      }
      return { settings, accessories };
    } catch (e) {
      return null;
    }
  }

  function recordEnquiry(entry) {
    const branchId = VALID_BRANCH_IDS.has(entry.branchId) ? entry.branchId : null;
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

    // Keep local copy for instant fallback
    const localList = getEnquiries();
    const localRecord = Object.assign({
      id: makeId('enq'),
      timestamp: new Date().toISOString(),
      source: 'website',
      status: 'New',
      estimatedAmount: '',
      notes: ''
    }, entry);
    localList.unshift(localRecord);
    safeWrite(KEYS.enquiries, localList.slice(0, 200));

    // Send reliably with keepalive so WhatsApp/tel: clicks still deliver
    const cfg = sbConfig();
    if (cfg && cfg.url && cfg.publishableKey && typeof fetch === 'function') {
      fetch(cfg.url + '/rest/v1/enquiries', {
        method: 'POST',
        keepalive: true,
        headers: {
          'apikey': cfg.publishableKey,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(payload)
      }).catch(function () {});
    }
    return localRecord;
  }

  // ---- Authenticated Admin Cloud CRUD ----
  async function fetchAdminBundle() {
    const client = sb();
    const [setRes, brRes, accRes, enqRes, logRes] = await Promise.all([
      client.from('site_settings').select('*').eq('singleton_key', 'default').maybeSingle(),
      client.from('branches').select('*').order('sort_order', { ascending: true }),
      client.from('accessories').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('enquiries').select('*').order('created_at', { ascending: false }).limit(500),
      client.from('admin_audit_logs').select('*').order('created_at', { ascending: false }).limit(300)
    ]);

    if (setRes.error) throw new Error('Settings load failed: ' + setRes.error.message);
    if (brRes.error) throw new Error('Branches load failed: ' + brRes.error.message);
    if (accRes.error) throw new Error('Accessories load failed: ' + accRes.error.message);
    if (enqRes.error) throw new Error('Enquiries load failed: ' + enqRes.error.message);
    if (logRes.error) throw new Error('Audit log load failed: ' + logRes.error.message);

    const settings = mapSettingsFromDb(setRes.data, brRes.data);
    const accessories = (accRes.data || []).map(mapAccessoryFromDb);
    const enquiries = (enqRes.data || []).map(mapEnquiryFromDb);
    const logs = (logRes.data || []).map(mapLogFromDb);

    safeWrite(KEYS.settings, settings);
    safeWrite(KEYS.accessories, accessories);
    safeWrite(KEYS.enquiries, enquiries);
    safeWrite(KEYS.adminLog, logs);

    return { settings, accessories, enquiries, logs };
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

  async function createEnquiryCloud(entry) {
    const client = sb();
    const { data, error } = await client.from('enquiries').insert({
      source: 'manual',
      type: entry.type || 'walkin',
      status: entry.status || 'New',
      lang: entry.lang || 'en',
      customer_name: entry.customerName || null,
      customer_phone: entry.customerPhone || null,
      place: entry.place || null,
      brand: entry.brand || null,
      model: entry.model || null,
      issues: Array.isArray(entry.issues) ? entry.issues : [],
      estimated_amount: entry.estimatedAmount !== '' && entry.estimatedAmount !== null ? Number(entry.estimatedAmount) : null,
      notes: entry.notes || null
    }).select().single();
    if (error) throw new Error(error.message);
    await logAdminActionCloud('enquiry_add', `Logged enquiry for ${entry.customerPhone || entry.customerName || 'customer'}`, 'Enquiries');
    return mapEnquiryFromDb(data);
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

  async function saveAccessoryCloud(editId, itemData) {
    const client = sb();
    const row = {
      name_en: itemData.name,
      name_ml: itemData.nameMl || null,
      category: itemData.category || 'other',
      price: itemData.price !== '' && itemData.price !== null && itemData.price !== undefined ? Number(itemData.price) : null,
      in_stock: itemData.inStock !== false,
      description_en: itemData.description || null,
      description_ml: itemData.descriptionMl || null
    };
    if (editId && /^\d+$/.test(String(editId))) {
      const { error } = await client.from('accessories').update(row).eq('id', Number(editId));
      if (error) throw new Error(error.message);
      await logAdminActionCloud('accessory_edit', `Edited accessory "${itemData.name}"`, 'Accessories');
    } else {
      const { error } = await client.from('accessories').insert(row);
      if (error) throw new Error(error.message);
      await logAdminActionCloud('accessory_add', `Added accessory "${itemData.name}"`, 'Accessories');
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
    await logAdminActionCloud('accessory_delete', `Deleted accessory "${name}"`, 'Accessories');
  }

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
      hero_badge_ml: next.heroBadgeMl
    }).eq('singleton_key', 'default');
    if (setErr) throw new Error(setErr.message);

    for (const b of (next.branches || [])) {
      const { error: brErr } = await client.from('branches').update({
        title_en: b.titleEn,
        title_ml: b.titleMl,
        addr_en: b.addrEn,
        addr_ml: b.addrMl,
        hours_en: b.hoursEn,
        hours_ml: b.hoursMl,
        map_url: b.mapUrl
      }).eq('id', b.id);
      if (brErr) throw new Error(`Branch ${b.id}: ` + brErr.message);
    }

    safeWrite(KEYS.settings, next);
    await logAdminActionCloud('settings_update', 'Updated live site settings & branch details', 'Settings');
  }

  function exportAllData(bundle) {
    return {
      app: 'Phone Lab Website Data',
      version: 2,
      exportedAt: new Date().toISOString(),
      settings: (bundle && bundle.settings) || getSettings(),
      accessories: (bundle && bundle.accessories) || getAccessories(),
      enquiries: (bundle && bundle.enquiries) || getEnquiries(),
      adminLog: (bundle && bundle.logs) || getAdminLog()
    };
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
        r.id, r.timestamp, r.source, r.type, r.status, r.lang,
        r.customerName, r.customerPhone, r.place, r.brand, r.model,
        Array.isArray(r.issues) ? r.issues.join('; ') : r.issues,
        r.serviceMode, r.branchId, r.accessoryName, r.targetNumber,
        r.instaDiscount ? 'Yes' : 'No', r.estimatedAmount, r.notes
      ].map(csvCell).join(','));
    });
    return lines.join('\r\n');
  }

  // ---- Supabase Realtime Subscriptions (live cross-device updates) ----
  let publicChannel = null;
  let adminChannel = null;

  function subscribePublicRealtime(onChange) {
    const client = sb();
    if (!client || typeof client.channel !== 'function') return null;
    if (publicChannel) {
      try { client.removeChannel(publicChannel); } catch (e) {}
      publicChannel = null;
    }
    publicChannel = client
      .channel('phonelab-public-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'branches' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accessories' }, onChange)
      .subscribe();
    return publicChannel;
  }

  function subscribeAdminRealtime(onChange, onStatus) {
    const client = sb();
    if (!client || typeof client.channel !== 'function') return null;
    if (adminChannel) {
      try { client.removeChannel(adminChannel); } catch (e) {}
      adminChannel = null;
    }
    adminChannel = client
      .channel('phonelab-admin-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enquiries' }, payload => onChange('enquiries', payload))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accessories' }, payload => onChange('accessories', payload))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, payload => onChange('site_settings', payload))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'branches' }, payload => onChange('branches', payload))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'admin_audit_logs' }, payload => onChange('admin_audit_logs', payload))
      .subscribe(status => {
        if (typeof onStatus === 'function') onStatus(status);
      });
    return adminChannel;
  }

  function unsubscribeAdminRealtime() {
    const client = sb();
    if (client && adminChannel) {
      try { client.removeChannel(adminChannel); } catch (e) {}
      adminChannel = null;
    }
  }

  global.PhoneLabStore = {
    KEYS,
    DEFAULT_SETTINGS,
    DEFAULT_ACCESSORIES,
    ACC_CATEGORIES,
    sanitizeDigits,
    makeId,
    escapeHtml,
    getSettings,
    saveSettings,
    getAccessories,
    saveAccessories,
    getEnquiries,
    getAdminLog,
    syncPublicData,
    recordEnquiry,
    fetchAdminBundle,
    logAdminActionCloud,
    createEnquiryCloud,
    updateEnquiryStatusCloud,
    deleteEnquiryCloud,
    saveAccessoryCloud,
    toggleAccessoryStockCloud,
    deleteAccessoryCloud,
    saveSettingsCloud,
    exportAllData,
    buildEnquiriesCsv,
    subscribePublicRealtime,
    subscribeAdminRealtime,
    unsubscribeAdminRealtime
  };
})(window);
