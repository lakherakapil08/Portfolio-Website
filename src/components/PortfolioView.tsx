import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, X } from 'lucide-react';
import type { PortfolioData, ProjectItem } from '../data/defaultPortfolio';
import { sanitizeUrl } from '../data/defaultPortfolio';
import { ResilientImage } from './ResilientImage';

interface PortfolioViewProps {
  data: PortfolioData;
}

type ProjectFilter = 'All' | 'Embedded & IoT' | 'Full-Stack' | 'Optical & Comms';

function RfCarrierWaveDivider() {
  return (
    <div
      className="w-full bg-[#F8F7F4] dark:bg-[#060C1C] border-y border-[#0039A6]/25 dark:border-[#3B82F6]/30 overflow-hidden transition-colors"
      aria-hidden="true"
    >
      <div className="h-[2px] bg-[#0039A6] dark:bg-[#3B82F6]" />
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="w-full h-7 block"
      >
        {/* Center baseline */}
        <line
          x1="0"
          y1="14"
          x2="1200"
          y2="14"
          className="stroke-[#0039A6]/20 dark:stroke-[#60A5FA]/25"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        {/* Primary Cobalt RF Carrier Sine Wave */}
        <path
          d="M0,14 C25,2 50,2 75,14 C100,26 125,26 150,14 C175,2 200,2 225,14 C250,26 275,26 300,14 C325,2 350,2 375,14 C400,26 425,26 450,14 C475,2 500,2 525,14 C550,26 575,26 600,14 C625,2 650,2 675,14 C700,26 725,26 750,14 C775,2 800,2 825,14 C850,26 875,26 900,14 C925,2 950,2 975,14 C1000,26 1025,26 1050,14 C1075,2 1100,2 1125,14 C1150,26 1175,26 1200,14"
          fill="none"
          className="stroke-[#0039A6] dark:stroke-[#60A5FA]"
          strokeWidth="1.5"
        />
        {/* Crimson Radar-Pulse / Harmonic Overlay */}
        <path
          d="M0,14 L210,14 L218,5 L224,23 L230,8 L236,19 L242,14 L585,14 L593,3 L599,25 L605,7 L611,20 L617,14 L960,14 L968,5 L974,23 L980,8 L986,19 L992,14 L1200,14"
          fill="none"
          stroke="#D52B1E"
          strokeWidth="1.35"
        />
      </svg>
      <div className="h-[2px] bg-[#D52B1E]" />
    </div>
  );
}

function SputnikBlueprintWatermark() {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none select-none absolute -right-10 top-6 w-[320px] sm:w-[400px] h-auto opacity-[0.05] dark:opacity-[0.09] text-[#0039A6] dark:text-[#93C5FD]"
      aria-hidden="true"
    >
      <circle cx="195" cy="120" r="108" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="195" cy="120" r="78" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="195" cy="120" rx="145" ry="42" transform="rotate(-18 195 120)" stroke="#D52B1E" strokeWidth="1.2" />
      <circle cx="195" cy="120" r="34" stroke="currentColor" strokeWidth="2" />
      <line x1="161" y1="120" x2="229" y2="120" stroke="#D52B1E" strokeWidth="1.5" />
      <line x1="195" y1="86" x2="195" y2="154" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      {/* 4 Swept Whip Antennas */}
      <line x1="170" y1="98" x2="22" y2="28" stroke="currentColor" strokeWidth="2" />
      <line x1="163" y1="115" x2="10" y2="96" stroke="currentColor" strokeWidth="2" />
      <line x1="166" y1="138" x2="36" y2="214" stroke="#D52B1E" strokeWidth="2" />
      <line x1="184" y1="152" x2="88" y2="256" stroke="currentColor" strokeWidth="2" />
      <text x="16" y="264" fill="currentColor" fontSize="10" fontFamily="monospace" letterSpacing="2">
        PS-1 // 57.7 CM // 83.6 KG
      </text>
    </svg>
  );
}

