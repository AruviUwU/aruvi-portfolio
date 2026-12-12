import { PROFILE, type CommissionStatus, type ServiceItem } from '../data/portfolio';
import { FilmReelIcon, MailMarkIcon } from './Icons';

interface CreativeServicesProps {
  services: ServiceItem[];
  commissionStatus: CommissionStatus;
}

export function CreativeServices({ services, commissionStatus }: CreativeServicesProps) {
  const isOpen = commissionStatus === 'Open';

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="on-dark border-y-2 border-white/15 bg-[#124559] py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#5EEAD4]">
              <FilmReelIcon className="h-4 w-4" />
              <span>RENDER QUEUE · VTUBER & CREATOR PRODUCTION</span>
            </div>
            <h2
              id="services-heading"
              className="mt-2 font-display text-[clamp(2rem,4.5vw,3rem)] font-bold leading-tight text-white"
            >
              Creative & Production Services
            </h2>
          </div>

          <div
            className={`inline-flex w-fit items-center gap-2.5 rounded-full border-2 border-white px-4 py-2 text-xs font-extrabold tracking-wide text-white ${
              isOpen ? 'bg-[#047857]' : 'bg-[#E11D48]'
            }`}
          >
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-white" />
            <span>COMMISSION STATUS: {commissionStatus.toUpperCase()}</span>
          </div>
        </div>

        <ol className="mt-10 divide-y-2 divide-white/15 overflow-hidden rounded-[24px] border-2 border-white/25 bg-[#0B2E3D]">
          {services.map((service) => (
            <li
              key={`${service.index}-${service.name}`}
              className="grid grid-cols-1 items-start gap-4 p-6 transition-colors hover:bg-[#10384A] md:grid-cols-12 md:items-center md:gap-6 sm:p-7"
            >
              <div className="flex items-center gap-4 md:col-span-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#5EEAD4] text-sm font-bold tabular-nums text-[#5EEAD4]">
                  {service.index}
                </span>
                <h3 className="font-display text-xl font-bold text-white">{service.name}</h3>
              </div>

              <p className="text-sm leading-relaxed text-white/85 md:col-span-5 sm:text-base">
                {service.scope}
              </p>

              <div className="md:col-span-3 md:text-right">
                <span className="inline-block rounded-lg border border-[#5EEAD4]/50 bg-[#124559] px-3 py-1.5 text-xs font-bold tabular-nums text-[#5EEAD4]">
                  {service.outputFormat}
                </span>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[18px] border-2 border-dashed border-white/30 bg-[#0B2E3D]/70 p-5 sm:flex-row sm:items-center">
          <p className="text-sm text-white/90">
            {isOpen ? (
              <>
                Slot commission saat ini sedang <strong className="text-[#5EEAD4]">Open</strong>.
                Kirim brief MV, Stinger, atau Stream Asset Pack langsung via email.
              </>
            ) : (
              <>
                Slot commission saat ini sedang <strong className="text-white">Closed</strong>.
                Untuk pertanyaan jadwal pembukaan slot berikutnya atau kolaborasi event, silakan kirim email.
              </>
            )}
          </p>
          <a
            href={`mailto:${PROFILE.contacts.email}?subject=${encodeURIComponent(
              isOpen ? 'Booking Commission Creative - Aruvi' : 'Inquiry Creative Schedule - Aruvi',
            )}`}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-[#E11D48] px-5 text-sm font-bold text-white transition-colors hover:bg-[#BE123C]"
          >
            <MailMarkIcon className="h-4 w-4" />
            <span>{isOpen ? 'Ajukan Commission' : 'Tanya Jadwal Slot'}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
