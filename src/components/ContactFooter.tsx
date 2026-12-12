import { useState } from 'react';
import { PROFILE, type CommissionStatus } from '../data/portfolio';
import {
  CheckIcon,
  ChipIcon,
  CopyIcon,
  ExternalLinkIcon,
  FilmReelIcon,
  GitHubMarkIcon,
  LinkedInMarkIcon,
  MailMarkIcon,
} from './Icons';

interface ContactFooterProps {
  commissionStatus: CommissionStatus;
  onOpenAdmin: () => void;
}

export function ContactFooter({ commissionStatus, onOpenAdmin }: ContactFooterProps) {
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'failed'>('idle');
  const isOpen = commissionStatus === 'Open';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contacts.email);
      setCopyFeedback('copied');
      window.setTimeout(() => setCopyFeedback('idle'), 3000);
    } catch {
      setCopyFeedback('failed');
    }
  };

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="on-dark border-t-4 border-[#E11D48] bg-[#0B2E3D] pt-16 pb-10 text-white"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-wide text-[#5EEAD4]">SEND A SIGNAL</p>
          <h2
            id="contact-heading"
            className="mt-2 font-display text-[clamp(2rem,4.5vw,2.75rem)] font-bold leading-tight text-white"
          >
            Terhubung dengan Aruvi
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
            Pilih jalur kontak sesuai kebutuhan: diskusi magang atau kolaborasi riset Teknik Elektro,
            atau pertanyaan jadwal proyek kreatif.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[20px] border-2 border-white/20 bg-[#124559] p-6">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#5EEAD4]">
              <ChipIcon className="h-4 w-4" />
              <span>ENGINEERING & ACADEMIC</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Magang, Riset & Proyek Sistem
            </h3>
            <p className="mt-2 text-sm text-white/85">
              Terbuka untuk kolaborasi sistem kendali, embedded, computer vision, dan software engineering.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={PROFILE.contacts.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-between rounded-xl border-2 border-white/20 bg-[#0B2E3D] px-4 text-sm font-semibold text-white transition-colors hover:border-[#5EEAD4]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <GitHubMarkIcon className="h-4 w-4 text-[#5EEAD4]" />
                  <span>{PROFILE.contacts.githubLabel}</span>
                </span>
                <ExternalLinkIcon className="h-4 w-4 text-white/75" />
              </a>

              <a
                href={PROFILE.contacts.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-between rounded-xl border-2 border-white/20 bg-[#0B2E3D] px-4 text-sm font-semibold text-white transition-colors hover:border-[#5EEAD4]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <LinkedInMarkIcon className="h-4 w-4 text-[#5EEAD4]" />
                  <span>LinkedIn ({PROFILE.fullName})</span>
                </span>
                <ExternalLinkIcon className="h-4 w-4 text-white/75" />
              </a>
            </div>
          </div>

          <div className="rounded-[20px] border-2 border-white/20 bg-[#124559] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#FDA4AF]">
                <FilmReelIcon className="h-4 w-4" />
                <span>CREATIVE & PRODUCTION</span>
              </span>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-bold text-white ${
                  isOpen ? 'bg-[#047857]' : 'bg-[#E11D48]'
                }`}
              >
                Commission: {commissionStatus}
              </span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Direct Email & Inquiry Jadwal
            </h3>
            <p className="mt-2 text-sm text-white/85">
              {isOpen
                ? 'Commission VTuber sedang dibuka. Kirim brief MV, Stinger, atau overlay langsung via email.'
                : 'Commission VTuber sedang ditutup sementara. Kirim pesan langsung via email untuk kebutuhan event atau informasi jadwal buka berikutnya.'}
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={`mailto:${PROFILE.contacts.email}`}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#E11D48] px-4 text-sm font-bold text-white transition-colors hover:bg-[#BE123C]"
              >
                <MailMarkIcon className="h-4 w-4" />
                <span>Kirim Email</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-white/30 bg-[#0B2E3D] px-4 text-sm font-bold text-white transition-colors hover:border-[#5EEAD4]"
              >
                {copyFeedback === 'copied' ? (
                  <>
                    <CheckIcon className="h-4 w-4 text-[#5EEAD4]" />
                    <span>Email Disalin</span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-4 w-4" />
                    <span>Salin Email</span>
                  </>
                )}
              </button>
            </div>

            <p role="status" aria-live="polite" className="mt-3 text-xs font-semibold text-[#5EEAD4]">
              {copyFeedback === 'copied' && `Tersalin ke clipboard: ${PROFILE.contacts.email}`}
              {copyFeedback === 'failed' && `Salin manual alamat email: ${PROFILE.contacts.email}`}
              {copyFeedback === 'idle' && PROFILE.contacts.email}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/80 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <img src="/logo-white.png" alt="Logo Aruvi" className="h-6 w-6 object-contain" />
            <p>
              Crafted by <strong className="text-white">{PROFILE.handle}</strong> ({PROFILE.fullName}).
              Where engineering logic meets visual art.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <p className="font-semibold text-[#5EEAD4]">{PROFILE.institution}</p>
            <a
              href="/admin"
              onClick={(event) => {
                event.preventDefault();
                onOpenAdmin();
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-bold text-white/80 underline-offset-4 transition-colors hover:text-[#5EEAD4] hover:underline"
            >
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
