/* Phone Lab — Client-Side Admin Auth & Google Authenticator (RFC 6238 TOTP) Helper
 * Uses Web Crypto API:
 *   - PBKDF2 (SHA-256, 120,000 iterations, random 16-byte salt) for password & recovery code hashing
 *   - HMAC-SHA1 TOTP (6 digits, 30s period, ±1 step skew) compatible with Google Authenticator, Authy, etc.
 *
 * SECURITY NOTICE:
 *   Because this is currently a static website without a backend server, credentials and verification
 *   run inside the browser (localStorage/sessionStorage). This protects against casual/accidental access
 *   on a device, NOT against someone with DevTools access or on other devices.
 *   For production server-enforced Email/Password + MFA across all devices, connect Supabase Auth or Firebase Auth.
 */
(function (global) {
  'use strict';

  const AUTH_KEY = 'phoneLabAdminAuth_v1';
  const SESSION_KEY = 'phoneLabAdminSession_v1';
  const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const PBKDF2_ITERS = 120000;
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_MS = 30 * 1000;

  function toHex(bytes) {
    return Array.from(new Uint8Array(bytes))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function fromHex(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return out;
  }

  function randomBytes(len) {
    const buf = new Uint8Array(len);
    crypto.getRandomValues(buf);
    return buf;
  }

  function base32Encode(bytes) {
    let bits = 0;
    let value = 0;
    let out = '';
    for (let i = 0; i < bytes.length; i++) {
      value = (value << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) {
      out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
    }
    return out;
  }

  function base32Decode(str) {
    const clean = String(str || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
    let bits = 0;
    let value = 0;
    const out = [];
    for (let i = 0; i < clean.length; i++) {
      const idx = BASE32_ALPHABET.indexOf(clean[i]);
      if (idx === -1) continue;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 255);
        bits -= 8;
      }
    }
    return new Uint8Array(out);
  }

  async function hashSecret(secret, saltHex) {
    const salt = saltHex ? fromHex(saltHex) : randomBytes(16);
    const enc = new TextEncoder();
    const keyMat = await crypto.subtle.importKey(
      'raw',
      enc.encode(String(secret)),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const derived = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: PBKDF2_ITERS, hash: 'SHA-256' },
      keyMat,
      256
    );
    return { saltHex: toHex(salt), hashHex: toHex(derived) };
  }

  function timingSafeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  function generateTotpSecret() {
    // 160-bit (20 bytes) RFC 4226 recommended secret -> 32 Base32 chars
    return base32Encode(randomBytes(20));
  }

  function formatSecretGroups(secret) {
    return String(secret || '').replace(/(.{4})/g, '$1 ').trim();
  }

  function buildOtpAuthUri(email, secret, issuer) {
    const iss = issuer || 'Phone Lab Admin';
    const label = encodeURIComponent(iss + ':' + email);
    return (
      'otpauth://totp/' + label +
      '?secret=' + encodeURIComponent(secret) +
      '&issuer=' + encodeURIComponent(iss) +
      '&algorithm=SHA1&digits=6&period=30'
    );
  }

  async function computeTotpAt(secretBase32, counter) {
    const keyBytes = base32Decode(secretBase32);
    const msg = new ArrayBuffer(8);
    const view = new DataView(msg);
    const high = Math.floor(counter / 0x100000000);
    const low = counter >>> 0;
    view.setUint32(0, high, false);
    view.setUint32(4, low, false);

    const key = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'HMAC', hash: 'SHA-1' },
      false,
      ['sign']
    );
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
    const offset = sig[sig.length - 1] & 0x0f;
    const bin =
      ((sig[offset] & 0x7f) << 24) |
      ((sig[offset + 1] & 0xff) << 16) |
      ((sig[offset + 2] & 0xff) << 8) |
      (sig[offset + 3] & 0xff);
    return String(bin % 1000000).padStart(6, '0');
  }

  async function generateTotp(secretBase32, timestampMs) {
    const t = timestampMs !== undefined ? timestampMs : Date.now();
    const counter = Math.floor(t / 30000);
    return computeTotpAt(secretBase32, counter);
  }

  async function verifyTotp(secretBase32, codeInput, windowSteps) {
    const code = String(codeInput || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) return false;
    const win = windowSteps !== undefined ? windowSteps : 1;
    const counter = Math.floor(Date.now() / 30000);
    for (let delta = -win; delta <= win; delta++) {
      const expected = await computeTotpAt(secretBase32, counter + delta);
      if (timingSafeEqual(expected, code)) return true;
    }
    return false;
  }

  function generateRecoveryCodesPlain(count) {
    const n = count || 6;
    const codes = [];
    for (let i = 0; i < n; i++) {
      const raw = base32Encode(randomBytes(5)).slice(0, 8);
      codes.push(raw.slice(0, 4) + '-' + raw.slice(4, 8));
    }
    return codes;
  }

  async function hashRecoveryCodes(plainCodes) {
    const hashed = [];
    for (const c of plainCodes) {
      const norm = c.toUpperCase().replace(/[^A-Z2-7]/g, '');
      const h = await hashSecret(norm);
      hashed.push({ saltHex: h.saltHex, hashHex: h.hashHex, used: false });
    }
    return hashed;
  }

  function readAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeAuth(data) {
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function isConfigured() {
    const a = readAuth();
    return Boolean(a && a.email && a.passwordHash && a.passwordSalt);
  }

  function getAccountInfo() {
    const a = readAuth();
    if (!a) return null;
    const remainingRecovery = Array.isArray(a.recoveryCodes)
      ? a.recoveryCodes.filter(c => !c.used).length
      : 0;
    return {
      email: a.email,
      totpEnabled: Boolean(a.totpEnabled && a.totpSecret),
      createdAt: a.createdAt || '',
      updatedAt: a.updatedAt || '',
      remainingRecovery
    };
  }

  function isAuthenticated() {
    if (!isConfigured()) return false;
    try {
      const s = sessionStorage.getItem(SESSION_KEY);
      if (!s) return false;
      const parsed = JSON.parse(s);
      const a = readAuth();
      return Boolean(parsed && parsed.email && a && parsed.email === a.email);
    } catch (e) {
      return false;
    }
  }

  function startSession(email) {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({
        email: String(email).toLowerCase(),
        loggedInAt: new Date().toISOString()
      }));
    } catch (e) {}
  }

  function logout() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function checkLockout() {
    const a = readAuth();
    if (!a || !a.lockoutUntil) return 0;
    const left = a.lockoutUntil - Date.now();
    return left > 0 ? Math.ceil(left / 1000) : 0;
  }

  function recordFailedAttempt() {
    const a = readAuth();
    if (!a) return 0;
    a.failedAttempts = (a.failedAttempts || 0) + 1;
    if (a.failedAttempts >= MAX_ATTEMPTS) {
      a.lockoutUntil = Date.now() + LOCKOUT_MS;
      a.failedAttempts = 0;
    }
    writeAuth(a);
    return checkLockout();
  }

  function clearFailedAttempts() {
    const a = readAuth();
    if (!a) return;
    if (a.failedAttempts || a.lockoutUntil) {
      a.failedAttempts = 0;
      a.lockoutUntil = 0;
      writeAuth(a);
    }
  }

  async function setupAccount(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }
    const hashed = await hashSecret(password);
    const now = new Date().toISOString();
    writeAuth({
      email: cleanEmail,
      passwordSalt: hashed.saltHex,
      passwordHash: hashed.hashHex,
      totpEnabled: false,
      totpSecret: '',
      recoveryCodes: [],
      failedAttempts: 0,
      lockoutUntil: 0,
      createdAt: now,
      updatedAt: now
    });
    startSession(cleanEmail);
    return getAccountInfo();
  }

  async function verifyCredentials(email, password) {
    const lockSec = checkLockout();
    if (lockSec > 0) {
      throw new Error(`Too many failed attempts. Try again in ${lockSec}s.`);
    }
    const a = readAuth();
    if (!a) throw new Error('Admin account is not set up yet.');
    const cleanEmail = String(email || '').trim().toLowerCase();
    const check = await hashSecret(password || '', a.passwordSalt);
    const ok = timingSafeEqual(cleanEmail, a.email) && timingSafeEqual(check.hashHex, a.passwordHash);
    if (!ok) {
      const wait = recordFailedAttempt();
      if (wait > 0) {
        throw new Error(`Invalid credentials. Locked for ${wait}s.`);
      }
      throw new Error('Invalid email or password.');
    }
    return {
      email: a.email,
      requiresTotp: Boolean(a.totpEnabled && a.totpSecret)
    };
  }

  async function completeTotpLogin(codeOrRecovery) {
    const lockSec = checkLockout();
    if (lockSec > 0) {
      throw new Error(`Too many failed attempts. Try again in ${lockSec}s.`);
    }
    const a = readAuth();
    if (!a || !a.totpEnabled || !a.totpSecret) {
      throw new Error('Google Authenticator is not enabled.');
    }

    const raw = String(codeOrRecovery || '').trim();
    // First try 6-digit TOTP
    if (/^\d{6}$/.test(raw.replace(/\s+/g, ''))) {
      const valid = await verifyTotp(a.totpSecret, raw, 1);
      if (valid) {
        clearFailedAttempts();
        startSession(a.email);
        return { method: 'totp' };
      }
    } else {
      // Otherwise try single-use recovery code
      const norm = raw.toUpperCase().replace(/[^A-Z2-7]/g, '');
      if (norm.length >= 6 && Array.isArray(a.recoveryCodes)) {
        for (let i = 0; i < a.recoveryCodes.length; i++) {
          const rc = a.recoveryCodes[i];
          if (rc.used) continue;
          const h = await hashSecret(norm, rc.saltHex);
          if (timingSafeEqual(h.hashHex, rc.hashHex)) {
            rc.used = true;
            a.updatedAt = new Date().toISOString();
            writeAuth(a);
            clearFailedAttempts();
            startSession(a.email);
            return { method: 'recovery' };
          }
        }
      }
    }

    const wait = recordFailedAttempt();
    if (wait > 0) {
      throw new Error(`Invalid code. Locked for ${wait}s.`);
    }
    throw new Error('Invalid 6-digit authenticator code or recovery code.');
  }

  async function finalizePasswordLogin() {
    const a = readAuth();
    if (!a) throw new Error('No admin account found.');
    clearFailedAttempts();
    startSession(a.email);
  }

  async function enableTotp(secretBase32, verificationCode) {
    const a = readAuth();
    if (!a) throw new Error('Admin account not found.');
    const ok = await verifyTotp(secretBase32, verificationCode, 1);
    if (!ok) {
      throw new Error('Code did not match. Check the 6-digit code in Google Authenticator and your device clock.');
    }
    const plainCodes = generateRecoveryCodesPlain(6);
    const hashedCodes = await hashRecoveryCodes(plainCodes);
    a.totpSecret = secretBase32;
    a.totpEnabled = true;
    a.recoveryCodes = hashedCodes;
    a.updatedAt = new Date().toISOString();
    writeAuth(a);
    return plainCodes;
  }

  async function disableTotp(currentPassword) {
    const a = readAuth();
    if (!a) throw new Error('Admin account not found.');
    const check = await hashSecret(currentPassword || '', a.passwordSalt);
    if (!timingSafeEqual(check.hashHex, a.passwordHash)) {
      throw new Error('Current password is incorrect.');
    }
    a.totpEnabled = false;
    a.totpSecret = '';
    a.recoveryCodes = [];
    a.updatedAt = new Date().toISOString();
    writeAuth(a);
    return true;
  }

  async function regenerateRecoveryCodes(currentPassword) {
    const a = readAuth();
    if (!a || !a.totpEnabled) throw new Error('Enable Google Authenticator first.');
    const check = await hashSecret(currentPassword || '', a.passwordSalt);
    if (!timingSafeEqual(check.hashHex, a.passwordHash)) {
      throw new Error('Current password is incorrect.');
    }
    const plainCodes = generateRecoveryCodesPlain(6);
    a.recoveryCodes = await hashRecoveryCodes(plainCodes);
    a.updatedAt = new Date().toISOString();
    writeAuth(a);
    return plainCodes;
  }

  async function changeCredentials(currentPassword, newEmail, newPassword) {
    const a = readAuth();
    if (!a) throw new Error('Admin account not found.');
    const check = await hashSecret(currentPassword || '', a.passwordSalt);
    if (!timingSafeEqual(check.hashHex, a.passwordHash)) {
      throw new Error('Current password is incorrect.');
    }
    const cleanEmail = String(newEmail || a.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    a.email = cleanEmail;
    if (newPassword) {
      if (newPassword.length < 8) {
        throw new Error('New password must be at least 8 characters long.');
      }
      const nextHash = await hashSecret(newPassword);
      a.passwordSalt = nextHash.saltHex;
      a.passwordHash = nextHash.hashHex;
    }
    a.updatedAt = new Date().toISOString();
    writeAuth(a);
    startSession(cleanEmail);
    return getAccountInfo();
  }

  function resetAuth() {
    try {
      localStorage.removeItem(AUTH_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  global.PhoneLabAuth = {
    isConfigured,
    getAccountInfo,
    isAuthenticated,
    logout,
    setupAccount,
    verifyCredentials,
    finalizePasswordLogin,
    completeTotpLogin,
    generateTotpSecret,
    formatSecretGroups,
    buildOtpAuthUri,
    generateTotp,
    verifyTotp,
    enableTotp,
    disableTotp,
    regenerateRecoveryCodes,
    changeCredentials,
    checkLockout,
    resetAuth
  };
})(window);
