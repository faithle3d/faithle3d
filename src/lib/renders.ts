import { supabase } from '@/lib/supabase';
import type { PresetId } from '@/lib/presets';

export interface Render {
  id: string;
  title: string;
  prompt: string;
  preset: PresetId;
  image_url: string | null;
  created_at: string;
}

export type NewRender = Omit<Render, 'id' | 'created_at'>;

const RENDER_COLUMNS = 'id, title, prompt, preset, image_url, created_at';
const PERSONAL_GALLERY_KEY = 'faithle3d.personalGallery.v1';

export function getPersonalRenders(): Render[] {
  try {
    const raw = window.localStorage.getItem(PERSONAL_GALLERY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Render[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addPersonalRender(render: Render): void {
  try {
    const existing = getPersonalRenders().filter((item) => item.id !== render.id);
    const updated = [render, ...existing].slice(0, 60);
    window.localStorage.setItem(PERSONAL_GALLERY_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
}

export function removePersonalRender(id: string): void {
  try {
    const updated = getPersonalRenders().filter((item) => item.id !== id);
    window.localStorage.setItem(PERSONAL_GALLERY_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

export async function fetchRenders(limit = 24): Promise<Render[]> {
  return getPersonalRenders().slice(0, limit);
}

export async function saveRender(render: NewRender): Promise<Render> {
  const localFallback: Render = {
    ...render,
    id: 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
    created_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from('renders')
      .insert(render)
      .select(RENDER_COLUMNS)
      .single();

    if (!error && data) {
      const saved = data as Render;
      addPersonalRender(saved);
      return saved;
    }
  } catch {
    // fallback to local personal gallery
  }

  addPersonalRender(localFallback);
  return localFallback;
}
