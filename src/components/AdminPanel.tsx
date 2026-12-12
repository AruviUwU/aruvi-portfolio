import { useEffect, useState, type FormEvent } from 'react';
import {
  deriveEmbedUrl,
  getInitialEditablePayload,
  type CommissionStatus,
  type EditablePortfolioPayload,
  type ProjectCategory,
  type ProjectPlatform,
  type ProjectRecord,
  type ToolGroup,
} from '../data/portfolio';
import { CheckIcon, CloseIcon } from './Icons';

interface AdminPanelProps {
  onNavigateHome: () => void;
  onContentSaved: (updated: EditablePortfolioPayload) => void;
}

type AdminTab = 'works' | 'services' | 'skills';

const PLATFORMS: ProjectPlatform[] = ['GitHub', 'Instagram', 'Google Drive', 'YouTube', 'Web'];
const TRACKS: { id: ToolGroup['track']; label: string }[] = [
  { id: 'engineering', label: 'Engineering' },
  { id: 'creative', label: 'Creative' },
  { id: 'neutral', label: 'Umum / Dev' },
];

export default function AdminPanel({ onNavigateHome, onContentSaved }: AdminPanelProps) {
  const [authState, setAuthState] = useState<'checking' | 'unauthenticated' | 'authenticated' | 'unavailable'>('checking');
  const [storageMode, setStorageMode] = useState<'local' | 'blob' | 'readonly'>('local');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('works');
  const [data, setData] = useState<EditablePortfolioPayload>(() => getInitialEditablePayload());
  const [dirty, setDirty] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');
  const [confirmDeleteWorkId, setConfirmDeleteWorkId] = useState<string | null>(null);
  const [newToolInputs, setNewToolInputs] = useState<Record<number, string>>({});

  const loadServerContent = async () => {
    const res = await fetch('/api/admin/content', { credentials: 'same-origin' });
    if (res.ok) {
      const json = (await res.json()) as EditablePortfolioPayload;
      setData(json);
      setDirty(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function checkSession() {
      try {
        const res = await fetch('/api/admin/session', { credentials: 'same-origin' });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          if (!cancelled) setAuthState('unavailable');
          return;
        }
        const json = (await res.json()) as {
          authenticated?: boolean;
          configured?: boolean;
          storageMode?: 'local' | 'blob' | 'readonly';
        };
        if (cancelled) return;
        if (json.storageMode) setStorageMode(json.storageMode);
        if (json.authenticated) {
          await loadServerContent();
          if (!cancelled) setAuthState('authenticated');
        } else {
          setAuthState('unauthenticated');
          if (json.configured === false) {
            setLoginError('ADMIN_PASSWORD belum diatur di file .env.local.');
          }
        }
      } catch {
        if (!cancelled) setAuthState('unavailable');
      }
    }
    checkSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoginError('');
    if (!password.trim()) {
      setLoginError('Masukkan password admin terlebih dahulu.');
      return;
    }

    setLoginBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Request': '1',
        },
        body: JSON.stringify({ password }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setAuthState('unavailable');
        return;
      }

      const json = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !json.authenticated) {
        setLoginError(json.error || 'Login gagal. Periksa kembali password kamu.');
        return;
      }

      setPassword('');
      await loadServerContent();
      setAuthState('authenticated');
    } catch {
      setLoginError('Server admin tidak dapat dijangkau.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-Admin-Request': '1' },
      });
    } finally {
      setAuthState('unauthenticated');
      setPassword('');
      setSaveState('idle');
      setSaveMessage('');
    }
  };

  const markChanged = (updater: (prev: EditablePortfolioPayload) => EditablePortfolioPayload) => {
    setData((prev) => updater(prev));
    setDirty(true);
    setSaveState('idle');
    setSaveMessage('');
  };

  const handleSave = async () => {
    setSaveState('saving');
    setSaveMessage('Menyimpan perubahan ke src/content/*.json...');
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Request': '1',
        },
        body: JSON.stringify(data),
      });

      const json = (await res.json()) as { saved?: boolean; data?: EditablePortfolioPayload; error?: string };
      if (res.status === 401) {
        setAuthState('unauthenticated');
        setLoginError(json.error || 'Sesi berakhir. Silakan login kembali.');
        return;
      }
      if (!res.ok || !json.saved) {
        setSaveState('error');
        setSaveMessage(json.error || 'Gagal menyimpan data.');
        return;
      }

      const savedPayload = json.data || data;
      setData(savedPayload);
      onContentSaved(savedPayload);
      setDirty(false);
      setSaveState('saved');
      setSaveMessage(
        storageMode === 'blob'
          ? 'Berhasil disimpan ke Vercel Blob. Perubahan langsung tayang di portofolio.'
          : 'Berhasil disimpan ke works.json, services.json, dan skills.json.',
      );
    } catch {
      setSaveState('error');
      setSaveMessage('Gagal terhubung ke server admin. Pastikan server dev sedang aktif.');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aruvi-portfolio-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Works handlers
  const addWork = () => {
    const newItem: ProjectRecord = {
      id: `proyek-${Date.now().toString(36)}`,
      title: 'Proyek Baru',
      category: 'engineering',
      summary: 'Tuliskan deskripsi singkat proyek ini.',
      url: 'https://github.com/AruviUwU',
      platform: 'GitHub',
      domainLabel: 'Engineering',
    };
    markChanged((prev) => ({ ...prev, works: [newItem, ...prev.works] }));
  };

  const updateWork = (idx: number, patch: Partial<ProjectRecord>) => {
    markChanged((prev) => {
      const next = [...prev.works];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, works: next };
    });
  };

  const moveWork = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.works.length) return;
    markChanged((prev) => {
      const next = [...prev.works];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return { ...prev, works: next };
    });
  };

  const deleteWork = (idx: number) => {
    markChanged((prev) => ({
      ...prev,
      works: prev.works.filter((_, i) => i !== idx),
    }));
    setConfirmDeleteWorkId(null);
  };

  // Services handlers
  const setCommissionStatus = (status: CommissionStatus) => {
    markChanged((prev) => ({
      ...prev,
      services: { ...prev.services, commissionStatus: status },
    }));
  };

  const addService = () => {
    markChanged((prev) => {
      const nextIndex = String(prev.services.services.length + 1).padStart(2, '0');
      return {
        ...prev,
        services: {
          ...prev.services,
          services: [
            ...prev.services.services,
            {
              index: nextIndex,
              name: 'Layanan Baru',
              scope: 'Jelaskan cakupan deliverable layanan ini.',
              outputFormat: '1080p 60FPS',
            },
          ],
        },
      };
    });
  };

  const updateService = (idx: number, field: 'name' | 'scope' | 'outputFormat', value: string) => {
    markChanged((prev) => {
      const next = [...prev.services.services];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, services: { ...prev.services, services: next } };
    });
  };

  const deleteService = (idx: number) => {
    markChanged((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        services: prev.services.services
          .filter((_, i) => i !== idx)
          .map((item, i) => ({ ...item, index: String(i + 1).padStart(2, '0') })),
      },
    }));
  };

  // Skills handlers
  const addCompetency = () => {
    markChanged((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        competencies: [
          ...prev.skills.competencies,
          { field: 'Bidang Baru', focusAreas: 'Topik utama yang dipelajari', level: 6, maxLevel: 14 },
        ],
      },
    }));
  };

  const updateCompetency = (idx: number, patch: Partial<{ field: string; focusAreas: string; level: number }>) => {
    markChanged((prev) => {
      const next = [...prev.skills.competencies];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, skills: { ...prev.skills, competencies: next } };
    });
  };

  const deleteCompetency = (idx: number) => {
    if (data.skills.competencies.length <= 1) return;
    markChanged((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        competencies: prev.skills.competencies.filter((_, i) => i !== idx),
      },
    }));
  };

  const addToolToGroup = (groupIdx: number) => {
    const raw = (newToolInputs[groupIdx] || '').trim();
    if (!raw) return;
    markChanged((prev) => {
      const nextGroups = [...prev.skills.toolGroups];
      const existing = nextGroups[groupIdx].tools;
      if (existing.includes(raw)) return prev;
      nextGroups[groupIdx] = { ...nextGroups[groupIdx], tools: [...existing, raw] };
      return { ...prev, skills: { ...prev.skills, toolGroups: nextGroups } };
    });
    setNewToolInputs((prev) => ({ ...prev, [groupIdx]: '' }));
  };

  const removeToolFromGroup = (groupIdx: number, toolIdx: number) => {
    markChanged((prev) => {
      const nextGroups = [...prev.skills.toolGroups];
      nextGroups[groupIdx] = {
        ...nextGroups[groupIdx],
        tools: nextGroups[groupIdx].tools.filter((_, i) => i !== toolIdx),
      };
      return { ...prev, skills: { ...prev.skills, toolGroups: nextGroups } };
    });
  };

  const updateToolGroupMeta = (groupIdx: number, patch: Partial<Pick<ToolGroup, 'group' | 'track'>>) => {
    markChanged((prev) => {
      const nextGroups = [...prev.skills.toolGroups];
      nextGroups[groupIdx] = { ...nextGroups[groupIdx], ...patch };
      return { ...prev, skills: { ...prev.skills, toolGroups: nextGroups } };
    });
  };

  const addToolGroup = () => {
    markChanged((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        toolGroups: [
          ...prev.skills.toolGroups,
          { group: 'Kelompok Tool Baru', track: 'neutral', tools: [] },
        ],
      },
    }));
  };

  const deleteToolGroup = (groupIdx: number) => {
    markChanged((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        toolGroups: prev.skills.toolGroups.filter((_, i) => i !== groupIdx),
      },
    }));
  };

  // Loading state while checking auth cookie
  if (authState === 'checking') {
    return (
      <div className="blueprint-grid on-dark flex min-h-dvh items-center justify-center p-4 text-white">
        <div role="status" className="rounded-[24px] border-2 border-white/25 bg-[#0B2E3D] px-8 py-7 text-center">
          <p className="font-display text-xl font-bold text-[#5EEAD4]">Memeriksa sesi admin...</p>
          <p className="mt-2 text-sm text-white/80">Menghubungi endpoint autentikasi lokal.</p>
        </div>
      </div>
    );
  }

  // Honest fallback if opened on a static build without backend server middleware
  if (authState === 'unavailable') {
    return (
      <div className="blueprint-grid on-dark flex min-h-dvh items-center justify-center p-4 text-white">
        <div className="w-full max-w-lg rounded-[24px] border-2 border-[#E11D48] bg-[#0B2E3D] p-7 shadow-2xl">
          <div className="flex items-center gap-3">
            <img src="/logo-white.png" alt="Logo Aruvi" className="h-8 w-8 object-contain" />
            <h1 className="font-display text-2xl font-bold text-white">Admin API Tidak Aktif</h1>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/85">
            Halaman ini sedang berjalan sebagai build statis tanpa server API penyimpanan. Jalankan{' '}
            <code className="rounded bg-white/15 px-1.5 py-0.5 text-[#5EEAD4]">npm run dev</code> secara lokal
            untuk mengedit dan menyimpan langsung ke file JSON, atau hubungkan endpoint{' '}
            <code className="rounded bg-white/15 px-1.5 py-0.5 text-[#5EEAD4]">/api/admin/*</code> saat deploy.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#E11D48] px-5 text-sm font-bold text-white hover:bg-[#BE123C]"
            >
              Kembali ke Portofolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Login screen
  if (authState === 'unauthenticated') {
    return (
      <div className="blueprint-grid on-dark flex min-h-dvh items-center justify-center p-4 text-white">
        <div className="w-full max-w-md rounded-[24px] border-[3px] border-[#E11D48] bg-white p-7 text-[#18181B] paper-card-shadow">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B2E3D]">
              <img src="/logo-white.png" alt="Logo Aruvi" className="h-6 w-6 object-contain" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#18181B]">Admin Panel</h1>
              <p className="text-xs font-semibold text-[#52525B]">Kelola Works, Services & Skills Aruvi</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-sm font-bold text-[#18181B]">
                Password Admin
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password admin"
                  className="min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/25 bg-white px-4 text-sm text-[#18181B] focus:border-[#4338CA]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-xl border-2 border-[#18181B]/25 px-3.5 text-xs font-bold text-[#18181B] hover:border-[#18181B]"
                >
                  {showPassword ? 'Tutup' : 'Lihat'}
                </button>
              </div>
            </div>

            {loginError && (
              <p role="alert" className="rounded-xl border border-[#E11D48] bg-[#FFF1F2] px-4 py-2.5 text-xs font-semibold text-[#9F1239]">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginBusy}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#E11D48] px-5 text-sm font-bold text-white transition-colors hover:bg-[#BE123C] disabled:opacity-60"
            >
              {loginBusy ? 'Memverifikasi...' : 'Masuk ke Admin Panel'}
            </button>
          </form>

          <div className="mt-5 border-t border-[#18181B]/12 pt-4 text-center">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex min-h-[44px] cursor-pointer items-center text-sm font-bold text-[#4338CA] hover:text-[#18181B]"
            >
              Kembali ke Halaman Portofolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Workspace
  return (
    <div className="min-h-dvh bg-[#F4F7F9] text-[#18181B]">
      <header className="on-dark sticky top-0 z-40 border-b-2 border-white/15 bg-[#0B2E3D] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/logo-white.png" alt="Logo Aruvi" className="h-7 w-7 object-contain" />
            <div>
              <h1 className="font-display text-lg font-bold leading-tight text-white">Admin Panel Aruvi</h1>
              <p className="text-xs text-[#5EEAD4]">
                {dirty ? 'Ada perubahan belum disimpan' : 'Semua data sinkron dengan file JSON'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saveState === 'saving'}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#E11D48] px-4 text-sm font-bold text-white transition-colors hover:bg-[#BE123C] disabled:opacity-60"
            >
              <CheckIcon className="h-4 w-4" />
              <span>{saveState === 'saving' ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border-2 border-white/25 bg-[#124559] px-3.5 text-xs font-bold text-white hover:border-[#5EEAD4]"
            >
              Export JSON
            </button>

            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border-2 border-white/25 bg-[#124559] px-3.5 text-xs font-bold text-white hover:border-[#5EEAD4]"
            >
              Lihat Portofolio
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border-2 border-white/25 bg-transparent px-3.5 text-xs font-bold text-white hover:border-[#FDA4AF] hover:text-[#FDA4AF]"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Save status feedback */}
        {saveMessage && (
          <div
            role={saveState === 'error' ? 'alert' : 'status'}
            className={`mb-6 rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${
              saveState === 'error'
                ? 'border-[#E11D48] bg-[#FFF1F2] text-[#9F1239]'
                : saveState === 'saved'
                  ? 'border-[#047857] bg-[#ECFDF5] text-[#065F46]'
                  : 'border-[#4338CA] bg-[#EEF2FF] text-[#312E81]'
            }`}
          >
            {saveMessage}
          </div>
        )}

        {/* Section Tabs */}
        <div role="tablist" aria-label="Pilih bagian konten portofolio" className="flex flex-wrap gap-2 border-b-2 border-[#18181B]/12 pb-4">
          {(
            [
              { id: 'works', label: `Works (${data.works.length})` },
              { id: 'services', label: `Services & Commission (${data.services.services.length})` },
              { id: 'skills', label: `Skills & Tooling (${data.skills.competencies.length})` },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-full border-2 px-5 text-sm font-bold transition-colors ${
                  selected
                    ? 'border-[#18181B] bg-[#18181B] text-white'
                    : 'border-[#18181B]/25 bg-white text-[#18181B] hover:border-[#18181B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: WORKS MANAGER */}
        {activeTab === 'works' && (
          <section className="mt-6 space-y-5" aria-label="Pengelola daftar proyek">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#18181B]">Kelola Selected Works</h2>
                <p className="text-sm text-[#52525B]">
                  Proyek urutan pertama tampil sebagai Flagship Lead Card. Link Google Drive & YouTube otomatis berubah jadi video preview.
                </p>
              </div>
              <button
                type="button"
                onClick={addWork}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#047857] px-5 text-sm font-bold text-white hover:bg-[#065F46]"
              >
                + Tambah Proyek
              </button>
            </div>

            {data.works.length === 0 ? (
              <div className="rounded-[20px] border-2 border-dashed border-[#18181B]/25 bg-white p-10 text-center">
                <p className="font-display text-lg font-bold">Belum ada proyek di daftar.</p>
                <button
                  type="button"
                  onClick={addWork}
                  className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#047857] px-5 text-sm font-bold text-white"
                >
                  + Tambah Proyek Pertama
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {data.works.map((work, idx) => {
                  const hasAutoEmbed = Boolean(deriveEmbedUrl(work.url));
                  return (
                    <article
                      key={work.id}
                      className="rounded-[20px] border-2 border-[#18181B]/20 bg-white p-5"
                    >
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#18181B]/10 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#18181B] px-2.5 py-1 text-xs font-bold tabular-nums text-white">
                            #{idx + 1}
                          </span>
                          {idx === 0 && (
                            <span className="rounded-md bg-[#EEF2FF] px-2.5 py-1 text-xs font-bold text-[#4338CA]">
                              Lead Card
                            </span>
                          )}
                          {hasAutoEmbed && (
                            <span className="rounded-md bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#047857]">
                              Auto Video Preview Aktif
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveWork(idx, -1)}
                            className="min-h-[44px] cursor-pointer rounded-lg border-2 border-[#18181B]/20 px-3 text-xs font-bold disabled:opacity-40"
                          >
                            Naik
                          </button>
                          <button
                            type="button"
                            disabled={idx === data.works.length - 1}
                            onClick={() => moveWork(idx, 1)}
                            className="min-h-[44px] cursor-pointer rounded-lg border-2 border-[#18181B]/20 px-3 text-xs font-bold disabled:opacity-40"
                          >
                            Turun
                          </button>

                          {confirmDeleteWorkId === work.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => deleteWork(idx)}
                                className="min-h-[44px] cursor-pointer rounded-lg bg-[#E11D48] px-3 text-xs font-bold text-white"
                              >
                                Yakin Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteWorkId(null)}
                                className="min-h-[44px] cursor-pointer rounded-lg border-2 border-[#18181B]/20 px-3 text-xs font-bold"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteWorkId(work.id)}
                              className="min-h-[44px] cursor-pointer rounded-lg border-2 border-[#E11D48]/40 px-3 text-xs font-bold text-[#9F1239] hover:bg-[#FFF1F2]"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <label className="block text-xs font-bold text-[#52525B]">Judul Proyek</label>
                          <input
                            type="text"
                            value={work.title}
                            onChange={(e) => updateWork(idx, { title: e.target.value })}
                            className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 text-sm font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#52525B]">Kategori</label>
                          <select
                            value={work.category}
                            onChange={(e) => updateWork(idx, { category: e.target.value as ProjectCategory })}
                            className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 bg-white px-3.5 text-sm font-semibold"
                          >
                            <option value="engineering">Engineering</option>
                            <option value="creative">Creative</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#52525B]">Platform</label>
                          <select
                            value={work.platform}
                            onChange={(e) => updateWork(idx, { platform: e.target.value as ProjectPlatform })}
                            className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 bg-white px-3.5 text-sm font-semibold"
                          >
                            {PLATFORMS.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#52525B]">Label Bidang</label>
                          <input
                            type="text"
                            value={work.domainLabel}
                            onChange={(e) => updateWork(idx, { domainLabel: e.target.value })}
                            placeholder="Contoh: Image Processing / VTuber Stream Loop"
                            className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 text-sm"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-[#52525B]">URL Proyek / Video</label>
                          <input
                            type="url"
                            value={work.url}
                            onChange={(e) => updateWork(idx, { url: e.target.value })}
                            placeholder="https://..."
                            className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 text-sm"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-[#52525B]">Deskripsi Singkat</label>
                          <textarea
                            rows={2}
                            value={work.summary}
                            onChange={(e) => updateWork(idx, { summary: e.target.value })}
                            className="mt-1 w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 py-2.5 text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#52525B]">Catatan Status (Opsional)</label>
                          <input
                            type="text"
                            value={work.statusNote || ''}
                            onChange={(e) => updateWork(idx, { statusNote: e.target.value })}
                            placeholder="Kosongkan jika sudah selesai"
                            className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 text-sm"
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: SERVICES & COMMISSION */}
        {activeTab === 'services' && (
          <section className="mt-6 space-y-6" aria-label="Pengelola layanan kreatif dan status commission">
            <div className="rounded-[20px] border-2 border-[#18181B] bg-white p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#18181B]">Status Commission</h2>
                  <p className="mt-1 text-sm text-[#52525B]">
                    Status ini langsung tampil di section Services dan Footer portofolio.
                  </p>
                </div>

                <div role="group" aria-label="Ubah status commission" className="flex gap-2">
                  {(['Open', 'Closed'] as const).map((st) => {
                    const active = data.services.commissionStatus === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCommissionStatus(st)}
                        className={`min-h-[44px] cursor-pointer rounded-xl border-2 px-5 text-sm font-bold transition-colors ${
                          active
                            ? st === 'Open'
                              ? 'border-[#047857] bg-[#047857] text-white'
                              : 'border-[#E11D48] bg-[#E11D48] text-white'
                            : 'border-[#18181B]/25 bg-white text-[#18181B] hover:border-[#18181B]'
                        }`}
                      >
                        Commission: {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-bold text-[#18181B]">Daftar Layanan Creative</h3>
              <button
                type="button"
                onClick={addService}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#4338CA] px-5 text-sm font-bold text-white hover:bg-[#312E81]"
              >
                + Tambah Layanan
              </button>
            </div>

            {data.services.services.length === 0 ? (
              <div className="rounded-[20px] border-2 border-dashed border-[#18181B]/25 bg-white p-8 text-center">
                <p className="font-bold">Belum ada layanan yang terdaftar.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {data.services.services.map((service, idx) => (
                  <div
                    key={idx}
                    className="rounded-[20px] border-2 border-[#18181B]/20 bg-white p-5"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[#124559] px-2.5 py-1 text-xs font-bold tabular-nums text-[#5EEAD4]">
                        Layanan {String(idx + 1).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteService(idx)}
                        className="min-h-[44px] cursor-pointer rounded-lg border-2 border-[#E11D48]/40 px-3 text-xs font-bold text-[#9F1239] hover:bg-[#FFF1F2]"
                      >
                        Hapus
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-[#52525B]">Nama Layanan</label>
                        <input
                          type="text"
                          value={service.name}
                          onChange={(e) => updateService(idx, 'name', e.target.value)}
                          className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#52525B]">Format Output</label>
                        <input
                          type="text"
                          value={service.outputFormat}
                          onChange={(e) => updateService(idx, 'outputFormat', e.target.value)}
                          className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 text-sm"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-[#52525B]">Cakupan & Deliverables</label>
                        <textarea
                          rows={2}
                          value={service.scope}
                          onChange={(e) => updateService(idx, 'scope', e.target.value)}
                          className="mt-1 w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: SKILLS & TOOLING */}
        {activeTab === 'skills' && (
          <section className="mt-6 space-y-8" aria-label="Pengelola kompetensi akademik dan tech stack">
            {/* Academic Competencies */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#18181B]">
                    Academic Competencies (Skala 1–14 Segmen)
                  </h2>
                  <p className="text-sm text-[#52525B]">
                    Atur level segmen yang tampil di konsol isometrik dan daftar kompetensi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addCompetency}
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#047857] px-5 text-sm font-bold text-white hover:bg-[#065F46]"
                >
                  + Tambah Bidang
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {data.skills.competencies.map((comp, idx) => (
                  <div
                    key={idx}
                    className="rounded-[20px] border-2 border-[#18181B]/20 bg-white p-5"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tabular-nums text-[#4338CA]">
                        CH 0{idx + 1} · {comp.level} / 14 segmen
                      </span>
                      <button
                        type="button"
                        disabled={data.skills.competencies.length <= 1}
                        onClick={() => deleteCompetency(idx)}
                        className="min-h-[44px] cursor-pointer rounded-lg border-2 border-[#E11D48]/40 px-3 text-xs font-bold text-[#9F1239] disabled:opacity-40"
                      >
                        Hapus
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-[#52525B]">Nama Bidang</label>
                        <input
                          type="text"
                          value={comp.field}
                          onChange={(e) => updateCompetency(idx, { field: e.target.value })}
                          className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 text-sm font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#52525B]">Fokus Materi</label>
                        <input
                          type="text"
                          value={comp.focusAreas}
                          onChange={(e) => updateCompetency(idx, { focusAreas: e.target.value })}
                          className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[#18181B]/20 px-3.5 text-sm"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs font-bold text-[#52525B]">
                          <span>Level Pendalaman</span>
                          <span className="tabular-nums text-[#047857]">{comp.level} / 14</span>
                        </div>
                        <div className="mt-2 flex items-center gap-3">
                          <button
                            type="button"
                            aria-label={`Kurangi level ${comp.field}`}
                            onClick={() => updateCompetency(idx, { level: Math.max(1, comp.level - 1) })}
                            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-[#18181B]/25 font-bold"
                          >
                            -
                          </button>
                          <input
                            type="range"
                            min={1}
                            max={14}
                            value={comp.level}
                            aria-label={`Slider level ${comp.field}`}
                            onChange={(e) => updateCompetency(idx, { level: Number(e.target.value) })}
                            className="h-3 w-full accent-[#047857]"
                          />
                          <button
                            type="button"
                            aria-label={`Tambah level ${comp.field}`}
                            onClick={() => updateCompetency(idx, { level: Math.min(14, comp.level + 1) })}
                            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-[#18181B]/25 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tooling Groups */}
            <div className="space-y-4 border-t-2 border-[#18181B]/12 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#18181B]">Tech Stack & Tooling</h2>
                <button
                  type="button"
                  onClick={addToolGroup}
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#4338CA] px-5 text-sm font-bold text-white hover:bg-[#312E81]"
                >
                  + Tambah Kelompok
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {data.skills.toolGroups.map((group, gIdx) => (
                  <div
                    key={gIdx}
                    className="rounded-[20px] border-2 border-[#18181B]/20 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        type="text"
                        aria-label={`Nama kelompok tooling ${gIdx + 1}`}
                        value={group.group}
                        onChange={(e) => updateToolGroupMeta(gIdx, { group: e.target.value })}
                        className="min-h-[44px] flex-1 rounded-xl border-2 border-[#18181B]/20 px-3 text-sm font-bold"
                      />
                      <select
                        aria-label={`Track warna ${group.group}`}
                        value={group.track}
                        onChange={(e) =>
                          updateToolGroupMeta(gIdx, { track: e.target.value as ToolGroup['track'] })
                        }
                        className="min-h-[44px] rounded-xl border-2 border-[#18181B]/20 bg-white px-3 text-xs font-bold"
                      >
                        {TRACKS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteToolGroup(gIdx)}
                        className="min-h-[44px] cursor-pointer rounded-xl border-2 border-[#E11D48]/40 px-3 text-xs font-bold text-[#9F1239]"
                      >
                        Hapus
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.tools.length === 0 ? (
                        <p className="text-xs text-[#52525B]">Belum ada tool di kelompok ini.</p>
                      ) : (
                        group.tools.map((tool, tIdx) => (
                          <span
                            key={`${tool}-${tIdx}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#18181B]/25 bg-[#F4F7F9] pl-3 pr-1.5 text-xs font-bold text-[#18181B]"
                          >
                            <span>{tool}</span>
                            <button
                              type="button"
                              aria-label={`Hapus ${tool}`}
                              onClick={() => removeToolFromGroup(gIdx, tIdx)}
                              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-[#52525B] hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                            >
                              <CloseIcon className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>

                    <div className="mt-4 flex gap-2">
                      <input
                        type="text"
                        value={newToolInputs[gIdx] || ''}
                        onChange={(e) =>
                          setNewToolInputs((prev) => ({ ...prev, [gIdx]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addToolToGroup(gIdx);
                          }
                        }}
                        placeholder="Tambah tool (contoh: Blender)"
                        className="min-h-[44px] flex-1 rounded-xl border-2 border-[#18181B]/20 px-3 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => addToolToGroup(gIdx)}
                        className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-xl bg-[#18181B] px-4 text-xs font-bold text-white hover:bg-[#4338CA]"
                      >
                        + Tambah
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
