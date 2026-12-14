import getSupabase from './supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const supabase = await getSupabase();

    const [settings, stats, services, areas, bands, extras, testimonials, faqs] = await Promise.all([
      supabase.from('site_settings').select('*').order('sort_order', { ascending: true }),
      supabase.from('site_stats').select('*').order('sort_order', { ascending: true }),
      supabase.from('services').select('*').order('sort_order', { ascending: true }),
      supabase.from('service_areas').select('*').order('sort_order', { ascending: true }),
      supabase.from('rate_bands').select('*').order('id', { ascending: true }),
      supabase.from('extras').select('*').order('sort_order', { ascending: true }),
      supabase.from('testimonials').select('*').order('sort_order', { ascending: true }),
      supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
    ]);

    const err =
      settings.error || stats.error || services.error || areas.error ||
      bands.error || extras.error || testimonials.error || faqs.error;
    if (err) throw err;

    return res.status(200).json({
      settings: (settings.data || []).filter((setting) => setting.key !== 'owner_emails'),
      stats: stats.data || [],
      services: services.data || [],
      areas: areas.data || [],
      bands: bands.data || [],
      extras: extras.data || [],
      testimonials: testimonials.data || [],
      faqs: faqs.data || [],
    });
  } catch (err) {
    console.error('site API error:', err);
    return res.status(500).json({ error: err.message || 'Could not load site content' });
  }
}
