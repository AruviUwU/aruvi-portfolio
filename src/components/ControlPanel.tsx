import { useState } from 'react';
import { PROFILE, type CompetencyItem, type ToolGroup } from '../data/portfolio';
import { ChipIcon, KeyframeIcon } from './Icons';
import { IsometricControlDeck } from './IsometricControlDeck';

interface ControlPanelProps {
  competencies: CompetencyItem[];
  toolGroups: ToolGroup[];
}

export function ControlPanel({ competencies, toolGroups }: ControlPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [probeGain, setProbeGain] = useState<1 | 2>(1);

  const safeIndex = Math.min(activeIndex, Math.max(competencies.length - 1, 0));
  const activeCompetency = competencies[safeIndex];

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#047857]">
            <ChipIcon className="h-4 w-4" />
            <span>THE CONTROL PANEL · {PROFILE.institution.toUpperCase()}</span>
          </div>
          <h2
            id="skills-heading"
            className="mt-2 font-display text-[clamp(2rem,4.5vw,3rem)] font-bold leading-tight text-[#18181B]"
          >
            Academic Competencies & Tooling
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52525B] sm:text-base">
            Pilih salah satu bidang Teknik Elektro di bawah atau putar dial konsol isometrik untuk
            menginspeksi sinyal dan tingkat pendalaman tiap mata kuliah.
          </p>
        </div>

        {/* Interactive Isometric Signal Console */}
        {activeCompetency && (
          <IsometricControlDeck
            activeIndex={safeIndex}
            competency={activeCompetency}
            probeGain={probeGain}
            onSelectIndex={setActiveIndex}
            onToggleGain={() => setProbeGain((prev) => (prev === 1 ? 2 : 1))}
            totalChannels={competencies.length}
          />
        )}

        {/* Asymmetric 55/45 split below console */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 55% (7 cols): Interactive 6 Academic Focus channel buttons */}
          <div className="lg:col-span-7">
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#18181B]">
              <KeyframeIcon className="h-4 w-4 text-[#047857]" />
              <span>Academic Focus (S1 Teknik Elektro)</span>
            </h3>
            <p className="mt-1.5 text-sm text-[#52525B]">
              Klik bidang mana saja untuk mengirim sinyalnya ke layar konsol di atas.
            </p>

            <div className="mt-5 space-y-3.5" role="group" aria-label="Pilih bidang kompetensi akademik">
              {competencies.map((item, idx) => {
                const selected = idx === safeIndex;
                return (
                  <button
                    key={item.field}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveIndex(idx)}
                    className={`block w-full cursor-pointer rounded-[16px] border-2 p-4 text-left transition-colors ${
                      selected
                        ? 'border-[#18181B] bg-[#EEF2FF]/60 shadow-sm'
                        : 'border-[#18181B]/15 bg-[#F4F7F9] hover:border-[#18181B]/55'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-base font-bold text-[#18181B]">
                        <span className="mr-2 text-xs font-bold tabular-nums text-[#4338CA]">
                          CH 0{idx + 1}
                        </span>
                        {item.field}
                      </span>
                      <span className="text-xs font-bold tabular-nums text-[#047857]">
                        {item.level} / {item.maxLevel} segmen
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#52525B] sm:text-sm">{item.focusAreas}</p>

                    <div
                      aria-hidden="true"
                      className="mt-3 grid grid-cols-14 gap-1"
                    >
                      {Array.from({ length: item.maxLevel }).map((_, segIndex) => {
                        const filled = segIndex < item.level;
                        return (
                          <span
                            key={segIndex}
                            className={`h-3 rounded-[3px] border ${
                              filled
                                ? selected
                                  ? 'border-[#E11D48] bg-[#E11D48]'
                                  : 'border-[#047857] bg-[#047857]'
                                : 'border-[#18181B]/20 bg-white'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 45% (5 cols): 4 grouped tooling trays */}
          <div className="lg:col-span-5">
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#18181B]">
              <KeyframeIcon className="h-4 w-4 text-[#4338CA]" />
              <span>Tech Stack & Tooling</span>
            </h3>
            <p className="mt-1.5 text-sm text-[#52525B]">
              Perangkat keras, bahasa pemrograman, dan software post-production harian.
            </p>

            <div className="mt-5 space-y-4">
              {toolGroups.map((group) => {
                const badgeStyle =
                  group.track === 'engineering'
                    ? 'border-[#047857] bg-white text-[#047857]'
                    : group.track === 'creative'
                      ? 'border-[#4338CA] bg-white text-[#4338CA]'
                      : 'border-[#18181B] bg-white text-[#18181B]';

                return (
                  <div
                    key={group.group}
                    className="rounded-[16px] border-2 border-[#18181B]/15 bg-[#F4F7F9] p-4"
                  >
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#18181B]">
                      {group.group}
                    </h4>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {group.tools.map((tool) => (
                        <li
                          key={tool}
                          className={`rounded-lg border-2 px-3 py-1.5 text-xs font-bold ${badgeStyle}`}
                        >
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
