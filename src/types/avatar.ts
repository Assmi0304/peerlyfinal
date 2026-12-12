/**
 * Peerly Avatar Identity System Domain Types
 * Phase 5 & 6 Interactive Vector Avatar System
 */

export type AvatarStyle = 
  | 'editorial-minimal' 
  | 'cyberpunk-tech' 
  | 'academic-sleek' 
  | 'neo-brutalist' 
  | 'studio-noir';

export type AvatarGenderAesthetic = 'all' | 'feminine' | 'masculine' | 'neutral';

export type AvatarHairStyle = 
  | 'ponytail'
  | 'space-buns'
  | 'bob-cut'
  | 'braids-pigtails'
  | 'curtain-bangs'
  | 'pixie-chic'
  | 'afro-puffs'
  | 'half-up-half-down'
  | 'long-waves' 
  | 'top-knot' 
  | 'curly-fade' 
  | 'buzz' 
  | 'sleek-part' 
  | 'messy-locks' 
  | 'beanie' 
  | 'tech-cap' 
  | 'dreads' 
  | 'afro';

export type AvatarExpression = 
  | 'focused' 
  | 'curious' 
  | 'visionary' 
  | 'calm' 
  | 'energetic' 
  | 'confident';

export type AvatarGlasses = 
  | 'none' 
  | 'terminal-frames' 
  | 'studio-shades' 
  | 'ar-visor' 
  | 'round-wire' 
  | 'cyber-goggles';

export type AvatarAccessory = 
  | 'none' 
  | 'gold-hoops'
  | 'butterfly-clips'
  | 'pearl-earrings'
  | 'choker-necklace'
  | 'aesthetic-headband'
  | 'studio-headphones' 
  | 'cyber-earpiece' 
  | 'hoodie-collar' 
  | 'tech-badge' 
  | 'neural-pin';

export type AvatarClothing = 
  | 'minimal-crew' 
  | 'cyber-hoodie' 
  | 'turtleneck' 
  | 'crop-hoodie'
  | 'aesthetic-cardigan'
  | 'varsity-vest'
  | 'campus-jacket' 
  | 'dev-tee' 
  | 'oversized-blazer';

export type AvatarBackground = 
  | 'electric-glow' 
  | 'midnight-mesh' 
  | 'emerald-pulse' 
  | 'cyber-slate' 
  | 'deep-void' 
  | 'academic-blueprint';

export type AvatarAura = 
  | 'none' 
  | 'sparkle' 
  | 'neural-grid' 
  | 'code-brackets' 
  | 'hackathon-flame';

export interface AvatarConfig {
  id?: string;
  style: AvatarStyle;
  skinTone: string;
  hairStyle: AvatarHairStyle;
  hairColor: string;
  facialExpression: AvatarExpression;
  glasses: AvatarGlasses;
  accessory: AvatarAccessory;
  clothing: AvatarClothing;
  clothingColor: string;
  background: AvatarBackground;
  aura: AvatarAura;
  accentColor: string;
  eyelashes?: boolean;
  lipColor?: string;
  genderAesthetic?: 'feminine' | 'masculine' | 'neutral';
  seed?: string;
}

export interface AvatarPreset {
  id: string;
  name: string;
  tagline: string;
  category?: 'feminine' | 'masculine' | 'neutral';
  config: AvatarConfig;
}

export interface AIGenerationStep {
  id: number;
  label: string;
  subtext: string;
  durationMs: number;
}
