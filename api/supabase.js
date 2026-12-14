import { createClient } from '@supabase/supabase-js';

let client = null;

/**
 * Shared Supabase client for every API route.
 * Primary source is the pre-created ./db-client.js (service-role client with
 * automatic database wake-up). If that module cannot initialise in the current
 * runtime, we fall back to the project key so the site still serves live data.
 */
export async function getSupabase() {
  if (client) return client;

  try {
    const mod = await import('./db-client.js');
    if (mod && mod.default) {
      client = mod.default;
      return client;
    }
  } catch (err) {
    console.warn('[supabase] db-client unavailable, falling back to project key:', err && err.message);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export default getSupabase;
