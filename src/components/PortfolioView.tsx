import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, X } from 'lucide-react';
import type { PortfolioData, ProjectItem } from '../data/defaultPortfolio';
import { sanitizeUrl } from '../data/defaultPortfolio';
import { ResilientImage } from './ResilientImage';

interface PortfolioViewProps {
  data: PortfolioData;
}

type ProjectFilter = 'All' | 'Embedded & IoT' | 'Full-Stack' | 'Optical & Comms';

function TricolorOrbitalDivider() {
  return (
    <div className="w-full" aria-hidden="true">
      <div className="h-[3px] bg-white border-t border-[#CBD5E1]" />
      <div className="h-[3px] bg-[#0039A6]" />
      <div className="h-[3px] bg-[#D52B1E]" />
    </div>
  );
}

function SputnikOrbitalMotif() {
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-40 sm:w-48 h-auto shrink-0 select-none"
      aria-hidden="true"
    >
      {/* Elliptical orbital trajectory */}
      <ellipse
        cx="110"
        cy="70"
        rx="96"
        ry="34"
        transform="rotate(-14 110 70)"
        stroke="#0039A6"
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <ellipse
        cx="110"
        cy="70"
        rx="74"
        ry="24"
        transform="rotate(10 110 70)"
        stroke="#D52B1E"
        strokeWidth="1.25"
        opacity="0.7"
      />
      {/* Orbital beacon markers */}
      <circle cx="24" cy="90" r="3.5" fill="#D52B1E" />
      <circle cx="195" cy="48" r="3" fill="#0039A6" />

      {/* Four swept Sputnik-1 antennas */}
      <line x1="100" y1="62" x2="36" y2="26" stroke="#0039A6" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="98" y1="74" x2="30" y2="56" stroke="#0039A6" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="104" y1="81" x2="46" y2="112" stroke="#D52B1E" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="118" y1="80" x2="72" y2="122" stroke="#0039A6" strokeWidth="1.75" strokeLinecap="round" />

      {/* Satellite pressurized sphere & equatorial seam */}
      <circle cx="110" cy="70" r="18" fill="#FFFFFF" stroke="#0039A6" strokeWidth="2" />
      <path d="M92 70H128" stroke="#D52B1E" strokeWidth="1.75" />
      <circle cx="110" cy="70" r="4.5" fill="#D52B1E" />
    </svg>
  );
}