function ParabolicAntennaWatermark() {
  return (
    <svg
      viewBox="0 0 360 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none select-none absolute -right-6 bottom-6 w-[300px] sm:w-[380px] h-auto opacity-[0.05] dark:opacity-[0.09] text-[#0039A6] dark:text-[#93C5FD]"
      aria-hidden="true"
    >
      {/* Concentric radar arcs */}
      <path d="M210 60 A90 90 0 0 1 300 150" stroke="#D52B1E" strokeWidth="1.2" strokeDasharray="4 4" />
      <path d="M225 32 A120 120 0 0 1 335 142" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      {/* Parabolic dish curve & truss ribs */}
      <path d="M90 110 Q155 215 265 170" stroke="currentColor" strokeWidth="2.2" />
      <line x1="90" y1="110" x2="265" y2="170" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      {/* Feed horn tripod */}
      <line x1="90" y1="110" x2="215" y2="95" stroke="currentColor" strokeWidth="1.5" />
      <line x1="265" y1="170" x2="215" y2="95" stroke="currentColor" strokeWidth="1.5" />
      <line x1="176" y1="177" x2="215" y2="95" stroke="#D52B1E" strokeWidth="1.5" />
      <circle cx="215" cy="95" r="7" stroke="#D52B1E" strokeWidth="1.8" />
      {/* Azimuth pedestal base */}
      <path d="M148 186 L128 262 L212 262 L192 183" stroke="currentColor" strokeWidth="1.8" />
      <line x1="104" y1="262" x2="236" y2="262" stroke="currentColor" strokeWidth="2" />
      <text x="96" y="284" fill="currentColor" fontSize="10" fontFamily="monospace" letterSpacing="2">
        NIP-16 // PARABOLIC TELEMETRY ARRAY
      </text>
    </svg>
  );
}

