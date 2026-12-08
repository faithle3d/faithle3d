import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  FilePenLine,
  Images,
  Infinity as InfinityIcon,
  KeyRound,
  Mail,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Logo from '@/components/Logo';
import { getCreditsBalance } from '@/lib/freeRenders';
import type { LegalDocId } from '@/lib/legalDocs';

export type TabId = 'workspace' | 'editor' | 'gallery';

interface SidebarProps {
  activeTab: TabId;
  collapsed: boolean;
  freeRendersLeft: number;
  isVip: boolean;
  onSelectTab: (tab: TabId) => void;
  onNewProject: () => void;
  onOpenVip: () => void;
  onToggleCollapse: () => void;
  onOpenLegal: (docId: LegalDocId) => void;
}

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'workspace', label: 'AI Workspace', icon: Sparkles },
  { id: 'gallery', label: 'Gallery', icon: Images },
];

const LEGAL_LINKS: { id: LegalDocId; label: string; icon: LucideIcon }[] = [
  { id: 'terms', label: 'Terms of Service', icon: FilePenLine },
  { id: 'privacy', label: 'Privacy Policy', icon: ShieldCheck },
  { id: 'refund', label: 'Refund Policy', icon: RotateCcw },
];

const SUPPORT_EMAIL = 'faithle3d@gmail.com';


export default function Sidebar({
  activeTab,
  collapsed,
  isVip,
  onSelectTab,
  onNewProject,
  onOpenVip,
  onToggleCollapse,
  onOpenLegal,
}: SidebarProps) {
  const widthClass = collapsed ? 'w-[68px]' : 'w-[220px]';
  const [credits, setCredits] = useState<number>(() => getCreditsBalance());
  const [contactOpen, setContactOpen] = useState(false);
  const [senderEmail, setSenderEmail] = useState('');
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);
  const [sentNotice, setSentNotice] = useState(false);

  useEffect(() => {
    const sync = () => setCredits(getCreditsBalance());
    window.addEventListener('faithle3d-credits-updated', sync);
    return () => window.removeEventListener('faithle3d-credits-updated', sync);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(SUPPORT_EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendContact = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Faithle3D Support (${senderEmail || 'User'})`);
    const body = encodeURIComponent(`From: ${senderEmail}\n\n${messageText}`);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    setSentNotice(true);
    setTimeout(() => {
      setSentNotice(false);
      setContactOpen(false);
      setMessageText('');
    }, 1500);
  };

  return (
    <>
      <div className={`flex h-full flex-col border-r border-white/10 bg-[#0B0B0F] text-white transition-[width] duration-300 ease-out ${widthClass}`}>
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center px-2' : 'px-4'} pb-4 pt-4`}>
          <Logo className="h-8 w-8 shrink-0" />
          {!collapsed && <span className="text-sm font-bold tracking-[0.14em]">FAITHLE3D</span>}
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg text-ink-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="mx-auto mb-3 flex h-7 w-7 items-center justify-center rounded-lg text-ink-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        <div className="px-2">
          <button
            type="button"
            onClick={onNewProject}
            title={collapsed ? '+ New Render' : undefined}
            className={`group flex w-full items-center rounded-lg bg-primary-500 font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-600 hover:shadow-glow active:scale-[0.98] ${
              collapsed ? 'justify-center px-0 py-2.5' : 'justify-center gap-1.5 px-3 py-2.5 text-xs'
            }`}
          >
            <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
            {!collapsed && '+ New Render'}
          </button>
        </div>
        <nav className="mt-5 flex flex-col gap-0.5 px-2" aria-label="Main">
          {!collapsed && (
            <span className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-300">Workspace</span>
          )}
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? label : undefined}
                className={`group relative flex items-center rounded-lg text-left transition-all duration-200 ${
                  collapsed ? 'justify-center px-0 py-2.5' : 'gap-2.5 px-2.5 py-2.5 text-xs'
                } ${
                  isActive
                    ? 'bg-white/10 font-bold text-white'
                    : 'font-medium text-ink-200 hover:translate-x-1 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span
                  className={`absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-primary-500 transition-all duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <Icon className={`h-4 w-4 shrink-0 transition-colors ${isActive ? 'text-primary-500' : 'text-ink-300 group-hover:text-primary-400'}`} />
                {!collapsed && label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto px-2 pb-2">
          <div className="mb-2.5 border-b border-white/10 pb-2">
            {!collapsed && (
              <span className="block px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-300">
                Legal & Policies
              </span>
            )}
            <div className="flex flex-col gap-0.5">
              {LEGAL_LINKS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpenLegal(id)}
                  title={collapsed ? label : undefined}
                  className={`group flex items-center rounded-lg text-left text-ink-300 transition-all duration-200 hover:bg-white/5 hover:text-white ${
                    collapsed ? 'justify-center px-0 py-2' : 'gap-2 px-2.5 py-1.5 text-[11px] font-medium'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-ink-400 transition-colors group-hover:text-primary-400" />
                  {!collapsed && label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setContactOpen(true)}
                title={collapsed ? 'Contact & Support' : undefined}
                className={`group flex items-center rounded-lg text-left text-ink-300 transition-all duration-200 hover:bg-white/5 hover:text-white ${
                  collapsed ? 'justify-center px-0 py-2' : 'gap-2 px-2.5 py-1.5 text-[11px] font-medium'
                }`}
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-ink-400 transition-colors group-hover:text-primary-400" />
                {!collapsed && 'Contact & Support'}
              </button>
            </div>
          </div>

          <div className={`rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] transition-all duration-300 hover:border-primary-500/40 ${collapsed ? 'p-2' : 'p-3'}`}>
            <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-1.5'}`}>
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-500" />
              </span>
              {!collapsed && (
                <p className="flex items-center gap-1 text-[11px] font-bold text-white">
                  {isVip ? (
                    <>
                      <InfinityIcon className="h-3.5 w-3.5 text-primary-400" />
                      VIP Active
                    </>
                  ) : credits > 0 ? (
                    `${credits.toFixed(2)} Credits`
                  ) : (
                    '0.00 Credits'
                  )}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenVip}
              title={collapsed ? 'Activate VIP / Enter Key' : undefined}
              className={`mt-2 flex w-full items-center justify-center rounded-lg bg-white font-bold text-ink-900 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-50 hover:text-primary-600 hover:shadow-lg active:scale-[0.98] ${
                collapsed ? 'h-8 w-8 p-0' : 'gap-1.5 px-2.5 py-2 text-[11px]'
              }`}
            >
              {isVip ? <Crown className="h-3.5 w-3.5 text-primary-500" /> : <KeyRound className="h-3.5 w-3.5 text-primary-500" />}
              {!collapsed && (isVip ? 'VIP Active' : 'Activate VIP / Enter Key')}
            </button>
          </div>
        </div>
      </div>

      {contactOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setContactOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-white/15 bg-[#121218] p-6 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500/20 text-primary-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Contact & Support</h3>
                    <p className="text-xs text-ink-300">Reply within 24h • TikTok @faithle3d</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                <span className="text-xs font-medium text-ink-200">{SUPPORT_EMAIL}</span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <form onSubmit={handleSendContact} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-200">Your Email</label>
                  <input
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-ink-400 outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-200">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Need help with a VIP key, billing, or custom 3D render?"
                    className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-ink-400 outline-none focus:border-primary-500"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-2.5 text-xs font-bold text-white transition hover:bg-primary-600"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sentNotice ? 'Opening Email Client...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
