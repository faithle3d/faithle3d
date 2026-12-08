import { useEffect } from 'react';
import { X } from 'lucide-react';
import { LEGAL_DOCS, type LegalDocId } from '@/lib/legalDocs';

interface LegalModalProps {
  docId: LegalDocId | null;
  onClose: () => void;
}

export default function LegalModal({ docId, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!docId) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [docId, onClose]);

  if (!docId) return null;
  const doc = LEGAL_DOCS[docId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation">
      <div className="absolute inset-0 bg-ink-900/70 backdrop-blur-sm animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-title"
        className="animate-scale-in relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#0F0F12] text-white shadow-lift ring-1 ring-white/10"
      >
        <div className="relative shrink-0 border-b border-white/10 px-6 py-5 sm:px-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-primary-500/20 blur-3xl" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-ink-200 transition-all duration-200 hover:rotate-90 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
          <h2 id="legal-title" className="text-xl font-bold leading-tight">{doc.title}</h2>
          <p className="mt-1 text-xs text-ink-300">{doc.subtitle}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          <div className="space-y-6">
            {doc.sections.map((section, index) => (
              <section key={index}>
                <h3 className="text-sm font-bold text-primary-400">{section.heading}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-200">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
