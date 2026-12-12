import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { Plugin } from 'vite';
import { loadEnv } from 'vite';
import { validateAndNormalizePayload } from '../api/_lib/validator';

const SESSION_COOKIE = 'aruvi_admin_session';
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 256 * 1024;
const MAX_FAILED_ATTEMPTS = 5;
const RATE_WINDOW_MS = 5 * 60 * 1000;

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown, extraHeaders?: Record<string, string>) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(data));
}

function parseCookies(header?: string): Record<string, string> {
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

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', () => reject(new Error('READ_ERROR')));
  });
}

export function portfolioAdminPlugin(): Plugin {
  const sessions = new Map<string, number>();
  const failedAttempts = new Map<string, { count: number; resetAt: number }>();

  return {
    name: 'aruvi-portfolio-admin-api',
    configureServer(server) {
      const rootDir = server.config.root;
      const contentDir = path.resolve(rootDir, 'src', 'content');

      const readLocalContent = async () => {
        const [worksRaw, servicesRaw, skillsRaw] = await Promise.all([
          fs.readFile(path.join(contentDir, 'works.json'), 'utf8'),
          fs.readFile(path.join(contentDir, 'services.json'), 'utf8'),
          fs.readFile(path.join(contentDir, 'skills.json'), 'utf8'),
        ]);
        return {
          works: JSON.parse(worksRaw),
          services: JSON.parse(servicesRaw),
          skills: JSON.parse(skillsRaw),
        };
      };

      const getConfiguredPassword = () => {
        const env = loadEnv(server.config.mode, rootDir, '');
        return env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || '';
      };

      const isAuthenticated = (req: IncomingMessage): boolean => {
        const cookies = parseCookies(req.headers.cookie);
        const token = cookies[SESSION_COOKIE];
        if (!token) return false;
        const expiresAt = sessions.get(token);
        if (!expiresAt || expiresAt < Date.now()) {
          sessions.delete(token);
          return false;
        }
        sessions.set(token, Date.now() + SESSION_TTL_MS);
        return true;
      };

      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        const method = (req.method || 'GET').toUpperCase();

        if (urlPath === '/api/content' && method === 'GET') {
          try {
            sendJson(res, 200, await readLocalContent());
          } catch {
            sendJson(res, 500, { error: 'Gagal memuat konten lokal.' });
          }
          return;
        }

        if (!urlPath.startsWith('/api/admin/')) {
          next();
          return;
        }

        const clientIp = req.socket.remoteAddress || 'local';

        if ((method === 'POST' || method === 'PUT') && req.headers['x-admin-request'] !== '1') {
          sendJson(res, 403, { error: 'Permintaan tidak diizinkan.' });
          return;
        }

        if (urlPath === '/api/admin/session' && method === 'GET') {
          sendJson(res, 200, {
            authenticated: isAuthenticated(req),
            configured: getConfiguredPassword().length > 0,
            storageMode: 'local',
          });
          return;
        }

        if (urlPath === '/api/admin/login' && method === 'POST') {
          const expectedPassword = getConfiguredPassword();
          if (!expectedPassword) {
            sendJson(res, 503, {
              error: 'ADMIN_PASSWORD belum diatur di file .env.local.',
            });
            return;
          }

          const now = Date.now();
          const attempt = failedAttempts.get(clientIp);
          if (attempt && attempt.resetAt > now && attempt.count >= MAX_FAILED_ATTEMPTS) {
            sendJson(res, 429, {
              error: 'Terlalu banyak percobaan login gagal. Coba lagi dalam beberapa menit.',
            });
            return;
          }

          let body: unknown;
          try {
            body = await readJsonBody(req);
          } catch (err) {
            const msg = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE'
              ? 'Ukuran payload melebihi batas.'
              : 'Format JSON tidak valid.';
            sendJson(res, 400, { error: msg });
            return;
          }

          const supplied =
            body && typeof body === 'object' && typeof (body as Record<string, unknown>).password === 'string'
              ? ((body as Record<string, unknown>).password as string)
              : '';

          const valid = crypto.timingSafeEqual(sha256(supplied), sha256(expectedPassword));
          if (!valid) {
            const nextCount = attempt && attempt.resetAt > now ? attempt.count + 1 : 1;
            failedAttempts.set(clientIp, {
              count: nextCount,
              resetAt: attempt && attempt.resetAt > now ? attempt.resetAt : now + RATE_WINDOW_MS,
            });
            sendJson(res, 401, { error: 'Password salah.' });
            return;
          }

          failedAttempts.delete(clientIp);
          const token = crypto.randomBytes(32).toString('hex');
          sessions.set(token, now + SESSION_TTL_MS);

          sendJson(
            res,
            200,
            { authenticated: true },
            {
              'Set-Cookie': `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
            },
          );
          return;
        }

        if (urlPath === '/api/admin/logout' && method === 'POST') {
          const cookies = parseCookies(req.headers.cookie);
          if (cookies[SESSION_COOKIE]) {
            sessions.delete(cookies[SESSION_COOKIE]);
          }
          sendJson(
            res,
            200,
            { authenticated: false },
            {
              'Set-Cookie': `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0`,
            },
          );
          return;
        }

        if (urlPath === '/api/admin/content' && method === 'GET') {
          if (!isAuthenticated(req)) {
            sendJson(res, 401, { error: 'Sesi tidak valid. Silakan login kembali.' });
            return;
          }
          try {
            sendJson(res, 200, await readLocalContent());
          } catch {
            sendJson(res, 500, { error: 'Gagal membaca file konten dari disk.' });
          }
          return;
        }

        if (urlPath === '/api/admin/content' && method === 'PUT') {
          if (!isAuthenticated(req)) {
            sendJson(res, 401, { error: 'Sesi habis. Silakan login kembali sebelum menyimpan.' });
            return;
          }

          let body: unknown;
          try {
            body = await readJsonBody(req);
          } catch (err) {
            const msg = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE'
              ? 'Ukuran payload melebihi batas.'
              : 'Format JSON tidak valid.';
            sendJson(res, 400, { error: msg });
            return;
          }

          let normalized;
          try {
            normalized = validateAndNormalizePayload(body);
          } catch (err) {
            sendJson(res, 400, {
              error: err instanceof Error ? err.message : 'Validasi data gagal.',
            });
            return;
          }

          try {
            await fs.mkdir(contentDir, { recursive: true });
            await Promise.all([
              fs.writeFile(
                path.join(contentDir, 'works.json'),
                `${JSON.stringify(normalized.works, null, 2)}\n`,
                'utf8',
              ),
              fs.writeFile(
                path.join(contentDir, 'services.json'),
                `${JSON.stringify(normalized.services, null, 2)}\n`,
                'utf8',
              ),
              fs.writeFile(
                path.join(contentDir, 'skills.json'),
                `${JSON.stringify(normalized.skills, null, 2)}\n`,
                'utf8',
              ),
            ]);
            sendJson(res, 200, { saved: true, data: normalized });
          } catch {
            sendJson(res, 500, { error: 'Gagal menyimpan file konten ke disk.' });
          }
          return;
        }

        sendJson(res, 404, { error: 'Endpoint admin tidak ditemukan.' });
      });
    },
  };
}
