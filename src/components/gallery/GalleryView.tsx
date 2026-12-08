import { useEffect, useState } from 'react';
import { Clapperboard, Film, Lock, Sparkles, Trash2, Wand2 } from 'lucide-react';
import GalleryLightbox from '@/components/gallery/GalleryLightbox';
import { getPersonalRenders, removePersonalRender, type Render } from '@/lib/renders';
import { getPreset, type PresetId } from '@/lib/presets';

interface GalleryViewProps {
  isActive: boolean;
  onUsePrompt: (prompt: string, presetId: PresetId) => void;
}

export default function GalleryView({ isActive, onUsePrompt }: GalleryViewProps) {
  const [renders, setRenders] = useState<Render[]>(() => getPersonalRenders());
  const [selected, setSelected] = useState<Render | null>(null);

  useEffect(() => {
    if (isActive) {
      setRenders(getPersonalRenders());
    }
  }, [isActive]);

  const handleDelete = (id: string) => {
    removePersonalRender(id);
    setRenders(getPersonalRenders());
    if (selected?.id === id) setSelected(null);
  };

  return (
    <div>
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-600">
            <Lock className="h-3 w-3" />
            Private Personal Gallery
          </div>
          <h1 className="mt-2.5 text-3xl font-bold leading-[1.2] text-ink-900 sm:text-4xl">
            My Gallery
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-normal text-ink-500">
            Only you can see your generated images and videos here. Click any creation to preview or reuse its prompt in the studio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onUsePrompt('', 'cinematic-3d')}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-600 active:scale-95 sm:text-sm"
        >
          <Sparkles className="h-4 w-4" />
          New Creation
        </button>
      </header>

      {renders.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-500">
            <Clapperboard className="h-7 w-7" />
          </div>
          <p className="text-lg font-bold text-ink-900">Your personal gallery is empty</p>
          <p className="mt-1 max-w-sm text-sm leading-normal text-ink-400">
            Everything you generate in AI Studio or FineTouch is saved privately right here for your eyes only.
          </p>
          <button type="button" onClick={() => onUsePrompt('', 'cinematic-3d')} className="btn-primary mt-6">
            <Sparkles className="h-4 w-4" />
            Create your first render
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {renders.map((item) => {
            const preset = getPreset(item.preset);
            return (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="relative aspect-video w-full overflow-hidden bg-ink-900 text-left"
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-primary-400">
                      <Film className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    {preset.label}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-2 text-sm font-bold text-ink-900">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-500">{item.prompt}</p>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onUsePrompt(item.prompt, item.preset)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      Use Prompt
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete from my gallery"
                      className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-ink-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <GalleryLightbox
          render={selected}
          onClose={() => setSelected(null)}
          onUsePrompt={(prompt, presetId) => {
            setSelected(null);
            onUsePrompt(prompt, presetId);
          }}
        />
      )}
    </div>
  );
}
