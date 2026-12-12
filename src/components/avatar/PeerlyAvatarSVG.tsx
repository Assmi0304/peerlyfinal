import React from 'react';
import { AvatarConfig } from '../../types/avatar';
import { avatarService } from '../../services/avatarService';

export interface PeerlyAvatarSVGProps {
  config?: AvatarConfig | null;
  seed?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';
  className?: string;
  showAura?: boolean;
}

export const PeerlyAvatarSVG: React.FC<PeerlyAvatarSVGProps> = ({
  config,
  seed,
  size = 'md',
  className = '',
  showAura = true,
}) => {
  // Resolve config from props or decode from seed
  const resolvedConfig = React.useMemo(() => {
    if (config) return config;
    if (seed) {
      const decoded = avatarService.decodeConfig(seed);
      if (decoded) return decoded;
    }
    return avatarService.getDefaultConfig(seed || 'peerly-student');
  }, [config, seed]);

  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
    '2xl': 'w-32 h-32',
    '3xl': 'w-48 h-48',
    full: 'w-full h-full aspect-square',
  };

  const {
    skinTone,
    hairStyle,
    hairColor,
    facialExpression,
    glasses,
    accessory,
    clothing,
    clothingColor,
    background,
    aura,
    accentColor,
    eyelashes = false,
    lipColor,
  } = resolvedConfig;

  // Generate unique SVG ID prefixes to avoid SVG filter collisions when multiple avatars render
  const idPrefix = React.useId().replace(/:/g, '');

  // Background SVG gradients & Snapchat-style atmosphere
  const renderBackground = () => {
    switch (background) {
      case 'electric-glow':
        return (
          <>
            <radialGradient id={`${idPrefix}-bgGlow`} cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#1D4ED8" stopOpacity="0.95" />
              <stop offset="85%" stopColor="#0B132B" stopOpacity="1" />
              <stop offset="100%" stopColor="#050814" stopOpacity="1" />
            </radialGradient>
            <rect width="200" height="200" rx="100" fill={`url(#${idPrefix}-bgGlow)`} />
            <circle cx="100" cy="100" r="92" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.4" strokeDasharray="4 4" />
            <circle cx="160" cy="40" r="3" fill="#93C5FD" opacity="0.6" />
            <circle cx="45" cy="145" r="2" fill="#93C5FD" opacity="0.4" />
          </>
        );
      case 'midnight-mesh':
        return (
          <>
            <radialGradient id={`${idPrefix}-bgMesh`} cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#6B21A8" stopOpacity="0.95" />
              <stop offset="90%" stopColor="#1E1B4B" stopOpacity="1" />
              <stop offset="100%" stopColor="#0B0D17" stopOpacity="1" />
            </radialGradient>
            <rect width="200" height="200" rx="100" fill={`url(#${idPrefix}-bgMesh)`} />
            <circle cx="100" cy="100" r="88" stroke="#C084FC" strokeWidth="1" strokeOpacity="0.3" />
            <path d="M 30 50 Q 100 20 170 50" stroke="#E9D5FF" strokeWidth="0.75" strokeOpacity="0.25" fill="none" />
          </>
        );
      case 'emerald-pulse':
        return (
          <>
            <radialGradient id={`${idPrefix}-bgEmerald`} cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.8" />
              <stop offset="55%" stopColor="#047857" stopOpacity="0.95" />
              <stop offset="90%" stopColor="#064E3B" stopOpacity="1" />
              <stop offset="100%" stopColor="#022C22" stopOpacity="1" />
            </radialGradient>
            <rect width="200" height="200" rx="100" fill={`url(#${idPrefix}-bgEmerald)`} />
            <circle cx="100" cy="100" r="90" stroke="#34D399" strokeWidth="1" strokeOpacity="0.35" />
            <polygon points="100,24 176,100 100,176 24,100" fill="none" stroke="#6EE7B7" strokeWidth="0.8" strokeOpacity="0.2" />
          </>
        );
      case 'cyber-slate':
        return (
          <>
            <radialGradient id={`${idPrefix}-bgSlate`} cx="50%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#0369A1" stopOpacity="0.9" />
              <stop offset="85%" stopColor="#0F172A" stopOpacity="1" />
              <stop offset="100%" stopColor="#020617" stopOpacity="1" />
            </radialGradient>
            <rect width="200" height="200" rx="100" fill={`url(#${idPrefix}-bgSlate)`} />
            <circle cx="100" cy="100" r="92" stroke="#7DD3FC" strokeWidth="1.2" strokeOpacity="0.3" strokeDasharray="6 3" />
          </>
        );
      case 'academic-blueprint':
        return (
          <>
            <radialGradient id={`${idPrefix}-bgBlueprint`} cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.6" />
              <stop offset="60%" stopColor="#1E3A8A" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="1" />
            </radialGradient>
            <rect width="200" height="200" rx="100" fill={`url(#${idPrefix}-bgBlueprint)`} />
            <circle cx="100" cy="100" r="82" fill="none" stroke="#60A5FA" strokeWidth="1" strokeOpacity="0.3" />
            <circle cx="100" cy="100" r="56" fill="none" stroke="#60A5FA" strokeWidth="0.6" strokeOpacity="0.25" strokeDasharray="3 4" />
            <line x1="20" y1="100" x2="180" y2="100" stroke="#60A5FA" strokeWidth="0.6" strokeOpacity="0.2" />
            <line x1="100" y1="20" x2="100" y2="180" stroke="#60A5FA" strokeWidth="0.6" strokeOpacity="0.2" />
          </>
        );
      case 'deep-void':
      default:
        return (
          <>
            <radialGradient id={`${idPrefix}-bgVoid`} cx="50%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#334155" stopOpacity="0.6" />
              <stop offset="60%" stopColor="#111827" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#030712" stopOpacity="1" />
            </radialGradient>
            <rect width="200" height="200" rx="100" fill={`url(#${idPrefix}-bgVoid)`} />
            <circle cx="100" cy="100" r="94" stroke="#475569" strokeWidth="1.2" strokeOpacity="0.4" />
          </>
        );
    }
  };

  // Snapchat-style Aura Overlay
  const renderAura = () => {
    if (!showAura || aura === 'none') return null;

    switch (aura) {
      case 'code-brackets':
        return (
          <g className="font-mono text-[16px] font-black select-none pointer-events-none">
            <text x="20" y="68" fill={accentColor} opacity="0.9">&lt;</text>
            <text x="168" y="68" fill={accentColor} opacity="0.9">&gt;</text>
            <text x="18" y="148" fill={accentColor} opacity="0.75">{'{'}</text>
            <text x="170" y="148" fill={accentColor} opacity="0.75">{'}'}</text>
          </g>
        );
      case 'neural-grid':
        return (
          <g opacity="0.8" stroke={accentColor} strokeWidth="1.2" className="pointer-events-none">
            <circle cx="34" cy="48" r="3.5" fill={accentColor} />
            <circle cx="166" cy="48" r="3.5" fill={accentColor} />
            <circle cx="28" cy="136" r="2.5" fill={accentColor} />
            <circle cx="172" cy="136" r="2.5" fill={accentColor} />
            <line x1="34" y1="48" x2="62" y2="72" strokeDasharray="3 2" />
            <line x1="166" y1="48" x2="138" y2="72" strokeDasharray="3 2" />
          </g>
        );
      case 'sparkle':
        return (
          <g fill={accentColor} opacity="0.9" className="pointer-events-none">
            {/* Snapchat starburst sparkles */}
            <path d="M 36 38 C 36 45 43 45 43 45 C 43 45 36 45 36 52 C 36 45 29 45 29 45 C 29 45 36 45 36 38 Z" />
            <path d="M 164 42 C 164 48 170 48 170 48 C 170 48 164 48 164 54 C 164 48 158 48 158 48 C 158 48 164 48 164 42 Z" transform="scale(0.85) translate(28, -2)" />
            <circle cx="164" cy="140" r="3" fill="#FDE047" />
            <circle cx="32" cy="132" r="2.5" fill="#FDE047" />
          </g>
        );
      case 'hackathon-flame':
        return (
          <g opacity="0.85" className="pointer-events-none">
            <polygon points="100,6 108,24 100,19 92,24" fill={accentColor} />
            <circle cx="28" cy="48" r="3.5" fill="#F59E0B" />
            <circle cx="172" cy="48" r="3.5" fill="#F59E0B" />
            <circle cx="24" cy="120" r="2.5" fill="#EF4444" />
            <circle cx="176" cy="120" r="2.5" fill="#EF4444" />
          </g>
        );
      default:
        return null;
    }
  };

  // Snapchat-style Outfits (Streetwear, Varsity, Hoodies, Blazers)
  const renderClothing = () => {
    switch (clothing) {
      case 'crop-hoodie':
        return (
          <g>
            {/* Cropped hoodie body */}
            <path d="M 30 186 C 32 150, 60 138, 100 138 C 140 138, 168 150, 170 186 Z" fill={clothingColor} />
            {/* High-waist underlayer */}
            <rect x="52" y="184" width="96" height="16" fill="#18181B" stroke="#27272A" strokeWidth="0.8" />
            {/* Volumetric hood folds */}
            <path d="M 52 144 C 64 135, 78 132, 100 132 C 122 132, 136 135, 148 144 C 144 166, 126 174, 100 174 C 74 174, 56 166, 52 144 Z" fill="#111827" />
            <path d="M 68 142 C 80 156, 120 156, 132 142 C 124 164, 76 164, 68 142 Z" fill={clothingColor} stroke={accentColor} strokeWidth="1.2" />
            {/* Cute hoodie strings */}
            <path d="M 88 158 C 88 170, 86 178, 86 182" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <circle cx="86" cy="182" r="1.5" fill={accentColor} />
            <path d="M 112 158 C 112 170, 114 178, 114 182" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <circle cx="114" cy="182" r="1.5" fill={accentColor} />
          </g>
        );
      case 'aesthetic-cardigan':
        return (
          <g>
            <path d="M 30 200 C 32 150, 58 138, 100 138 C 142 138, 168 150, 170 200 Z" fill={clothingColor} />
            {/* Inner ribbed crop top */}
            <polygon points="76,138 124,138 100,172" fill="#F8FAFC" />
            {/* Cardigan V-neck front bands */}
            <path d="M 58 144 L 94 200" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
            <path d="M 142 144 L 106 200" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
            {/* Knit texture & cute tortoiseshell buttons */}
            <circle cx="100" cy="178" r="2.5" fill="#D97706" stroke="#78350F" strokeWidth="0.8" />
            <circle cx="100" cy="192" r="2.5" fill="#D97706" stroke="#78350F" strokeWidth="0.8" />
          </g>
        );
      case 'varsity-vest':
        return (
          <g>
            <path d="M 30 200 C 32 150, 60 136, 100 136 C 140 136, 168 150, 170 200 Z" fill="#F8FAFC" />
            {/* Sweater vest overlay */}
            <path d="M 50 144 C 58 138, 70 136, 100 136 C 130 136, 142 138, 150 144 L 146 200 L 54 200 Z" fill={clothingColor} />
            {/* V-neck collar with contrast stripes */}
            <polygon points="80,136 120,136 100,166" fill="#F8FAFC" />
            <path d="M 78 136 L 100 168 L 122 136" stroke="#FFFFFF" strokeWidth="3" fill="none" />
            <path d="M 80 136 L 100 166 L 120 136" stroke={accentColor} strokeWidth="1.5" fill="none" />
            {/* Cute campus crest */}
            <circle cx="74" cy="168" r="4" fill="#000000" stroke={accentColor} strokeWidth="1" />
          </g>
        );
      case 'cyber-hoodie':
        return (
          <g>
            {/* Shadow under neckline */}
            <path d="M 30 200 C 32 152, 60 138, 100 138 C 140 138, 168 152, 170 200 Z" fill={clothingColor} />
            {/* Volumetric hood folds */}
            <path d="M 52 144 C 64 135, 78 132, 100 132 C 122 132, 136 135, 148 144 C 144 168, 126 178, 100 178 C 74 178, 56 168, 52 144 Z" fill="#111827" />
            <path d="M 68 142 C 80 158, 120 158, 132 142 C 124 168, 76 168, 68 142 Z" fill={clothingColor} stroke={accentColor} strokeWidth="1.2" />
            {/* Snapchat thick hoodie cords with metallic aglets */}
            <path d="M 86 162 C 86 175, 84 186, 84 192" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <rect x="82.5" y="190" width="3" height="6" rx="1.5" fill={accentColor} />
            <path d="M 114 162 C 114 175, 116 186, 116 192" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <rect x="114.5" y="190" width="3" height="6" rx="1.5" fill={accentColor} />
            {/* Subtle chest logo */}
            <circle cx="100" cy="188" r="3.5" fill={accentColor} opacity="0.8" />
          </g>
        );
      case 'campus-jacket':
        return (
          <g>
            {/* Outer torso */}
            <path d="M 30 200 C 32 150, 60 136, 100 136 C 140 136, 168 150, 170 200 Z" fill={clothingColor} />
            {/* White leather sleeves */}
            <path d="M 30 200 C 32 150, 48 144, 62 148 L 52 200 Z" fill="#F8FAFC" opacity="0.9" />
            <path d="M 170 200 C 168 150, 152 144, 138 148 L 148 200 Z" fill="#F8FAFC" opacity="0.9" />
            {/* Inner T-shirt */}
            <polygon points="80,136 120,136 100,165" fill="#0B0D10" />
            {/* Striped ribbed varsity collar */}
            <path d="M 68 136 C 78 148, 122 148, 132 136" stroke="#F8FAFC" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M 72 136 C 82 146, 118 146, 128 136" stroke={accentColor} strokeWidth="2" strokeLinecap="round" fill="none" />
            {/* Letterman 'P' chenille crest */}
            <rect x="68" y="160" width="16" height="16" rx="4" fill="#0B0D10" stroke="#F8FAFC" strokeWidth="1" />
            <text x="76" y="172" fill={accentColor} fontSize="11" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">P</text>
            {/* Center snap buttons */}
            <circle cx="100" cy="174" r="2.5" fill="#E2E8F0" />
            <circle cx="100" cy="190" r="2.5" fill="#E2E8F0" />
          </g>
        );
      case 'turtleneck':
        return (
          <g>
            <path d="M 32 200 C 35 154, 62 140, 100 140 C 138 140, 165 154, 168 200 Z" fill={clothingColor} />
            {/* High curved turtleneck collar */}
            <rect x="74" y="126" width="52" height="24" rx="8" fill={clothingColor} stroke="#374151" strokeWidth="1" />
            {/* Ribbed texture lines */}
            <line x1="84" y1="128" x2="84" y2="148" stroke="#4B5563" strokeWidth="0.8" />
            <line x1="94" y1="128" x2="94" y2="148" stroke="#4B5563" strokeWidth="0.8" />
            <line x1="106" y1="128" x2="106" y2="148" stroke="#4B5563" strokeWidth="0.8" />
            <line x1="116" y1="128" x2="116" y2="148" stroke="#4B5563" strokeWidth="0.8" />
          </g>
        );
      case 'oversized-blazer':
        return (
          <g>
            <path d="M 28 200 C 30 146, 56 134, 100 134 C 144 134, 170 146, 172 200 Z" fill={clothingColor} />
            {/* Inner top */}
            <polygon points="76,134 124,134 100,165" fill="#18181B" />
            {/* Tailored structured lapels */}
            <polygon points="68,134 98,184 56,162" fill="#1E293B" stroke="#334155" strokeWidth="0.8" />
            <polygon points="132,134 102,184 144,162" fill="#1E293B" stroke="#334155" strokeWidth="0.8" />
            {/* Gold/Silver Lapel Pin */}
            <circle cx="66" cy="154" r="3" fill={accentColor} />
            <line x1="100" y1="184" x2="100" y2="200" stroke="#0F172A" strokeWidth="2" />
          </g>
        );
      case 'dev-tee':
        return (
          <g>
            <path d="M 32 200 C 35 152, 62 138, 100 138 C 138 138, 165 152, 168 200 Z" fill={clothingColor} />
            {/* Crewneck collar ribbing */}
            <path d="M 76 138 C 84 154, 116 154, 124 138" fill="#111827" stroke="#1F2937" strokeWidth="1.5" />
            {/* Graphic Tech Icon on Chest */}
            <rect x="91" y="164" width="18" height="18" rx="4" fill="#0B0D10" stroke={accentColor} strokeWidth="1" />
            <text x="100" y="177" fill={accentColor} fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">&lt;/&gt;</text>
          </g>
        );
      case 'minimal-crew':
      default:
        return (
          <g>
            <path d="M 32 200 C 35 152, 62 138, 100 138 C 138 138, 165 152, 168 200 Z" fill={clothingColor} />
            {/* Thick ribbed crewneck */}
            <path d="M 74 138 C 84 152, 116 152, 126 138 Z" fill="#0F172A" stroke="#1F2937" strokeWidth="1.2" />
            <path d="M 80 144 C 88 152, 112 152, 120 144" stroke={accentColor} strokeWidth="1" fill="none" opacity="0.6" />
          </g>
        );
    }
  };

  // Snapchat-style Volumetric Expressive Head & Face
  const renderFaceAndEars = () => {
    return (
      <g id={`${idPrefix}-head-base`}>
        {/* Soft neck with ambient occlusion shadow */}
        <path d="M 82 118 L 82 144 C 82 148, 118 148, 118 144 L 118 118 Z" fill={skinTone} />
        <path d="M 82 118 C 92 128, 108 128, 118 118 Z" fill="#000000" opacity="0.22" />

        {/* Ears with inner helix detail */}
        {/* Left Ear */}
        <ellipse cx="52" cy="98" rx="8.5" ry="12" fill={skinTone} stroke="#000000" strokeWidth="0.5" strokeOpacity="0.15" />
        <path d="M 52 92 C 48 95, 48 102, 54 104" stroke="#000000" strokeWidth="1.2" strokeOpacity="0.25" fill="none" strokeLinecap="round" />
        {/* Right Ear */}
        <ellipse cx="148" cy="98" rx="8.5" ry="12" fill={skinTone} stroke="#000000" strokeWidth="0.5" strokeOpacity="0.15" />
        <path d="M 148 92 C 152 95, 152 102, 146 104" stroke="#000000" strokeWidth="1.2" strokeOpacity="0.25" fill="none" strokeLinecap="round" />

        {/* Bitmoji Cute Curved Head Shape */}
        <path
          d="M 56 90 C 54 62, 72 44, 100 44 C 128 44, 146 62, 144 90 C 144 116, 128 132, 100 132 C 72 132, 56 116, 56 90 Z"
          fill={skinTone}
        />

        {/* Soft Head Gradient Highlight (3D feel) */}
        <ellipse cx="100" cy="62" rx="28" ry="14" fill="#FFFFFF" opacity="0.08" />

        {/* Snapchat Rosy Cheeks (Blush) */}
        <ellipse cx="68" cy="104" rx="8" ry="5.5" fill="#F43F5E" opacity="0.24" />
        <ellipse cx="132" cy="104" rx="8" ry="5.5" fill="#F43F5E" opacity="0.24" />

        {/* Cute Stylized Snapchat Nose */}
        <path
          d="M 98 94 C 98 101, 103 103, 103 99"
          stroke="#000000"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.35"
          fill="none"
        />
        <ellipse cx="98.5" cy="98.5" rx="1.5" ry="1" fill="#FFFFFF" opacity="0.3" />
      </g>
    );
  };

  // Snapchat Expressive Eyes, Brows & Mouth
  const renderEyesAndMouth = () => {
    const activeLip = lipColor || (eyelashes ? '#F43F5E' : undefined);

    const renderLashes = () => {
      if (!eyelashes) return null;
      return (
        <g stroke="#0F172A" strokeLinecap="round" fill="none">
          {/* Left Eye Winged Lashes */}
          <path d="M 66 88 C 64 85, 60 84, 58 86" strokeWidth="2.5" />
          <path d="M 68 85 C 68 81, 65 79, 63 79" strokeWidth="2" />
          <path d="M 74 83 C 74 79, 73 77, 72 76" strokeWidth="1.8" />
          {/* Right Eye Winged Lashes */}
          <path d="M 134 88 C 136 85, 140 84, 142 86" strokeWidth="2.5" />
          <path d="M 132 85 C 132 81, 135 79, 137 79" strokeWidth="2" />
          <path d="M 126 83 C 126 79, 127 77, 128 76" strokeWidth="1.8" />
        </g>
      );
    };

    const renderLips = (mouthX: number, mouthY: number, width: number, height: number, shape: 'smile' | 'wide' | 'smirk' | 'neutral') => {
      if (!activeLip) return null;
      switch (shape) {
        case 'smile':
          return (
            <g>
              <ellipse cx={mouthX} cy={mouthY + 1} rx={width} ry={height} fill={activeLip} opacity="0.85" />
              <ellipse cx={mouthX - 2} cy={mouthY} rx={width * 0.4} ry={height * 0.4} fill="#FFFFFF" opacity="0.3" />
            </g>
          );
        case 'wide':
          return (
            <g>
              <path d={`M ${mouthX - width} ${mouthY - 2} Q ${mouthX} ${mouthY + height * 2} ${mouthX + width} ${mouthY - 2} Z`} fill={activeLip} opacity="0.75" />
              <ellipse cx={mouthX} cy={mouthY + height * 1.4} rx={width * 0.5} ry={height * 0.4} fill={activeLip} />
            </g>
          );
        case 'smirk':
          return (
            <g>
              <path d={`M ${mouthX - width} ${mouthY + 2} Q ${mouthX + 2} ${mouthY + height * 1.5} ${mouthX + width + 2} ${mouthY - 2}`} stroke={activeLip} strokeWidth={height * 1.8} strokeLinecap="round" fill="none" opacity="0.9" />
              <circle cx={mouthX + width * 0.5} cy={mouthY + 2} r="1.5" fill="#FFFFFF" opacity="0.4" />
            </g>
          );
        case 'neutral':
        default:
          return (
            <g>
              <ellipse cx={mouthX} cy={mouthY} rx={width} ry={height} fill={activeLip} opacity="0.85" />
              <ellipse cx={mouthX - 1} cy={mouthY - 1} rx={width * 0.4} ry={height * 0.35} fill="#FFFFFF" opacity="0.35" />
            </g>
          );
      }
    };

    switch (facialExpression) {
      case 'energetic':
        return (
          <g>
            {/* Brows - High energy arched */}
            <path d="M 66 78 Q 80 72 92 78" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M 134 78 Q 120 72 108 78" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" fill="none" />

            {/* Left Eye - Wide with rich sparkle */}
            <ellipse cx="78" cy="90" rx="8.5" ry="9" fill="#FFFFFF" />
            <ellipse cx="78" cy="90" rx="5.5" ry="6" fill="#0F172A" />
            <ellipse cx="78" cy="91" rx="4" ry="4.5" fill={accentColor} />
            <circle cx="78" cy="90" r="2.8" fill="#000000" />
            {/* Twin catchlights (Snapchat signature) */}
            <circle cx="76" cy="87.5" r="1.8" fill="#FFFFFF" />
            <circle cx="80" cy="92.5" r="0.9" fill="#FFFFFF" />
            {/* Eyelash / lid line */}
            <path d="M 68 88 Q 78 82 88 88" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none" />

            {/* Right Eye */}
            <ellipse cx="122" cy="90" rx="8.5" ry="9" fill="#FFFFFF" />
            <ellipse cx="122" cy="90" rx="5.5" ry="6" fill="#0F172A" />
            <ellipse cx="122" cy="91" rx="4" ry="4.5" fill={accentColor} />
            <circle cx="122" cy="90" r="2.8" fill="#000000" />
            <circle cx="120" cy="87.5" r="1.8" fill="#FFFFFF" />
            <circle cx="124" cy="92.5" r="0.9" fill="#FFFFFF" />
            <path d="M 132 88 Q 122 82 112 88" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none" />

            {renderLashes()}

            {/* Snapchat Wide Open Grin with Teeth & Tongue */}
            {renderLips(100, 114, 15, 6, 'wide')}
            <path d="M 84 108 Q 100 126 116 108 Z" fill="#881337" stroke="#1E293B" strokeWidth="1.8" />
            <path d="M 87 108 Q 100 114 113 108 Z" fill="#FFFFFF" />
            <path d="M 94 118 Q 100 115 106 118 C 104 123, 96 123, 94 118 Z" fill="#FB7185" />
          </g>
        );

      case 'visionary':
        return (
          <g>
            {/* Brows */}
            <path d="M 66 79 Q 80 74 92 80" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M 134 77 Q 120 71 108 77" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none" />

            {/* Left Eye */}
            <ellipse cx="78" cy="90" rx="8" ry="8.5" fill="#FFFFFF" />
            <ellipse cx="79" cy="89" rx="5" ry="5.5" fill={accentColor} />
            <circle cx="79" cy="89" r="2.8" fill="#0F172A" />
            <circle cx="77" cy="87" r="1.6" fill="#FFFFFF" />
            <circle cx="81" cy="91" r="0.8" fill="#FFFFFF" />
            <path d="M 69 88 Q 78 82 87 88" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />

            {/* Right Eye */}
            <ellipse cx="122" cy="90" rx="8" ry="8.5" fill="#FFFFFF" />
            <ellipse cx="123" cy="89" rx="5" ry="5.5" fill={accentColor} />
            <circle cx="123" cy="89" r="2.8" fill="#0F172A" />
            <circle cx="121" cy="87" r="1.6" fill="#FFFFFF" />
            <circle cx="125" cy="91" r="0.8" fill="#FFFFFF" />
            <path d="M 131 88 Q 122 82 113 88" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />

            {renderLashes()}

            {/* Visionary pleasant smile */}
            {renderLips(100, 112, 12, 4, 'smile')}
            <path d="M 88 110 Q 100 120 112 110" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M 94 114 Q 100 117 106 114" stroke="#F43F5E" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.6" />
          </g>
        );

      case 'curious':
        return (
          <g>
            {/* Raised right eyebrow */}
            <path d="M 68 80 Q 80 78 92 81" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M 134 74 Q 120 70 108 75" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" fill="none" />

            {/* Left Eye */}
            <ellipse cx="78" cy="90" rx="8" ry="8.5" fill="#FFFFFF" />
            <ellipse cx="79" cy="89.5" rx="5" ry="5.5" fill={accentColor} />
            <circle cx="79" cy="89.5" r="2.8" fill="#0F172A" />
            <circle cx="77" cy="87" r="1.6" fill="#FFFFFF" />
            <circle cx="81" cy="91" r="0.8" fill="#FFFFFF" />
            <path d="M 69 88 Q 78 83 87 88" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />

            {/* Right Eye - slightly wider */}
            <ellipse cx="122" cy="89" rx="8.5" ry="9" fill="#FFFFFF" />
            <ellipse cx="123" cy="88.5" rx="5.2" ry="5.8" fill={accentColor} />
            <circle cx="123" cy="88.5" r="2.8" fill="#0F172A" />
            <circle cx="121" cy="86" r="1.8" fill="#FFFFFF" />
            <circle cx="125" cy="90.5" r="0.9" fill="#FFFFFF" />
            <path d="M 132 87 Q 122 81 112 87" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none" />

            {renderLashes()}

            {/* Cute side-smile */}
            {renderLips(100, 110, 11, 3.5, 'smile')}
            <path d="M 88 111 Q 98 112 112 108" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );

      case 'calm':
        return (
          <g>
            <path d="M 68 80 Q 80 77 92 80" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M 132 80 Q 120 77 108 80" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none" />

            {/* Relaxed curved eyes */}
            <ellipse cx="78" cy="90" rx="8" ry="8.5" fill="#FFFFFF" />
            <ellipse cx="78" cy="90" rx="4.8" ry="5.2" fill={accentColor} />
            <circle cx="78" cy="90" r="2.6" fill="#0F172A" />
            <circle cx="76.5" cy="88" r="1.5" fill="#FFFFFF" />
            <path d="M 69 88 Q 78 84 87 88" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />

            <ellipse cx="122" cy="90" rx="8" ry="8.5" fill="#FFFFFF" />
            <ellipse cx="122" cy="90" rx="4.8" ry="5.2" fill={accentColor} />
            <circle cx="122" cy="90" r="2.6" fill="#0F172A" />
            <circle cx="120.5" cy="88" r="1.5" fill="#FFFFFF" />
            <path d="M 131 88 Q 122 84 113 88" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />

            {renderLashes()}

            {/* Soft straight mouth */}
            {renderLips(100, 113, 10, 3, 'neutral')}
            <path d="M 90 112 Q 100 116 110 112" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>
        );

      case 'confident':
        return (
          <g>
            {/* Confident sleek brows */}
            <path d="M 66 78 L 92 81" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
            <path d="M 134 78 L 108 81" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />

            {/* Left Eye */}
            <ellipse cx="78" cy="90" rx="8" ry="8" fill="#FFFFFF" />
            <ellipse cx="79" cy="90" rx="5" ry="5" fill={accentColor} />
            <circle cx="79" cy="90" r="2.8" fill="#0F172A" />
            <circle cx="77" cy="88" r="1.6" fill="#FFFFFF" />
            <path d="M 68 87 Q 78 82 88 87" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" fill="none" />

            {/* Right Eye */}
            <ellipse cx="122" cy="90" rx="8" ry="8" fill="#FFFFFF" />
            <ellipse cx="123" cy="90" rx="5" ry="5" fill={accentColor} />
            <circle cx="123" cy="90" r="2.8" fill="#0F172A" />
            <circle cx="121" cy="88" r="1.6" fill="#FFFFFF" />
            <path d="M 132 87 Q 122 82 112 87" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" fill="none" />

            {renderLashes()}

            {/* Confident smirk */}
            {renderLips(102, 111, 12, 3.5, 'smirk')}
            <path d="M 88 112 C 94 112, 106 116, 114 108" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <circle cx="114" cy="108" r="1" fill="#1E293B" />
          </g>
        );

      case 'focused':
      default:
        return (
          <g>
            {/* Sharp focused brows */}
            <path d="M 68 79 L 92 82" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
            <path d="M 132 79 L 108 82" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />

            {/* Left Eye */}
            <ellipse cx="78" cy="90" rx="8" ry="8.5" fill="#FFFFFF" />
            <ellipse cx="78.5" cy="90" rx="5" ry="5.2" fill={accentColor} />
            <circle cx="78.5" cy="90" r="2.8" fill="#0F172A" />
            <circle cx="76.5" cy="87.5" r="1.6" fill="#FFFFFF" />
            <circle cx="80.5" cy="91.5" r="0.8" fill="#FFFFFF" />
            <path d="M 68 87 Q 78 82 88 87" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none" />

            {/* Right Eye */}
            <ellipse cx="122" cy="90" rx="8" ry="8.5" fill="#FFFFFF" />
            <ellipse cx="122.5" cy="90" rx="5" ry="5.2" fill={accentColor} />
            <circle cx="122.5" cy="90" r="2.8" fill="#0F172A" />
            <circle cx="120.5" cy="87.5" r="1.6" fill="#FFFFFF" />
            <circle cx="124.5" cy="91.5" r="0.8" fill="#FFFFFF" />
            <path d="M 132 87 Q 122 82 112 87" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none" />

            {renderLashes()}

            {/* Determined mouth */}
            {renderLips(100, 112, 10, 2.5, 'neutral')}
            <line x1="91" y1="112" x2="109" y2="112" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
    }
  };

  // Snapchat-style Volumetric Hairstyles (3D feel, layers, specular sheen)
  const renderHair = () => {
    switch (hairStyle) {
      case 'ponytail':
        return (
          <g>
            {/* High voluminous side-swept ponytail flowing behind/over shoulder */}
            <path
              d="M 128 32 C 160 30, 185 70, 165 140 C 155 175, 140 160, 144 130 C 150 85, 138 55, 120 42 Z"
              fill={hairColor}
            />
            {/* Ponytail scrunchie / ribbon */}
            <ellipse cx="126" cy="36" rx="8" ry="6" fill={accentColor} />
            {/* Sleek pulled-back base */}
            <path
              d="M 52 80 C 50 50, 70 30, 100 28 C 125 28, 148 48, 146 80 C 140 60, 126 48, 100 48 C 72 48, 58 60, 52 80 Z"
              fill={hairColor}
            />
            {/* Soft wispy face framing tendril */}
            <path d="M 56 78 C 50 96, 52 118, 56 128" stroke={hairColor} strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M 144 78 C 148 94, 146 112, 142 122" stroke={hairColor} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );

      case 'space-buns':
        return (
          <g>
            {/* Left Space Bun */}
            <circle cx="58" cy="28" r="18" fill={hairColor} />
            <ellipse cx="62" cy="38" rx="7" ry="3.5" fill={accentColor} />
            {/* Right Space Bun */}
            <circle cx="142" cy="28" r="18" fill={hairColor} />
            <ellipse cx="138" cy="38" rx="7" ry="3.5" fill={accentColor} />
            {/* Center parted hair crown */}
            <path
              d="M 52 82 C 50 52, 70 34, 100 32 C 130 34, 150 52, 148 82 C 144 62, 128 50, 100 52 C 72 50, 56 62, 52 82 Z"
              fill={hairColor}
            />
            {/* Defined center zig-zag / straight part */}
            <line x1="100" y1="32" x2="100" y2="52" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.35" />
            {/* Cute tendrils framing face */}
            <path d="M 58 76 C 54 94, 52 114, 56 126" stroke={hairColor} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M 142 76 C 146 94, 148 114, 144 126" stroke={hairColor} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </g>
        );

      case 'bob-cut':
        return (
          <g>
            {/* Sleek French Chic Bob enclosing cheeks */}
            <path
              d="M 44 82 C 40 110, 48 136, 64 140 C 60 115, 56 90, 58 78 Z"
              fill={hairColor}
            />
            <path
              d="M 156 82 C 160 110, 152 136, 136 140 C 140 115, 144 90, 142 78 Z"
              fill={hairColor}
            />
            {/* Top crown with soft blunt fringe */}
            <path
              d="M 48 76 C 46 42, 68 24, 100 24 C 132 24, 154 42, 152 76 C 146 54, 130 46, 100 46 C 70 46, 54 54, 48 76 Z"
              fill={hairColor}
            />
            {/* Cute wispy bangs */}
            <path d="M 64 56 C 76 68, 88 70, 100 68 C 112 70, 124 68, 136 56 C 120 50, 80 50, 64 56 Z" fill={hairColor} />
            {/* Hair gleam */}
            <path d="M 68 36 Q 100 28 132 36" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.3" />
          </g>
        );

      case 'braids-pigtails':
        return (
          <g>
            {/* Left Braided Pigtail */}
            <path d="M 52 70 C 44 95, 42 125, 48 165 C 54 165, 58 130, 60 90 Z" fill={hairColor} />
            <ellipse cx="48" cy="164" rx="4" ry="2" fill={accentColor} />
            <line x1="46" y1="100" x2="56" y2="108" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            <line x1="45" y1="120" x2="54" y2="128" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            <line x1="46" y1="140" x2="52" y2="148" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />

            {/* Right Braided Pigtail */}
            <path d="M 148 70 C 156 95, 158 125, 152 165 C 146 165, 142 130, 140 90 Z" fill={hairColor} />
            <ellipse cx="152" cy="164" rx="4" ry="2" fill={accentColor} />
            <line x1="154" y1="100" x2="144" y2="108" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            <line x1="155" y1="120" x2="146" y2="128" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            <line x1="154" y1="140" x2="148" y2="148" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />

            {/* Center parted crown */}
            <path
              d="M 50 78 C 48 48, 70 30, 100 28 C 130 30, 152 48, 150 78 C 144 58, 126 48, 100 48 C 74 48, 56 58, 50 78 Z"
              fill={hairColor}
            />
          </g>
        );

      case 'curtain-bangs':
        return (
          <g>
            {/* Flowing layered blowout shoulders */}
            <path
              d="M 40 85 C 34 115, 34 150, 50 180 C 58 180, 64 158, 58 125 C 56 102, 54 90, 56 82 Z"
              fill={hairColor}
            />
            <path
              d="M 160 85 C 166 115, 166 150, 150 180 C 142 180, 136 158, 142 125 C 144 102, 146 90, 144 82 Z"
              fill={hairColor}
            />
            {/* Voluminous top */}
            <path
              d="M 48 76 C 46 42, 68 24, 100 24 C 132 24, 154 42, 152 76 C 146 54, 128 44, 100 44 C 72 44, 54 54, 48 76 Z"
              fill={hairColor}
            />
            {/* Beautiful Parted Curtain Bangs sweeping to sides */}
            <path d="M 98 44 C 84 54, 62 62, 58 84 C 66 84, 82 72, 98 52 Z" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.5" strokeOpacity="0.2" />
            <path d="M 102 44 C 116 54, 138 62, 142 84 C 134 84, 118 72, 102 52 Z" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.5" strokeOpacity="0.2" />
            <path d="M 70 32 Q 100 26 130 32" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.3" />
          </g>
        );

      case 'pixie-chic':
        return (
          <g>
            {/* Modern cropped pixie with textured side-swept top */}
            <path
              d="M 52 82 C 48 54, 68 32, 100 30 C 132 32, 150 54, 148 82 C 144 64, 136 50, 118 48 C 96 46, 70 56, 52 82 Z"
              fill={hairColor}
            />
            {/* Side-swept spikes and layers */}
            <path d="M 60 52 C 78 40, 116 42, 138 58 C 120 54, 90 50, 72 62 Z" fill={hairColor} />
            <path d="M 74 38 Q 110 32 136 44" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.3" />
          </g>
        );

      case 'afro-puffs':
        return (
          <g>
            {/* Left Big Afro Puff */}
            <circle cx="52" cy="44" r="28" fill={hairColor} />
            <circle cx="44" cy="36" r="14" fill={hairColor} opacity="0.9" />
            <ellipse cx="68" cy="56" rx="6" ry="3" fill={accentColor} />

            {/* Right Big Afro Puff */}
            <circle cx="148" cy="44" r="28" fill={hairColor} />
            <circle cx="156" cy="36" r="14" fill={hairColor} opacity="0.9" />
            <ellipse cx="132" cy="56" rx="6" ry="3" fill={accentColor} />

            {/* Sleek edge base */}
            <path
              d="M 54 80 C 52 56, 72 38, 100 38 C 128 38, 146 56, 146 80 C 140 62, 126 50, 100 50 C 74 50, 60 62, 54 80 Z"
              fill={hairColor}
            />
          </g>
        );

      case 'half-up-half-down':
        return (
          <g>
            {/* Flowing background waves */}
            <path
              d="M 42 82 C 36 112, 34 148, 50 178 C 58 178, 64 156, 58 125 C 56 104, 52 92, 54 82 Z"
              fill={hairColor}
            />
            <path
              d="M 158 82 C 164 112, 166 148, 150 178 C 142 178, 136 156, 142 125 C 144 104, 148 92, 146 82 Z"
              fill={hairColor}
            />
            {/* Top high mini-bun knot */}
            <circle cx="100" cy="22" r="12" fill={hairColor} />
            <ellipse cx="100" cy="28" rx="6" ry="3" fill={accentColor} />
            {/* Top crown */}
            <path
              d="M 50 78 C 48 46, 70 32, 100 30 C 130 32, 152 46, 150 78 C 144 58, 126 48, 100 48 C 74 48, 56 58, 50 78 Z"
              fill={hairColor}
            />
          </g>
        );

      case 'messy-locks':
        return (
          <g>
            {/* Back hair silhouette */}
            <path
              d="M 52 82 C 42 62, 54 34, 100 32 C 146 34, 158 62, 148 82 C 158 70, 160 52, 144 32 C 122 18, 78 18, 56 32 C 40 52, 42 70, 52 82 Z"
              fill={hairColor}
            />
            {/* Main messy tufts and front bangs */}
            <path
              d="M 54 68 C 50 48, 68 28, 100 26 C 132 28, 150 48, 146 68 C 144 58, 134 52, 126 56 C 118 60, 114 68, 106 58 C 98 48, 88 56, 80 64 C 74 70, 68 62, 54 68 Z"
              fill={hairColor}
            />
            {/* Front layered bangs falling onto forehead */}
            <path d="M 64 54 C 74 68, 86 70, 84 76 C 80 72, 70 64, 64 54 Z" fill={hairColor} />
            <path d="M 94 48 C 104 62, 118 64, 116 74 C 112 68, 102 58, 94 48 Z" fill={hairColor} />
            {/* Glossy shine highlight */}
            <path d="M 72 36 Q 100 28 128 36" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.25" fill="none" />
          </g>
        );

      case 'curly-fade':
        return (
          <g>
            {/* Side taper fade shadow */}
            <path d="M 52 84 C 52 64, 60 52, 68 52 L 68 84 Z" fill={hairColor} opacity="0.5" />
            <path d="M 148 84 C 148 64, 140 52, 132 52 L 132 84 Z" fill={hairColor} opacity="0.5" />
            {/* Textured curly top coils */}
            <path
              d="M 58 56 C 54 36, 72 26, 100 24 C 128 26, 146 36, 142 56 C 138 48, 128 44, 118 46 C 108 42, 92 42, 82 46 C 72 44, 62 48, 58 56 Z"
              fill={hairColor}
            />
            {/* Individual curl rings */}
            <circle cx="76" cy="38" r="6" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.2" />
            <circle cx="92" cy="32" r="7" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.2" />
            <circle cx="108" cy="32" r="7" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.2" />
            <circle cx="124" cy="38" r="6" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.2" />
            <circle cx="84" cy="46" r="6" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.2" />
            <circle cx="100" cy="44" r="6.5" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.2" />
            <circle cx="116" cy="46" r="6" fill={hairColor} stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.2" />
          </g>
        );

      case 'buzz':
        return (
          <g>
            {/* Crisp clean buzz cut silhouette with edge-up */}
            <path
              d="M 54 84 C 52 56, 68 38, 100 38 C 132 38, 148 56, 146 84 C 144 64, 134 52, 126 52 L 74 52 C 66 52, 56 64, 54 84 Z"
              fill={hairColor}
              opacity="0.95"
            />
            {/* Temple fade */}
            <path d="M 54 80 L 64 60 L 74 52" stroke={hairColor} strokeWidth="2" fill="none" opacity="0.6" />
            <path d="M 146 80 L 136 60 L 126 52" stroke={hairColor} strokeWidth="2" fill="none" opacity="0.6" />
          </g>
        );

      case 'top-knot':
        return (
          <g>
            {/* High bun on top */}
            <circle cx="100" cy="18" r="14" fill={hairColor} />
            <ellipse cx="100" cy="24" rx="8" ry="4" fill={accentColor} /> {/* Hair tie */}
            <path d="M 94 14 Q 100 8 106 14" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.3" />
            {/* Sleek pulled-back sides */}
            <path
              d="M 54 78 C 52 56, 70 38, 100 38 C 130 38, 148 56, 146 78 C 142 62, 130 52, 100 52 C 70 52, 58 62, 54 78 Z"
              fill={hairColor}
            />
          </g>
        );

      case 'sleek-part':
        return (
          <g>
            <path
              d="M 52 82 C 50 52, 68 32, 100 30 C 132 32, 150 52, 148 82 C 146 60, 134 46, 114 46 C 96 46, 74 56, 52 82 Z"
              fill={hairColor}
            />
            {/* Defined part line on left */}
            <path d="M 70 48 Q 96 34 134 44" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.3" />
          </g>
        );

      case 'long-waves':
        return (
          <g>
            {/* Back long hair framing shoulders */}
            <path
              d="M 44 80 C 38 110, 36 145, 52 175 C 58 175, 64 155, 60 125 C 58 105, 54 90, 56 80 Z"
              fill={hairColor}
            />
            <path
              d="M 156 80 C 162 110, 164 145, 148 175 C 142 175, 136 155, 140 125 C 142 105, 146 90, 144 80 Z"
              fill={hairColor}
            />
            {/* Top lush waves */}
            <path
              d="M 52 75 C 50 45, 70 28, 100 26 C 130 28, 150 45, 148 75 C 142 55, 126 48, 100 48 C 74 48, 58 55, 52 75 Z"
              fill={hairColor}
            />
            {/* Highlight gleam */}
            <path d="M 70 36 Q 100 30 130 36" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.3" />
          </g>
        );

      case 'beanie':
        return (
          <g>
            {/* Ribbed knit beanie cap */}
            <path
              d="M 48 72 C 46 36, 68 20, 100 18 C 132 20, 154 36, 152 72 Z"
              fill={clothingColor}
            />
            {/* Folded Brim */}
            <rect x="46" y="60" width="108" height="18" rx="7" fill={accentColor} stroke="#000000" strokeWidth="0.8" strokeOpacity="0.3" />
            {/* Beanie Knit lines */}
            <line x1="65" y1="62" x2="65" y2="76" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            <line x1="85" y1="62" x2="85" y2="76" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            <line x1="100" y1="62" x2="100" y2="76" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            <line x1="115" y1="62" x2="115" y2="76" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            <line x1="135" y1="62" x2="135" y2="76" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
            {/* Hair strands popping out under beanie */}
            <path d="M 54 78 C 60 88, 68 90, 66 96" stroke={hairColor} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M 146 78 C 140 88, 132 90, 134 96" stroke={hairColor} strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        );

      case 'tech-cap':
        return (
          <g>
            {/* Snapback Crown */}
            <path d="M 48 68 C 48 40, 70 30, 100 30 C 130 30, 152 40, 152 68 Z" fill={clothingColor} />
            {/* Front Curved Visor */}
            <path d="M 40 68 C 40 68, 60 62, 100 62 C 140 62, 160 68, 160 68 C 150 78, 110 82, 100 82 C 90 82, 50 78, 40 68 Z" fill="#111827" stroke={accentColor} strokeWidth="1" />
            {/* Front Emblem */}
            <circle cx="100" cy="48" r="7" fill="#000000" />
            <text x="100" y="52" fill={accentColor} fontSize="8" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">P</text>
          </g>
        );

      case 'dreads':
        return (
          <g>
            {/* Top base */}
            <path d="M 52 68 C 50 42, 70 28, 100 26 C 130 28, 150 42, 148 68 Z" fill={hairColor} />
            {/* Hanging textured locs with gold cuffs */}
            <path d="M 56 60 C 50 85, 46 115, 52 145" stroke={hairColor} strokeWidth="6" strokeLinecap="round" fill="none" />
            <rect x="49" y="100" width="7" height="4" rx="1" fill="#F59E0B" />
            <path d="M 68 54 C 62 85, 60 115, 66 148" stroke={hairColor} strokeWidth="6" strokeLinecap="round" fill="none" />
            <rect x="61" y="112" width="7" height="4" rx="1" fill="#F59E0B" />
            <path d="M 144 60 C 150 85, 154 115, 148 145" stroke={hairColor} strokeWidth="6" strokeLinecap="round" fill="none" />
            <rect x="144" y="100" width="7" height="4" rx="1" fill="#F59E0B" />
            <path d="M 132 54 C 138 85, 140 115, 134 148" stroke={hairColor} strokeWidth="6" strokeLinecap="round" fill="none" />
            <rect x="132" y="112" width="7" height="4" rx="1" fill="#F59E0B" />
          </g>
        );

      case 'afro':
        return (
          <g>
            {/* Big rounded voluminous afro silhouette */}
            <circle cx="100" cy="74" r="54" fill={hairColor} />
            <circle cx="64" cy="70" r="22" fill={hairColor} />
            <circle cx="136" cy="70" r="22" fill={hairColor} />
            <circle cx="100" cy="38" r="26" fill={hairColor} />
            {/* Edge texture highlights */}
            <circle cx="100" cy="40" r="20" fill="#FFFFFF" opacity="0.08" />
          </g>
        );

      default:
        return null;
    }
  };

  // Snapchat-style Glasses & Eyewear
  const renderGlasses = () => {
    switch (glasses) {
      case 'terminal-frames':
        return (
          <g>
            {/* Modern thick rectangular hipster frames */}
            <rect x="62" y="78" width="32" height="24" rx="6" fill="none" stroke="#0F172A" strokeWidth="3" />
            <rect x="106" y="78" width="32" height="24" rx="6" fill="none" stroke="#0F172A" strokeWidth="3" />
            {/* Bridge */}
            <line x1="94" y1="88" x2="106" y2="88" stroke="#0F172A" strokeWidth="3" />
            {/* Temples */}
            <line x1="62" y1="84" x2="52" y2="86" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="138" y1="84" x2="148" y2="86" stroke="#0F172A" strokeWidth="2.5" />
            {/* Diagonal Lens glare sheen */}
            <line x1="68" y1="96" x2="88" y2="82" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.4" strokeLinecap="round" />
            <line x1="112" y1="96" x2="132" y2="82" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.4" strokeLinecap="round" />
          </g>
        );

      case 'round-wire':
        return (
          <g>
            {/* Gold thin circular wireframes */}
            <circle cx="78" cy="90" r="14" fill="none" stroke="#F59E0B" strokeWidth="1.8" />
            <circle cx="122" cy="90" r="14" fill="none" stroke="#F59E0B" strokeWidth="1.8" />
            <path d="M 92 89 Q 100 86 108 89" stroke="#F59E0B" strokeWidth="1.8" fill="none" />
            <line x1="64" y1="88" x2="52" y2="88" stroke="#F59E0B" strokeWidth="1.5" />
            <line x1="136" y1="88" x2="148" y2="88" stroke="#F59E0B" strokeWidth="1.5" />
            {/* Lens sheen */}
            <line x1="72" y1="98" x2="86" y2="82" stroke="#FFFFFF" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
            <line x1="116" y1="98" x2="130" y2="82" stroke="#FFFFFF" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
          </g>
        );

      case 'studio-shades':
        return (
          <g>
            {/* Dark tinted Wayfarer sunglasses */}
            <path d="M 60 76 L 96 78 L 92 102 C 86 106, 66 106, 62 100 Z" fill="#0B0F19" stroke="#1E293B" strokeWidth="2" />
            <path d="M 140 76 L 104 78 L 108 102 C 114 106, 134 106, 138 100 Z" fill="#0B0F19" stroke="#1E293B" strokeWidth="2" />
            <line x1="96" y1="80" x2="104" y2="80" stroke="#1E293B" strokeWidth="3" />
            {/* Reflective mirror streak */}
            <line x1="66" y1="98" x2="88" y2="82" stroke="#38BDF8" strokeWidth="1.8" opacity="0.6" strokeLinecap="round" />
            <line x1="110" y1="98" x2="132" y2="82" stroke="#38BDF8" strokeWidth="1.8" opacity="0.6" strokeLinecap="round" />
          </g>
        );

      case 'ar-visor':
        return (
          <g>
            {/* Cyberpunk neon AR visor */}
            <path
              d="M 54 82 C 54 82, 70 76, 100 76 C 130 76, 146 82, 146 82 L 142 98 C 136 102, 100 104, 58 98 Z"
              fill={accentColor}
              fillOpacity="0.45"
              stroke={accentColor}
              strokeWidth="1.8"
            />
            {/* Neon telemetry scanline */}
            <line x1="62" y1="88" x2="138" y2="88" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="3 2" opacity="0.8" />
            <text x="100" y="96" fill="#FFFFFF" fontSize="6" fontWeight="bold" fontFamily="monospace" textAnchor="middle" opacity="0.9">PEERLY::AR</text>
          </g>
        );

      case 'cyber-goggles':
        return (
          <g>
            {/* Round cyber goggles on forehead */}
            <circle cx="76" cy="62" r="12" fill="#1E293B" stroke={accentColor} strokeWidth="2" />
            <circle cx="124" cy="62" r="12" fill="#1E293B" stroke={accentColor} strokeWidth="2" />
            <line x1="88" y1="62" x2="112" y2="62" stroke="#475569" strokeWidth="3" />
            <circle cx="76" cy="62" r="6" fill={accentColor} opacity="0.7" />
            <circle cx="124" cy="62" r="6" fill={accentColor} opacity="0.7" />
          </g>
        );

      default:
        return null;
    }
  };

  // Snapchat-style Accessories (Headphones, AirPods, Badges, Chains, Hoops, Clips, Chokers)
  const renderAccessory = () => {
    switch (accessory) {
      case 'gold-hoops':
        return (
          <g>
            {/* Chunky gold hoop earrings on both ears */}
            <circle cx="51" cy="110" r="9" fill="none" stroke="#F59E0B" strokeWidth="2.6" />
            <circle cx="50" cy="111" r="9" fill="none" stroke="#FDE047" strokeWidth="0.9" opacity="0.6" />
            <circle cx="149" cy="110" r="9" fill="none" stroke="#F59E0B" strokeWidth="2.6" />
            <circle cx="150" cy="111" r="9" fill="none" stroke="#FDE047" strokeWidth="0.9" opacity="0.6" />
          </g>
        );

      case 'butterfly-clips':
        return (
          <g fill={accentColor}>
            {/* Cute 90s/Y2K pastel butterfly hair clips in hair */}
            <g transform="translate(64, 48) rotate(-15)">
              <ellipse cx="-4" cy="-4" rx="4" ry="2.5" transform="rotate(-30)" />
              <ellipse cx="4" cy="-4" rx="4" ry="2.5" transform="rotate(30)" />
              <ellipse cx="-3" cy="2" rx="3" ry="2" transform="rotate(20)" />
              <ellipse cx="3" cy="2" rx="3" ry="2" transform="rotate(-20)" />
              <circle cx="0" cy="0" r="1.5" fill="#FFFFFF" />
            </g>
            <g transform="translate(136, 48) rotate(15)">
              <ellipse cx="-4" cy="-4" rx="4" ry="2.5" transform="rotate(-30)" />
              <ellipse cx="4" cy="-4" rx="4" ry="2.5" transform="rotate(30)" />
              <ellipse cx="-3" cy="2" rx="3" ry="2" transform="rotate(20)" />
              <ellipse cx="3" cy="2" rx="3" ry="2" transform="rotate(-20)" />
              <circle cx="0" cy="0" r="1.5" fill="#FFFFFF" />
            </g>
          </g>
        );

      case 'pearl-earrings':
        return (
          <g>
            {/* Classic glowing pearl studs */}
            <circle cx="52" cy="104" r="3.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.5" />
            <circle cx="51" cy="103" r="1" fill="#FFFFFF" />
            <circle cx="148" cy="104" r="3.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.5" />
            <circle cx="147" cy="103" r="1" fill="#FFFFFF" />
          </g>
        );

      case 'choker-necklace':
        return (
          <g>
            {/* Velvet Black Choker with silver star/cyber charm */}
            <path d="M 82 126 C 92 134, 108 134, 118 126" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
            <polygon points="100,131 102,135 106,135 103,137 104,141 100,138 96,141 97,137 94,135 98,135" fill="#F8FAFC" stroke={accentColor} strokeWidth="0.5" />
          </g>
        );

      case 'aesthetic-headband':
        return (
          <g>
            {/* Padded Velvet Headband arched over head */}
            <path d="M 50 72 C 48 38, 70 20, 100 20 C 130 20, 152 38, 150 72" stroke={accentColor} strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M 56 62 C 60 38, 76 25, 100 25 C 124 25, 140 38, 144 62" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.4" />
          </g>
        );

      case 'studio-headphones':
        return (
          <g>
            {/* Chunky DJ/Studio Headphones around neck */}
            {/* Headband resting on shoulders */}
            <path d="M 44 120 C 42 150, 158 150, 156 120" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" fill="none" />
            {/* Left Ear Cushion */}
            <rect x="36" y="112" width="16" height="24" rx="7" fill={accentColor} stroke="#0F172A" strokeWidth="2" />
            <rect x="38" y="116" width="12" height="16" rx="4" fill="#0F172A" />
            {/* Right Ear Cushion */}
            <rect x="148" y="112" width="16" height="24" rx="7" fill={accentColor} stroke="#0F172A" strokeWidth="2" />
            <rect x="150" y="116" width="12" height="16" rx="4" fill="#0F172A" />
          </g>
        );

      case 'cyber-earpiece':
        return (
          <g>
            {/* Sleek AirPod / Cyber Earpiece in right ear */}
            <ellipse cx="147" cy="102" rx="3.5" ry="5.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="0.8" />
            <line x1="147" y1="106" x2="147" y2="116" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
            <circle cx="147" cy="102" r="1" fill={accentColor} />
          </g>
        );

      case 'hoodie-collar':
        return (
          <g>
            {/* Silver Cuban link chain */}
            <path d="M 74 146 Q 100 172 126 146" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 2" fill="none" />
            <polygon points="100,166 104,174 96,174" fill={accentColor} />
          </g>
        );

      case 'tech-badge':
        return (
          <g>
            {/* Campus Lanyard & ID Card */}
            <path d="M 88 140 L 96 178" stroke="#2563EB" strokeWidth="2" fill="none" />
            <path d="M 112 140 L 104 178" stroke="#2563EB" strokeWidth="2" fill="none" />
            <rect x="92" y="176" width="16" height="22" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="0.8" />
            <rect x="94" y="178" width="12" height="7" rx="1" fill="#2563EB" />
            <line x1="95" y1="188" x2="105" y2="188" stroke="#000000" strokeWidth="0.8" />
            <line x1="95" y1="192" x2="103" y2="192" stroke="#000000" strokeWidth="0.8" />
          </g>
        );

      case 'neural-pin':
        return (
          <g>
            {/* Gold Star / Lightning Enamel Pin */}
            <polygon points="68,152 70,158 76,158 71,162 73,168 68,164 63,168 65,162 60,158 66,158" fill="#F59E0B" stroke="#B45309" strokeWidth="0.5" />
          </g>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 select-none aspect-square ${sizeClasses[size]} ${className}`}
      id={`peerly-avatar-${idPrefix}`}
    >
      <svg
        viewBox="0 0 200 200"
        width={200}
        height={200}
        aria-hidden="true"
        className="w-full h-full aspect-square rounded-full overflow-hidden drop-shadow-md"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={`${idPrefix}-circle-clip`}>
            <circle cx="100" cy="100" r="99" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${idPrefix}-circle-clip)`}>
          {/* Layer 1: Background Gradient & Ambient Particles */}
          {renderBackground()}

          {/* Layer 2: Snapchat Aura Overlay */}
          {renderAura()}

          {/* Layer 3: Clothing / Body */}
          {renderClothing()}

          {/* Layer 4: Head, Ears, Skin, Blush, Nose */}
          {renderFaceAndEars()}

          {/* Layer 5: Expressive Eyes, Brows, Teeth & Mouth */}
          {renderEyesAndMouth()}

          {/* Layer 6: Volumetric Layered Hair */}
          {renderHair()}

          {/* Layer 7: Glasses / Visor */}
          {renderGlasses()}

          {/* Layer 8: Accessories (AirPods, Headphones, Chain, Pins) */}
          {renderAccessory()}
        </g>
      </svg>
    </div>
  );
};
