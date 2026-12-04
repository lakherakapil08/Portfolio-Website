import crypto from 'node:crypto';

interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface HeroMetric {
  id: string;
  value: string;
  label: string;
  context: string;
}

interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
}

interface ProjectItem {
  id: string;
  title: string;
  date: string;
  category: 'Embedded & IoT' | 'Full-Stack' | 'Optical & Comms';
  summary: string;
  details: string;
  technologies: string[];
  imageUrl: string;
  featured: boolean;
}

interface SkillCategory {
  id: string;
  category: string;
  items: string[];
}

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  score: string;
}

interface HackathonItem {
  id: string;
  title: string;
  year: string;
  description: string;
}

interface EventItem {
  id: string;
  title: string;
  date: string;
  description: string;
}

interface UiTextConfig {
  navProjects: string;
  navExperience: string;
  navSkills: string;
  navEducation: string;
  navActivities: string;
  heroPrimaryCta: string;
  projectsKicker: string;
  projectsHeading: string;
  projectsAllLabel: string;
  projectsDetailsLabel: string;
  projectsTechHeading: string;
  experienceKicker: string;
  experienceHeading: string;
  skillsKicker: string;
  skillsHeading: string;
  educationKicker: string;
  educationHeading: string;
  activitiesKicker: string;
  activitiesHeading: string;
  hackathonsSubheading: string;
  eventsSubheading: string;
  extracurricularsSubheading: string;
  languagesLabel: string;
  hobbiesLabel: string;
  downloadResumeLabel: string;
  contactHeading: string;
  contactDescription: string;
}

interface PortfolioData {
  profile: {
    name: string;
    roleKicker: string;
    headline: string;
    summary: string;
    location: string;
    phone: string;
    email: string;
    linkedinUrl: string;
    linkedinLabel: string;
    heroImageUrl: string;
    heroImageCaption: string;
    resumeUrl: string;
    resumeFileName: string;
  };
  uiText: UiTextConfig;
  metrics: HeroMetric[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillCategory[];
  education: EducationItem[];
  hackathons: HackathonItem[];
  events: EventItem[];
  extracurriculars: string[];
  languages: string[];
  hobbies: string[];
}

const GITHUB_OWNER = 'lakherakapil08';
const GITHUB_REPO = 'Portfolio-Website';
const GITHUB_FILE_PATH = 'src/data/defaultPortfolio.ts';
const GITHUB_RESUME_PATH = 'public/Kapil_Lakhera_Resume.pdf';
const GITHUB_BRANCH = 'main';
const MAX_RESUME_BYTES = 3.5 * 1024 * 1024;

function constantTimeEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function sanitizeUrl(url: string, fallback = ''): string {
  const trimmed = typeof url === 'string' ? url.trim() : '';
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function asString(val: unknown, fallback = '', maxLen = 2000): string {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, maxLen);
}

function asStringArray(val: unknown, fallback: string[], maxItems = 40): string[] {
  if (!Array.isArray(val)) return fallback;
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 500))
    .filter(Boolean)
    .slice(0, maxItems);
}

const FALLBACK_UI_TEXT: UiTextConfig = {
  navProjects: 'Projects',
  navExperience: 'Experience',
  navSkills: 'Skills',
  navEducation: 'Education',
  navActivities: 'Activities',
  heroPrimaryCta: 'Inspect Hardware Builds',
  projectsKicker: '01. Experimental Design Bureau',
  projectsHeading: 'Hardware, Telemetry & Network Systems',
  projectsAllLabel: 'All Systems',
  projectsDetailsLabel: 'Telemetry',
  projectsTechHeading: 'Hardware & Systems Stack',
  experienceKicker: '02. Mission Log & Operations',
  experienceHeading: 'STEM Leadership & Lab Operations',
  skillsKicker: '03. Instrumentation & Tooling',
  skillsHeading: 'Embedded, Robotics & Fabrication Stack',
  educationKicker: '04. Academic Dossier',
  educationHeading: 'Engineering & Foundational Studies',
  activitiesKicker: '05. Field Dispatches & Competitions',
  activitiesHeading: 'Hackathons, Summits & Field Notes',
  hackathonsSubheading: 'Hackathons',
  eventsSubheading: 'Events & Workshops',
  extracurricularsSubheading: 'Extracurricular Leadership',
  languagesLabel: 'Languages',
  hobbiesLabel: 'Hobbies & Interests',
  downloadResumeLabel: 'Download Resume',
  contactHeading: 'Establish Communication',
  contactDescription:
    'Open to embedded systems engineering collaborations, ATL/STEM lab consulting, and aerospace-inspired hardware prototyping.'
};

