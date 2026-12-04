export interface HeroMetric {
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

export const DEFAULT_UI_TEXT: UiTextConfig = {
  "navProjects": "Projects",
  "navExperience": "Experience",
  "navSkills": "Skills",
  "navEducation": "Education",
  "navActivities": "Activities",
  "heroPrimaryCta": "Inspect Hardware Builds",
  "projectsKicker": "01. Experimental Design Bureau",
  "projectsHeading": "Hardware, Telemetry & Network Systems",
  "projectsAllLabel": "All Systems",
  "projectsDetailsLabel": "Telemetry",
  "projectsTechHeading": "Hardware & Systems Stack",
  "experienceKicker": "02. Mission Log & Operations",
  "experienceHeading": "STEM Leadership & Lab Operations",
  "skillsKicker": "03. Capabilities & Tooling",
  "skillsHeading": "Technical & Program Stack",
  "educationKicker": "04. Academic Dossier",
  "educationHeading": "Engineering & Foundational Studies",
  "activitiesKicker": "05. Field Dispatches & Competitions",
  "activitiesHeading": "Hackathons, Summits & Field Notes",
  "hackathonsSubheading": "Hackathons",
  "eventsSubheading": "Events & Workshops",
  "extracurricularsSubheading": "Extracurricular Leadership",
  "languagesLabel": "Languages",
  "hobbiesLabel": "Hobbies & Interests",
  "downloadResumeLabel": "Resume",
  "contactHeading": "Establish Communication",
  "contactDescription": "Open to embedded systems engineering collaborations, ATL/STEM lab consulting, and aerospace-inspired hardware prototyping."
};

export const DEFAULT_PORTFOLIO: PortfolioData = {
  "profile": {
    "name": "Kapil Lakhera",
    "roleKicker": "Electronics & Communication Engineer · New Delhi, India · STEM & Embedded Systems",
    "headline": "Embedded Systems and STEM ",
    "summary": "Electronics and Communication Engineering graduate inspired by classic Soviet space-race instrumentation and rugged field hardware. Currently serving as Senior Officer at Learning Links Foundation, overseeing Atal Tinkering Labs across Delhi NCR schools.",
    "location": "New Delhi, India",
    "phone": "+91 9575253691",
    "email": "lakherakapil27@gmail.com",
    "linkedinUrl": "https://www.linkedin.com/in/lakherakapil08/",
    "linkedinLabel": "linkedin.com/in/lakherakapil08/",
    "heroImageUrl": "/src/assets/images/hero_ussr_space_bench_1795768743420.jpg",
    "heroImageCaption": "Aerospace-inspired electronics bench — analog telemetry dials, Lunokhod rover, oscilloscope, and ESP32",
    "resumeUrl": "/Kapil_Lakhera_Resume.pdf",
    "resumeFileName": "resume.inc_3_.pdf"
  },
  "uiText": {
    "navProjects": "Projects",
    "navExperience": "Experience",
    "navSkills": "Skills",
    "navEducation": "Education",
    "navActivities": "Activities",
    "heroPrimaryCta": "Inspect Hardware Builds",
    "projectsKicker": "01. Experimental Design Bureau",
    "projectsHeading": "Hardware, Telemetry & Network Systems",
    "projectsAllLabel": "All Systems",
    "projectsDetailsLabel": "Telemetry",
    "projectsTechHeading": "Hardware & Systems Stack",
    "experienceKicker": "02. Mission Log & Operations",
    "experienceHeading": "STEM Leadership & Lab Operations",
    "skillsKicker": "03. Capabilities & Tooling",
    "skillsHeading": "Technical & Program Stack",
    "educationKicker": "04. Academic Dossier",
    "educationHeading": "Engineering & Foundational Studies",
    "activitiesKicker": "05. Field Dispatches & Competitions",
    "activitiesHeading": "Hackathons, Summits & Field Notes",
    "hackathonsSubheading": "Hackathons",
    "eventsSubheading": "Events & Workshops",
    "extracurricularsSubheading": "Extracurricular Leadership",
    "languagesLabel": "Languages",
    "hobbiesLabel": "Hobbies & Interests",
    "downloadResumeLabel": "Resume",
    "contactHeading": "Establish Communication",
    "contactDescription": "Open to embedded systems engineering collaborations, ATL/STEM lab consulting, and aerospace-inspired hardware prototyping."
  },
  "metrics": [
    {
      "id": "m1",
      "value": "12+",
      "label": "Tinkering Labs Delivered",
      "context": "Government & CSR schools across MP, Odisha & Delhi NCR"
    },
    {
      "id": "m2",
      "value": "150+",
      "label": "Students Trained",
      "context": "Arduino, robotics, drones, 3D printing & electronics"
    },
    {
      "id": "m3",
      "value": "25+",
      "label": "Teachers Enabled",
      "context": "Integrating experiential STEM tools into classrooms"
    },
    {
      "id": "m4",
      "value": "20+",
      "label": "STEM Prototypes Mentored",
      "context": "Sensors, embedded controllers & real-world builds"
    }
  ],
  "experience": [
    {
      "id": "exp-llf",
      "role": "Senior Officer",
      "organization": "Learning Links Foundation",
      "location": "Delhi NCR",
      "period": "Sept 2026 – Present",
      "highlights": [
        "Overseeing and managing Atal Tinkering Labs in Delhi NCR schools under CSR initiatives.",
        "Training school students for STEM challenges, innovation activities, competitions, and Olympiads.",
        "Managing and maintaining ATL lab resources, electronics inventories, and 3D printing equipment.",
        "Enabling teachers to integrate STEM tools and experiential learning into regular coursework.",
        "Mentoring students to identify real-world community challenges and build practical hardware solutions."
      ]
    },
    {
      "id": "exp-stem",
      "role": "Tinker Program Associate",
      "organization": "STEM Learning Pvt Ltd",
      "location": "Madhya Pradesh & Odisha",
      "period": "Dec 2025 – Aug 2026",
      "highlights": [
        "Delivered structured STEM education across 12+ Government school Tinkering Labs in Madhya Pradesh and Odisha under CSR initiatives.",
        "Trained 150+ students and 25+ teachers in Arduino, robotics, drones, 3D printing, Scratch, PictoBlox, MIT App Inventor, and electronics.",
        "Mentored students in building 20+ functional STEM projects using Arduino, sensors, robotics kits, and embedded systems.",
        "Designed exploratory STEM activities and project ideas to strengthen practical engineering intuition.",
        "Delivered extracurricular sessions in 6+ schools covering Financial Literacy, Money Management, Arduino, ESP32, and electronics fundamentals."
      ]
    }
  ],
  "projects": [
    {
      "id": "proj-locallink",
      "title": "LocalLink — Local Network Communication Platform",
      "date": "Aug 2026",
      "category": "Full-Stack",
      "summary": "Client-server organizational messaging platform operating over a Wi-Fi Local Area Network with zero dependency on public internet.",
      "details": "Engineered a resilient client-server communication platform enabling real-time organizational messaging over a Wi-Fi-based Local Area Network without relying on public internet connectivity. Implemented employee authentication, WebSocket-based global chat, persistent SQLite message history, live online/offline presence, automatic reconnection handling, and multi-device communication.",
      "technologies": [
        "React",
        "Vite",
        "Python",
        "FastAPI",
        "WebSockets",
        "SQLite",
        "SQLAlchemy",
        "REST APIs"
      ],
      "imageUrl": "/src/assets/images/project_locallink_network_1795586802039.jpg",
      "featured": true
    },
    {
      "id": "proj-cartographer",
      "title": "Autonomous Cartographer Robot (ESP32 + ToF LiDAR)",
      "date": "Mar 2026",
      "category": "Embedded & IoT",
      "summary": "ESP32-driven autonomous mapping rover performing real-time spatial sweeps using a servo-mounted Time-of-Flight LiDAR sensor.",
      "details": "Designed and assembled an ESP32-based mobile robot executing real-time environmental mapping via a Time-of-Flight optical LiDAR sensor mounted on a scanning servo turret. Integrated closed-loop DC motor control, regulated dual-rail power delivery, and live 2D spatial visualization of obstacle contours.",
      "technologies": [
        "ESP32",
        "ToF LiDAR",
        "Servo Motor",
        "DC Motors",
        "Power Regulation"
      ],
      "imageUrl": "/src/assets/images/project_cartographer_rover_1795586801812.jpg",
      "featured": true
    },
    {
      "id": "proj-weather",
      "title": "IoT Based Weather Monitoring System",
      "date": "May 2026",
      "category": "Embedded & IoT",
      "summary": "Connected environmental telemetry station streaming temperature, humidity, and barometric pressure to local LCD and Adafruit IO.",
      "details": "Built an ESP32-powered telemetry unit combining DHT22 thermal/humidity sensing with a BMP280 barometric pressure sensor. Engineered dual-output telemetry displaying live calibrated readings on an onboard LCD module while publishing continuous cloud feeds to an Adafruit IO dashboard.",
      "technologies": [
        "ESP32",
        "DHT22",
        "BMP280",
        "LCD",
        "Adafruit IO"
      ],
      "imageUrl": "/src/assets/images/project_weather_iot_1795586800453.jpg",
      "featured": false
    },
    {
      "id": "proj-lifi",
      "title": "Li-Fi Data Communication using Laser",
      "date": "Nov 2025",
      "category": "Optical & Comms",
      "summary": "Optical wireless link transmitting binary data across a 10-meter path using an Arduino Uno laser transmitter and LM358 receiver.",
      "details": "Developed a laser-based Light Fidelity (Li-Fi) optical communication system using an Arduino UNO to modulate binary data over a 10-meter line-of-sight beam. Engineered the analog receiver front-end with a photodiode and LM358 operational amplifier stage for crisp signal thresholding and reliable bit recovery.",
      "technologies": [
        "Arduino UNO",
        "Laser Module",
        "Photodiode",
        "LM358"
      ],
      "imageUrl": "/src/assets/images/project_lifi_laser_1795586801663.jpg",
      "featured": false
    }
  ],
  "skills": [
    {
      "id": "sk-embedded",
      "category": "Embedded Systems & Protocols",
      "items": [
        "Circuit Design & Prototyping",
        "Communication Protocols (UART / I2C / SPI)",
        "IoT Systems & Architecture",
        "Embedded Logic & System Integration"
      ]
    },
    {
      "id": "sk-prog",
      "category": "Microcontrollers & Hardware",
      "items": [
        "STM32 Series",
        "ESP32 / ESP32-C3 / ESP8266",
        "Arduino (Uno / Nano / Mega)",
        "Raspberry Pi 5 (SBC)",
        "Hardware Debugging"
      ]
    },
    {
      "id": "sk-elec",
      "category": " Software, IDEs & Simulation",
      "items": [
        "STM32CubeIDE",
        "Arduino IDE",
        "ESP-IDF / ESP IDE",
        "Wokwi Simulator",
        "Proteus / KiCad"
      ]
    },
    {
      "id": "sk-robo",
      "category": " 3D Printing & CAD Modelling",
      "items": [
        "Autodesk Fusion 360 & Tinkercad",
        "UltiMaker Cura & Bambu Studio",
        "Bambu Lab A1 Mini",
        "Creality Ender-3 S1 Pro & V1",
        "Troubleshooting"
      ]
    },
    {
      "id": "sk-3d",
      "category": "Corporate Social Responsibility",
      "items": [
        "CSR Program Implementation",
        "ATL & STEM Lab Management",
        "Stakeholder & Client Coordination",
        "Curriculum Delivery",
        "Impact Tracking & Reporting"
      ]
    }
  ],
  "education": [
    {
      "id": "edu-btech",
      "degree": "B.Tech in Electronics and Communication Engineering",
      "institution": "Baderia Global Institute of Engineering and Management",
      "location": "Jabalpur, M.P.",
      "period": "2022 – June 2026",
      "score": "CGPA: 7.57"
    },
    {
      "id": "edu-12",
      "degree": "Higher Secondary Education (12th · CBSE)",
      "institution": "St. Augustine Sr. Sec. School, Sagra",
      "location": "Jabalpur, M.P.",
      "period": "2022",
      "score": "Maths-Science · 69.7%"
    },
    {
      "id": "edu-10",
      "degree": "Senior Secondary Education (10th · CBSE)",
      "institution": "St. Augustine Sr. Sec. School, Sagra",
      "location": "Jabalpur, M.P.",
      "period": "2020",
      "score": "Maths-Science · 85.6%"
    }
  ],
  "hackathons": [
    {
      "id": "hack-sih23",
      "title": "Smart India Hackathon",
      "year": "2023",
      "description": "Selected at internal institute level for hardware prototype solution."
    },
    {
      "id": "hack-iiitdm",
      "title": "IIITDM Jabalpur Hackathon",
      "year": "March 2025",
      "description": "Engineered an embedded circuit design solution under timed evaluation."
    },
    {
      "id": "hack-kgp",
      "title": "IIT Kharagpur CaseForge Hackathon",
      "year": "Sept 2025",
      "description": "Implemented a microcontroller-based hardware solution for real-world deployment."
    },
    {
      "id": "hack-sih25",
      "title": "Smart India Hackathon",
      "year": "2025",
      "description": "Participated in national hardware innovation problem statement."
    }
  ],
  "events": [
    {
      "id": "ev-gds",
      "title": "Google Developer Summit, Bhopal",
      "date": "August 2025",
      "description": "Explored developer tooling, cloud architecture, and AI workflows."
    },
    {
      "id": "ev-ges",
      "title": "IIT Kharagpur Global Entrepreneurship Summit (GES)",
      "date": "February 2025",
      "description": "Engaged with hardware founders, deep-tech builders, and startup mentors."
    },
    {
      "id": "ev-semi",
      "title": "India's Semiconductor Ecosystem Workshop",
      "date": "2024",
      "description": "Studied chip fabrication pipelines, supply chain challenges, and national policy."
    }
  ],
  "extracurriculars": [
    "Led marketing campaigns for the college coding community as Marketing Head.",
    "Conducted Summercamp sessions on Finance, Money Management, and Financial Literacy.",
    "Coordinated and operated a game stall during the college annual fest from setup through live operations."
  ],
  "languages": [
    "Hindi",
    "English"
  ],
  "hobbies": [
    "Solo travelling and visiting new places",
    "Recording journeys",
    "Exploring historic places"
  ]
};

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
          id: asString(m.id, `m-${idx}`, 64),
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
          id: asString(e.id, `exp-${idx}`, 64),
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
    : structuredClone(DEFAULT_PORTFOLIO.projects);

  const skills: SkillCategory[] = Array.isArray(raw.skills)
    ? raw.skills
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 20)
        .map((s, idx) => ({
          id: asString(s.id, `sk-${idx}`, 64),
          category: asString(s.category, 'Skills', 100),
          items: asStringArray(s.items, [], 30)
        }))
    : structuredClone(DEFAULT_PORTFOLIO.skills);

  const education: EducationItem[] = Array.isArray(raw.education)
    ? raw.education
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
    : structuredClone(DEFAULT_PORTFOLIO.education);

  const hackathons: HackathonItem[] = Array.isArray(raw.hackathons)
    ? raw.hackathons
        .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
        .slice(0, 20)
        .map((h, idx) => ({
          id: asString(h.id, `hack-${idx}`, 64),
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
          id: asString(ev.id, `ev-${idx}`, 64),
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
