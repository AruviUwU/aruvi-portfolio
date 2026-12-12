import fs from 'node:fs/promises';
import path from 'node:path';
import { get, put } from '@vercel/blob';
import { validateAndNormalizePayload, type NormalizedPortfolioContent } from './validator.js';

const BLOB_PATH = 'portfolio-content.json';

export function hasBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function readBundledDefaults(): Promise<NormalizedPortfolioContent> {
  const contentDir = path.resolve(process.cwd(), 'src', 'content');
  const [worksRaw, servicesRaw, skillsRaw] = await Promise.all([
    fs.readFile(path.join(contentDir, 'works.json'), 'utf8'),
    fs.readFile(path.join(contentDir, 'services.json'), 'utf8'),
    fs.readFile(path.join(contentDir, 'skills.json'), 'utf8'),
  ]);
  return validateAndNormalizePayload({
    works: JSON.parse(worksRaw),
    services: JSON.parse(servicesRaw),
    skills: JSON.parse(skillsRaw),
  });
}

export async function readLiveContent(): Promise<NormalizedPortfolioContent> {
  if (hasBlobStorage()) {
    try {
      const result = await get(BLOB_PATH, { access: 'private', useCache: false });
      if (result && result.statusCode === 200) {
        const text = await new Response(result.stream).text();
        return validateAndNormalizePayload(JSON.parse(text));
      }
    } catch {
      // Fall back to repository defaults if blob does not exist yet.
    }
  }
  return readBundledDefaults();
}

export async function saveLiveContent(payload: NormalizedPortfolioContent): Promise<void> {
  if (!hasBlobStorage()) {
    throw new Error('BLOB_READ_WRITE_TOKEN belum terhubung ke project Vercel.');
  }
  await put(BLOB_PATH, `${JSON.stringify(payload, null, 2)}\n`, {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });
}
