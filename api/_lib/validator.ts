const ALLOWED_CATEGORIES = new Set(['engineering', 'creative']);
const ALLOWED_PLATFORMS = new Set(['GitHub', 'Instagram', 'Google Drive', 'YouTube', 'Web']);
const ALLOWED_STATUSES = new Set(['Open', 'Closed']);
const ALLOWED_TRACKS = new Set(['engineering', 'creative', 'neutral']);

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugifyId(title: string, fallbackIndex: number): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || `project-${fallbackIndex + 1}`;
}

export interface NormalizedPortfolioContent {
  works: Array<{
    id: string;
    title: string;
    category: 'engineering' | 'creative';
    summary: string;
    url: string;
    platform: 'GitHub' | 'Instagram' | 'Google Drive' | 'YouTube' | 'Web';
    domainLabel: string;
    statusNote?: string;
    repoLinkNotice?: string;
  }>;
  services: {
    commissionStatus: 'Open' | 'Closed';
    services: Array<{
      index: string;
      name: string;
      scope: string;
      outputFormat: string;
    }>;
  };
  skills: {
    competencies: Array<{
      field: string;
      focusAreas: string;
      level: number;
      maxLevel: number;
    }>;
    toolGroups: Array<{
      group: string;
      track: 'engineering' | 'creative' | 'neutral';
      tools: string[];
    }>;
  };
}

export function validateAndNormalizePayload(input: unknown): NormalizedPortfolioContent {
  if (!input || typeof input !== 'object') {
    throw new Error('Format payload tidak valid.');
  }
  const obj = input as Record<string, unknown>;

  if (!Array.isArray(obj.works) || obj.works.length > 100) {
    throw new Error('Daftar works harus berupa array (maksimal 100 item).');
  }

  const seenIds = new Set<string>();
  const works = obj.works.map((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Item works ke-${idx + 1} tidak valid.`);
    }
    const item = entry as Record<string, unknown>;
    const title = cleanText(item.title, 120);
    const summary = cleanText(item.summary, 500);
    const url = cleanText(item.url, 500);
    const category = cleanText(item.category, 32);
    const platform = cleanText(item.platform, 32);
    const domainLabel = cleanText(item.domainLabel, 60);
    const statusNote = cleanText(item.statusNote, 240);
    const repoLinkNotice = cleanText(item.repoLinkNotice, 240);

    if (!title) throw new Error(`Judul proyek ke-${idx + 1} wajib diisi.`);
    if (!summary) throw new Error(`Deskripsi proyek "${title}" wajib diisi.`);
    if (!ALLOWED_CATEGORIES.has(category)) {
      throw new Error(`Kategori proyek "${title}" harus engineering atau creative.`);
    }
    if (!ALLOWED_PLATFORMS.has(platform)) {
      throw new Error(`Platform proyek "${title}" tidak didukung.`);
    }
    if (!isSafeHttpUrl(url)) {
      throw new Error(`URL proyek "${title}" harus menggunakan http:// atau https://.`);
    }

    let id = cleanText(item.id, 60).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) id = slugifyId(title, idx);
    while (seenIds.has(id)) {
      id = `${id}-${idx + 1}`;
    }
    seenIds.add(id);

    const normalized: NormalizedPortfolioContent['works'][number] = {
      id,
      title,
      category: category as 'engineering' | 'creative',
      summary,
      url,
      platform: platform as 'GitHub' | 'Instagram' | 'Google Drive' | 'YouTube' | 'Web',
      domainLabel: domainLabel || (category === 'engineering' ? 'Engineering' : 'Creative'),
    };
    if (statusNote) normalized.statusNote = statusNote;
    if (repoLinkNotice) normalized.repoLinkNotice = repoLinkNotice;
    return normalized;
  });

  if (!obj.services || typeof obj.services !== 'object') {
    throw new Error('Bagian services tidak valid.');
  }
  const servicesObj = obj.services as Record<string, unknown>;
  const commissionStatus = cleanText(servicesObj.commissionStatus, 16);
  if (!ALLOWED_STATUSES.has(commissionStatus)) {
    throw new Error('Status commission harus Open atau Closed.');
  }
  if (!Array.isArray(servicesObj.services) || servicesObj.services.length > 20) {
    throw new Error('Daftar layanan harus berupa array (maksimal 20 item).');
  }

  const servicesList = servicesObj.services.map((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Item layanan ke-${idx + 1} tidak valid.`);
    }
    const item = entry as Record<string, unknown>;
    const name = cleanText(item.name, 100);
    const scope = cleanText(item.scope, 360);
    const outputFormat = cleanText(item.outputFormat, 80);
    if (!name || !scope || !outputFormat) {
      throw new Error(`Layanan ke-${idx + 1} harus memiliki nama, cakupan, dan format output.`);
    }
    return {
      index: String(idx + 1).padStart(2, '0'),
      name,
      scope,
      outputFormat,
    };
  });

  if (!obj.skills || typeof obj.skills !== 'object') {
    throw new Error('Bagian skills tidak valid.');
  }
  const skillsObj = obj.skills as Record<string, unknown>;
  if (!Array.isArray(skillsObj.competencies) || skillsObj.competencies.length === 0 || skillsObj.competencies.length > 20) {
    throw new Error('Kompetensi harus berisi 1 sampai 20 bidang.');
  }
  if (!Array.isArray(skillsObj.toolGroups) || skillsObj.toolGroups.length > 12) {
    throw new Error('Daftar kelompok tooling tidak valid.');
  }

  const competencies = skillsObj.competencies.map((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Kompetensi ke-${idx + 1} tidak valid.`);
    }
    const item = entry as Record<string, unknown>;
    const field = cleanText(item.field, 80);
    const focusAreas = cleanText(item.focusAreas, 200);
    const numericLevel = Number(item.level);
    if (!field || !focusAreas) {
      throw new Error(`Kompetensi ke-${idx + 1} wajib memiliki nama bidang dan fokus materi.`);
    }
    const level = Number.isFinite(numericLevel)
      ? Math.max(1, Math.min(14, Math.round(numericLevel)))
      : 5;
    return {
      field,
      focusAreas,
      level,
      maxLevel: 14,
    };
  });

  const toolGroups = skillsObj.toolGroups.map((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Kelompok tooling ke-${idx + 1} tidak valid.`);
    }
    const item = entry as Record<string, unknown>;
    const group = cleanText(item.group, 80);
    const track = cleanText(item.track, 24);
    if (!group) throw new Error(`Nama kelompok tooling ke-${idx + 1} wajib diisi.`);
    if (!ALLOWED_TRACKS.has(track)) {
      throw new Error(`Track kelompok "${group}" harus engineering, creative, atau neutral.`);
    }
    if (!Array.isArray(item.tools)) {
      throw new Error(`Daftar tool untuk "${group}" harus berupa array.`);
    }
    const tools = item.tools
      .map((t) => cleanText(t, 48))
      .filter(Boolean)
      .slice(0, 30);

    return {
      group,
      track: track as 'engineering' | 'creative' | 'neutral',
      tools,
    };
  });

  return {
    works,
    services: {
      commissionStatus: commissionStatus as 'Open' | 'Closed',
      services: servicesList,
    },
    skills: { competencies, toolGroups },
  };
}
