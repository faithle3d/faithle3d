import { Film, Sparkles, type LucideIcon } from 'lucide-react';

export type PresetId = 'cinematic-3d' | 'cyberpunk-drift' | 'liquid-chrome' | 'anime-vfx';

export interface Preset {
  id: PresetId;
  label: string;
  description: string;
  defaultPrompt: string;
  icon: LucideIcon;
}

export const PRESETS: Preset[] = [
  {
    id: 'cinematic-3d',
    label: 'AI Motion Generator',
    description: 'Smooth 3D camera depth orbit and volumetric lighting',
    defaultPrompt: 'Smooth 3D camera depth motion with soft volumetric lighting and shallow depth of field',
    icon: Film,
  },
  {
    id: 'anime-vfx',
    label: 'Magic Shimmer & Glow',
    description: 'Floating sway with sparkling pink-and-white light shimmer',
    defaultPrompt: 'Smooth floating sway with sparkling magic light shimmer and glowing particle dust',
    icon: Sparkles,
  },
];

export const DEFAULT_PRESET_ID: PresetId = 'cinematic-3d';

export function getPreset(id: string): Preset {
  return PRESETS.find((preset) => preset.id === id) ?? PRESETS[0];
}

export interface ShowcaseItem {
  id: string;
  title: string;
  prompt: string;
  presetId: PresetId;
  imageUrl: string;
}

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'mascot-orbit',
    title: 'Pink 3D Mascot',
    prompt: 'Glossy pink 3D mascot floating and orbiting smoothly in 3D space with soft volumetric glow',
    presetId: 'cinematic-3d',
    imageUrl: '/image_a5ea0215.jpg',
  },
  {
    id: 'orange-robot-orb',
    title: 'Orange Robot Orb',
    prompt: 'Glossy orange 3D robot sphere rotating smoothly with warm studio reflections and depth parallax',
    presetId: 'cinematic-3d',
    imageUrl: '/Glossy_Orange_Robot_Smiley_Orb.png',
  },
  {
    id: 'warm-eyes-mascot',
    title: 'Magic Shimmer & Glow',
    prompt: 'Glossy 3D robot mascot with warm glowing eyes floating with sparkling magic dust shimmer',
    presetId: 'anime-vfx',
  imageUrl: '/mascot3.png',
  },
];
