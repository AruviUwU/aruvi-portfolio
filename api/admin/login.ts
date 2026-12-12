import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  buildSessionCookie,
  createSignedSessionToken,
  hasCsrfHeader,
  isPasswordConfigured,
  sendApiJson,
  verifyPassword,
} from '../_lib/auth.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    sendApiJson(res, 405, { error: 'Method tidak diizinkan.' });
    return;
  }

  if (!hasCsrfHeader(req)) {
    sendApiJson(res, 403, { error: 'Permintaan tidak diizinkan.' });
    return;
  }

  if (!isPasswordConfigured()) {
    sendApiJson(res, 503, { error: 'ADMIN_PASSWORD belum diatur di Environment Variables Vercel.' });
    return;
  }

  const supplied =
    req.body && typeof req.body === 'object' && typeof (req.body as Record<string, unknown>).password === 'string'
      ? ((req.body as Record<string, unknown>).password as string)
      : '';

  if (!verifyPassword(supplied)) {
    sendApiJson(res, 401, { error: 'Password salah.' });
    return;
  }

  const token = createSignedSessionToken();
  sendApiJson(
    res,
    200,
    { authenticated: true },
    { 'Set-Cookie': buildSessionCookie(token) },
  );
}
