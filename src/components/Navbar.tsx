import { useEffect, useState } from 'react';
import { CloseIcon } from './Icons';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Works', href: '#works' },
  { label: 'Services', href: '#services' },
  { label: 'Skills', href: '#skills' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="on-dark sticky top-0 z-40 border-b-2 border-white/15 bg-[#0B2E3D] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#E11D48] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <a
          href="#hero"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-2 font-display text-xl font-bold tracking-wide text-white transition-colors hover:text-[#5EEAD4]"
        >
          <img
            src="/logo-white.png"
            alt="Logo Aruvi"
            className="h-8 w-8 object-contain"
          />
          <span>ARUVI</span>
        </a>

        <div className="hidden items-center gap-2 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            className="ml-2 inline-flex min-h-[44px] items-center rounded-xl bg-[#E11D48] px-5 text-sm font-bold text-white transition-colors hover:bg-[#BE123C]"
          >
            Kontak
          </a>
        </div>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border-2 border-white/30 bg-[#124559] px-3.5 text-sm font-bold text-white transition-colors hover:border-[#5EEAD4] md:hidden"
        >
          {menuOpen ? (
            <>
              <CloseIcon className="h-4 w-4" />
              <span>Tutup</span>
            </>
          ) : (
            <span>Menu</span>
          )}
        </button>
      </nav>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t-2 border-white/15 bg-[#0B2E3D] px-4 pb-5 pt-3 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 text-base font-semibold text-white transition-colors hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-1 flex min-h-[44px] items-center justify-center rounded-xl bg-[#E11D48] px-4 text-base font-bold text-white transition-colors hover:bg-[#BE123C]"
            >
              Hubungi Aruvi
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