function RocketEquationWatermark() {
  return (
    <svg
      viewBox="0 0 420 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none select-none absolute -right-4 top-8 w-[340px] sm:w-[420px] h-auto opacity-[0.05] dark:opacity-[0.09] text-[#0039A6] dark:text-[#93C5FD]"
      aria-hidden="true"
    >
      {/* R-7 / Vostok stylized orthographic elevation */}
      <path d="M310 26 L326 68 L326 218 L294 218 L294 68 Z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M294 128 L272 218 L294 218" stroke="currentColor" strokeWidth="1.5" />
      <path d="M326 128 L348 218 L326 218" stroke="currentColor" strokeWidth="1.5" />
      <line x1="310" y1="16" x2="310" y2="242" stroke="#D52B1E" strokeWidth="1" strokeDasharray="5 4" />
      {/* Thrust vector nozzle marks */}
      <path d="M280 218 L276 232 M302 218 L302 234 M318 218 L318 234 M340 218 L344 232" stroke="#D52B1E" strokeWidth="1.5" />
      {/* Tsiolkovsky Rocket Equation Formula Schematic */}
      <rect x="18" y="42" width="236" height="92" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" />
      <text x="34" y="84" fill="currentColor" fontSize="24" fontFamily="monospace" fontWeight="700">
        Δv = vₑ ln(m₀ / m_f)
      </text>
      <text x="34" y="114" fill="#D52B1E" fontSize="10" fontFamily="monospace" letterSpacing="1.8">
        TSIOLKOVSKY // SPECIFIC IMPULSE
      </text>
    </svg>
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
        className="stroke-[#0039A6] dark:stroke-[#60A5FA]"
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
      <circle cx="195" cy="48" r="3" className="fill-[#0039A6] dark:fill-[#60A5FA]" />

      {/* Four swept Sputnik-1 antennas */}
      <line x1="100" y1="62" x2="36" y2="26" className="stroke-[#0039A6] dark:stroke-[#60A5FA]" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="98" y1="74" x2="30" y2="56" className="stroke-[#0039A6] dark:stroke-[#60A5FA]" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="104" y1="81" x2="46" y2="112" stroke="#D52B1E" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="118" y1="80" x2="72" y2="122" className="stroke-[#0039A6] dark:stroke-[#60A5FA]" strokeWidth="1.75" strokeLinecap="round" />

      {/* Satellite pressurized sphere & equatorial seam */}
      <circle
        cx="110"
        cy="70"
        r="18"
        className="fill-white dark:fill-[#0A1224] stroke-[#0039A6] dark:stroke-[#60A5FA]"
        strokeWidth="2"
      />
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
      <section className="blueprint-grid relative overflow-hidden">
        <SputnikBlueprintWatermark />
        <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-12 lg:pt-16 lg:pb-16 relative z-10">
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
                  className="dossier-heading text-[#0039A6] dark:text-[#F8FAFC] leading-[1.08] mb-5"
                  style={{ fontSize: 'clamp(2rem, 3.6vw, 3.35rem)', textWrap: 'balance' }}
                >
                  {data.profile.headline}
                </h1>

                {/* Tsiolkovsky Epigraph & OKB-1 Engineering Bureau Telemetry Strip */}
                <div className="mb-6 rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] bg-white dark:bg-[#0A1224]/90 p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <blockquote className="text-xs sm:text-[13px] font-mono text-[#0D1B2A] dark:text-[#E2E8F0] leading-snug italic">
                    “Earth is the cradle of humanity, but one cannot remain in the cradle forever.”
                    <span className="not-italic font-semibold text-[#D52B1E] dark:text-[#F87171] ml-1.5">— K. Tsiolkovsky</span>
                  </blockquote>
                  <span className="telemetry-stamp whitespace-nowrap shrink-0 self-start sm:self-center">
                    <span className="signal-led inline-block w-1.5 h-1.5 rounded-full bg-[#D52B1E]" aria-hidden="true" />
                    <span>OKB-1 // ECE ENGINEERING BUREAU</span>
                  </span>
                </div>

                <p className="text-base sm:text-[17px] leading-[1.65] text-[#1E293B] dark:text-[#CBD5E1] max-w-[62ch] mb-8">
                  {data.profile.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#60A5FA] bg-[#0039A6] text-white font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#002D85] hover:shadow-[4px_4px_0px_#D52B1E] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0039A6]"
                >
                  {ui.heroPrimaryCta}
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#60A5FA] bg-white dark:bg-[#0A1224] text-[#0039A6] dark:text-[#E2E8F0] font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#0039A6] hover:text-white dark:hover:bg-[#1E3A8A] hover:shadow-[4px_4px_0px_#D52B1E] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0039A6]"
                >
                  {ui.contactHeading}
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-[2px] overflow-hidden border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] bg-[#0D1B2A] shadow-[6px_6px_0px_#D52B1E] flex flex-col">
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
          <div className="mt-14 pt-8 border-t-[1.5px] border-[#0039A6] dark:border-[#3B82F6] grid grid-cols-2 lg:grid-cols-4 gap-6">
            {data.metrics.map((metric) => (
              <div key={metric.id} className="telemetry-card p-5 space-y-1.5">
                <div className="font-display text-3xl sm:text-4xl tracking-wider text-[#D52B1E] dark:text-[#F87171] tabular-nums">
                  {metric.value}
                </div>
                <div className="text-sm font-bold text-[#0039A6] dark:text-[#93C5FD] uppercase tracking-wide font-mono">
                  {metric.label}
                </div>
                <p className="text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">{metric.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RfCarrierWaveDivider />

      {/* 01. Projects Bento Grid */}
      <section id="projects" className="bg-[#F8F7F4] blueprint-grid relative overflow-hidden">
        <ParabolicAntennaWatermark />
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] dark:text-[#F87171] mb-2">
                {ui.projectsKicker}
              </p>
              <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6] dark:text-[#F8FAFC]">
                {ui.projectsHeading}
              </h2>
            </div>

            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#0A1224] rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] self-start md:self-auto"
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
                        : 'text-[#1E293B] dark:text-[#CBD5E1] hover:text-[#D52B1E] dark:hover:text-[#F87171]'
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
                  className={`overflow-hidden bg-[#E2E8F0] dark:bg-[#0D1B2A] border-b-[1.5px] border-[#0039A6] dark:border-[#3B82F6] ${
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
                  className={`p-6 sm:p-7 flex flex-col justify-between bg-white dark:bg-transparent ${
                    filter === 'All' && idx === 0 && filteredProjects.length >= 3 ? 'lg:col-span-5' : ''
                  }`}
                >
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="telemetry-stamp tabular-nums">
                        <span className="text-[#D52B1E]" aria-hidden="true">◉</span>
                        <span>[{project.category} // {project.date}]</span>
                      </span>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D52B1E] dark:text-[#F87171]">
                        GOST-ECE // VERIFIED
                      </span>
                    </div>
                    <h3 className="dossier-heading text-lg sm:text-xl text-[#0039A6] dark:text-[#F8FAFC] mb-3 group-hover:text-[#D52B1E] dark:group-hover:text-[#F87171] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#CBD5E1] mb-5">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#CBD5E1] dark:border-[#1E3A5F] flex items-center justify-between gap-4">
                    <div className="text-xs font-mono text-[#334155] dark:text-[#94A3B8] truncate">
                      {project.technologies.slice(0, 4).join(' · ')}
                      {project.technologies.length > 4 ? ` · +${project.technologies.length - 4}` : ''}
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-[#D52B1E] dark:text-[#F87171] whitespace-nowrap shrink-0">
                      {ui.projectsDetailsLabel} <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <RfCarrierWaveDivider />

      {/* 02. Experience */}
      <section id="experience" className="bg-white dark:bg-[#050A18] dark:night-starfield relative overflow-hidden">
        <RocketEquationWatermark />
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 relative z-10">
          <div className="mb-12">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] dark:text-[#F87171] mb-2">
              {ui.experienceKicker}
            </p>
            <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6] dark:text-[#F8FAFC]">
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
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="telemetry-stamp tabular-nums">
                      <span className="text-[#D52B1E]" aria-hidden="true">★</span>
                      <span>[{String(index + 1).padStart(2, '0')} // {exp.period}]</span>
                    </div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0039A6] dark:text-[#93C5FD] border border-[#0039A6]/40 dark:border-[#3B82F6]/60 px-1.5 py-0.5 rounded-[2px]">
                      {exp.period.toLowerCase().includes('present') ? 'NII-LAB // ACTIVE' : 'NII-FIELD // LOGGED'}
                    </span>
                  </div>
                  <h3 className="dossier-heading text-xl text-[#0039A6] dark:text-[#F8FAFC] pt-1">{exp.role}</h3>
                  <div className="text-sm font-bold font-mono text-[#D52B1E] dark:text-[#F87171]">{exp.organization}</div>
                  <div className="text-xs font-mono text-[#475569] dark:text-[#94A3B8]">{exp.location}</div>
                </div>

                <ul className="lg:col-span-8 space-y-3">
                  {exp.highlights.map((item, i) => (
                    <li key={i} className="text-[15px] leading-relaxed text-[#0D1B2A] dark:text-[#E2E8F0] flex items-start gap-3">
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

      <RfCarrierWaveDivider />

      {/* 03. Skills Matrix */}
      <section id="skills" className="bg-[#F8F7F4] blueprint-grid relative overflow-hidden">
        <ParabolicAntennaWatermark />
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 relative z-10">
          {/* Constructivist Engineering Banner */}
          <div className="mb-8 rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] bg-[#0039A6] dark:bg-[#0D214F] text-white px-5 py-3 shadow-[4px_4px_0px_#D52B1E] flex flex-wrap items-center justify-between gap-3">
            <span className="font-display text-sm sm:text-base tracking-[0.18em] uppercase">
              PRECISION · TELEMETRY · CONTROL
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#F8F7F4]">
              GOST-STD // INSTRUMENTATION DOSSIER
            </span>
          </div>

          <div className="mb-12">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] dark:text-[#F87171] mb-2">
              {ui.skillsKicker}
            </p>
            <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6] dark:text-[#F8FAFC]">
              {ui.skillsHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.skills.map((group, sIdx) => (
              <div key={group.id} className="telemetry-card p-5">
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#CBD5E1] dark:border-[#1E3A5F]">
                  <h3 className="dossier-heading text-sm text-[#0039A6] dark:text-[#93C5FD]">
                    {group.category}
                  </h3>
                  <span className="font-mono text-[10px] font-bold text-[#D52B1E] dark:text-[#F87171] tabular-nums">
                    G-{String(sIdx + 1).padStart(2, '0')}
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {group.items.map((skill, idx) => (
                    <li key={idx} className="text-sm text-[#1E293B] dark:text-[#E2E8F0] leading-relaxed flex items-start gap-2">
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

      <RfCarrierWaveDivider />

      {/* 04. Education */}
      <section id="education" className="bg-white dark:bg-[#050A18] dark:night-starfield relative overflow-hidden">
        <RocketEquationWatermark />
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 relative z-10">
          <div className="mb-10">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] dark:text-[#F87171] mb-2">
              {ui.educationKicker}
            </p>
            <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6] dark:text-[#F8FAFC]">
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
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="telemetry-stamp tabular-nums">
                      <span className="text-[#D52B1E]" aria-hidden="true">◉</span>
                      <span>[ORBIT // {edu.period}]</span>
                    </div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0039A6] dark:text-[#93C5FD]">
                      GOST // CERTIFIED
                    </span>
                  </div>
                  <h3 className="dossier-heading text-base sm:text-lg text-[#0039A6] dark:text-[#F8FAFC] leading-snug mb-2">
                    {edu.degree}
                  </h3>
                  <p className="text-sm text-[#1E293B] dark:text-[#E2E8F0] font-medium">{edu.institution}</p>
                  <p className="text-xs font-mono text-[#475569] dark:text-[#94A3B8] mt-1">{edu.location}</p>
                </div>
                <div className="pt-3 border-t border-[#CBD5E1] dark:border-[#1E3A5F] text-xs font-mono font-bold text-[#D52B1E] dark:text-[#F87171] tabular-nums uppercase tracking-wider">
                  {edu.score}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RfCarrierWaveDivider />

      {/* 05. Hackathons, Events & Beyond */}
      <section id="activities" className="bg-[#F8F7F4] blueprint-grid relative overflow-hidden">
        <SputnikBlueprintWatermark />
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 relative z-10">
          <div className="mb-12">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D52B1E] dark:text-[#F87171] mb-2">
              {ui.activitiesKicker}
            </p>
            <h2 className="dossier-heading text-2xl sm:text-3xl text-[#0039A6] dark:text-[#F8FAFC]">
              {ui.activitiesHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Hackathons */}
            <div className="lg:col-span-6 telemetry-card p-6 sm:p-7 space-y-6">
              <h3 className="dossier-heading text-lg text-[#0039A6] dark:text-[#93C5FD] pb-3 border-b-[1.5px] border-[#0039A6] dark:border-[#3B82F6]">
                {ui.hackathonsSubheading}
              </h3>
              <div className="space-y-6">
                {data.hackathons.map((hack, idx) => (
                  <div key={hack.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="text-base font-bold text-[#0D1B2A] dark:text-[#F8FAFC]">
                        <span className="font-mono text-[#D52B1E] dark:text-[#F87171] mr-1.5">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        {hack.title}
                      </h4>
                      <span className="telemetry-stamp tabular-nums whitespace-nowrap shrink-0">
                        [{hack.year}]
                      </span>
                    </div>
                    <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">{hack.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Events & Extracurriculars */}
            <div className="lg:col-span-6 telemetry-card p-6 sm:p-7 space-y-8">
              <div className="space-y-5">
                <h3 className="dossier-heading text-lg text-[#0039A6] dark:text-[#93C5FD] pb-3 border-b-[1.5px] border-[#0039A6] dark:border-[#3B82F6]">
                  {ui.eventsSubheading}
                </h3>
                <div className="space-y-5">
                  {data.events.map((ev) => (
                    <div key={ev.id} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-4">
                        <h4 className="text-base font-bold text-[#0D1B2A] dark:text-[#F8FAFC]">{ev.title}</h4>
                        <span className="telemetry-stamp tabular-nums whitespace-nowrap shrink-0">
                          [{ev.date}]
                        </span>
                      </div>
                      <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">{ev.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="dossier-heading text-lg text-[#0039A6] dark:text-[#93C5FD] pb-3 border-b-[1.5px] border-[#0039A6] dark:border-[#3B82F6]">
                  {ui.extracurricularsSubheading}
                </h3>
                <ul className="space-y-2.5">
                  {data.extracurriculars.map((item, idx) => (
                    <li key={idx} className="text-sm text-[#1E293B] dark:text-[#E2E8F0] leading-relaxed flex items-start gap-2.5">
                      <span className="font-mono text-xs text-[#D52B1E] mt-0.5 select-none" aria-hidden="true">
                        ★
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#CBD5E1] dark:border-[#1E3A5F]">
                <div>
                  <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D52B1E] dark:text-[#F87171] mb-1.5">
                    {ui.languagesLabel}
                  </h4>
                  <p className="text-sm font-bold text-[#0039A6] dark:text-[#93C5FD]">
                    {data.languages.join(' · ')}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D52B1E] dark:text-[#F87171] mb-1.5">
                    {ui.hobbiesLabel}
                  </h4>
                  <p className="text-sm text-[#1E293B] dark:text-[#E2E8F0] leading-relaxed">
                    {data.hobbies.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer id="contact" className="bg-[#0D1B2A] dark:bg-[#050A18] dark:night-starfield text-white">
        <RfCarrierWaveDivider />

        <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="dossier-heading text-2xl text-white">
                {ui.contactHeading}
              </h2>
              <p className="text-sm text-[#CBD5E1] max-w-md leading-relaxed">
                {ui.contactDescription}
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] bg-[#132338] dark:bg-[#0A1224]/90 p-4 flex items-center justify-between gap-3 hover:shadow-[4px_4px_0px_#D52B1E] transition-shadow">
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
                className="rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] bg-[#132338] dark:bg-[#0A1224]/90 p-4 inline-flex items-center gap-2.5 text-sm font-mono text-white hover:shadow-[4px_4px_0px_#D52B1E] transition-shadow"
              >
                <Phone className="w-4 h-4 text-[#93C5FD] shrink-0" />
                <span className="tabular-nums">{data.profile.phone}</span>
              </a>

              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] bg-[#132338] dark:bg-[#0A1224]/90 p-4 inline-flex items-center justify-between gap-2 text-sm font-mono text-white hover:shadow-[4px_4px_0px_#D52B1E] transition-shadow"
              >
                <span className="truncate">{data.profile.linkedinLabel}</span>
                <ArrowUpRight className="w-4 h-4 text-[#93C5FD] shrink-0" />
              </a>

              <div className="rounded-[2px] border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] bg-[#132338] dark:bg-[#0A1224]/90 p-4 inline-flex items-center gap-2.5 text-sm font-mono text-[#CBD5E1]">
                <MapPin className="w-4 h-4 text-[#D52B1E] shrink-0" />
                <span>{data.profile.location}</span>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#1E293B] space-y-3 font-mono text-xs text-[#94A3B8]">
            <div className="text-[11px] sm:text-xs tracking-wider text-[#CBD5E1] tabular-nums flex flex-wrap items-center gap-2">
              <span className="text-[#D52B1E] font-bold">★</span>
              <span>RF BEACON: 20.005 / 40.002 MHz · INSPIRED BY OKB-1 &amp; SOVIET SPACE SCIENCE</span>
              <span className="text-[#64748B]">· HONORING ALEXANDER POPOV &amp; SPUTNIK 1</span>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <span>{data.profile.name} · {data.profile.location}</span>
              <a
                href="#top"
                className="text-white hover:text-[#D52B1E] font-semibold uppercase tracking-wider transition-colors"
              >
                Back to Top
              </a>
            </div>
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
            className="bg-white dark:bg-[#0A1224] rounded-[2px] max-w-3xl w-full max-h-[90vh] overflow-y-auto border-2 border-[#0039A6] dark:border-[#3B82F6] shadow-[8px_8px_0px_#D52B1E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#E2E8F0] dark:bg-[#0D1B2A]">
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
                className="absolute top-4 right-4 w-10 h-10 rounded-[2px] bg-white dark:bg-[#0A1224] text-[#0039A6] dark:text-[#F8FAFC] border-[1.5px] border-[#0039A6] dark:border-[#3B82F6] flex items-center justify-center hover:bg-[#D52B1E] hover:text-white hover:border-[#D52B1E] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0039A6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <RfCarrierWaveDivider />

            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <span className="telemetry-stamp tabular-nums">
                  <span className="text-[#D52B1E]" aria-hidden="true">◉</span>
                  <span>[{selectedProject.category} // {selectedProject.date}]</span>
                </span>
              </div>
              <h3
                id="project-modal-title"
                className="dossier-heading text-xl sm:text-2xl text-[#0039A6] dark:text-[#F8FAFC]"
              >
                {selectedProject.title}
              </h3>
              <p className="text-base leading-relaxed text-[#1E293B] dark:text-[#CBD5E1]">
                {selectedProject.details || selectedProject.summary}
              </p>

              <div className="pt-4 border-t border-[#CBD5E1] dark:border-[#1E3A5F]">
                <div className="text-xs font-mono uppercase tracking-wider text-[#D52B1E] dark:text-[#F87171] font-semibold mb-2">
                  {ui.projectsTechHeading}
                </div>
                <div className="text-sm font-mono font-medium text-[#0039A6] dark:text-[#93C5FD]">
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