function sanitizePortfolioPayload(input: Record<string, unknown>): PortfolioData {
  const rawProfile = (
    input.profile && typeof input.profile === 'object' ? input.profile : {}
  ) as Record<string, unknown>;
  const rawUiText = (
    input.uiText && typeof input.uiText === 'object' ? input.uiText : {}
  ) as Record<string, unknown>;

  const validCategories = new Set<ProjectItem['category']>([
    'Embedded & IoT',
    'Full-Stack',
    'Optical & Comms'
  ]);

  const uiText: UiTextConfig = {
    navProjects: asString(rawUiText.navProjects, FALLBACK_UI_TEXT.navProjects, 60),
    navExperience: asString(rawUiText.navExperience, FALLBACK_UI_TEXT.navExperience, 60),
    navSkills: asString(rawUiText.navSkills, FALLBACK_UI_TEXT.navSkills, 60),
    navEducation: asString(rawUiText.navEducation, FALLBACK_UI_TEXT.navEducation, 60),
    navActivities: asString(rawUiText.navActivities, FALLBACK_UI_TEXT.navActivities, 60),
    heroPrimaryCta: asString(rawUiText.heroPrimaryCta, FALLBACK_UI_TEXT.heroPrimaryCta, 80),
    projectsKicker: asString(rawUiText.projectsKicker, FALLBACK_UI_TEXT.projectsKicker, 120),
    projectsHeading: asString(rawUiText.projectsHeading, FALLBACK_UI_TEXT.projectsHeading, 160),
    projectsAllLabel: asString(rawUiText.projectsAllLabel, FALLBACK_UI_TEXT.projectsAllLabel, 60),
    projectsDetailsLabel: asString(rawUiText.projectsDetailsLabel, FALLBACK_UI_TEXT.projectsDetailsLabel, 40),
    projectsTechHeading: asString(rawUiText.projectsTechHeading, FALLBACK_UI_TEXT.projectsTechHeading, 100),
    experienceKicker: asString(rawUiText.experienceKicker, FALLBACK_UI_TEXT.experienceKicker, 120),
    experienceHeading: asString(rawUiText.experienceHeading, FALLBACK_UI_TEXT.experienceHeading, 160),
    skillsKicker: asString(rawUiText.skillsKicker, FALLBACK_UI_TEXT.skillsKicker, 120),
    skillsHeading: asString(rawUiText.skillsHeading, FALLBACK_UI_TEXT.skillsHeading, 160),
    educationKicker: asString(rawUiText.educationKicker, FALLBACK_UI_TEXT.educationKicker, 120),
    educationHeading: asString(rawUiText.educationHeading, FALLBACK_UI_TEXT.educationHeading, 160),
    activitiesKicker: asString(rawUiText.activitiesKicker, FALLBACK_UI_TEXT.activitiesKicker, 120),
    activitiesHeading: asString(rawUiText.activitiesHeading, FALLBACK_UI_TEXT.activitiesHeading, 160),
    hackathonsSubheading: asString(rawUiText.hackathonsSubheading, FALLBACK_UI_TEXT.hackathonsSubheading, 100),
    eventsSubheading: asString(rawUiText.eventsSubheading, FALLBACK_UI_TEXT.eventsSubheading, 100),
    extracurricularsSubheading: asString(
      rawUiText.extracurricularsSubheading,
      FALLBACK_UI_TEXT.extracurricularsSubheading,
      100
    ),
    languagesLabel: asString(rawUiText.languagesLabel, FALLBACK_UI_TEXT.languagesLabel, 80),
    hobbiesLabel: asString(rawUiText.hobbiesLabel, FALLBACK_UI_TEXT.hobbiesLabel, 80),
    downloadResumeLabel: asString(rawUiText.downloadResumeLabel, FALLBACK_UI_TEXT.downloadResumeLabel, 60),
    contactHeading: asString(rawUiText.contactHeading, FALLBACK_UI_TEXT.contactHeading, 120),
    contactDescription: asString(rawUiText.contactDescription, FALLBACK_UI_TEXT.contactDescription, 400)
  };

  const metrics: HeroMetric[] = Array.isArray(input.metrics)
    ? input.metrics
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .slice(0, 8)
        .map((m, idx) => ({
          id: asString(m.id, `m-${idx}`, 64),
          value: asString(m.value, '0', 32),
          label: asString(m.label, 'Metric', 120),
          context: asString(m.context, '', 240)
        }))
    : [];

  const experience: ExperienceItem[] = Array.isArray(input.experience)
    ? input.experience
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .slice(0, 20)
        .map((e, idx) => ({
          id: asString(e.id, `exp-${idx}`, 64),
          role: asString(e.role, 'Role', 120),
          organization: asString(e.organization, 'Organization', 160),
          location: asString(e.location, '', 120),
          period: asString(e.period, '', 80),
          highlights: asStringArray(e.highlights, [], 15)
        }))
    : [];

  const projects: ProjectItem[] = Array.isArray(input.projects)
    ? input.projects
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .slice(0, 24)
        .map((p, idx) => {
          const cat = asString(p.category, 'Embedded & IoT', 40) as ProjectItem['category'];
          return {
            id: asString(p.id, `proj-${idx}`, 64),
            title: asString(p.title, 'Project', 160),
            date: asString(p.date, '', 64),
            category: validCategories.has(cat) ? cat : 'Embedded & IoT',
            summary: asString(p.summary, '', 400),
            details: asString(p.details, '', 1500),
            technologies: asStringArray(p.technologies, [], 20),
            imageUrl: sanitizeUrl(asString(p.imageUrl, '', 500), ''),
            featured: Boolean(p.featured)
          };
        })
    : [];

  const skills: SkillCategory[] = Array.isArray(input.skills)
    ? input.skills
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 20)
        .map((s, idx) => ({
          id: asString(s.id, `sk-${idx}`, 64),
          category: asString(s.category, 'Skills', 100),
          items: asStringArray(s.items, [], 30)
        }))
    : [];

  const education: EducationItem[] = Array.isArray(input.education)
    ? input.education
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .slice(0, 12)
        .map((e, idx) => ({
          id: asString(e.id, `edu-${idx}`, 64),
          degree: asString(e.degree, '', 180),
          institution: asString(e.institution, '', 180),
          location: asString(e.location, '', 120),
          period: asString(e.period, '', 80),
          score: asString(e.score, '', 80)
        }))
    : [];

  const hackathons: HackathonItem[] = Array.isArray(input.hackathons)
    ? input.hackathons
        .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
        .slice(0, 20)
        .map((h, idx) => ({
          id: asString(h.id, `hack-${idx}`, 64),
          title: asString(h.title, '', 160),
          year: asString(h.year, '', 40),
          description: asString(h.description, '', 500)
        }))
    : [];

  const events: EventItem[] = Array.isArray(input.events)
    ? input.events
        .filter((ev): ev is Record<string, unknown> => Boolean(ev && typeof ev === 'object'))
        .slice(0, 20)
        .map((ev, idx) => ({
          id: asString(ev.id, `ev-${idx}`, 64),
          title: asString(ev.title, '', 160),
          date: asString(ev.date, '', 60),
          description: asString(ev.description, '', 500)
        }))
    : [];

  return {
    profile: {
      name: asString(rawProfile.name, 'Kapil Lakhera', 120),
      roleKicker: asString(rawProfile.roleKicker, '', 180),
      headline: asString(rawProfile.headline, '', 240),
      summary: asString(rawProfile.summary, '', 1200),
      location: asString(rawProfile.location, '', 120),
      phone: asString(rawProfile.phone, '', 40),
      email: asString(rawProfile.email, '', 160),
      linkedinUrl: sanitizeUrl(asString(rawProfile.linkedinUrl, '', 300), ''),
      linkedinLabel: asString(rawProfile.linkedinLabel, '', 160),
      heroImageUrl: sanitizeUrl(
        asString(rawProfile.heroImageUrl, '/src/assets/images/hero_ussr_space_bench_1795768743420.jpg', 400),
        '/src/assets/images/hero_ussr_space_bench_1795768743420.jpg'
      ),
      heroImageCaption: asString(rawProfile.heroImageCaption, '', 240),
      resumeUrl: sanitizeUrl(asString(rawProfile.resumeUrl, '', 400), ''),
      resumeFileName: asString(rawProfile.resumeFileName, 'Kapil_Lakhera_Resume.pdf', 160)
    },
    uiText,
    metrics,
    experience,
    projects,
    skills,
    education,
    hackathons,
    events,
    extracurriculars: asStringArray(input.extracurriculars, [], 20),
    languages: asStringArray(input.languages, [], 15),
    hobbies: asStringArray(input.hobbies, [], 20)
  };
}

