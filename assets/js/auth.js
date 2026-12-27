/* Phone Lab — Supabase Admin Auth + Google Authenticator (TOTP MFA) Helper
 * Server-enforced Email + Password + MFA (AAL2) via Supabase Auth.
 * Requires assets/js/supabase-config.js and @supabase/supabase-js v2 loaded before this script.
 */
(function (global) {
  'use strict';

  function sb() {
    const client = global.PhoneLabSupabase && global.PhoneLabSupabase.getClient();
    if (!client) {
      throw new Error('Supabase client is not loaded. Check your internet connection and reload.');
    }
    return client;
  }

  async function verifyAdminRow(user) {
    if (!user) return null;
    const { data, error } = await sb()
      .from('admin_users')
      .select('user_id, email, role, branch_id, display_name, created_at')
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) {
      throw new Error('Could not verify admin access: ' + error.message);
    }
    return data || null;
  }

  async function getSessionState() {
    const client = sb();
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData || !userData.user) {
      return { status: 'signed_out', user: null, admin: null, aal: null, factors: [] };
    }
    const user = userData.user;
    const admin = await verifyAdminRow(user);
    if (!admin) {
      return { status: 'not_admin', user, admin: null, aal: null, factors: [] };
    }

    const { data: aalData } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    const { data: factorsData } = await client.auth.mfa.listFactors();
    const verifiedTotp = (factorsData && Array.isArray(factorsData.totp))
      ? factorsData.totp.filter(f => f.status === 'verified')
      : [];

    if (aalData && aalData.nextLevel === 'aal2' && aalData.currentLevel !== 'aal2') {
      return {
        status: 'mfa_required',
        user,
        admin,
        aal: aalData.currentLevel,
        factors: verifiedTotp
      };
    }

    return {
      status: 'authenticated',
      user,
      admin,
      aal: (aalData && aalData.currentLevel) || 'aal1',
      factors: verifiedTotp,
      totpEnabled: verifiedTotp.length > 0
    };
  }

  async function signInWithPassword(email, password) {
    const client = sb();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password: String(password || '')
    });
    if (error) {
      throw new Error(error.message || 'Invalid email or password.');
    }

    const admin = await verifyAdminRow(data.user);
    if (!admin) {
      await client.auth.signOut();
      throw new Error('This account is not listed in public.admin_users. Ask the owner to grant admin access.');
    }

    const { data: aalData } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    const { data: factorsData } = await client.auth.mfa.listFactors();
    const verifiedTotp = (factorsData && Array.isArray(factorsData.totp))
      ? factorsData.totp.filter(f => f.status === 'verified')
      : [];

    return {
      user: data.user,
      admin,
      requiresMfa: Boolean(aalData && aalData.nextLevel === 'aal2' && aalData.currentLevel !== 'aal2'),
      totpEnabled: verifiedTotp.length > 0,
      factors: verifiedTotp
    };
  }

  async function verifyMfaLogin(code) {
    const client = sb();
    const cleanCode = String(code || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanCode)) {
      throw new Error('Please enter a valid 6-digit code from Google Authenticator.');
    }
    const { data: factorsData, error: listErr } = await client.auth.mfa.listFactors();
    if (listErr) throw new Error(listErr.message);

    const factor = (factorsData && factorsData.totp || []).find(f => f.status === 'verified');
    if (!factor) throw new Error('No verified Google Authenticator factor found for this account.');

    const { data: challenge, error: chErr } = await client.auth.mfa.challenge({ factorId: factor.id });
    if (chErr) throw new Error(chErr.message);

    const { data, error: verErr } = await client.auth.mfa.verify({
      factorId: factor.id,
      challengeId: challenge.id,
      code: cleanCode
    });
    if (verErr) throw new Error('Invalid 6-digit code. Check Google Authenticator and try again.');
    return data;
  }

  async function enrollTotp(friendlyName) {
    const client = sb();
    // Clean up any stale unverified TOTP factors so re-enrollment works cleanly
    try {
      const { data: existing } = await client.auth.mfa.listFactors();
      const unverified = (existing && existing.all || []).filter(f => f.factor_type === 'totp' && f.status !== 'verified');
      for (const f of unverified) {
        await client.auth.mfa.unenroll({ factorId: f.id });
      }
    } catch (e) {}

    const { data, error } = await client.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: friendlyName || 'Phone Lab Admin'
    });
    if (error) throw new Error(error.message);
    return {
      factorId: data.id,
      qrCode: data.totp && data.totp.qr_code,
      secret: data.totp && data.totp.secret,
      uri: data.totp && data.totp.uri
    };
  }

  async function confirmTotpEnrollment(factorId, code) {
    const client = sb();
    const cleanCode = String(code || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanCode)) {
      throw new Error('Please enter a valid 6-digit code from Google Authenticator.');
    }
    const { data: challenge, error: chErr } = await client.auth.mfa.challenge({ factorId });
    if (chErr) throw new Error(chErr.message);

    const { data, error: verErr } = await client.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: cleanCode
    });
    if (verErr) throw new Error('Code did not match. Check Google Authenticator and your device clock.');
    return data;
  }

  async function disableTotp(factorId) {
    const client = sb();
    let targetId = factorId;
    if (!targetId) {
      const { data: list } = await client.auth.mfa.listFactors();
      const found = (list && list.totp || []).find(f => f.status === 'verified');
      if (!found) return true;
      targetId = found.id;
    }
    const { error } = await client.auth.mfa.unenroll({ factorId: targetId });
    if (error) throw new Error(error.message);
    return true;
  }

  async function updatePassword(newPassword) {
    if (!newPassword || newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long.');
    }
    const { data, error } = await sb().auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
    return data;
  }

  async function signOut() {
    try {
      await sb().auth.signOut();
    } catch (e) {}
  }

  async function sendPasswordReset(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    const redirectTo = global.location.origin + global.location.pathname;
    const { error } = await sb().auth.resetPasswordForEmail(cleanEmail, { redirectTo });
    if (error) throw new Error(error.message);
    return true;
  }

  function onAuthStateChange(callback) {
    return sb().auth.onAuthStateChange(callback);
  }

  function formatSecretGroups(secret) {
    return String(secret || '').replace(/(.{4})/g, '$1 ').trim();
  }

  global.PhoneLabAuth = {
    getSessionState,
    signInWithPassword,
    verifyMfaLogin,
    enrollTotp,
    confirmTotpEnrollment,
    disableTotp,
    updatePassword,
    sendPasswordReset,
    onAuthStateChange,
    signOut,
    formatSecretGroups
  };
})(window);
