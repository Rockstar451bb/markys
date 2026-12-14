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

    if (req.method === 'POST') {
      const b = req.body || {};
      const name = String(b.name || '').trim();
      const email = String(b.email || '').trim();
      const phone = String(b.phone || '').trim();
      const telegram = String(b.telegram || '').trim();
      const whatsapp = String(b.whatsapp || '').trim();

      if (!name) return res.status(400).json({ error: 'Please tell me your name.' });
      if (!email && !phone && !telegram && !whatsapp) {
        return res.status(400).json({ error: 'Add a phone number or email so I can send the quote.' });
      }
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return res.status(400).json({ error: 'That email address does not look right.' });
      }

      const row = {
        kind: b.kind === 'quote' ? 'quote' : 'message',
        name,
        email: email || null,
        phone: phone || null,
        telegram: telegram || null,
        whatsapp: whatsapp || null,
        from_area: b.from_area || null,
        to_area: b.to_area || null,
        move_size: b.move_size || null,
        truck_size: b.truck_size || null,
        move_date: b.move_date || null,
        details: b.details || null,
        extras: Array.isArray(b.extras) ? b.extras : [],
        estimate_low: b.estimate_low != null ? Number(b.estimate_low) : null,
        estimate_high: b.estimate_high != null ? Number(b.estimate_high) : null,
        status: 'new',
        notes: null,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase.from('leads').insert(row).select('*').single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    const auth = await authorizeOwner(supabase, req);
    if (!auth.ok) return res.status(auth.status).json({ error: auth.error });

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(300);
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'PUT') {
      const b = req.body || {};
      const id = Number(b.id);
      if (!id) return res.status(400).json({ error: 'Lead id is required.' });
      const patch = {};
      if (b.status) patch.status = String(b.status);
      if (b.notes !== undefined) patch.notes = b.notes;
      if (b.from_area !== undefined) patch.from_area = b.from_area;
      if (b.to_area !== undefined) patch.to_area = b.to_area;
      if (!Object.keys(patch).length) return res.status(400).json({ error: 'Nothing to update.' });

      const { data, error } = await supabase.from('leads').update(patch).eq('id', id).select('*').single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const b = req.body || {};
      const id = Number(b.id);
      if (!id) return res.status(400).json({ error: 'Lead id is required.' });
      const { error } = await supabase.from('leads').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('leads API error:', err);
    return res.status(500).json({ error: err.message || 'Request failed' });
  }
}
