import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendApiJson } from './_lib/auth.js';
import { readLiveContent } from './_lib/store.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    sendApiJson(res, 405, { error: 'Method tidak diizinkan.' });
    return;
  }

  try {
    const content = await readLiveContent();
    sendApiJson(res, 200, content);
  } catch {
    sendApiJson(res, 500, { error: 'Gagal memuat konten portofolio.' });
  }
}
