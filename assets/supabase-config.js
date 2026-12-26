/* Phone Lab — Public Supabase Client Configuration
 * Only the Project URL and Publishable key belong here (safe for browser use with RLS enabled).
 * NEVER place a service_role / secret key or database password in frontend code.
 */
(function (global) {
  'use strict';

  const CONFIG = {
    url: 'https://xfeequazdrbbqndzigca.supabase.co',
    publishableKey: 'sb_publishable_Vekx3jokKGvpFKqvtdCJQg_D4EN4vE-'
  };

  let clientInstance = null;

  function getClient() {
    if (clientInstance) return clientInstance;
    if (global.supabase && typeof global.supabase.createClient === 'function') {
      clientInstance = global.supabase.createClient(CONFIG.url, CONFIG.publishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false
        }
      });
    }
    return clientInstance;
  }

  function isConfigured() {
    return Boolean(CONFIG.url && CONFIG.publishableKey);
  }

  global.PhoneLabSupabase = {
    CONFIG: CONFIG,
    getClient: getClient,
    isConfigured: isConfigured
  };
})(window);