export function PortfolioView({ data }: PortfolioViewProps) {
  const [filter, setFilter] = useState<ProjectFilter>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const ui = data.uiText;

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const filteredProjects =
    filter === 'All' ? data.projects : data.projects.filter((p) => p.category === filter);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const linkedinHref = sanitizeUrl(data.profile.linkedinUrl, 'https://www.linkedin.com');

  return (
    <main className="w-full">
      {/* Hero Split — Archival Parchment + Blueprint Grid + Sputnik Motif */}
      <section className="blueprint-grid">
        <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-12 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <p className="telemetry-stamp">
                    <span className="text-[#D52B1E]" aria-hidden="true">★</span>
                    <span>{data.profile.roleKicker}</span>
                  </p>
                  <SputnikOrbitalMotif />
                </div>

                <h1
                  className="dossier-heading text-[#0039A6] leading-[1.08] mb-6"
                  style={{ fontSize: 'clamp(2rem, 3.6vw, 3.35rem)', textWrap: 'balance' }}
                >
                  {data.profile.headline}
                </h1>
                <p className="text-base sm:text-[17px] leading-[1.65] text-[#1E293B] max-w-[62ch] mb-8">
                  {data.profile.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] border-[1.5px] border-[#0039A6] bg-[#0039A6] text-white font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#002D85] hover:shadow-[4px_4px_0px_#D52B1E] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0039A6]"
                >
                  {ui.heroPrimaryCta}
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border-[1.5px] border-[#0039A6] bg-white text-[#D52B1E] font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#D52B1E] hover:text-white hover:shadow-[4px_4px_0px_#0039A6] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D52B1E]"
                >
                  {ui.contactHeading}
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-[2px] overflow-hidden border-[1.5px] border-[#0039A6] bg-[#0D1B2A] shadow-[6px_6px_0px_#D52B1E] flex flex-col">
                <div className="flex-1 overflow-hidden">
                  <ResilientImage
                    src={sanitizeUrl(data.profile.heroImageUrl)}
                    alt={data.profile.heroImageCaption || `${data.profile.name} hardware workbench`}
                    fallbackLabel={data.profile.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-3 h-2 shrink-0" aria-hidden="true">
                  <div className="bg-white" />
                  <div className="bg-[#0039A6]" />
                  <div className="bg-[#D52B1E]" />
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Proof Strip */}
          <div className="mt-14 pt-8 border-t-[1.5px] border-[#0039A6] grid grid-cols-2 lg:grid-cols-4 gap-6">
            {data.metrics.map((metric) => (
              <div key={metric.id} className="telemetry-card p-5 space-y-1.5">
                <div className="font-display text-3xl sm:text-4xl tracking-wider text-[#D52B1E] tabular-nums">
                  {metric.value}
                </div>
                <div className="text-sm font-bold text-[#0039A6] uppercase tracking-wide font-mono">
                  {metric.label}
                </div>
                <p className="text-xs leading-relaxed text-[#334155]">{metric.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TricolorOrbitalDivider />

      {/* 01. Projects Bento Grid */}
      <section id="projects" className="bg-[#F8F7F4] blueprint-grid">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] mb-2">
                {ui.projectsKicker}
              </p>
              <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6]">
                {ui.projectsHeading}
              </h2>
            </div>

            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-[2px] border-[1.5px] border-[#0039A6] self-start md:self-auto"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {(['All', 'Embedded & IoT', 'Full-Stack', 'Optical & Comms'] as ProjectFilter[]).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={filter === tab}
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0039A6] ${
                      filter === tab
                        ? 'bg-[#0039A6] text-white'
                        : 'text-[#1E293B] hover:text-[#D52B1E]'
                    }`}
                  >
                    {tab === 'All' ? ui.projectsAllLabel : tab}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredProjects.map((project, idx) => (
              <article
                key={project.id}
                onClick={() => setSelectedProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Inspect ${project.title}`}
                className={`telemetry-card group cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0039A6] flex flex-col ${
                  filter === 'All' && idx === 0 && filteredProjects.length >= 3
                    ? 'md:col-span-2 lg:grid lg:grid-cols-12'
                    : ''
                }`}
              >
                <div
                  className={`overflow-hidden bg-[#E2E8F0] border-b-[1.5px] border-[#0039A6] ${
                    filter === 'All' && idx === 0 && filteredProjects.length >= 3
                      ? 'lg:col-span-7 lg:border-b-0 lg:border-r-[1.5px] aspect-[16/10] lg:aspect-auto lg:min-h-[320px]'
                      : 'aspect-[4/3]'
                  }`}
                >
                  <ResilientImage
                    src={sanitizeUrl(project.imageUrl)}
                    alt={project.title}
                    fallbackLabel={project.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>

                <div
                  className={`p-6 sm:p-7 flex flex-col justify-between bg-white ${
                    filter === 'All' && idx === 0 && filteredProjects.length >= 3 ? 'lg:col-span-5' : ''
                  }`}
                >
                  <div>
                    <div className="mb-3">
                      <span className="telemetry-stamp tabular-nums">
                        <span className="text-[#D52B1E]" aria-hidden="true">◉</span>
                        <span>[{project.category} // {project.date}]</span>
                      </span>
                    </div>
                    <h3 className="dossier-heading text-lg sm:text-xl text-[#0039A6] mb-3 group-hover:text-[#D52B1E] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#1E293B] mb-5">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#CBD5E1] flex items-center justify-between gap-4">
                    <div className="text-xs font-mono text-[#334155] truncate">
                      {project.technologies.slice(0, 4).join(' · ')}
                      {project.technologies.length > 4 ? ` · +${project.technologies.length - 4}` : ''}
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-[#D52B1E] whitespace-nowrap shrink-0">
                      {ui.projectsDetailsLabel} <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <TricolorOrbitalDivider />

      {/* 02. Experience */}
      <section id="experience" className="bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="mb-12">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] mb-2">
              {ui.experienceKicker}
            </p>
            <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6]">
              {ui.experienceHeading}
            </h2>
          </div>

          <div className="space-y-6">
            {data.experience.map((exp, index) => (
              <div
                key={exp.id}
                className="telemetry-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
              >
                <div className="lg:col-span-4 space-y-2">
                  <div className="telemetry-stamp tabular-nums">
                    <span className="text-[#D52B1E]" aria-hidden="true">★</span>
                    <span>[{String(index + 1).padStart(2, '0')} // {exp.period}]</span>
                  </div>
                  <h3 className="dossier-heading text-xl text-[#0039A6] pt-1">{exp.role}</h3>
                  <div className="text-sm font-bold font-mono text-[#D52B1E]">{exp.organization}</div>
                  <div className="text-xs font-mono text-[#475569]">{exp.location}</div>
                </div>

                <ul className="lg:col-span-8 space-y-3">
                  {exp.highlights.map((item, i) => (
                    <li key={i} className="text-[15px] leading-relaxed text-[#0D1B2A] flex items-start gap-3">
                      <span className="font-mono text-xs text-[#D52B1E] mt-1 select-none" aria-hidden="true">
                        ★
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TricolorOrbitalDivider />

      {/* 03. Skills Matrix */}
      <section id="skills" className="bg-[#F8F7F4] blueprint-grid">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="mb-12">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] mb-2">
              {ui.skillsKicker}
            </p>
            <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6]">
              {ui.skillsHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.skills.map((group) => (
              <div key={group.id} className="telemetry-card p-5">
                <h3 className="dossier-heading text-sm text-[#0039A6] pb-2.5 mb-3 border-b border-[#CBD5E1]">
                  {group.category}
                </h3>
                <ul className="space-y-1.5">
                  {group.items.map((skill, idx) => (
                    <li key={idx} className="text-sm text-[#1E293B] leading-relaxed flex items-start gap-2">
                      <span className="text-[11px] text-[#D52B1E] mt-0.5 select-none" aria-hidden="true">
                        ◉
                      </span>
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TricolorOrbitalDivider />

      {/* 04. Education */}
      <section id="education" className="bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="mb-10">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] mb-2">
              {ui.educationKicker}
            </p>
            <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6]">
              {ui.educationHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.education.map((edu) => (
              <div
                key={edu.id}
                className="telemetry-card p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="telemetry-stamp tabular-nums mb-3">
                    <span className="text-[#D52B1E]" aria-hidden="true">◉</span>
                    <span>[ORBIT // {edu.period}]</span>
                  </div>
                  <h3 className="dossier-heading text-base sm:text-lg text-[#0039A6] leading-snug mb-2">
                    {edu.degree}
                  </h3>
                  <p className="text-sm text-[#1E293B] font-medium">{edu.institution}</p>
                  <p className="text-xs font-mono text-[#475569] mt-1">{edu.location}</p>
                </div>
                <div className="pt-3 border-t border-[#CBD5E1] text-xs font-mono font-bold text-[#D52B1E] tabular-nums uppercase tracking-wider">
                  {edu.score}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TricolorOrbitalDivider />

      {/* 05. Hackathons, Events & Beyond */}
      <section id="activities" className="bg-[#F8F7F4] blueprint-grid">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="mb-12">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] mb-2">
              {ui.activitiesKicker}
            </p>
            <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6]">
              {ui.activitiesHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Hackathons */}
            <div className="lg:col-span-6 telemetry-card p-6 sm:p-7 space-y-6">
              <h3 className="dossier-heading text-lg text-[#0039A6] pb-3 border-b-[1.5px] border-[#0039A6]">
                {ui.hackathonsSubheading}
              </h3>
              <div className="space-y-6">
                {data.hackathons.map((hack, idx) => (
                  <div key={hack.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="text-base font-bold text-[#0D1B2A]">
                        <span className="font-mono text-[#D52B1E] mr-1.5">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        {hack.title}
                      </h4>
                      <span className="telemetry-stamp tabular-nums whitespace-nowrap shrink-0">
                        [{hack.year}]
                      </span>
                    </div>
                    <p className="text-sm text-[#334155] leading-relaxed">{hack.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Events & Extracurriculars */}
            <div className="lg:col-span-6 telemetry-card p-6 sm:p-7 space-y-8">
              <div className="space-y-5">
                <h3 className="dossier-heading text-lg text-[#0039A6] pb-3 border-b-[1.5px] border-[#0039A6]">
                  {ui.eventsSubheading}
                </h3>
                <div className="space-y-5">
                  {data.events.map((ev) => (
                    <div key={ev.id} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-4">
                        <h4 className="text-base font-bold text-[#0D1B2A]">{ev.title}</h4>
                        <span className="telemetry-stamp tabular-nums whitespace-nowrap shrink-0">
                          [{ev.date}]
                        </span>
                      </div>
                      <p className="text-sm text-[#334155] leading-relaxed">{ev.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="dossier-heading text-lg text-[#0039A6] pb-3 border-b-[1.5px] border-[#0039A6]">
                  {ui.extracurricularsSubheading}
                </h3>
                <ul className="space-y-2.5">
                  {data.extracurriculars.map((item, idx) => (
                    <li key={idx} className="text-sm text-[#1E293B] leading-relaxed flex items-start gap-2.5">
                      <span className="font-mono text-xs text-[#D52B1E] mt-0.5 select-none" aria-hidden="true">
                        ★
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#CBD5E1]">
                <div>
                  <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D52B1E] mb-1.5">
                    {ui.languagesLabel}
                  </h4>
                  <p className="text-sm font-bold text-[#0039A6]">
                    {data.languages.join(' · ')}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D52B1E] mb-1.5">
                    {ui.hobbiesLabel}
                  </h4>
                  <p className="text-sm text-[#1E293B] leading-relaxed">
                    {data.hobbies.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer id="contact" className="bg-[#0D1B2A] text-white">
        <TricolorOrbitalDivider />

        <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <h2 className="dossier-heading text-2xl text-white">
                {ui.contactHeading}
              </h2>
              <p className="text-sm text-[#CBD5E1] max-w-md leading-relaxed">
                {ui.contactDescription}
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-[2px] border-[1.5px] border-[#0039A6] bg-[#132338] p-4 flex items-center justify-between gap-3 hover:shadow-[4px_4px_0px_#D52B1E] transition-shadow">
                <a
                  href={`mailto:${data.profile.email}`}
                  className="inline-flex items-center gap-2.5 text-sm font-mono text-white hover:text-[#93C5FD] truncate"
                >
                  <Mail className="w-4 h-4 text-[#93C5FD] shrink-0" />
                  <span className="truncate">{data.profile.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-1.5 rounded-[2px] text-[#94A3B8] hover:text-white hover:bg-[#1E293B] shrink-0 cursor-pointer"
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  {copiedEmail ? <Check className="w-4 h-4 text-[#10B981]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              <a
                href={`tel:${data.profile.phone.replace(/\s+/g, '')}`}
                className="rounded-[2px] border-[1.5px] border-[#0039A6] bg-[#132338] p-4 inline-flex items-center gap-2.5 text-sm font-mono text-white hover:shadow-[4px_4px_0px_#D52B1E] transition-shadow"
              >
                <Phone className="w-4 h-4 text-[#93C5FD] shrink-0" />
                <span className="tabular-nums">{data.profile.phone}</span>
              </a>

              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[2px] border-[1.5px] border-[#0039A6] bg-[#132338] p-4 inline-flex items-center justify-between gap-2 text-sm font-mono text-white hover:shadow-[4px_4px_0px_#D52B1E] transition-shadow"
              >
                <span className="truncate">{data.profile.linkedinLabel}</span>
                <ArrowUpRight className="w-4 h-4 text-[#93C5FD] shrink-0" />
              </a>

              <div className="rounded-[2px] border-[1.5px] border-[#0039A6] bg-[#132338] p-4 inline-flex items-center gap-2.5 text-sm font-mono text-[#CBD5E1]">
                <MapPin className="w-4 h-4 text-[#D52B1E] shrink-0" />
                <span>{data.profile.location}</span>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#1E293B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-[#94A3B8]">
            <span>{data.profile.name} · {data.profile.location}</span>
            <a
              href="#top"
              className="text-white hover:text-[#D52B1E] font-semibold uppercase tracking-wider transition-colors"
            >
              Back to Top
            </a>
          </div>
        </div>
      </footer>

      {/* Project Lightbox Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-white rounded-[2px] max-w-3xl w-full max-h-[90vh] overflow-y-auto border-2 border-[#0039A6] shadow-[8px_8px_0px_#D52B1E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#E2E8F0]">
              <ResilientImage
                src={sanitizeUrl(selectedProject.imageUrl)}
                alt={selectedProject.title}
                fallbackLabel={selectedProject.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-4 right-4 w-10 h-10 rounded-[2px] bg-white text-[#0039A6] border-[1.5px] border-[#0039A6] flex items-center justify-center hover:bg-[#D52B1E] hover:text-white hover:border-[#D52B1E] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0039A6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <TricolorOrbitalDivider />

            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <span className="telemetry-stamp tabular-nums">
                  <span className="text-[#D52B1E]" aria-hidden="true">◉</span>
                  <span>[{selectedProject.category} // {selectedProject.date}]</span>
                </span>
              </div>
              <h3
                id="project-modal-title"
                className="dossier-heading text-xl sm:text-2xl text-[#0039A6]"
              >
                {selectedProject.title}
              </h3>
              <p className="text-base leading-relaxed text-[#1E293B]">
                {selectedProject.details || selectedProject.summary}
              </p>

              <div className="pt-4 border-t border-[#CBD5E1]">
                <div className="text-xs font-mono uppercase tracking-wider text-[#D52B1E] font-semibold mb-2">
                  {ui.projectsTechHeading}
                </div>
                <div className="text-sm font-mono font-medium text-[#0039A6]">
                  {selectedProject.technologies.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
