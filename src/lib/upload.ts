import supabase from './supabase';
import { apiSend } from './api';

const MAX_BYTES = 50 * 1024 * 1024;
const INLINE_LIMIT = 3_500_000;

type SignResponse = {
  path: string;
  token: string;
  signedUrl: string;
  bucket: string;
};

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma > -1 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read that file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a client supplied video to Supabase Storage and returns a shareable URL.
 * Uses a server signed upload URL so large files never pass through the API body.
 */
export async function uploadVideo(file: File): Promise<string> {
  if (!supabase) {
    throw new Error('Video uploads are unavailable.');
  }

  if (file.size > MAX_BYTES) {
    throw new Error('That video is over 50 MB. Send me a link instead and I will watch it.');
  }

  const signed = await apiSend<SignResponse>('/api/upload', 'POST', {
    mode: 'sign',
    fileName: file.name,
    contentType: file.type || 'video/mp4',
  });

  const { error } = await supabase.storage
    .from(signed.bucket)
    .uploadToSignedUrl(signed.path, signed.token, file);

  if (!error) {
    const { data } = supabase.storage.from(signed.bucket).getPublicUrl(signed.path);
    return data.publicUrl;
  }

  // Fallback: push small files straight through the API.
  if (file.size <= INLINE_LIMIT) {
    const base64 = await toBase64(file);
    const result = await apiSend<{ url: string }>('/api/upload', 'POST', {
      mode: 'inline',
      fileName: file.name,
      contentType: file.type || 'video/mp4',
      fileBase64: base64,
    });
    return result.url;
  }

  throw new Error('That video could not be sent. Send me a link instead and I will watch it.');
}