function buildDefaultPortfolioSource(data: PortfolioData): string {
  const uiTextJson = JSON.stringify(data.uiText, null, 2);
  const portfolioJson = JSON.stringify(data, null, 2);

  return `export interface HeroMetric {
  id: string;
  value: string;
  label: string;
  context: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  date: string;
  category: 'Embedded & IoT' | 'Full-Stack' | 'Optical & Comms';
  summary: string;
  details: string;
  technologies: string[];
  imageUrl: string;
  featured: boolean;
}

export interface SkillCategory {
  id: string;
  category: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  score: string;
}

export interface HackathonItem {
  id: string;
  title: string;
  year: string;
  description: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  description: string;
}

export interface UiTextConfig {
  navProjects: string;
  navExperience: string;
  navSkills: string;
  navEducation: string;
  navActivities: string;
  heroPrimaryCta: string;
  projectsKicker: string;
  projectsHeading: string;
  projectsAllLabel: string;
  projectsDetailsLabel: string;
  projectsTechHeading: string;
  experienceKicker: string;
  experienceHeading: string;
  skillsKicker: string;
  skillsHeading: string;
  educationKicker: string;
  educationHeading: string;
  activitiesKicker: string;
  activitiesHeading: string;
  hackathonsSubheading: string;
  eventsSubheading: string;
  extracurricularsSubheading: string;
  languagesLabel: string;
  hobbiesLabel: string;
  downloadResumeLabel: string;
  contactHeading: string;
  contactDescription: string;
}

export interface PortfolioData {
  profile: {
    name: string;
    roleKicker: string;
    headline: string;
    summary: string;
    location: string;
    phone: string;
    email: string;
    linkedinUrl: string;
    linkedinLabel: string;
    heroImageUrl: string;
    heroImageCaption: string;
    resumeUrl: string;
    resumeFileName: string;
  };
  uiText: UiTextConfig;
  metrics: HeroMetric[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillCategory[];
  education: EducationItem[];
  hackathons: HackathonItem[];
  events: EventItem[];
  extracurriculars: string[];
  languages: string[];
  hobbies: string[];
}

export const DEFAULT_UI_TEXT: UiTextConfig = ${uiTextJson};

export const DEFAULT_PORTFOLIO: PortfolioData = ${portfolioJson};

export function sanitizeUrl(url: string, fallback = ''): string {
  const trimmed = typeof url === 'string' ? url.trim() : '';
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function asString(val: unknown, fallback = '', maxLen = 2000): string {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, maxLen);
}

function asStringArray(val: unknown, fallback: string[], maxItems = 40): string[] {
  if (!Array.isArray(val)) return fallback;
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 500))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function sanitizePortfolio(input: unknown): PortfolioData {
  if (!input || typeof input !== 'object') {
    return structuredClone(DEFAULT_PORTFOLIO);
  }
  const raw = input as Record<string, unknown>;
  const rawProfile = (raw.profile && typeof raw.profile === 'object' ? raw.profile : {}) as Record<string, unknown>;
  const rawUiText = (raw.uiText && typeof raw.uiText === 'object' ? raw.uiText : {}) as Record<string, unknown>;

  const validCategories = new Set<ProjectItem['category']>(['Embedded & IoT', 'Full-Stack', 'Optical & Comms']);

  const uiText: UiTextConfig = {
    navProjects: asString(rawUiText.navProjects, DEFAULT_UI_TEXT.navProjects, 60),
    navExperience: asString(rawUiText.navExperience, DEFAULT_UI_TEXT.navExperience, 60),
    navSkills: asString(rawUiText.navSkills, DEFAULT_UI_TEXT.navSkills, 60),
    navEducation: asString(rawUiText.navEducation, DEFAULT_UI_TEXT.navEducation, 60),
    navActivities: asString(rawUiText.navActivities, DEFAULT_UI_TEXT.navActivities, 60),
    heroPrimaryCta: asString(rawUiText.heroPrimaryCta, DEFAULT_UI_TEXT.heroPrimaryCta, 80),
    projectsKicker: asString(rawUiText.projectsKicker, DEFAULT_UI_TEXT.projectsKicker, 120),
    projectsHeading: asString(rawUiText.projectsHeading, DEFAULT_UI_TEXT.projectsHeading, 160),
    projectsAllLabel: asString(rawUiText.projectsAllLabel, DEFAULT_UI_TEXT.projectsAllLabel, 60),
    projectsDetailsLabel: asString(rawUiText.projectsDetailsLabel, DEFAULT_UI_TEXT.projectsDetailsLabel, 40),
    projectsTechHeading: asString(rawUiText.projectsTechHeading, DEFAULT_UI_TEXT.projectsTechHeading, 100),
    experienceKicker: asString(rawUiText.experienceKicker, DEFAULT_UI_TEXT.experienceKicker, 120),
    experienceHeading: asString(rawUiText.experienceHeading, DEFAULT_UI_TEXT.experienceHeading, 160),
    skillsKicker: asString(rawUiText.skillsKicker, DEFAULT_UI_TEXT.skillsKicker, 120),
    skillsHeading: asString(rawUiText.skillsHeading, DEFAULT_UI_TEXT.skillsHeading, 160),
    educationKicker: asString(rawUiText.educationKicker, DEFAULT_UI_TEXT.educationKicker, 120),
    educationHeading: asString(rawUiText.educationHeading, DEFAULT_UI_TEXT.educationHeading, 160),
    activitiesKicker: asString(rawUiText.activitiesKicker, DEFAULT_UI_TEXT.activitiesKicker, 120),
    activitiesHeading: asString(rawUiText.activitiesHeading, DEFAULT_UI_TEXT.activitiesHeading, 160),
    hackathonsSubheading: asString(rawUiText.hackathonsSubheading, DEFAULT_UI_TEXT.hackathonsSubheading, 100),
    eventsSubheading: asString(rawUiText.eventsSubheading, DEFAULT_UI_TEXT.eventsSubheading, 100),
    extracurricularsSubheading: asString(rawUiText.extracurricularsSubheading, DEFAULT_UI_TEXT.extracurricularsSubheading, 100),
    languagesLabel: asString(rawUiText.languagesLabel, DEFAULT_UI_TEXT.languagesLabel, 80),
    hobbiesLabel: asString(rawUiText.hobbiesLabel, DEFAULT_UI_TEXT.hobbiesLabel, 80),
    downloadResumeLabel: asString(rawUiText.downloadResumeLabel, DEFAULT_UI_TEXT.downloadResumeLabel, 60),
    contactHeading: asString(rawUiText.contactHeading, DEFAULT_UI_TEXT.contactHeading, 120),
    contactDescription: asString(rawUiText.contactDescription, DEFAULT_UI_TEXT.contactDescription, 400)
  };

  const metrics: HeroMetric[] = Array.isArray(raw.metrics)
    ? raw.metrics
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .slice(0, 8)
        .map((m, idx) => ({
          id: asString(m.id, \`m-\${idx}\`, 64),
          value: asString(m.value, '0', 32),
          label: asString(m.label, 'Metric', 120),
          context: asString(m.context, '', 240)
        }))
    : structuredClone(DEFAULT_PORTFOLIO.metrics);

  const experience: ExperienceItem[] = Array.isArray(raw.experience)
    ? raw.experience
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .slice(0, 20)
        .map((e, idx) => ({
          id: asString(e.id, \`exp-\${idx}\`, 64),
          role: asString(e.role, 'Role', 120),
          organization: asString(e.organization, 'Organization', 160),
          location: asString(e.location, '', 120),
          period: asString(e.period, '', 80),
          highlights: asStringArray(e.highlights, [], 15)
        }))
    : structuredClone(DEFAULT_PORTFOLIO.experience);

  const projects: ProjectItem[] = Array.isArray(raw.projects)
    ? raw.projects
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .slice(0, 24)
        .map((p, idx) => {
          const cat = asString(p.category, 'Embedded & IoT', 40) as ProjectItem['category'];
          return {
            id: asString(p.id, \`proj-\${idx}\`, 64),
            title: asString(p.title, 'Project', 160),
            date: asString(p.date, '', 64),
            category: validCategories.has(cat) ? cat : 'Embedded & IoT',
            summary: asString(p.summary, '', 400),
            details: asString(p.details, '', 1500),
            technologies: asStringArray(p.technologies, [], 20),
            imageUrl: sanitizeUrl(asString(p.imageUrl, '', 500), ''),
            featured: Boolean(p.featured)
          };
        })
    : structuredClone(DEFAULT_PORTFOLIO.projects);

  const skills: SkillCategory[] = Array.isArray(raw.skills)
    ? raw.skills
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 20)
        .map((s, idx) => ({
          id: asString(s.id, \`sk-\${idx}\`, 64),
          category: asString(s.category, 'Skills', 100),
          items: asStringArray(s.items, [], 30)
        }))
    : structuredClone(DEFAULT_PORTFOLIO.skills);

  const education: EducationItem[] = Array.isArray(raw.education)
    ? raw.education
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .slice(0, 12)
        .map((e, idx) => ({
          id: asString(e.id, \`edu-\${idx}\`, 64),
          degree: asString(e.degree, '', 180),
          institution: asString(e.institution, '', 180),
          location: asString(e.location, '', 120),
          period: asString(e.period, '', 80),
          score: asString(e.score, '', 80)
        }))
    : structuredClone(DEFAULT_PORTFOLIO.education);

  const hackathons: HackathonItem[] = Array.isArray(raw.hackathons)
    ? raw.hackathons
        .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
        .slice(0, 20)
        .map((h, idx) => ({
          id: asString(h.id, \`hack-\${idx}\`, 64),
          title: asString(h.title, '', 160),
          year: asString(h.year, '', 40),
          description: asString(h.description, '', 500)
        }))
    : structuredClone(DEFAULT_PORTFOLIO.hackathons);

  const events: EventItem[] = Array.isArray(raw.events)
    ? raw.events
        .filter((ev): ev is Record<string, unknown> => Boolean(ev && typeof ev === 'object'))
        .slice(0, 20)
        .map((ev, idx) => ({
          id: asString(ev.id, \`ev-\${idx}\`, 64),
          title: asString(ev.title, '', 160),
          date: asString(ev.date, '', 60),
          description: asString(ev.description, '', 500)
        }))
    : structuredClone(DEFAULT_PORTFOLIO.events);

  return {
    profile: {
      name: asString(rawProfile.name, DEFAULT_PORTFOLIO.profile.name, 120),
      roleKicker: asString(rawProfile.roleKicker, DEFAULT_PORTFOLIO.profile.roleKicker, 180),
      headline: asString(rawProfile.headline, DEFAULT_PORTFOLIO.profile.headline, 240),
      summary: asString(rawProfile.summary, DEFAULT_PORTFOLIO.profile.summary, 1200),
      location: asString(rawProfile.location, DEFAULT_PORTFOLIO.profile.location, 120),
      phone: asString(rawProfile.phone, DEFAULT_PORTFOLIO.profile.phone, 40),
      email: asString(rawProfile.email, DEFAULT_PORTFOLIO.profile.email, 160),
      linkedinUrl: sanitizeUrl(
        asString(rawProfile.linkedinUrl, DEFAULT_PORTFOLIO.profile.linkedinUrl, 300),
        DEFAULT_PORTFOLIO.profile.linkedinUrl
      ),
      linkedinLabel: asString(rawProfile.linkedinLabel, DEFAULT_PORTFOLIO.profile.linkedinLabel, 160),
      heroImageUrl: sanitizeUrl(
        asString(rawProfile.heroImageUrl, DEFAULT_PORTFOLIO.profile.heroImageUrl, 400),
        DEFAULT_PORTFOLIO.profile.heroImageUrl
      ),
      heroImageCaption: asString(rawProfile.heroImageCaption, DEFAULT_PORTFOLIO.profile.heroImageCaption, 240),
      resumeUrl: sanitizeUrl(
        asString(rawProfile.resumeUrl, DEFAULT_PORTFOLIO.profile.resumeUrl, 400),
        ''
      ),
      resumeFileName: asString(rawProfile.resumeFileName, DEFAULT_PORTFOLIO.profile.resumeFileName, 160)
    },
    uiText,
    metrics,
    experience,
    projects,
    skills,
    education,
    hackathons,
    events,
    extracurriculars: asStringArray(raw.extracurriculars, DEFAULT_PORTFOLIO.extracurriculars, 20),
    languages: asStringArray(raw.languages, DEFAULT_PORTFOLIO.languages, 15),
    hobbies: asStringArray(raw.hobbies, DEFAULT_PORTFOLIO.hobbies, 20)
  };
}
`;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  let body: Record<string, unknown>;
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }
      body = parsed as Record<string, unknown>;
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    body = req.body as Record<string, unknown>;
  } else {
    res.status(400).json({ error: 'Invalid request payload.' });
    return;
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length === 0) {
    res.status(500).json({ error: 'ADMIN_PASSWORD environment variable is not configured on Vercel.' });
    return;
  }

  const providedPassword = typeof body.password === 'string' ? body.password : '';
  if (!providedPassword || !constantTimeEqual(providedPassword, adminPassword)) {
    res.status(401).json({ error: 'Unauthorized: incorrect admin password.' });
    return;
  }

  const githubToken = (process.env.GITHUB_TOKEN || '').trim();
  if (!githubToken) {
    res.status(500).json({ error: 'GITHUB_TOKEN environment variable is not configured on Vercel.' });
    return;
  }

  const rawPortfolio = body.portfolioData;
  if (!rawPortfolio || typeof rawPortfolio !== 'object' || Array.isArray(rawPortfolio)) {
    res.status(400).json({ error: 'portfolioData object is required.' });
    return;
  }

  const sanitized = sanitizePortfolioPayload(rawPortfolio as Record<string, unknown>);

  const githubHeaders = {
    Authorization: `Bearer ${githubToken}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-workbench-updater'
  };

  const commitFileToGithub = async (
    repoPath: string,
    base64Content: string,
    commitMessage: string
  ): Promise<{ ok: true; commitSha: string } | { ok: false; status: number; error: string }> => {
    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${repoPath}`;
    let existingSha: string | undefined;

    const getRes = await fetch(`${url}?ref=${GITHUB_BRANCH}`, {
      method: 'GET',
      headers: githubHeaders
    });

    if (getRes.ok) {
      const fileMeta = (await getRes.json()) as { sha?: string };
      if (typeof fileMeta.sha === 'string' && fileMeta.sha) {
        existingSha = fileMeta.sha;
      }
    } else if (getRes.status !== 404) {
      const errDetail = (await getRes.json().catch(() => ({}))) as { message?: string };
      return {
        ok: false,
        status: 502,
        error: `GitHub lookup failed (${getRes.status})${errDetail.message ? `: ${errDetail.message}` : '.'}`
      };
    }

    const putRes = await fetch(url, {
      method: 'PUT',
      headers: {
        ...githubHeaders,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: commitMessage,
        content: base64Content,
        branch: GITHUB_BRANCH,
        ...(existingSha ? { sha: existingSha } : {})
      })
    });

    if (!putRes.ok) {
      const errDetail = (await putRes.json().catch(() => ({}))) as { message?: string };
      return {
        ok: false,
        status: putRes.status === 409 ? 409 : 502,
        error:
          putRes.status === 409
            ? 'GitHub file changed concurrently. Reload the page and save again.'
            : `GitHub commit failed (${putRes.status})${errDetail.message ? `: ${errDetail.message}` : '.'}`
      };
    }

    const putJson = (await putRes.json()) as { commit?: { sha?: string } };
    return { ok: true, commitSha: putJson.commit?.sha || '' };
  };

  try {
    // Optional PDF resume upload
    if (body.resumeFile !== undefined && body.resumeFile !== null) {
      if (typeof body.resumeFile !== 'object' || Array.isArray(body.resumeFile)) {
        res.status(400).json({ error: 'Invalid resumeFile payload.' });
        return;
      }
      const rf = body.resumeFile as Record<string, unknown>;
      const rawBase64 = typeof rf.contentBase64 === 'string' ? rf.contentBase64.trim() : '';
      const rawName = typeof rf.fileName === 'string' ? rf.fileName.trim() : 'Kapil_Lakhera_Resume.pdf';

      if (!rawBase64) {
        res.status(400).json({ error: 'Uploaded resume file content is empty.' });
        return;
      }

      const decoded = Buffer.from(rawBase64, 'base64');
      if (decoded.length === 0 || decoded.length > MAX_RESUME_BYTES) {
        res.status(400).json({ error: 'Resume PDF must be non-empty and under 3.5 MB.' });
        return;
      }
      if (decoded.subarray(0, 5).toString('ascii') !== '%PDF-') {
        res.status(400).json({ error: 'Only valid PDF documents are supported for resume upload.' });
        return;
      }

      const safeDisplayName = rawName.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '');
      const normalizedFileName = safeDisplayName.toLowerCase().endsWith('.pdf')
        ? safeDisplayName.slice(0, 120)
        : `${safeDisplayName.slice(0, 115) || 'Kapil_Lakhera_Resume'}.pdf`;

      const pdfResult = await commitFileToGithub(
        GITHUB_RESUME_PATH,
        decoded.toString('base64'),
        'chore: upload updated resume PDF from hidden workbench'
      );
      if (!pdfResult.ok) {
        res.status(pdfResult.status).json({ error: pdfResult.error });
        return;
      }

      sanitized.profile.resumeUrl = '/Kapil_Lakhera_Resume.pdf';
      sanitized.profile.resumeFileName = normalizedFileName;
    }

    const updatedSource = buildDefaultPortfolioSource(sanitized);
    const dataResult = await commitFileToGithub(
      GITHUB_FILE_PATH,
      Buffer.from(updatedSource, 'utf8').toString('base64'),
      'chore: update portfolio data from hidden workbench'
    );
    if (!dataResult.ok) {
      res.status(dataResult.status).json({ error: dataResult.error });
      return;
    }

    res.status(200).json({
      ok: true,
      commitSha: dataResult.commitSha,
      portfolioData: sanitized,
      message: 'Saved to GitHub! Live site will update in ~30 seconds.'
    });
  } catch {
    res.status(502).json({ error: 'Failed to communicate with GitHub API.' });
  }
}
