import { AvatarConfig } from '../../types/avatar';
import {
  AVATAR_ACCENT_COLORS,
  AVATAR_CLOTHING_COLORS,
  AVATAR_HAIR_COLORS,
  AVATAR_LIP_COLORS,
  AVATAR_SKIN_TONES,
} from '../../lib/constants/avatar';
import {
  AvatarSynthesisRequest,
  AvatarSynthesisResponse,
  IAiService,
  MatchExplanationRequest,
  MatchExplanationResponse,
} from './types';

function hashSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export class MockAiProvider implements IAiService {
  async synthesizeAvatar(request: AvatarSynthesisRequest): Promise<AvatarSynthesisResponse> {
    const p = request.prompt.toLowerCase();
    const isGirl =
      request.preferredGender === 'feminine' ||
      p.includes('girl') ||
      p.includes('female') ||
      p.includes('woman') ||
      p.includes('she') ||
      p.includes('lady');

    const seed = `ai-${hashSeed(request.prompt || 'peerly')}`;
    const h = hashSeed(seed);

    const feminineHairs = [
      'ponytail',
      'space-buns',
      'bob-cut',
      'braids-pigtails',
      'curtain-bangs',
      'pixie-chic',
      'afro-puffs',
      'half-up-half-down',
      'long-waves',
    ] as const;
    const masculineHairs = [
      'buzz',
      'curly-fade',
      'top-knot',
      'sleek-part',
      'messy-locks',
      'beanie',
      'tech-cap',
      'dreads',
      'afro',
    ] as const;

    const config: AvatarConfig = {
      style: 'editorial-minimal',
      skinTone: AVATAR_SKIN_TONES[h % AVATAR_SKIN_TONES.length].value,
      hairStyle: isGirl
        ? feminineHairs[h % feminineHairs.length]
        : masculineHairs[h % masculineHairs.length],
      hairColor: AVATAR_HAIR_COLORS[(h >> 2) % AVATAR_HAIR_COLORS.length].value,
      facialExpression: 'confident',
      glasses: 'none',
      accessory: isGirl ? 'gold-hoops' : 'studio-headphones',
      clothing: isGirl ? 'crop-hoodie' : 'minimal-crew',
      clothingColor: AVATAR_CLOTHING_COLORS[(h >> 3) % AVATAR_CLOTHING_COLORS.length].value,
      background: 'electric-glow',
      aura: 'sparkle',
      accentColor: AVATAR_ACCENT_COLORS[(h >> 4) % AVATAR_ACCENT_COLORS.length].value,
      eyelashes: isGirl,
      lipColor: isGirl ? AVATAR_LIP_COLORS[h % (AVATAR_LIP_COLORS.length - 1)].value : undefined,
      genderAesthetic: isGirl ? 'feminine' : request.preferredGender || 'masculine',
      seed,
    };

    if (p.includes('cyber') || p.includes('hacker') || p.includes('terminal') || p.includes('code') || p.includes('backend')) {
      config.style = 'cyberpunk-tech';
      config.glasses = 'terminal-frames';
      config.clothing = isGirl ? 'crop-hoodie' : 'cyber-hoodie';
      config.aura = 'code-brackets';
      config.background = 'electric-glow';
      config.accentColor = '#2563FF';
    } else if (p.includes('ai') || p.includes('ml') || p.includes('research') || p.includes('neural') || p.includes('math')) {
      config.style = 'academic-sleek';
      config.facialExpression = 'visionary';
      config.glasses = 'round-wire';
      config.accessory = isGirl ? 'butterfly-clips' : 'neural-pin';
      config.background = 'midnight-mesh';
      config.aura = 'neural-grid';
      config.accentColor = '#8B5CF6';
    } else if (p.includes('design') || p.includes('ui') || p.includes('ux') || p.includes('minimal') || p.includes('art')) {
      config.style = 'editorial-minimal';
      config.facialExpression = 'curious';
      config.clothing = isGirl ? 'oversized-blazer' : 'minimal-crew';
      config.background = 'cyber-slate';
      config.aura = 'sparkle';
      config.accentColor = '#38BDF8';
    } else if (p.includes('hackathon') || p.includes('speed') || p.includes('lead') || p.includes('builder')) {
      config.style = 'neo-brutalist';
      config.facialExpression = 'energetic';
      config.glasses = 'ar-visor';
      config.clothing = 'campus-jacket';
      config.aura = 'hackathon-flame';
      config.background = 'emerald-pulse';
      config.accentColor = '#10B981';
    }

    if (p.includes('ponytail')) config.hairStyle = 'ponytail';
    else if (p.includes('space bun') || p.includes('buns')) config.hairStyle = 'space-buns';
    else if (p.includes('bob')) config.hairStyle = 'bob-cut';
    else if (p.includes('braid') || p.includes('pigtail')) config.hairStyle = 'braids-pigtails';
    else if (p.includes('curtain') || p.includes('bangs')) config.hairStyle = 'curtain-bangs';
    else if (p.includes('pixie')) config.hairStyle = 'pixie-chic';
    else if (p.includes('puffs') || p.includes('afro puff')) config.hairStyle = 'afro-puffs';
    else if (p.includes('half up')) config.hairStyle = 'half-up-half-down';
    else if (p.includes('curly')) config.hairStyle = 'curly-fade';
    else if (p.includes('buzz')) config.hairStyle = 'buzz';
    else if (p.includes('long') || p.includes('wavy')) config.hairStyle = 'long-waves';

    if (p.includes('blue hair')) config.hairColor = '#2563FF';
    else if (p.includes('purple hair') || p.includes('violet')) config.hairColor = '#8B5CF6';
    else if (p.includes('black hair') || p.includes('dark hair')) config.hairColor = '#0F172A';
    else if (p.includes('brown hair') || p.includes('espresso')) config.hairColor = '#451A03';
    else if (p.includes('silver') || p.includes('white')) config.hairColor = '#F8FAFC';

    if (p.includes('hoop') || p.includes('earring')) config.accessory = 'gold-hoops';
    else if (p.includes('butterfly') || p.includes('clip')) config.accessory = 'butterfly-clips';
    else if (p.includes('pearl')) config.accessory = 'pearl-earrings';
    else if (p.includes('choker')) config.accessory = 'choker-necklace';
    else if (p.includes('headphones')) config.accessory = 'studio-headphones';
    else if (p.includes('glasses')) config.glasses = 'terminal-frames';
    else if (p.includes('visor')) config.glasses = 'ar-visor';

    return {
      config,
      source: 'mock',
    };
  }

  async generateMatchNarrative(request: MatchExplanationRequest): Promise<MatchExplanationResponse> {
    const { candidate, match } = request;
    return {
      summary:
        match.explanation ||
        `${candidate.name} scores ${match.overallScore}% overall compatibility across skills, roles, and campus collaboration goals.`,
      source: 'mock',
    };
  }
}

export const mockAiProvider = new MockAiProvider();
