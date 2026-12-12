import { AvatarConfig, AvatarPreset, AvatarStyle, AvatarHairStyle, AvatarExpression, AvatarGlasses, AvatarAccessory, AvatarClothing, AvatarBackground, AvatarAura } from '../types/avatar';
import {
  AVATAR_SKIN_TONES,
  AVATAR_HAIR_COLORS,
  AVATAR_CLOTHING_COLORS,
  AVATAR_ACCENT_COLORS,
  AVATAR_LIP_COLORS,
} from '../lib/constants/avatar';
import { aiService } from './ai';

export {
  AVATAR_SKIN_TONES,
  AVATAR_HAIR_COLORS,
  AVATAR_CLOTHING_COLORS,
  AVATAR_ACCENT_COLORS,
  AVATAR_LIP_COLORS,
};

export const AVATAR_PRESETS: AvatarPreset[] = [
  // --- Feminine / Girl Presets ---
  {
    id: 'preset-female-distributed-lead',
    name: 'Systems Architect (F)',
    tagline: 'High-concurrency pipelines & cloud infrastructure',
    category: 'feminine',
    config: {
      style: 'cyberpunk-tech',
      skinTone: '#E0AC69',
      hairStyle: 'ponytail',
      hairColor: '#0F172A',
      facialExpression: 'confident',
      glasses: 'terminal-frames',
      accessory: 'gold-hoops',
      clothing: 'crop-hoodie',
      clothingColor: '#0B0D10',
      background: 'electric-glow',
      aura: 'code-brackets',
      accentColor: '#2563FF',
      eyelashes: true,
      lipColor: '#F43F5E',
      genderAesthetic: 'feminine',
    },
  },
  {
    id: 'preset-female-neural-visionary',
    name: 'Neural Visionary (F)',
    tagline: 'Transformer architectures & multimodal AI',
    category: 'feminine',
    config: {
      style: 'academic-sleek',
      skinTone: '#F1C27D',
      hairStyle: 'space-buns',
      hairColor: '#8B5CF6',
      facialExpression: 'visionary',
      glasses: 'round-wire',
      accessory: 'butterfly-clips',
      clothing: 'turtleneck',
      clothingColor: '#1E293B',
      background: 'midnight-mesh',
      aura: 'neural-grid',
      accentColor: '#8B5CF6',
      eyelashes: true,
      lipColor: '#C94A6E',
      genderAesthetic: 'feminine',
    },
  },
  {
    id: 'preset-female-product-craftsman',
    name: 'UI/UX Director (F)',
    tagline: 'Design systems & fluid micro-interactions',
    category: 'feminine',
    config: {
      style: 'editorial-minimal',
      skinTone: '#FFDBAC',
      hairStyle: 'bob-cut',
      hairColor: '#0F172A',
      facialExpression: 'curious',
      glasses: 'none',
      accessory: 'pearl-earrings',
      clothing: 'oversized-blazer',
      clothingColor: '#18181B',
      background: 'cyber-slate',
      aura: 'sparkle',
      accentColor: '#38BDF8',
      eyelashes: true,
      lipColor: '#E07A5F',
      genderAesthetic: 'feminine',
    },
  },
  {
    id: 'preset-female-hackathon-lead',
    name: 'Hackathon Sprint Captain (F)',
    tagline: 'Rapid full-stack execution & team sprint captain',
    category: 'feminine',
    config: {
      style: 'neo-brutalist',
      skinTone: '#8D5B4C',
      hairStyle: 'braids-pigtails',
      hairColor: '#0F172A',
      facialExpression: 'energetic',
      glasses: 'ar-visor',
      accessory: 'tech-badge',
      clothing: 'campus-jacket',
      clothingColor: '#2563FF',
      background: 'emerald-pulse',
      aura: 'hackathon-flame',
      accentColor: '#10B981',
      eyelashes: true,
      lipColor: '#F43F5E',
      genderAesthetic: 'feminine',
    },
  },
  {
    id: 'preset-female-curtain-craft',
    name: 'Full-Stack Craftsman (F)',
    tagline: 'Modern React, TypeScript & distributed APIs',
    category: 'feminine',
    config: {
      style: 'editorial-minimal',
      skinTone: '#C68642',
      hairStyle: 'curtain-bangs',
      hairColor: '#451A03',
      facialExpression: 'focused',
      glasses: 'round-wire',
      accessory: 'studio-headphones',
      clothing: 'aesthetic-cardigan',
      clothingColor: '#334155',
      background: 'academic-blueprint',
      aura: 'sparkle',
      accentColor: '#2563FF',
      eyelashes: true,
      lipColor: '#E07A5F',
      genderAesthetic: 'feminine',
    },
  },
  {
    id: 'preset-female-afro-puffs',
    name: 'BioTech & Robotics Lead (F)',
    tagline: 'Embedded firmware & biometric sensor grids',
    category: 'feminine',
    config: {
      style: 'cyberpunk-tech',
      skinTone: '#3A2E2B',
      hairStyle: 'afro-puffs',
      hairColor: '#0F172A',
      facialExpression: 'visionary',
      glasses: 'none',
      accessory: 'choker-necklace',
      clothing: 'varsity-vest',
      clothingColor: '#0B0D10',
      background: 'electric-glow',
      aura: 'neural-grid',
      accentColor: '#F59E0B',
      eyelashes: true,
      lipColor: '#78350F',
      genderAesthetic: 'feminine',
    },
  },

  // --- Masculine / Neutral Presets ---
  {
    id: 'preset-distributed-lead',
    name: 'Distributed Architect',
    tagline: 'High-throughput systems & dark terminal UI',
    category: 'masculine',
    config: {
      style: 'cyberpunk-tech',
      skinTone: '#C68642',
      hairStyle: 'messy-locks',
      hairColor: '#0F172A',
      facialExpression: 'focused',
      glasses: 'terminal-frames',
      accessory: 'studio-headphones',
      clothing: 'cyber-hoodie',
      clothingColor: '#0B0D10',
      background: 'electric-glow',
      aura: 'code-brackets',
      accentColor: '#2563FF',
      eyelashes: false,
      genderAesthetic: 'masculine',
    },
  },
  {
    id: 'preset-ml-researcher',
    name: 'Neural Visionary',
    tagline: 'Transformer architectures & computer vision',
    category: 'masculine',
    config: {
      style: 'academic-sleek',
      skinTone: '#E0AC69',
      hairStyle: 'top-knot',
      hairColor: '#8B5CF6',
      facialExpression: 'visionary',
      glasses: 'round-wire',
      accessory: 'neural-pin',
      clothing: 'turtleneck',
      clothingColor: '#1E293B',
      background: 'midnight-mesh',
      aura: 'neural-grid',
      accentColor: '#8B5CF6',
      eyelashes: false,
      genderAesthetic: 'masculine',
    },
  },
  {
    id: 'preset-frontend-craftsman',
    name: 'Editorial Craftsman',
    tagline: 'Micro-interactions & fluid typography',
    category: 'masculine',
    config: {
      style: 'editorial-minimal',
      skinTone: '#F1C27D',
      hairStyle: 'curly-fade',
      hairColor: '#2563FF',
      facialExpression: 'confident',
      glasses: 'none',
      accessory: 'none',
      clothing: 'minimal-crew',
      clothingColor: '#18181B',
      background: 'cyber-slate',
      aura: 'sparkle',
      accentColor: '#38BDF8',
      eyelashes: false,
      genderAesthetic: 'masculine',
    },
  },
  {
    id: 'preset-hackathon-champion',
    name: 'Hackathon Sprint Captain',
    tagline: 'Rapid prototyping & full-stack deployment',
    category: 'masculine',
    config: {
      style: 'neo-brutalist',
      skinTone: '#8D5B4C',
      hairStyle: 'buzz',
      hairColor: '#0F172A',
      facialExpression: 'energetic',
      glasses: 'ar-visor',
      accessory: 'tech-badge',
      clothing: 'campus-jacket',
      clothingColor: '#2563FF',
      background: 'emerald-pulse',
      aura: 'hackathon-flame',
      accentColor: '#10B981',
      eyelashes: false,
      genderAesthetic: 'masculine',
    },
  },
  {
    id: 'preset-studio-noir',
    name: 'Minimalist Strategist',
    tagline: 'Product architecture & discrete mathematics',
    category: 'neutral',
    config: {
      style: 'studio-noir',
      skinTone: '#CBD5E1',
      hairStyle: 'sleek-part',
      hairColor: '#0F172A',
      facialExpression: 'calm',
      glasses: 'studio-shades',
      accessory: 'cyber-earpiece',
      clothing: 'oversized-blazer',
      clothingColor: '#0B0D10',
      background: 'deep-void',
      aura: 'none',
      accentColor: '#94A3B8',
      eyelashes: false,
      genderAesthetic: 'neutral',
    },
  },
];

