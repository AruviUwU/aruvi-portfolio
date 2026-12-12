import type { VercelRequest, VercelResponse } from '@vercel/node';
import { buildSessionCookie, hasCsrfHeader, sendApiJson } from '../_lib/auth.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    sendApiJson(res, 405, { error: 'Method tidak diizinkan.' });
    return;
  }

  if (!hasCsrfHeader(req)) {
    sendApiJson(res, 403, { error: 'Permintaan tidak diizinkan.' });
    return;
  }

  sendApiJson(
    res,
    200,
    { authenticated: false },
    { 'Set-Cookie': buildSessionCookie('', 0) },
  );
}
