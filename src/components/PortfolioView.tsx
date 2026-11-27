import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, Play, X } from 'lucide-react';
import type { PortfolioData, ProjectItem } from '../data/defaultPortfolio';
import { sanitizeUrl } from '../data/defaultPortfolio';
import { ResilientImage } from './ResilientImage';

interface PortfolioViewProps {
  data: PortfolioData;
  onLaunchGame: () => void;
}

type ProjectFilter = 'All' | 'Embedded & IoT' | 'Full-Stack' | 'Optical & Comms';

export function PortfolioView({ data, onLaunchGame }: PortfolioViewProps) {
  const [filter, setFilter] = useState<ProjectFilter>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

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
      {/* Hero Split */}
      <section className="max-w-[1200px] mx-auto px-6 pt-12 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-[#52525B] mb-4">
                {data.profile.roleKicker}
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#111827] leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
              >
                {data.profile.headline}
              </h1>
              <p className="text-base sm:text-[17px] leading-[1.65] text-[#3F3F46] max-w-[62ch] mb-8">
                {data.profile.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                Explore Projects
              </a>
              <button
                type="button"
                onClick={onLaunchGame}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4D4D8] bg-white text-[#111827] text-sm font-medium hover:border-[#111827] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <Play className="w-4 h-4 text-[#2563EB]" strokeWidth={2} />
                Interactive Journey Game
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-[#E4E4E7] bg-white">
              <ResilientImage
                src={sanitizeUrl(data.profile.heroImageUrl)}
                alt={data.profile.heroImageCaption || `${data.profile.name} hardware workbench`}
                fallbackLabel={data.profile.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-12 pt-8 border-t border-[#E4E4E7] grid grid-cols-2 lg:grid-cols-4 gap-8">
          {data.metrics.map((metric) => (
            <div key={metric.id} className="space-y-1.5">
              <div className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#111827] tabular-nums">
                {metric.value}
              </div>
              <div className="text-sm font-semibold text-[#111827]">{metric.label}</div>
              <p className="text-xs leading-relaxed text-[#52525B]">{metric.context}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Projects Bento Grid */}
      <section id="projects" className="border-t border-[#E4E4E7] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-mono text-[#52525B] mb-2">01. Selected Engineering Builds</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Hardware, IoT & Network Systems
              </h2>
            </div>

            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F4F4F5] rounded-lg self-start md:self-auto"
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
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      filter === tab
                        ? 'bg-white text-[#111827] shadow-sm'
                        : 'text-[#52525B] hover:text-[#111827]'
                    }`}
                  >
                    {tab === 'All' ? 'All Work' : tab}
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
                className={`group cursor-pointer rounded-2xl border border-[#E4E4E7] bg-[#F8F9FA] overflow-hidden transition-colors hover:border-[#A1A1AA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] flex flex-col ${
                  filter === 'All' && idx === 0 && filteredProjects.length >= 3 ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
                }`}
              >
                <div
                  className={`overflow-hidden bg-[#EEF2F6] ${
                    filter === 'All' && idx === 0 && filteredProjects.length >= 3
                      ? 'lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[320px]'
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
                  className={`p-6 sm:p-7 flex flex-col justify-between ${
                    filter === 'All' && idx === 0 && filteredProjects.length >= 3 ? 'lg:col-span-5' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-[#52525B] mb-2.5 tabular-nums">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.date}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-[#111827] mb-3 group-hover:text-[#2563EB] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#3F3F46] mb-5">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E4E4E7] flex items-center justify-between gap-4">
                    <div className="text-xs font-mono text-[#52525B] truncate">
                      {project.technologies.slice(0, 4).join(' · ')}
                      {project.technologies.length > 4 ? ` · +${project.technologies.length - 4}` : ''}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] whitespace-nowrap shrink-0">
                      Details <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="border-t border-[#E4E4E7] bg-[#F8F9FA]">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="mb-12">
            <p className="text-xs font-mono text-[#52525B] mb-2">02. Experience</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              STEM Leadership & Lab Operations
            </h2>
          </div>

          <div className="divide-y divide-[#E4E4E7] border-t border-b border-[#E4E4E7]">
            {data.experience.map((exp, index) => (
              <div
                key={exp.id}
                className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
              >
                <div className="lg:col-span-4 space-y-1.5">
                  <div className="text-xs font-mono text-[#52525B] tabular-nums">
                    {String(index + 1).padStart(2, '0')}. {exp.period}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#111827]">{exp.role}</h3>
                  <div className="text-sm font-medium text-[#2563EB]">{exp.organization}</div>
                  <div className="text-xs text-[#52525B]">{exp.location}</div>
                </div>

                <ul className="lg:col-span-8 space-y-3">
                  {exp.highlights.map((item, i) => (
                    <li key={i} className="text-[15px] leading-relaxed text-[#27272A] flex items-start gap-3">
                      <span className="font-mono text-xs text-[#71717A] mt-1 select-none" aria-hidden="true">
                        —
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

      {/* Skills Matrix */}
      <section id="skills" className="border-t border-[#E4E4E7] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="mb-12">
            <p className="text-xs font-mono text-[#52525B] mb-2">03. Technical Capabilities</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              Hardware, Firmware & Fabrication Stack
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
            {data.skills.map((group) => (
              <div key={group.id} className="pt-4 border-t border-[#E4E4E7]">
                <h3 className="font-display text-base font-bold text-[#111827] mb-3">
                  {group.category}
                </h3>
                <ul className="space-y-1.5">
                  {group.items.map((skill, idx) => (
                    <li key={idx} className="text-sm text-[#3F3F46] leading-relaxed">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Education */}
      <section id="education" className="border-t border-[#E4E4E7] bg-[#F8F9FA]">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="mb-10">
            <p className="text-xs font-mono text-[#52525B] mb-2">04. Education</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              Academic Background
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.education.map((edu) => (
              <div
                key={edu.id}
                className="rounded-2xl border border-[#E4E4E7] bg-white p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono text-[#52525B] tabular-nums mb-2">
                    {edu.period}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111827] leading-snug mb-2">
                    {edu.degree}
                  </h3>
                  <p className="text-sm text-[#3F3F46]">{edu.institution}</p>
                  <p className="text-xs text-[#71717A] mt-1">{edu.location}</p>
                </div>
                <div className="pt-3 border-t border-[#E4E4E7] text-xs font-mono font-medium text-[#111827] tabular-nums">
                  {edu.score}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hackathons, Events & Beyond */}
      <section id="activities" className="border-t border-[#E4E4E7] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="mb-12">
            <p className="text-xs font-mono text-[#52525B] mb-2">05. Hackathons & Community</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              Competitions, Summits & Field Notes
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Hackathons */}
            <div className="lg:col-span-6 space-y-6">
              <h3 className="font-display text-lg font-bold text-[#111827] pb-3 border-b border-[#E4E4E7]">
                Hackathons
              </h3>
              <div className="space-y-6">
                {data.hackathons.map((hack, idx) => (
                  <div key={hack.id} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="text-base font-semibold text-[#111827]">
                        {String(idx + 1).padStart(2, '0')}. {hack.title}
                      </h4>
                      <span className="text-xs font-mono text-[#52525B] tabular-nums whitespace-nowrap shrink-0">
                        {hack.year}
                      </span>
                    </div>
                    <p className="text-sm text-[#3F3F46] leading-relaxed">{hack.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Events & Extracurriculars */}
            <div className="lg:col-span-6 space-y-10">
              <div className="space-y-5">
                <h3 className="font-display text-lg font-bold text-[#111827] pb-3 border-b border-[#E4E4E7]">
                  Events & Workshops
                </h3>
                <div className="space-y-5">
                  {data.events.map((ev) => (
                    <div key={ev.id} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <h4 className="text-base font-semibold text-[#111827]">{ev.title}</h4>
                        <span className="text-xs font-mono text-[#52525B] tabular-nums whitespace-nowrap shrink-0">
                          {ev.date}
                        </span>
                      </div>
                      <p className="text-sm text-[#3F3F46] leading-relaxed">{ev.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#111827] pb-3 border-b border-[#E4E4E7]">
                  Extracurricular Leadership
                </h3>
                <ul className="space-y-2.5">
                  {data.extracurriculars.map((item, idx) => (
                    <li key={idx} className="text-sm text-[#3F3F46] leading-relaxed flex items-start gap-2.5">
                      <span className="font-mono text-xs text-[#71717A] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#E4E4E7]">
                <div>
                  <h4 className="text-xs font-mono text-[#52525B] mb-2">Languages</h4>
                  <p className="text-sm font-medium text-[#111827]">
                    {data.languages.join(' · ')}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-mono text-[#52525B] mb-2">Hobbies & Interests</h4>
                  <p className="text-sm text-[#3F3F46] leading-relaxed">
                    {data.hobbies.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer id="contact" className="border-t border-[#E4E4E7] bg-[#F8F9FA]">
        <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#111827]">
                Get in touch
              </h2>
              <p className="text-sm text-[#52525B] max-w-md leading-relaxed">
                Open to embedded systems engineering collaborations, ATL/STEM lab consulting, and hardware prototyping projects.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 flex items-center justify-between gap-3">
                <a
                  href={`mailto:${data.profile.email}`}
                  className="inline-flex items-center gap-2.5 text-sm font-medium text-[#111827] hover:text-[#2563EB] truncate"
                >
                  <Mail className="w-4 h-4 text-[#52525B] shrink-0" />
                  <span className="truncate">{data.profile.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-1.5 rounded-md text-[#52525B] hover:text-[#111827] hover:bg-[#F4F4F5] shrink-0"
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  {copiedEmail ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              <a
                href={`tel:${data.profile.phone.replace(/\s+/g, '')}`}
                className="rounded-xl border border-[#E4E4E7] bg-white p-4 inline-flex items-center gap-2.5 text-sm font-medium text-[#111827] hover:border-[#A1A1AA] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#52525B] shrink-0" />
                <span className="tabular-nums">{data.profile.phone}</span>
              </a>

              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#E4E4E7] bg-white p-4 inline-flex items-center justify-between gap-2 text-sm font-medium text-[#111827] hover:border-[#A1A1AA] transition-colors"
              >
                <span className="truncate">{data.profile.linkedinLabel}</span>
                <ArrowUpRight className="w-4 h-4 text-[#52525B] shrink-0" />
              </a>

              <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 inline-flex items-center gap-2.5 text-sm text-[#3F3F46]">
                <MapPin className="w-4 h-4 text-[#52525B] shrink-0" />
                <span>{data.profile.location}</span>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#E4E4E7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#71717A]">
            <span>{data.profile.name} · {data.profile.location}</span>
            <button
              type="button"
              onClick={onLaunchGame}
              className="text-[#52525B] hover:text-[#111827] font-medium transition-colors"
            >
              Play Journey Mode
            </button>
          </div>
        </div>
      </footer>

      {/* Project Lightbox Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#E4E4E7] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#EEF2F6]">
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
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[#111827] border border-[#E4E4E7] flex items-center justify-center hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#2563EB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2 text-xs font-mono text-[#52525B] tabular-nums">
                <span>{selectedProject.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.date}</span>
              </div>
              <h3
                id="project-modal-title"
                className="font-display text-2xl font-bold tracking-tight text-[#111827]"
              >
                {selectedProject.title}
              </h3>
              <p className="text-base leading-relaxed text-[#27272A]">
                {selectedProject.details || selectedProject.summary}
              </p>

              <div className="pt-4 border-t border-[#E4E4E7]">
                <div className="text-xs font-mono text-[#52525B] mb-2">Technologies & Hardware</div>
                <div className="text-sm font-medium text-[#111827]">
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