export class AvatarService {
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  getDefaultConfig(seed: string = 'peerly-student', genderPref?: 'feminine' | 'masculine' | 'neutral'): AvatarConfig {
    const hash = this.hashString(seed);
    const styles: AvatarStyle[] = ['editorial-minimal', 'cyberpunk-tech', 'academic-sleek', 'neo-brutalist', 'studio-noir'];
    
    const feminineHairs: AvatarHairStyle[] = ['ponytail', 'space-buns', 'bob-cut', 'braids-pigtails', 'curtain-bangs', 'pixie-chic', 'afro-puffs', 'half-up-half-down', 'long-waves'];
    const masculineHairs: AvatarHairStyle[] = ['buzz', 'curly-fade', 'top-knot', 'sleek-part', 'messy-locks', 'beanie', 'tech-cap', 'dreads', 'afro'];
    const allHairs: AvatarHairStyle[] = [...feminineHairs, ...masculineHairs];

    const hairs = genderPref === 'feminine' ? feminineHairs : (genderPref === 'masculine' ? masculineHairs : allHairs);

    const expressions: AvatarExpression[] = ['focused', 'curious', 'visionary', 'calm', 'energetic', 'confident'];
    const glasses: AvatarGlasses[] = ['none', 'terminal-frames', 'round-wire', 'ar-visor', 'studio-shades'];
    
    const feminineAccessories: AvatarAccessory[] = ['gold-hoops', 'butterfly-clips', 'pearl-earrings', 'choker-necklace', 'studio-headphones', 'none'];
    const masculineAccessories: AvatarAccessory[] = ['studio-headphones', 'neural-pin', 'cyber-earpiece', 'tech-badge', 'none'];
    const allAccessories: AvatarAccessory[] = ['none', 'gold-hoops', 'butterfly-clips', 'pearl-earrings', 'choker-necklace', 'studio-headphones', 'cyber-earpiece', 'tech-badge', 'neural-pin'];

    const accessories = genderPref === 'feminine' ? feminineAccessories : (genderPref === 'masculine' ? masculineAccessories : allAccessories);

    const clothes: AvatarClothing[] = ['crop-hoodie', 'aesthetic-cardigan', 'varsity-vest', 'minimal-crew', 'cyber-hoodie', 'turtleneck', 'campus-jacket', 'dev-tee', 'oversized-blazer'];
    const bgs: AvatarBackground[] = ['electric-glow', 'midnight-mesh', 'emerald-pulse', 'cyber-slate', 'deep-void', 'academic-blueprint'];
    const auras: AvatarAura[] = ['none', 'sparkle', 'neural-grid', 'code-brackets', 'hackathon-flame'];

    const isFeminine = genderPref === 'feminine' || (!genderPref && (seed.toLowerCase().includes('girl') || seed.toLowerCase().includes('ananya') || seed.toLowerCase().includes('priya') || seed.toLowerCase().includes('sneha') || seed.toLowerCase().includes('assmi') || seed.toLowerCase().includes('she') || hash % 2 === 0));

    return {
      style: styles[hash % styles.length],
      skinTone: AVATAR_SKIN_TONES[hash % AVATAR_SKIN_TONES.length].value,
      hairStyle: hairs[(hash >> 2) % hairs.length],
      hairColor: AVATAR_HAIR_COLORS[(hash >> 3) % AVATAR_HAIR_COLORS.length].value,
      facialExpression: expressions[(hash >> 4) % expressions.length],
      glasses: glasses[(hash >> 5) % glasses.length],
      accessory: accessories[(hash >> 6) % accessories.length],
      clothing: clothes[(hash >> 7) % clothes.length],
      clothingColor: AVATAR_CLOTHING_COLORS[(hash >> 8) % AVATAR_CLOTHING_COLORS.length].value,
      background: bgs[(hash >> 9) % bgs.length],
      aura: auras[(hash >> 10) % auras.length],
      accentColor: AVATAR_ACCENT_COLORS[(hash >> 11) % AVATAR_ACCENT_COLORS.length].value,
      eyelashes: isFeminine,
      lipColor: isFeminine ? AVATAR_LIP_COLORS[hash % (AVATAR_LIP_COLORS.length - 1)].value : undefined,
      genderAesthetic: isFeminine ? 'feminine' : (genderPref === 'masculine' ? 'masculine' : 'neutral'),
      seed,
    };
  }

  getRandomConfig(genderPref?: 'feminine' | 'masculine' | 'neutral'): AvatarConfig {
    const randomSeed = `seed-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    return this.getDefaultConfig(randomSeed, genderPref);
  }

  encodeConfig(config: AvatarConfig): string {
    try {
      return btoa(JSON.stringify(config));
    } catch {
      return config.seed || 'peerly-avatar';
    }
  }

  decodeConfig(encoded: string): AvatarConfig | null {
    try {
      const json = atob(encoded);
      const parsed = JSON.parse(json);
      if (parsed && typeof parsed.style === 'string') {
        return parsed as AvatarConfig;
      }
    } catch {
      // Not base64 encoded json, might be seed string
      return this.getDefaultConfig(encoded);
    }
    return null;
  }

  // Synthesizes an avatar config via the backend-only AI service boundary (mocked locally)
  async synthesizeAvatarFromPrompt(prompt: string): Promise<AvatarConfig> {
    const result = await aiService.synthesizeAvatar({ prompt });
    return result.config;
  }
}

export const avatarService = new AvatarService();
