import { useState } from 'react';
import { PROFILE } from '../data/portfolio';
import {
  CursorSelectIcon,
  GitHubMarkIcon,
  GridGuideIcon,
  KeyframeIcon,
  LinkedInMarkIcon,
  MailMarkIcon,
  MaskFrameIcon,
  TimelinePlayIcon,
} from './Icons';

type EditorOverlay = 'select' | 'grid' | 'mask' | 'timeline';

export function AboutScrapbook() {
  const [overlayMode, setOverlayMode] = useState<EditorOverlay>('select');

  const scrollToWorks = () => {
    document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="blueprint-grid relative overflow-x-clip border-t-2 border-white/15 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-[24px] border-[3px] border-[#E11D48] bg-white p-6 paper-card-shadow sm:p-8 lg:p-10">
          {/* Stacked HELLO MY NAME IS pills overlapping the top-left border */}
          <div
            aria-hidden="true"
            className="absolute -top-5 left-5 flex flex-wrap items-center gap-1.5 sm:left-8 sm:gap-2"
          >
            <span className="-rotate-3 rounded-full bg-[#E11D48] px-3.5 py-1 font-display text-xs font-bold tracking-wider text-white shadow-sm sm:text-sm">
              HELLO,
            </span>
            <span className="rotate-1 rounded-full border-2 border-[#E11D48] bg-white px-3.5 py-1 font-display text-xs font-bold tracking-wider text-[#18181B] shadow-sm sm:text-sm">
              MY NAME
            </span>
            <span className="-rotate-2 rounded-full bg-[#4338CA] px-3 py-1 font-display text-xs font-bold tracking-wider text-white shadow-sm sm:text-sm">
              IS
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 pt-4 lg:grid-cols-12 lg:gap-8">
            {/* Left column (60%): Mixed display lettering + dashed monospace bio + real links */}
            <div className="lg:col-span-7">
              <div
                aria-label="Aruvi"
                className="flex flex-wrap items-center gap-2 font-display text-[clamp(2.75rem,7vw,4.5rem)] font-bold leading-none sm:gap-3"
              >
                <span className="-rotate-3 text-[#047857]">A</span>
                <span className="relative inline-flex rotate-2 items-center justify-center border-2 border-[#4338CA] bg-[#EEF2FF] px-2.5 py-0.5 text-[#4338CA]">
                  R
                  <span aria-hidden="true" className="absolute -left-1.5 -top-1.5 h-2.5 w-2.5 border border-white bg-[#E11D48]" />
                  <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 border border-white bg-[#E11D48]" />
                  <span aria-hidden="true" className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border border-white bg-[#E11D48]" />
                  <span aria-hidden="true" className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border border-white bg-[#E11D48]" />
                </span>
                <span className="-rotate-2 text-[#124559]">U</span>
                <span className="rotate-3 text-[#E11D48]">V</span>
                <span className="-rotate-3 rounded-lg bg-[#18181B] px-2.5 text-white">I</span>
              </div>

              <div className="mt-5 flex items-center gap-2">
                <KeyframeIcon className="h-4 w-4 text-[#4338CA]" />
                <h2 id="about-heading" className="text-lg font-extrabold text-[#18181B]">
                  About Me
                </h2>
                <span className="text-xs font-medium text-[#52525B]">
                  ({PROFILE.fullName})
                </span>
              </div>

              {/* Dashed bio box using clean DM Sans instead of monospace */}
              <div className="mt-3 rounded-[16px] border-2 border-dashed border-[#E11D48]/70 bg-[#FFFDF9] p-4 text-[14.5px] leading-relaxed text-[#18181B] sm:p-5 sm:text-[15px]">
                <p className="font-semibold text-[#4338CA]">"{PROFILE.quote}"</p>
                <p className="mt-3">{PROFILE.bioLead}</p>
                <ul className="mt-3 space-y-2 border-t border-dashed border-[#18181B]/15 pt-3">
                  {PROFILE.bioBullets.map((item) => (
                    <li key={item.label}>
                      <span className="font-semibold text-[#047857]">{item.label}:</span> {item.detail}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[#52525B] italic">{PROFILE.maskNote}</p>
              </div>

              {/* Real social & contact links */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={PROFILE.contacts.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#18181B] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#4338CA] sm:text-sm"
                >
                  <GitHubMarkIcon className="h-4 w-4" />
                  <span>AruviUwU</span>
                </a>
                <a
                  href={PROFILE.contacts.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#4338CA] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#312E81] sm:text-sm"
                >
                  <LinkedInMarkIcon className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={`mailto:${PROFILE.contacts.email}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E11D48] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#BE123C] sm:text-sm"
                >
                  <MailMarkIcon className="h-4 w-4" />
                  <span>{PROFILE.contacts.email}</span>
                </a>
              </div>
            </div>

            {/* Right column (40%): Pop-out bg alpha.png collage + interactive AE toolbar */}
            <div className="relative mx-auto w-full max-w-sm pt-6 lg:col-span-5 lg:max-w-none lg:pt-2">
              {/* THIS IS ME pills */}
              <div
                aria-hidden="true"
                className="mb-3 flex items-center justify-center gap-1.5 lg:justify-end"
              >
                <span className="-rotate-3 rounded-full bg-[#E11D48] px-3 py-1 font-display text-xs font-bold text-white">
                  THIS
                </span>
                <span className="rotate-2 rounded-full bg-[#4338CA] px-3 py-1 font-display text-xs font-bold text-white">
                  IS
                </span>
                <span className="-rotate-2 rounded-full bg-[#047857] px-3 py-1 font-display text-xs font-bold text-white">
                  ME
                </span>
              </div>

              <div className="relative mx-auto flex min-h-[380px] max-w-[330px] items-center justify-center sm:min-h-[420px]">
                {/* Tilted background scrapbook sheet */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-6 top-10 rotate-3 rounded-[20px] border-2 border-[#18181B]/15 bg-[#FDE68A]"
                />

                {/* Inner dark indigo viewfinder card so vest + red ribbon pop */}
                <div className="relative h-[340px] w-[265px] -rotate-2 overflow-visible rounded-[18px] border-[4px] border-white bg-[#1B1F4B] shadow-xl sm:h-[370px] sm:w-[290px]">
                  {/* Optional active overlays controlled by the floating AE toolbar */}
                  {overlayMode === 'grid' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 z-10 grid grid-cols-3 grid-rows-3 border border-[#5EEAD4]/75"
                    >
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <span key={idx} className="border border-[#5EEAD4]/35" />
                      ))}
                    </div>
                  )}

                  {overlayMode === 'mask' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2 z-10 rounded-[12px] border-2 border-dashed border-[#E11D48] bg-[#E11D48]/15"
                    />
                  )}

                  {overlayMode === 'timeline' && (
                    <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between rounded-md bg-[#0B2E3D]/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#5EEAD4] tabular-nums">
                      <span>COMP 60FPS</span>
                      <span>00:00:24:12</span>
                    </div>
                  )}

                  {/* Full-body cutout portrait breaking out of top and bottom of frame */}
                  <img
                    src="/aruvi-cutout.png"
                    alt="Foto Muhammad Fauzan Alviansyah (Aruvi) mengenakan kacamata, kemeja hitam, vest krem, dan dasi pita merah"
                    className="cutout-shadow pointer-events-none relative z-10 mx-auto -mt-10 h-[395px] w-auto max-w-none object-contain sm:-mt-12 sm:h-[435px]"
                  />

                  {/* Selection bounding box overlay (active in select mode) */}
                  {overlayMode === 'select' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 z-20 rounded-[14px] border-2 border-[#4338CA]"
                    >
                      <span className="absolute -left-1.5 -top-1.5 h-3 w-3 border-2 border-white bg-[#4338CA]" />
                      <span className="absolute -right-1.5 -top-1.5 h-3 w-3 border-2 border-white bg-[#4338CA]" />
                      <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 border-2 border-white bg-[#4338CA]" />
                      <span className="absolute -bottom-1.5 -right-1.5 h-3 w-3 border-2 border-white bg-[#4338CA]" />
                    </div>
                  )}
                </div>

                {/* Single subtle translucent floating AE toolbar (R-10 dose cap = 1 element) */}
                <div
                  role="group"
                  aria-label="Toolbar preview viewfinder After Effects"
                  className="on-dark transform-gpu absolute bottom-20 left-0 z-30 flex items-center gap-1 rounded-xl border border-white/25 bg-[#18181B]/95 p-1.5 text-white shadow-lg backdrop-blur-sm sm:-left-4"
                >
                  {(
                    [
                      { id: 'select', label: 'Transform box', icon: CursorSelectIcon },
                      { id: 'grid', label: 'Safe grid', icon: GridGuideIcon },
                      { id: 'mask', label: 'Alpha mask', icon: MaskFrameIcon },
                      { id: 'timeline', label: 'Timecode', icon: TimelinePlayIcon },
                    ] as const
                  ).map((tool) => {
                    const Icon = tool.icon;
                    const active = overlayMode === tool.id;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setOverlayMode(tool.id)}
                        aria-pressed={active}
                        aria-label={tool.label}
                        title={tool.label}
                        className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                          active
                            ? 'bg-[#E11D48] text-white'
                            : 'text-white/85 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action pill echoing the reference bottom pill */}
              <div className="mt-5 flex justify-center lg:justify-end">
                <button
                  type="button"
                  onClick={scrollToWorks}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border-2 border-[#18181B] bg-[#4338CA] px-6 py-2.5 font-display text-sm font-bold tracking-wide text-white shadow-md transition-colors hover:bg-[#312E81]"
                >
                  <span>LIHAT KARYA SAYA</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
