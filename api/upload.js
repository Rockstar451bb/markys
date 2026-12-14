import getSupabase from './supabase.js';

const BUCKET = 'move-videos';
const MAX_BYTES = 50 * 1024 * 1024;

function safeExtension(fileName) {
  const match = /\.([a-z0-9]{2,5})$/i.exec(String(fileName || ''));
  return match ? `.${match[1].toLowerCase()}` : '.mp4';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const supabase = await getSupabase();
    const body = req.body || {};
    const fileName = String(body.fileName || 'move-video');
    const contentType = String(body.contentType || 'video/mp4');
    const path = `leads/${Date.now()}-${Math.random().toString(36).slice(2, 10)}${safeExtension(fileName)}`;

    if (body.mode === 'inline') {
      const base64 = String(body.fileBase64 || '');
      if (!base64) return res.status(400).json({ error: 'No file data received.' });
      const buffer = Buffer.from(base64, 'base64');
      if (buffer.length > MAX_BYTES) return res.status(400).json({ error: 'That file is too large.' });

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, buffer, { contentType, upsert: true });
      if (error) throw error;

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      return res.status(200).json({ url: data.publicUrl, path, bucket: BUCKET });
    }

    const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error) throw error;

    return res.status(200).json({
      path,
      token: data.token,
      signedUrl: data.signedUrl,
      bucket: BUCKET,
    });
  } catch (err) {
    console.error('upload API error:', err);
    return res.status(500).json({ error: err.message || 'Upload failed' });
  }
}
