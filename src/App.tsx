import { useCallback, useEffect, useState } from 'react';
import { Crown, FileText, Menu, PanelLeft, Settings, Sliders, Sparkles, User, X } from 'lucide-react';
import Sidebar, { type TabId } from '@/components/Sidebar';
import VipModal from '@/components/VipModal';
import LegalModal from '@/components/LegalModal';
import DailyWheelModal from '@/components/workspace/DailyWheelModal';
import WorkspaceView, { type WorkspaceDraft } from '@/components/workspace/WorkspaceView';
import GalleryView from '@/components/gallery/GalleryView';
import { VideoEditorView } from '@/components/VideoEditorView';
import { DEFAULT_PRESET_ID, type PresetId, type ShowcaseItem } from '@/lib/presets';
import type { LegalDocId } from '@/lib/legalDocs';
import {
  formatVipExpiry,
  readEntitlements,
  readFreeRendersUsed,
  writeFreeRendersUsed,
  initIntegrityCheck,
  verifyIntegrity,
  type Entitlements,
} from '@/lib/freeRenders';

type VipReason = 'limit' | 'upgrade';

const SIDEBAR_COLLAPSED_KEY = 'faithle3d.sidebarCollapsed';

function readSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('workspace');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readSidebarCollapsed);
  const [vipOpen, setVipOpen] = useState(false);
  const [vipReason, setVipReason] = useState<VipReason>('upgrade');
  const [legalDoc, setLegalDoc] = useState<LegalDocId | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [entitlements, setEntitlements] = useState<Entitlements>(readEntitlements);
  const [freeRendersUsed, setFreeRendersUsed] = useState<number>(readFreeRendersUsed);
  const [draft, setDraft] = useState<WorkspaceDraft | null>(null);

  const freeRendersLeft = entitlements.isVip
    ? Infinity
    : Math.max(0, entitlements.totalFreeLimit - freeRendersUsed);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(sidebarCollapsed));
    } catch {
      // ignore
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    initIntegrityCheck();
    void verifyIntegrity().then((ok) => {
      if (!ok) {
        setEntitlements(readEntitlements());
        setFreeRendersUsed(0);
      }
    });
  }, []);

  const selectTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    setDrawerOpen(false);
  }, []);

  const openVip = useCallback((reason: VipReason) => {
    setVipReason(reason);
    setVipOpen(true);
  }, []);

  const closeVip = useCallback(() => setVipOpen(false), []);

  const recordFreeRender = useCallback(() => {
    setFreeRendersUsed((used) => {
      const next = used + 1;
      writeFreeRendersUsed(next);
      return next;
    });
  }, []);

  const handleEntitlementsChanged = useCallback((next: Entitlements) => {
    setEntitlements(next);
    setFreeRendersUsed(readFreeRendersUsed());
  }, []);

  const startNewProject = useCallback(() => {
    setDraft({ id: Date.now(), prompt: '', presetId: DEFAULT_PRESET_ID, imageUrl: null });
    selectTab('workspace');
  }, [selectTab]);

  const handleShowcaseLoad = useCallback(
    (item: ShowcaseItem) => {
      setDraft({ id: Date.now(), prompt: item.prompt, presetId: item.presetId, imageUrl: item.imageUrl });
      selectTab('workspace');
    },
    [selectTab],
  );

  const handleUsePrompt = useCallback(
    (prompt: string, presetId: PresetId) => {
      setDraft({ id: Date.now(), prompt, presetId, imageUrl: null });
      selectTab('workspace');
    },
    [selectTab],
  );

  const toggleSidebar = useCallback(() => setSidebarCollapsed((c) => !c), []);

  const sidebarProps = {
    activeTab,
    collapsed: sidebarCollapsed,
    freeRendersLeft,
    isVip: entitlements.isVip,
    onSelectTab: selectTab,
    onNewProject: startNewProject,
    onOpenVip: () => openVip('upgrade'),
    onToggleCollapse: toggleSidebar,
    onOpenLegal: (docId: LegalDocId) => setLegalDoc(docId),
  };

  return (
    <div className="flex min-h-screen bg-white">
      <aside className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <Sidebar {...sidebarProps} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[220px] max-w-[85vw] animate-fade-up">
            <Sidebar {...sidebarProps} collapsed={false} onToggleCollapse={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink-100 bg-white/90 px-3 backdrop-blur-xl sm:px-5">
               <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink-100 bg-white/90 px-3 backdrop-blur-xl sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen((open) => !open)}
              aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-100 text-ink-700 transition-all duration-200 hover:border-primary-200 hover:text-primary-600 active:scale-95 lg:hidden"
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-ink-100 text-ink-700 transition-all duration-200 hover:border-primary-200 hover:text-primary-600 active:scale-95 lg:flex"
            >
              <PanelLeft className="h-5 w-5" />
            </button>
            <span className="text-sm font-extrabold tracking-tight text-ink-900 lg:hidden">
              FAITHLE<span className="text-rose-500">3D</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium sm:px-0 sm:py-0 sm:text-xs ${entitlements.isVip ? 'bg-emerald-50 font-semibold text-emerald-600 sm:bg-transparent' : 'bg-ink-50 text-ink-600 sm:bg-transparent sm:text-ink-500'}`}>
              {entitlements.isVip
                ? 'VIP ∞'
                : `${freeRendersLeft} free`}
            </span>

            {!entitlements.isVip && (
              <button
                type="button"
                onClick={() => openVip('upgrade')}
                className="flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-500 to-pink-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95 sm:px-3 sm:py-1.5 sm:text-xs"
              >
                <Crown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                <span>VIP</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              aria-label="Open profile"
              className="flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-2 py-1 text-xs font-semibold text-ink-800 transition hover:bg-rose-100 active:scale-95 sm:gap-2 sm:px-2.5 sm:py-1.5"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white">
                <User className="h-3.5 w-3.5" />
              </span>
              <span className="hidden pr-1 sm:inline">Profile</span>
            </button>
          </div>
        </header>


        <main className={`ambient-glow flex-1 px-3 py-4 sm:px-6 lg:px-8 lg:py-6 ${activeTab === 'editor' ? '!block !items-start overflow-y-auto' : ''}`}>
          <div className={activeTab === 'workspace' ? 'mx-auto w-full max-w-7xl animate-fade-up' : 'hidden'}>
            <WorkspaceView
              draft={draft}
              freeRendersLeft={freeRendersLeft}
              totalFreeLimit={entitlements.totalFreeLimit}
              isVip={entitlements.isVip}
              onOpenVip={() => openVip('limit')}
              onRenderStarted={recordFreeRender}
              onShowcaseLoad={handleShowcaseLoad}
            />
          </div>
          <div className={activeTab === 'gallery' ? 'mx-auto w-full max-w-7xl animate-fade-up' : 'hidden'}>
            <GalleryView isActive={activeTab === 'gallery'} onUsePrompt={handleUsePrompt} />
          </div>
          <div className={activeTab === 'editor' ? 'mx-auto w-full max-w-7xl animate-fade-up' : 'hidden'}>
            <VideoEditorView />
          </div>
        </main>
      </div>

      <VipModal
        isOpen={vipOpen}
        onClose={closeVip}
        reason={vipReason}
        freeRendersLeft={freeRendersLeft}
        totalFreeLimit={entitlements.totalFreeLimit}
        isVip={entitlements.isVip}
        onEntitlementsChanged={handleEntitlementsChanged}
      />

      <LegalModal docId={legalDoc} onClose={() => setLegalDoc(null)} />

      <DailyWheelModal />

      {profileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-ink-900/55 backdrop-blur-xs" onClick={() => setProfileOpen(false)} />
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-rose-200/80 bg-white shadow-2xl">
            {/* Tyylikäs yläbanneri */}
            <div className="relative border-b border-rose-100 bg-gradient-to-r from-rose-50 via-pink-50/90 to-amber-50/50 px-6 py-6">
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                aria-label="Close profile"
                className="absolute right-4 top-4 rounded-full bg-white/80 p-2 text-ink-500 shadow-2xs transition hover:bg-rose-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-md">
                  <User className="h-8 w-8" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-rose-600">
                    Creator Account
                  </span>
                  <h3 className="text-xl font-bold text-ink-900">Faithle3D Creator</h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        entitlements.isVip ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      <Crown className="h-3 w-3" />
                      {entitlements.isVip ? entitlements.planLabel || 'VIP Member' : 'Free Studio Plan'}
                    </span>
                    {entitlements.isVip && (
                      <span className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        Expires: {formatVipExpiry(entitlements.expiresAt)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Runko */}
            <div className="space-y-5 p-6">
              {/* 2 leveää tilakorttia */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-neutral-100 bg-neutral-50/80 p-4">
                  <span className="block text-xs font-medium text-ink-400">Render Credits</span>
                  <span className="mt-1 block text-base font-bold text-ink-900">
                    {entitlements.isVip ? '∞ Unlimited' : `${freeRendersLeft} / ${entitlements.totalFreeLimit} left`}
                  </span>
                </div>
                <div className="rounded-2xl border border-neutral-100 bg-neutral-50/80 p-4">
                  <span className="block text-xs font-medium text-ink-400">Plan Validity</span>
                  <span className="mt-1 block text-base font-bold text-ink-900">
                    {entitlements.isVip ? formatVipExpiry(entitlements.expiresAt) : 'Free Tier'}
                  </span>
                </div>
              </div>

              {/* Päävalikon painikkeet allekkain */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    openVip('upgrade');
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-rose-200 bg-rose-50/60 px-4 py-3.5 text-left text-sm font-semibold text-rose-700 transition hover:bg-rose-100/80"
                >
                  <span className="flex items-center gap-3">
                    <Crown className="h-4 w-4 text-rose-500" />
                    {entitlements.isVip ? 'Manage VIP / Redeem New Key' : 'Upgrade to VIP / Redeem Key'}
                  </span>
                  <span>→</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    selectTab('gallery');
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-200/80 bg-white px-4 py-3.5 text-left text-sm font-medium text-ink-800 transition hover:bg-neutral-50"
                >
                  <span className="flex items-center gap-3">
                    <Sparkles className="h-4 w-4 text-rose-500" />
                    My Creations &amp; Showcase Gallery
                  </span>
                  <span className="text-ink-400">→</span>
                </button>
              </div>

              {/* Studio Settings -osio */}
              <div className="space-y-3 rounded-2xl border border-neutral-200/80 bg-neutral-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-500">
                  <Settings className="h-3.5 w-3.5 text-rose-500" /> Studio Settings
                </div>

                <label className="flex cursor-pointer items-center justify-between text-sm text-ink-700">
                  <span className="flex items-center gap-2.5">
                    <Sliders className="h-4 w-4 text-ink-400" /> Auto-enhance 3D lighting
                  </span>
                  <input type="checkbox" defaultChecked className="h-4 w-4 accent-rose-500" />
                </label>

                <div className="flex items-center justify-between text-sm text-ink-700">
                  <span>Export Quality</span>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-ink-800 ring-1 ring-neutral-200">
                    {entitlements.isVip ? '4K Ultra HD' : '1080p HD'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setLegalDoc('terms');
                  }}
                  className="flex w-full items-center justify-between border-t border-neutral-200/70 pt-2.5 text-left text-xs font-medium text-ink-500 hover:text-ink-900"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-ink-400" /> Terms &amp; Privacy Policy
                  </span>
                  <span>View →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
