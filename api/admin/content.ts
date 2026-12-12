import type { VercelRequest, VercelResponse } from '@vercel/node';
import { hasCsrfHeader, isRequestAuthenticated, sendApiJson } from '../_lib/auth.js';
import { readLiveContent, saveLiveContent } from '../_lib/store.js';
import { validateAndNormalizePayload } from '../_lib/validator.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!isRequestAuthenticated(req)) {
    sendApiJson(res, 401, { error: 'Sesi tidak valid atau sudah habis. Silakan login kembali.' });
    return;
  }

  if (req.method === 'GET') {
    try {
      const content = await readLiveContent();
      sendApiJson(res, 200, content);
    } catch {
      sendApiJson(res, 500, { error: 'Gagal memuat konten dari storage.' });
    }
    return;
  }

  if (req.method === 'PUT') {
    if (!hasCsrfHeader(req)) {
      sendApiJson(res, 403, { error: 'Permintaan tidak diizinkan.' });
      return;
    }

    let normalized;
    try {
      normalized = validateAndNormalizePayload(req.body);
    } catch (err) {
      sendApiJson(res, 400, {
        error: err instanceof Error ? err.message : 'Validasi data gagal.',
      });
      return;
    }

    try {
      await saveLiveContent(normalized);
      sendApiJson(res, 200, { saved: true, data: normalized });
    } catch (err) {
      sendApiJson(res, 500, {
        error: err instanceof Error ? err.message : 'Gagal menyimpan perubahan ke Vercel Blob.',
      });
    }
    return;
  }

  sendApiJson(res, 405, { error: 'Method tidak diizinkan.' });
}
