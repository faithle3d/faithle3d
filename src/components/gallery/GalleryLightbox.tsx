import { useEffect } from 'react';
import { ArrowRight, Film, X } from 'lucide-react';
import { getPreset, type PresetId } from '@/lib/presets';
import type { Render } from '@/lib/renders';

interface GalleryLightboxProps {
  render: Render;
  onClose: () => void;
  onUsePrompt: (prompt: string, presetId: PresetId) => void;
}

export default function GalleryLightbox({ render, onClose, onUsePrompt }: GalleryLightboxProps) {
  const preset = getPreset(render.preset);

  useEffect(() => {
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
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8">
      <div className="absolute inset-0 bg-ink-900/70 backdrop-blur-sm animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="render-title"
        className="animate-scale-in relative flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-lift md:flex-row"
      >
        <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-ink-900 md:aspect-auto md:w-3/5">
          {render.image_url ? (
            <div className="absolute inset-0">
              <img src={render.image_url} alt={render.title} className={`render-img render-${render.preset} h-full w-full object-cover`} />
              <div className="render-overlay" />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-primary-400">
              <Film className="h-12 w-12" />
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-600">{preset.label}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close render details"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-400 transition-all duration-200 hover:rotate-90 hover:bg-ink-50 hover:text-ink-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <h2 id="render-title" className="mt-4 text-xl font-bold leading-[1.2] text-ink-900 text-balance">
            {render.title}
          </h2>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.15em] text-ink-300">Motion prompt</p>
          <p className="mt-2 text-sm leading-normal text-ink-600">{render.prompt}</p>

          <button
            type="button"
            onClick={() => onUsePrompt(render.prompt, render.preset)}
            className="btn-primary mt-auto w-full"
          >
            Use this prompt in the studio
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
