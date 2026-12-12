import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isPasswordConfigured, isRequestAuthenticated, sendApiJson } from '../_lib/auth.js';
import { hasBlobStorage } from '../_lib/store.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    sendApiJson(res, 405, { error: 'Method tidak diizinkan.' });
    return;
  }

  sendApiJson(res, 200, {
    authenticated: isRequestAuthenticated(req),
    configured: isPasswordConfigured(),
    storageMode: hasBlobStorage() ? 'blob' : 'readonly',
  });
}
