import getSupabase from './supabase.js';
import { isOwnerEmailAllowed } from './owner-auth.js';

const OWNER_KEY = 'owner_emails';

async function authorizeOwner(supabase, req) {
  const raw = req.headers.authorization || req.headers.Authorization || '';
  const token = String(raw).replace(/^Bearer\s+/i, '').trim();
  if (!token) return { ok: false, status: 401, error: 'Sign in to continue.' };

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data || !data.user) return { ok: false, status: 401, error: 'Your session expired. Sign in again.' };

  const { data: setting } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', OWNER_KEY)
    .maybeSingle();

  const email = String((data.user && data.user.email) || '').toLowerCase();
  if (!isOwnerEmailAllowed(email, setting && setting.value)) {
    return { ok: false, status: 403, error: 'This account is not the broker account.' };
  }
  return { ok: true, user: data.user };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const supabase = await getSupabase();

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('editable', true)
        .neq('key', OWNER_KEY)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'PUT') {
      const auth = await authorizeOwner(supabase, req);
      if (!auth.ok) return res.status(auth.status).json({ error: auth.error });

      const values = (req.body && req.body.values) || {};
      const entries = Object.entries(values);
      if (!entries.length) return res.status(400).json({ error: 'Nothing to save.' });

      const { data: editableRows, error: editableError } = await supabase
        .from('site_settings')
        .select('key')
        .eq('editable', true);
      if (editableError) throw editableError;

      const allowed = new Set((editableRows || []).map((r) => r.key));
      const updated = [];

      for (const [key, value] of entries) {
        if (!allowed.has(key)) continue;
        const { data, error } = await supabase
          .from('site_settings')
          .update({ value: String(value == null ? '' : value), updated_at: new Date().toISOString() })
          .eq('key', key)
          .select('*')
          .single();
        if (error) throw error;
        updated.push(data);
      }

      if (!updated.length) return res.status(400).json({ error: 'Those fields are not editable.' });
      return res.status(200).json(updated);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('settings API error:', err);
    return res.status(500).json({ error: err.message || 'Request failed' });
  }
}
