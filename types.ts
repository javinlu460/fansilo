export enum AppMode {
  HOME = 'HOME',
  STRESS_SHREDDER = 'STRESS_SHREDDER'
}

export type EmotionType = 'anxiety' | 'anger' | 'sadness';

export interface StressItem {
  id: string;
  text: string;
  emotion: EmotionType;
  wisdom?: string;
  timestamp: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number; // For fading out specific effects, though we might keep them for pile up
  isStatic: boolean; // If true, it's part of the pile at the bottom
  effectLife?: number; // For collision flash/scale effect (0-1)
}