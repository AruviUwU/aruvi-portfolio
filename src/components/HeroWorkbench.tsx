import { useState } from 'react';
import type { ProjectCategory } from '../data/portfolio';
import { ChipIcon, CursorSelectIcon, FilmReelIcon, KeyframeIcon } from './Icons';
import {
  ThreeLaptopCanvas,
  type ActiveHandle,
  type CameraPreset,
} from './ThreeLaptopCanvas';

interface HeroWorkbenchProps {
  onSelectTrack: (track: ProjectCategory) => void;
}

const HANDLE_READOUT: Record<ActiveHandle, { layer: string; spec: string }> = {
  circuits: {
    layer: 'Layer R: Circuits',
    spec: 'ESP32 · OpenCV · PID · S1 Teknik Elektro S5',
  },
  pixels: {
    layer: 'Layer O: Pixels',
    spec: 'After Effects · Premiere · 1080p/4K 60FPS',
  },
  keyframe: {
    layer: 'Keyframe: Ease In/Out',
    spec: 'Circuits & Pixels · Hybrid Portfolio 2026',
  },
};

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'front', label: 'Depan' },
  { id: 'angled', label: 'Sudut 3/4' },
  { id: 'top', label: 'Atas' },
];

export function HeroWorkbench({ onSelectTrack }: HeroWorkbenchProps) {
  const [activeHandle, setActiveHandle] = useState<ActiveHandle>('circuits');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('front');

  const jumpToWorks = (track: ProjectCategory) => {
    onSelectTrack(track);
    document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="on-dark relative overflow-x-clip bg-[#0B2E3D] text-white"
      aria-labelledby="hero-title"
    >
      <div className="blueprint-grid relative pb-8 pt-6 sm:pb-10 sm:pt-8 lg:pb-12">
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h1 id="hero-title" className="sr-only">
            Portfolio Aruvi (Muhammad Fauzan Alviansyah): Electrical Engineering Student dan Visual Editor
          </h1>

          {/* Top interactive readout + 3D camera controls */}
          <div className="mb-4 flex flex-col justify-between gap-3 rounded-2xl border-2 border-white/15 bg-[#0B2E3D]/90 px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
              <span className="font-bold text-[#5EEAD4]">{HANDLE_READOUT[activeHandle].layer}</span>
              <span className="text-white/85">{HANDLE_READOUT[activeHandle].spec}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Pilih sudut kamera laptop 3D">
              <span className="mr-1 text-xs font-semibold text-white/75">Kamera 3D:</span>
              {CAMERA_PRESETS.map((preset) => {
                const active = cameraPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCameraPreset(preset.id)}
                    className={`min-h-[44px] cursor-pointer rounded-lg border px-3.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#5EEAD4] bg-[#5EEAD4] text-[#18181B]'
                        : 'border-white/25 bg-[#124559] text-white hover:border-[#5EEAD4]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D Three.js Stage with floating interactive PORTFOLIO typography */}
          <div className="relative overflow-hidden rounded-[24px] border-2 border-white/20 bg-gradient-to-b from-[#0F3A4D] via-[#124559] to-[#0B2E3D] shadow-2xl">
            <ThreeLaptopCanvas activeHandle={activeHandle} cameraPreset={cameraPreset} />

            {/* Interactive chunky PORTFOLIO overlay centered cleanly over the 3D screen */}
            <div className="pointer-events-none absolute inset-x-0 top-5 z-10 flex flex-col items-center px-2 sm:top-10 sm:px-4 lg:top-12">
              <div className="flex flex-nowrap items-center justify-center gap-x-0.5 font-display text-[clamp(1.75rem,7vw,5.1rem)] font-bold leading-none select-none sm:gap-x-1">
                <span className="letter-3d-mint inline-block -rotate-6">P</span>
                <span className="letter-3d-mint inline-block rotate-2">O</span>

                <button
                  type="button"
                  onClick={() => setActiveHandle('circuits')}
                  aria-pressed={activeHandle === 'circuits'}
                  aria-label="Aktifkan tampilan layar Engineering pada laptop 3D"
                  className={`pointer-events-auto relative mx-1 inline-flex cursor-pointer items-center justify-center rounded-sm border-2 px-1.5 py-0.5 transition-transform hover:scale-105 ${
                    activeHandle === 'circuits'
                      ? 'border-[#E11D48] bg-[#E11D48]/20 -rotate-3'
                      : 'border-white/80 bg-[#0B2E3D]/25 -rotate-2'
                  }`}
                >
                  <span className="letter-3d-ribbon inline-block">R</span>
                  <span aria-hidden="true" className="absolute -left-1.5 -top-1.5 h-2.5 w-2.5 border border-[#0B2E3D] bg-[#E11D48]" />
                  <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 border border-[#0B2E3D] bg-[#E11D48]" />
                  <span aria-hidden="true" className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border border-[#0B2E3D] bg-[#E11D48]" />
                  <span aria-hidden="true" className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border border-[#0B2E3D] bg-[#E11D48]" />
                  <CursorSelectIcon className="pointer-events-none absolute -bottom-4 -left-3 h-5 w-5 text-[#E11D48]" />
                </button>

                <span className="letter-3d-mint inline-block rotate-3">T</span>
                <span className="letter-3d-mint inline-block -rotate-3">F</span>

                <button
                  type="button"
                  onClick={() => setActiveHandle('pixels')}
                  aria-pressed={activeHandle === 'pixels'}
                  aria-label="Aktifkan tampilan layar Visual Editor pada laptop 3D"
                  className={`pointer-events-auto relative mx-1 inline-flex cursor-pointer items-center justify-center rounded-sm border-2 px-1.5 py-0.5 transition-transform hover:scale-105 ${
                    activeHandle === 'pixels'
                      ? 'border-[#5EEAD4] bg-[#4338CA]/40 rotate-2'
                      : 'border-white/80 bg-[#0B2E3D]/25 rotate-1'
                  }`}
                >
                  <span className="letter-3d-paper inline-block">O</span>
                  <span aria-hidden="true" className="absolute -left-1.5 -top-1.5 h-2.5 w-2.5 border border-[#0B2E3D] bg-[#5EEAD4]" />
                  <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 border border-[#0B2E3D] bg-[#5EEAD4]" />
                  <span aria-hidden="true" className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border border-[#0B2E3D] bg-[#5EEAD4]" />
                  <span aria-hidden="true" className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border border-[#0B2E3D] bg-[#5EEAD4]" />
                  <CursorSelectIcon className="pointer-events-none absolute -bottom-4 -left-2 h-5 w-5 text-[#5EEAD4]" />
                </button>

                <span className="letter-3d-mint inline-block -rotate-2">L</span>

                <span className="relative inline-flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => setActiveHandle('keyframe')}
                    aria-pressed={activeHandle === 'keyframe'}
                    aria-label="Aktifkan tampilan hybrid pada laptop 3D"
                    className={`pointer-events-auto mb-0.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-2 transition-transform hover:scale-110 sm:mb-1 sm:h-7 sm:w-7 ${
                      activeHandle === 'keyframe'
                        ? 'border-white bg-[#E11D48] text-white'
                        : 'border-[#5EEAD4] bg-[#4338CA] text-white'
                    }`}
                  >
                    <KeyframeIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                  <span className="letter-3d-mint inline-block rotate-2">I</span>
                </span>

                <span className="letter-3d-mint inline-block -rotate-6">O</span>
              </div>

              {/* Dual-identity pill tags right under the title */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-5 sm:gap-5">
                <span className="inline-flex -rotate-2 items-center gap-1.5 rounded-full border-2 border-white bg-[#047857] px-3 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-md sm:gap-2 sm:px-4 sm:py-1.5 sm:text-sm">
                  <ChipIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  ELECTRICAL ENG.
                </span>
                <span className="inline-flex rotate-2 items-center gap-1.5 rounded-full border-2 border-white bg-[#4338CA] px-3 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-md sm:gap-2 sm:px-4 sm:py-1.5 sm:text-sm">
                  <FilmReelIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  VISUAL EDITOR
                </span>
              </div>
            </div>

            {/* Subtle interaction hint at bottom-left of 3D stage */}
            <p className="pointer-events-none absolute bottom-3 left-4 z-10 rounded-lg bg-[#0B2E3D]/90 px-3 py-1.5 text-xs font-semibold text-white/90">
              Geser laptop untuk memutar · Klik huruf R, O, atau Keyframe untuk ganti mode layar
            </p>
          </div>
        </div>
      </div>

      {/* Grounded positioning strip + 2 specific CTAs */}
      <div className="border-t-2 border-white/15 bg-[#0B2E3D] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-wide text-[#5EEAD4]">
              MUHAMMAD FAUZAN ALVIANSYAH (ARUVI) · UNIVERSITAS TELKOM S5
            </p>
            <p className="mt-2 text-base leading-relaxed text-white/95 sm:text-lg">
              Mahasiswa S1 Teknik Elektro dan Visual Editor di ekosistem VTuber serta acara kreatif.
              Menjembatani sistem kendali, pemrosesan citra, dan produksi video berenergi tinggi.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={() => jumpToWorks('engineering')}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#5EEAD4] bg-[#124559] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#047857]"
            >
              <ChipIcon className="h-4 w-4 text-[#5EEAD4]" />
              <span>Lihat Proyek Elektro</span>
            </button>
            <button
              type="button"
              onClick={() => jumpToWorks('creative')}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#E11D48] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#BE123C]"
            >
              <FilmReelIcon className="h-4 w-4" />
              <span>Lihat Karya Visual Editor</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
