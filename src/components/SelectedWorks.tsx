import { useEffect, useMemo, useRef, useState } from 'react';
import type { ProjectCategory, ProjectItem } from '../data/portfolio';
import { ChipIcon, CloseIcon, ExternalLinkIcon, FilmReelIcon, KeyframeIcon } from './Icons';

export type WorksFilter = 'all' | ProjectCategory;

interface SelectedWorksProps {
  projects: ProjectItem[];
  activeFilter: WorksFilter;
  onFilterChange: (filter: WorksFilter) => void;
}

const FILTER_OPTIONS: { id: WorksFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'creative', label: 'Creative' },
];

function ProjectVisualPlate({ project, compact = false }: { project: ProjectItem; compact?: boolean }) {
  const isEngineering = project.category === 'engineering';

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-[16px] border-2 p-5 ${
        isEngineering
          ? 'border-[#047857] bg-[#0B2E3D] text-white'
          : 'border-[#4338CA] bg-[#1B1F4B] text-white'
      } ${compact ? 'min-h-[168px]' : 'min-h-[240px] lg:min-h-[280px]'}`}
    >
      {/* Subtle motif: PCB nodes for Engineering, viewfinder crop ticks for Creative */}
      {isEngineering ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-4 flex items-center gap-1.5"
        >
          <span className="h-2.5 w-2.5 rounded-full border border-[#5EEAD4] bg-[#047857]" />
          <span className="h-0.5 w-5 bg-[#5EEAD4]/60" />
          <span className="h-2.5 w-2.5 rounded-full border border-[#5EEAD4] bg-transparent" />
        </div>
      ) : (
        <>
          <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-[#FDA4AF]" />
          <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-[#FDA4AF]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-[#FDA4AF]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-[#FDA4AF]" />
        </>
      )}

      <div className="relative z-10 flex items-center gap-2 text-xs font-bold tracking-wide">
        {isEngineering ? (
          <ChipIcon className="h-4 w-4 text-[#5EEAD4]" />
        ) : (
          <FilmReelIcon className="h-4 w-4 text-[#FDA4AF]" />
        )}
        <span className={isEngineering ? 'text-[#5EEAD4]' : 'text-[#FDA4AF]'}>
          {project.domainLabel}
        </span>
      </div>

      <div className="relative z-10 my-4">
        <p className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
          {project.title}
        </p>
        <p className="mt-1.5 text-xs font-medium text-white/80">
          Sumber: {project.platform}
          {project.embedUrl ? ' · Video Preview Tersedia' : ''}
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-xs font-semibold tracking-wide text-white/85">
        <span>{isEngineering ? 'TRACK: CIRCUITS / CODE' : 'TRACK: PIXELS / MOTION'}</span>
        <span className="rounded-md bg-white/15 px-2 py-0.5 font-semibold text-white">
          {project.platform}
        </span>
      </div>
    </div>
  );
}

export function SelectedWorks({ projects, activeFilter, onFilterChange }: SelectedWorksProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [embedStatus, setEmbedStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');
  const [embedAttempt, setEmbedAttempt] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const counts = useMemo(
    () => ({
      all: projects.length,
      engineering: projects.filter((p) => p.category === 'engineering').length,
      creative: projects.filter((p) => p.category === 'creative').length,
    }),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = activeFilter === 'all' || project.category === activeFilter;
      if (!matchesCategory) return false;
      if (!normalized) return true;
      return (
        project.title.toLowerCase().includes(normalized) ||
        project.summary.toLowerCase().includes(normalized) ||
        project.domainLabel.toLowerCase().includes(normalized) ||
        project.platform.toLowerCase().includes(normalized)
      );
    });
  }, [projects, activeFilter, searchQuery]);

  const openProjectModal = (project: ProjectItem) => {
    setSelectedProject(project);
    setEmbedStatus(project.embedUrl ? 'loading' : 'idle');
    setEmbedAttempt((prev) => prev + 1);
  };

  useEffect(() => {
    if (!selectedProject) return;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const [leadProject, ...secondaryProjects] = filteredProjects;

  return (
    <section
      id="works"
      aria-labelledby="works-heading"
      className="bg-[#F4F7F9] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Filter Controls */}
        <div className="flex flex-col justify-between gap-6 border-b-2 border-[#18181B]/12 pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#4338CA]">
              <KeyframeIcon className="h-4 w-4" />
              <span>50:50 DUAL-TRACK SHOWCASE</span>
            </div>
            <h2
              id="works-heading"
              className="mt-2 font-display text-[clamp(2rem,4.5vw,3rem)] font-bold leading-tight text-[#18181B]"
            >
              Selected Works
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-base">
              Kumpulan proyek nyata dari dua sisi kerja: pengembangan sistem/AI di Teknik Elektro
              dan produksi video untuk ekosistem VTuber serta acara kreatif.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Filter kategori proyek"
              className="flex flex-wrap gap-2 sm:flex-nowrap"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onFilterChange(option.id)}
                    className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold transition-colors ${
                      isActive
                        ? 'border-[#18181B] bg-[#18181B] text-white'
                        : 'border-[#18181B]/25 bg-white text-[#18181B] hover:border-[#18181B]'
                    }`}
                  >
                    <span>{option.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#F4F7F9] text-[#52525B]'
                      }`}
                    >
                      {counts[option.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <label htmlFor="project-search" className="sr-only">
                Cari proyek berdasarkan judul atau kategori
              </label>
              <input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari proyek (KEF26, Bot...)"
                className="min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/25 bg-white px-4 text-sm text-[#18181B] placeholder:text-[#52525B] focus:border-[#4338CA] sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* Empty State (R-27) */}
        {filteredProjects.length === 0 ? (
          <div
            role="status"
            className="mt-10 rounded-[24px] border-2 border-dashed border-[#18181B]/30 bg-white px-6 py-12 text-center"
          >
            <p className="font-display text-xl font-bold text-[#18181B]">
              Tidak ada proyek yang cocok dengan "{searchQuery}"
            </p>
            <p className="mt-2 text-sm text-[#52525B]">
              Coba kata kunci lain atau kembalikan filter untuk melihat seluruh {projects.length} proyek yang tersedia.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onFilterChange('all');
              }}
              className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#E11D48] px-5 text-sm font-bold text-white transition-colors hover:bg-[#BE123C]"
            >
              Reset Pencarian & Filter
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-8">
            {/* Editorial Flagship Lead Card (R-14 visual variation) */}
            {leadProject && (
              <article className="rounded-[24px] border-2 border-[#18181B] bg-white p-5 shadow-sm sm:p-7">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-5">
                    <ProjectVisualPlate project={leadProject} />
                  </div>

                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-white ${
                          leadProject.category === 'engineering' ? 'bg-[#047857]' : 'bg-[#4338CA]'
                        }`}
                      >
                        {leadProject.category === 'engineering' ? 'Engineering' : 'Creative'}
                      </span>
                      <span className="rounded-md border border-[#18181B]/20 bg-[#F4F7F9] px-2.5 py-1 text-xs font-semibold text-[#18181B]">
                        {leadProject.domainLabel}
                      </span>
                      {leadProject.statusNote && (
                        <span className="rounded-md border border-[#E11D48] bg-[#FFF1F2] px-2.5 py-1 text-xs font-semibold text-[#9F1239]">
                          In Progress
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold text-[#18181B] sm:text-3xl">
                      {leadProject.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-[#52525B]">
                      {leadProject.summary}
                    </p>

                    {leadProject.statusNote && (
                      <p className="mt-3 rounded-lg bg-[#FFF1F2] px-3 py-2 text-xs font-medium text-[#9F1239]">
                        Catatan: {leadProject.statusNote}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openProjectModal(leadProject)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#18181B] px-5 text-sm font-bold text-white transition-colors hover:bg-[#4338CA]"
                      >
                        <span>{leadProject.embedUrl ? 'Putar Preview Video' : 'Buka Detail Proyek'}</span>
                      </button>
                      <a
                        href={leadProject.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#18181B] bg-white px-5 text-sm font-bold text-[#18181B] transition-colors hover:bg-[#F4F7F9]"
                      >
                        <span>Buka di {leadProject.platform}</span>
                        <ExternalLinkIcon className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Secondary 2-column grid */}
            {secondaryProjects.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {secondaryProjects.map((project) => {
                  const isEngineering = project.category === 'engineering';
                  return (
                    <article
                      key={project.id}
                      className="flex flex-col justify-between rounded-[20px] border-2 border-[#18181B]/20 bg-white p-5 transition-colors hover:border-[#18181B]"
                    >
                      <div>
                        <ProjectVisualPlate project={project} compact />

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold text-white ${
                              isEngineering ? 'bg-[#047857]' : 'bg-[#4338CA]'
                            }`}
                          >
                            {isEngineering ? 'Engineering' : 'Creative'}
                          </span>
                          {project.statusNote && (
                            <span className="rounded-md border border-[#E11D48] bg-[#FFF1F2] px-2.5 py-0.5 text-xs font-semibold text-[#9F1239]">
                              In Progress
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 font-display text-xl font-bold text-[#18181B]">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                          {project.summary}
                        </p>

                        {project.statusNote && (
                          <p className="mt-2.5 text-xs font-medium text-[#9F1239]">
                            {project.statusNote}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#18181B]/10 pt-4">
                        <button
                          type="button"
                          onClick={() => openProjectModal(project)}
                          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#18181B] px-4 text-sm font-bold text-white transition-colors hover:bg-[#E11D48]"
                        >
                          {project.embedUrl ? 'Preview Video' : 'Detail'}
                        </button>
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 border-[#18181B]/25 bg-white px-4 text-sm font-bold text-[#18181B] transition-colors hover:border-[#18181B]"
                        >
                          <span>{project.platform}</span>
                          <ExternalLinkIcon className="h-4 w-4" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Accessible Project Detail & Video Preview Dialog */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2E3D]/80 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedProject(null);
            }
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-[24px] border-[3px] border-[#18181B] bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold text-white ${
                      selectedProject.category === 'engineering' ? 'bg-[#047857]' : 'bg-[#4338CA]'
                    }`}
                  >
                    {selectedProject.category === 'engineering' ? 'Engineering' : 'Creative'}
                  </span>
                  <span className="text-xs font-semibold text-[#52525B]">
                    {selectedProject.domainLabel}
                  </span>
                </div>
                <h3
                  id="modal-project-title"
                  className="mt-2 font-display text-2xl font-bold text-[#18181B]"
                >
                  {selectedProject.title}
                </h3>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Tutup detail proyek"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-[#18181B]/25 bg-white text-[#18181B] transition-colors hover:border-[#E11D48] hover:text-[#E11D48]"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#52525B] sm:text-base">
              {selectedProject.summary}
            </p>

            {selectedProject.statusNote && (
              <p className="mt-3 rounded-xl border border-[#E11D48]/40 bg-[#FFF1F2] px-4 py-2.5 text-xs font-medium text-[#9F1239]">
                Status: {selectedProject.statusNote}
              </p>
            )}

            {selectedProject.repoLinkNotice && (
              <p className="mt-3 rounded-xl border border-[#4338CA]/35 bg-[#EEF2FF] px-4 py-2.5 text-xs font-medium text-[#312E81]">
                Info tautan: {selectedProject.repoLinkNotice}
              </p>
            )}

            {/* Embedded preview with explicit Loading & Error states (R-27) */}
            {selectedProject.embedUrl && (
              <div className="mt-5">
                <div className="relative aspect-video w-full overflow-hidden rounded-[16px] border-2 border-[#18181B]/20 bg-[#0B2E3D]">
                  {embedStatus === 'loading' && (
                    <div
                      role="status"
                      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#0B2E3D] p-4 text-center text-white"
                    >
                      <span className="text-xs font-bold tracking-wide text-[#5EEAD4]">
                        MEMUAT PREVIEW MEDIA...
                      </span>
                      <p className="text-xs text-white/80">
                        Mengambil player video dari Google Drive.
                      </p>
                    </div>
                  )}

                  {embedStatus === 'error' ? (
                    <div
                      role="alert"
                      className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white"
                    >
                      <p className="font-display text-lg font-bold">Preview video gagal dimuat</p>
                      <p className="max-w-md text-xs text-white/85">
                        Browser atau izin embed Google Drive memblokir pemutaran langsung. Kamu bisa
                        coba muat ulang atau buka file aslinya di tab baru.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEmbedStatus('loading');
                            setEmbedAttempt((prev) => prev + 1);
                          }}
                          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#5EEAD4] px-4 text-xs font-bold text-[#18181B]"
                        >
                          Coba Muat Ulang
                        </button>
                        <a
                          href={selectedProject.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center rounded-xl border border-white px-4 text-xs font-bold text-white"
                        >
                          Buka di Google Drive
                        </a>
                      </div>
                    </div>
                  ) : (
                    <iframe
                      key={`${selectedProject.id}-${embedAttempt}`}
                      src={selectedProject.embedUrl}
                      title={`Preview video ${selectedProject.title}`}
                      className="h-full w-full"
                      allow="autoplay"
                      onLoad={() => setEmbedStatus('loaded')}
                      onError={() => setEmbedStatus('error')}
                    />
                  )}
                </div>

                {embedStatus !== 'error' && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#52525B]">
                    <span>Player embed Google Drive</span>
                    <button
                      type="button"
                      onClick={() => setEmbedStatus('error')}
                      className="cursor-pointer font-semibold text-[#4338CA] underline hover:text-[#18181B]"
                    >
                      Preview tidak tampil?
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#18181B]/12 pt-5">
              <a
                href={selectedProject.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E11D48] px-5 text-sm font-bold text-white transition-colors hover:bg-[#BE123C]"
              >
                <span>Buka Sumber di {selectedProject.platform}</span>
                <ExternalLinkIcon className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border-2 border-[#18181B]/25 px-5 text-sm font-bold text-[#18181B] hover:border-[#18181B]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
