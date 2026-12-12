import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const SESSION_COOKIE = 'aruvi_admin_session';
export const SESSION_TTL_SECONDS = 4 * 60 * 60;

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function getSigningKey(): string {
  // Derive a dedicated HMAC key from SESSION_SECRET, or fallback to salted ADMIN_PASSWORD.
  const explicit = process.env.SESSION_SECRET || '';
  if (explicit) return explicit;
  const fallback = process.env.ADMIN_PASSWORD || '';
  return fallback ? `aruvi-session-key:${fallback}` : '';
}

export function verifyPassword(supplied: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected) return false;
  return crypto.timingSafeEqual(sha256(supplied), sha256(expected));
}

export function isPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function createSignedSessionToken(): string {
  const key = getSigningKey();
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `${expiresAt}.${nonce}`;
  const sig = crypto.createHmac('sha256', key).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifySignedSessionToken(token?: string): boolean {
  if (!token) return false;
  const key = getSigningKey();
  if (!key) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [expStr, nonce, sig] = parts;
  const expiresAt = Number(expStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  if (!nonce || !sig || sig.length !== 64) return false;

  const expectedSig = crypto.createHmac('sha256', key).update(`${expStr}.${nonce}`).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expectedSig, 'hex'));
  } catch {
    return false;
  }
}

export function parseCookies(header?: string): Record<string, string> {
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function isRequestAuthenticated(req: IncomingMessage): boolean {
  const cookies = parseCookies(req.headers.cookie);
  return verifySignedSessionToken(cookies[SESSION_COOKIE]);
}

export function buildSessionCookie(token: string, maxAgeSeconds = SESSION_TTL_SECONDS): string {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  const secureFlag = isProd ? '; Secure' : '';
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${maxAgeSeconds}${secureFlag}`;
}

export function hasCsrfHeader(req: IncomingMessage): boolean {
  return req.headers['x-admin-request'] === '1';
}

export function sendApiJson(
  res: ServerResponse,
  statusCode: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(body));
}
