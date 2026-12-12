import rawWorks from '../content/works.json';
import rawServices from '../content/services.json';
import rawSkills from '../content/skills.json';

export type ProjectCategory = 'engineering' | 'creative';
export type ProjectPlatform = 'GitHub' | 'Instagram' | 'Google Drive' | 'YouTube' | 'Web';
export type CommissionStatus = 'Open' | 'Closed';

export interface ProjectRecord {
  id: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  url: string;
  platform: ProjectPlatform;
  domainLabel: string;
  statusNote?: string;
  repoLinkNotice?: string;
}

export interface ProjectItem extends ProjectRecord {
  embedUrl?: string;
}

export interface ServiceItem {
  index: string;
  name: string;
  scope: string;
  outputFormat: string;
}

export interface ServicesContent {
  commissionStatus: CommissionStatus;
  services: ServiceItem[];
}

export interface CompetencyItem {
  field: string;
  focusAreas: string;
  level: number;
  maxLevel: number;
}

export interface ToolGroup {
  group: string;
  track: 'engineering' | 'creative' | 'neutral';
  tools: string[];
}

export interface SkillsContent {
  competencies: CompetencyItem[];
  toolGroups: ToolGroup[];
}

export interface EditablePortfolioPayload {
  works: ProjectRecord[];
  services: ServicesContent;
  skills: SkillsContent;
}

// Automatically derives embeddable preview URLs from standard Google Drive or YouTube share links.
export function deriveEmbedUrl(url: string): string | undefined {
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }

  const ytWatchMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytWatchMatch) {
    return `https://www.youtube-nocookie.com/embed/${ytWatchMatch[1]}`;
  }

  return undefined;
}

const typedServices = rawServices as ServicesContent;
const typedSkills = rawSkills as SkillsContent;
const typedWorks = rawWorks as ProjectRecord[];

export const PROFILE = {
  handle: 'Aruvi',
  fullName: 'Muhammad Fauzan Alviansyah',
  rolePrimary: 'Electrical Engineering Student',
  roleSecondary: 'Visual Editor',
  institution: 'Universitas Telkom, S1 Teknik Elektro (Semester 5)',
  tagline: 'Circuits & Pixels',
  quote: 'The best engineers understand aesthetics. The best artists understand systems.',
  bioLead:
    'Engineer by day, creative by night. I straddle the line between circuits and pixels, exploring control systems, embedded devices, and signal processing, while building a visual editing career in the VTuber and content creator ecosystem.',
  bioBullets: [
    {
      label: 'Engineering',
      detail: 'Focusing on control algorithms, image/signal processing, and microcontroller architecture.',
    },
    {
      label: 'Creative',
      detail: 'Crafting high-energy music videos (MV), stream transitions, and cohesive asset packages.',
    },
  ],
  maskNote: "Currently operating behind the mask. You'll know why when you see the craft.",
  commissionStatus: typedServices.commissionStatus,
  contacts: {
    github: 'https://github.com/AruviUwU',
    githubLabel: 'github.com/AruviUwU',
    linkedin: 'https://www.linkedin.com/in/muhammad-fauzan-alviansyah-64180039b/',
    linkedinLabel: 'Muhammad Fauzan Alviansyah',
    email: 'alviansyah2856@gmail.com',
  },
};

export const PROJECTS: ProjectItem[] = typedWorks.map((item) => ({
  ...item,
  embedUrl: deriveEmbedUrl(item.url),
}));

export const SERVICES: ServiceItem[] = typedServices.services;
export const COMPETENCIES: CompetencyItem[] = typedSkills.competencies;
export const TOOL_GROUPS: ToolGroup[] = typedSkills.toolGroups;

export function getInitialEditablePayload(): EditablePortfolioPayload {
  return {
    works: typedWorks.map((item) => ({ ...item })),
    services: {
      commissionStatus: typedServices.commissionStatus,
      services: typedServices.services.map((item) => ({ ...item })),
    },
    skills: {
      competencies: typedSkills.competencies.map((item) => ({ ...item })),
      toolGroups: typedSkills.toolGroups.map((item) => ({ ...item, tools: [...item.tools] })),
    },
  };
}
