import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { AboutScrapbook } from './components/AboutScrapbook';
import { ContactFooter } from './components/ContactFooter';
import { ControlPanel } from './components/ControlPanel';
import { CreativeServices } from './components/CreativeServices';
import { HeroWorkbench } from './components/HeroWorkbench';
import { Navbar } from './components/Navbar';
import { SelectedWorks, type WorksFilter } from './components/SelectedWorks';
import {
  deriveEmbedUrl,
  getInitialEditablePayload,
  type EditablePortfolioPayload,
} from './data/portfolio';

const AdminPanel = lazy(() => import('./components/AdminPanel'));

function isAdminLocation(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || window.location.hash === '#/admin';
}

export default function App() {
  const [worksFilter, setWorksFilter] = useState<WorksFilter>('all');
  const [showAdmin, setShowAdmin] = useState<boolean>(() => isAdminLocation());
  const [content, setContent] = useState<EditablePortfolioPayload>(() =>
    getInitialEditablePayload(),
  );

  useEffect(() => {
    const syncRoute = () => setShowAdmin(isAdminLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Hydrate live portfolio content from Vercel Blob / local API after 0ms initial paint.
  useEffect(() => {
    let cancelled = false;
    async function fetchLiveContent() {
      try {
        const res = await fetch('/api/content', { cache: 'no-store' });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return;
        const payload = (await res.json()) as EditablePortfolioPayload;
        if (!cancelled && payload?.works && payload?.services && payload?.skills) {
          setContent(payload);
        }
      } catch {
        // Keep bundled defaults cleanly if offline.
      }
    }
    fetchLiveContent();
    return () => {
      cancelled = true;
    };
  }, [showAdmin]);

  const projects = useMemo(
    () =>
      content.works.map((item) => ({
        ...item,
        embedUrl: deriveEmbedUrl(item.url),
      })),
    [content.works],
  );

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setShowAdmin(true);
    window.scrollTo({ top: 0 });
  };

  const navigateHome = () => {
    window.history.pushState({}, '', '/');
    setShowAdmin(false);
    window.scrollTo({ top: 0 });
  };

  if (showAdmin) {
    return (
      <Suspense
        fallback={
          <div className="blueprint-grid on-dark flex min-h-dvh items-center justify-center p-6 text-white">
            <p className="font-display text-xl font-bold text-[#5EEAD4]">Memuat Admin Panel...</p>
          </div>
        }
      >
        <AdminPanel
          onNavigateHome={navigateHome}
          onContentSaved={(updated) => setContent(updated)}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-dvh bg-[#F4F7F9] text-[#18181B]">
      <Navbar />
      <main id="main-content">
        <HeroWorkbench onSelectTrack={(track) => setWorksFilter(track)} />
        <AboutScrapbook />
        <SelectedWorks
          projects={projects}
          activeFilter={worksFilter}
          onFilterChange={setWorksFilter}
        />
        <CreativeServices
          services={content.services.services}
          commissionStatus={content.services.commissionStatus}
        />
        <ControlPanel
          competencies={content.skills.competencies}
          toolGroups={content.skills.toolGroups}
        />
      </main>
      <ContactFooter
        commissionStatus={content.services.commissionStatus}
        onOpenAdmin={openAdmin}
      />
    </div>
  );
}
