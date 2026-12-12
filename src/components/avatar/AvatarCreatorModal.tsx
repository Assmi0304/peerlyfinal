import React, { useState } from 'react';
import { 
  Sparkles, 
  Wand2, 
  Shuffle, 
  RotateCcw, 
  Check, 
  Layers, 
  Sliders, 
  Palette, 
  User, 
  Glasses, 
  Headphones, 
  Shirt, 
  Eye, 
  Cpu, 
  Terminal,
  Zap,
  Heart,
  Info
} from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { PeerlyAvatarSVG } from './PeerlyAvatarSVG';
import { 
  AvatarConfig, 
  AvatarStyle, 
  AvatarHairStyle, 
  AvatarExpression, 
  AvatarGlasses, 
  AvatarAccessory, 
  AvatarClothing, 
  AvatarBackground, 
  AvatarAura 
} from '../../types/avatar';
import { 
  avatarService, 
  AVATAR_SKIN_TONES, 
  AVATAR_HAIR_COLORS, 
  AVATAR_CLOTHING_COLORS, 
  AVATAR_ACCENT_COLORS, 
  AVATAR_LIP_COLORS,
  AVATAR_PRESETS 
} from '../../services/avatarService';
import { useToast } from '../ui/Toast';

export interface AvatarCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialConfig?: AvatarConfig | null;
  onSave: (config: AvatarConfig, encodedSeed: string) => void;
  title?: string;
  subtitle?: string;
}

type TabType = 'presets' | 'style' | 'face-hair' | 'gear' | 'outfit' | 'atmosphere' | 'ai-prompt';

export const AvatarCreatorModal: React.FC<AvatarCreatorModalProps> = ({
  isOpen,
  onClose,
  initialConfig,
  onSave,
  title = 'Peerly Avatar Studio',
  subtitle = 'Customize your canonical vector identity. No real photos required.',
}) => {
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<TabType>('presets');
  const [presetFilter, setPresetFilter] = useState<'all' | 'feminine' | 'neutral'>('all');
  const [config, setConfig] = useState<AvatarConfig>(() => {
    return initialConfig || avatarService.getDefaultConfig('student-initial');
  });

  const [history, setHistory] = useState<AvatarConfig[]>([initialConfig || avatarService.getDefaultConfig('student-initial')]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [generationStepText, setGenerationStepText] = useState('');

  // Update current config and push to history
  const updateConfig = (updater: Partial<AvatarConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...updater };
      setHistory((h) => [...h.slice(-10), next]);
      return next;
    });
  };

  const handleUndo = () => {
    if (history.length > 1) {
      const newHistory = history.slice(0, -1);
      const prev = newHistory[newHistory.length - 1];
      setHistory(newHistory);
      setConfig(prev);
    }
  };

  const handleRandomize = (genderPref?: 'feminine' | 'masculine') => {
    const random = avatarService.getRandomConfig(genderPref);
    setConfig(random);
    setHistory((h) => [...h, random]);
    toast.info('Avatar Randomized', 'Generated new aesthetic combinations.');
  };

  const handleApplyPreset = (presetConfig: AvatarConfig) => {
    setConfig(presetConfig);
    setHistory((h) => [...h, presetConfig]);
    toast.success('Preset Applied', 'Vector layers updated.');
  };

  const handleGenerateAI = async () => {
    if (!aiPrompt.trim()) {
      toast.warning('Empty Prompt', 'Please describe your desired aesthetic or role.');
      return;
    }

    setIsGeneratingAI(true);
    setGenerationStepText('Parsing prompt tokens & collaboration archetype...');

    setTimeout(() => {
      setGenerationStepText('Synthesizing facial vector topology & skin palette...');
    }, 500);

    setTimeout(() => {
      setGenerationStepText('Mapping electric shaders, accessories & aura...');
    }, 1100);

    setTimeout(async () => {
      const generated = await avatarService.synthesizeAvatarFromPrompt(aiPrompt);
      setConfig(generated);
      setHistory((h) => [...h, generated]);
      setIsGeneratingAI(false);
      setGenerationStepText('');
      toast.success('Avatar Synthesized', 'AI generated vector identity preview.');
      setActiveTab('style');
    }, 1700);
  };

  const handleConfirmSave = () => {
    const encoded = avatarService.encodeConfig(config);
    onSave(config, encoded);
    onClose();
    toast.success('Avatar Saved', 'Your canonical Peerly visual identity is active across the platform.');
  };

  const stylesList: { id: AvatarStyle; label: string; desc: string }[] = [
    { id: 'editorial-minimal', label: 'Editorial Minimal', desc: 'Spacious typography & clean lines' },
    { id: 'cyberpunk-tech', label: 'Cyberpunk Tech', desc: 'Dark terminal geometry & neon lines' },
    { id: 'academic-sleek', label: 'Academic Sleek', desc: 'Engineering precision & subtle grid' },
    { id: 'neo-brutalist', label: 'Neo Brutalist', desc: 'Bold contrasts & high saturation accents' },
    { id: 'studio-noir', label: 'Studio Noir', desc: 'Monochrome charcoal with silver trim' },
  ];

  const hairStylesList: { id: AvatarHairStyle; label: string; category?: string }[] = [
    { id: 'ponytail', label: 'High Ponytail', category: 'Feminine' },
    { id: 'space-buns', label: 'Space Buns', category: 'Feminine' },
    { id: 'bob-cut', label: 'Chic Bob Cut', category: 'Feminine' },
    { id: 'braids-pigtails', label: 'Dutch Braids', category: 'Feminine' },
    { id: 'curtain-bangs', label: 'Curtain Bangs', category: 'Feminine' },
    { id: 'pixie-chic', label: 'Pixie Chic', category: 'Feminine' },
    { id: 'afro-puffs', label: 'Afro Puffs', category: 'Feminine' },
    { id: 'half-up-half-down', label: 'Half-Up Knot', category: 'Feminine' },
    { id: 'long-waves', label: 'Long Waves', category: 'Universal' },
    { id: 'messy-locks', label: 'Messy Locks', category: 'Universal' },
    { id: 'curly-fade', label: 'Curly Fade', category: 'Universal' },
    { id: 'buzz', label: 'Buzz Cut', category: 'Universal' },
    { id: 'top-knot', label: 'Top Knot', category: 'Universal' },
    { id: 'sleek-part', label: 'Sleek Part', category: 'Universal' },
    { id: 'beanie', label: 'Knit Beanie', category: 'Universal' },
    { id: 'tech-cap', label: 'Snapback Cap', category: 'Universal' },
    { id: 'dreads', label: 'Locs & Cuffs', category: 'Universal' },
    { id: 'afro', label: 'Classic Afro', category: 'Universal' },
  ];

  const expressionsList: { id: AvatarExpression; label: string; vibe: string }[] = [
    { id: 'focused', label: 'Focused', vibe: 'Analytical & precise' },
    { id: 'curious', label: 'Curious', vibe: 'Eager explorer' },
    { id: 'visionary', label: 'Visionary', vibe: 'Big-picture thinker' },
    { id: 'calm', label: 'Calm', vibe: 'Quiet strategist' },
    { id: 'energetic', label: 'Energetic', vibe: 'High momentum builder' },
    { id: 'confident', label: 'Confident', vibe: 'Sprint leader' },
  ];

  const glassesList: { id: AvatarGlasses; label: string }[] = [
    { id: 'none', label: 'No Glasses' },
    { id: 'terminal-frames', label: 'Terminal Frames' },
    { id: 'studio-shades', label: 'Studio Shades' },
    { id: 'ar-visor', label: 'AR Visor' },
    { id: 'round-wire', label: 'Round Wire' },
    { id: 'cyber-goggles', label: 'Cyber Goggles' },
  ];

  const accessoriesList: { id: AvatarAccessory; label: string }[] = [
    { id: 'none', label: 'No Accessory' },
    { id: 'gold-hoops', label: 'Gold Hoops' },
    { id: 'butterfly-clips', label: 'Butterfly Clips' },
    { id: 'pearl-earrings', label: 'Pearl Studs' },
    { id: 'choker-necklace', label: 'Velvet Choker' },
    { id: 'aesthetic-headband', label: 'Padded Headband' },
    { id: 'studio-headphones', label: 'Studio Headphones' },
    { id: 'cyber-earpiece', label: 'Cyber Earpiece' },
    { id: 'neural-pin', label: 'Neural Pin' },
    { id: 'tech-badge', label: 'Tech Badge' },
  ];

  const clothingList: { id: AvatarClothing; label: string }[] = [
    { id: 'crop-hoodie', label: 'Crop Street Hoodie' },
    { id: 'aesthetic-cardigan', label: 'Campus Cardigan' },
    { id: 'varsity-vest', label: 'Varsity Knit Vest' },
    { id: 'cyber-hoodie', label: 'Cyber Hoodie' },
    { id: 'turtleneck', label: 'Ribbed Turtleneck' },
    { id: 'campus-jacket', label: 'Campus Jacket' },
    { id: 'dev-tee', label: 'Dev Graphic Tee' },
    { id: 'oversized-blazer', label: 'Oversized Blazer' },
    { id: 'minimal-crew', label: 'Minimal Crewneck' },
  ];

  const backgroundsList: { id: AvatarBackground; label: string }[] = [
    { id: 'electric-glow', label: 'Electric Glow' },
    { id: 'midnight-mesh', label: 'Midnight Mesh' },
    { id: 'emerald-pulse', label: 'Emerald Pulse' },
    { id: 'cyber-slate', label: 'Cyber Slate' },
    { id: 'academic-blueprint', label: 'Blueprint Grid' },
    { id: 'deep-void', label: 'Deep Void' },
  ];

  const aurasList: { id: AvatarAura; label: string; desc: string }[] = [
    { id: 'none', label: 'None', desc: 'Clean background' },
    { id: 'code-brackets', label: 'Code Brackets', desc: '< > brackets around portrait' },
    { id: 'neural-grid', label: 'Neural Nodes', desc: 'AI node interconnects' },
    { id: 'sparkle', label: 'Design Sparkle', desc: 'Subtle geometric glimmers' },
    { id: 'hackathon-flame', label: 'Sprint Flame', desc: 'High momentum emblem' },
  ];

  const promptSuggestions = [
    'Female AI researcher with pastel space buns, gold hoops, crop hoodie and sparkle aura',
    'Girl fullstack developer with curtain bangs, round wire glasses, campus cardigan and emerald pulse',
    'Product designer with chic bob cut, pearl studs, oversized blazer and midnight mesh',
    'Distributed systems architect with blue messy hair and studio headphones',
    'ML researcher with round glasses, purple top-knot and neural grid aura',
    'Hackathon sprint captain with AR visor, green aura and campus jacket',
  ];

  const filteredPresets = AVATAR_PRESETS.filter((preset) => {
    if (presetFilter === 'feminine') {
      return preset.config.eyelashes || preset.config.genderAesthetic === 'feminine';
    }
    if (presetFilter === 'neutral') {
      return !preset.config.eyelashes && preset.config.genderAesthetic !== 'feminine';
    }
    return true;
  });

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={subtitle}
      size="xl"
    >
      <div className="flex flex-col lg:flex-row gap-6 items-stretch pt-2">
        {/* Left Side: Avatar Canvas Preview & Quick Tools */}
        <div className="w-full lg:w-72 flex flex-col items-center justify-between p-6 rounded-xl bg-[#090B0E] border border-[#1A1F26] shrink-0">
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#A7ADB5] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#2563FF]" />
              Live Vector Canvas
            </span>
            <Badge variant="tech" size="sm">SVG 2.0</Badge>
          </div>

          {/* Canvas Portrait */}
          <div className="relative my-auto flex flex-col items-center justify-center py-2">
            <div className="relative p-2 rounded-full border-2 border-[#2563FF]/30 shadow-[0_0_30px_rgba(37,99,255,0.15)] bg-[#000000]">
              <PeerlyAvatarSVG
                config={config}
                size="2xl"
                className="transition-transform duration-200 hover:scale-105"
              />

              {/* Verified Avatar Pill */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#2563FF] text-[10px] font-mono font-bold text-white shadow-lg whitespace-nowrap">
                CANONICAL ID
              </div>
            </div>

            {isGeneratingAI && (
              <div className="absolute inset-0 bg-[#000000]/80 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-4 text-center z-20">
                <div className="w-8 h-8 rounded-full border-2 border-[#2563FF] border-t-transparent animate-spin mb-3" />
                <p className="text-xs font-mono text-white font-medium">{generationStepText}</p>
              </div>
            )}
          </div>

          {/* Quick Actions Footer under Preview */}
          <div className="w-full mt-5 pt-4 border-t border-[#1A1F26] space-y-2">
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs"
                icon={<Shuffle className="w-3.5 h-3.5" />}
                onClick={() => handleRandomize()}
                disabled={isGeneratingAI}
              >
                Random
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs text-pink-400 hover:text-pink-300 border-pink-500/30 hover:border-pink-500/60"
                icon={<Heart className="w-3.5 h-3.5" />}
                onClick={() => handleRandomize('feminine')}
                disabled={isGeneratingAI}
                title="Randomize Girl Avatar"
              >
                Girl
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs px-2.5"
                icon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={handleUndo}
                disabled={history.length <= 1 || isGeneratingAI}
                title="Undo last change"
              />
            </div>

            <div className="text-[11px] text-[#8E97A4] text-center font-mono pt-1">
              Style: <span className="text-[#A7ADB5] capitalize">{config.style.replace('-', ' ')}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Tabbed Studio Customization Controls */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0B0D10] border border-[#1A1F26] rounded-xl overflow-hidden">
          {/* Studio Navigation Tabs */}
          <div className="flex items-center gap-1 p-2 bg-[#080A0D] border-b border-[#1A1F26] overflow-x-auto text-xs no-scrollbar">
            <button
              onClick={() => setActiveTab('presets')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'presets'
                  ? 'bg-[#2563FF] text-white shadow-sm'
                  : 'text-[#A7ADB5] hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Presets
            </button>
            <button
              onClick={() => setActiveTab('style')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'style'
                  ? 'bg-[#2563FF] text-white shadow-sm'
                  : 'text-[#A7ADB5] hover:text-white hover:bg-white/5'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Aesthetic
            </button>
            <button
              onClick={() => setActiveTab('face-hair')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'face-hair'
                  ? 'bg-[#2563FF] text-white shadow-sm'
                  : 'text-[#A7ADB5] hover:text-white hover:bg-white/5'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Face & Hair
            </button>
            <button
              onClick={() => setActiveTab('gear')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'gear'
                  ? 'bg-[#2563FF] text-white shadow-sm'
                  : 'text-[#A7ADB5] hover:text-white hover:bg-white/5'
              }`}
            >
              <Glasses className="w-3.5 h-3.5" />
              Gear & Optics
            </button>
            <button
              onClick={() => setActiveTab('outfit')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'outfit'
                  ? 'bg-[#2563FF] text-white shadow-sm'
                  : 'text-[#A7ADB5] hover:text-white hover:bg-white/5'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" />
              Outfit
            </button>
            <button
              onClick={() => setActiveTab('atmosphere')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'atmosphere'
                  ? 'bg-[#2563FF] text-white shadow-sm'
                  : 'text-[#A7ADB5] hover:text-white hover:bg-white/5'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              Atmosphere & Aura
            </button>
            <button
              onClick={() => setActiveTab('ai-prompt')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'ai-prompt'
                  ? 'bg-gradient-to-r from-[#2563FF] to-[#8B5CF6] text-white shadow-sm'
                  : 'text-[#A7ADB5] hover:text-white hover:bg-white/5'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              AI Prompt
            </button>
          </div>

          {/* Tab Content Panels */}
          <div className="p-5 flex-1 overflow-y-auto max-h-[380px] space-y-5">
            {/* Presets Tab */}
            {activeTab === 'presets' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5]">
                      Curated Archetype Presets
                    </h4>
                    <span className="text-[11px] text-[#8E97A4]">One-click identity templates</span>
                  </div>

                  {/* Preset Filter Switcher */}
                  <div className="flex items-center gap-1 bg-[#0F1318] p-1 rounded-lg border border-[#1A1F26]">
                    <button
                      onClick={() => setPresetFilter('all')}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
                        presetFilter === 'all' ? 'bg-[#2563FF] text-white' : 'text-[#A7ADB5] hover:text-white'
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setPresetFilter('feminine')}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
                        presetFilter === 'feminine' ? 'bg-pink-600 text-white' : 'text-[#A7ADB5] hover:text-pink-300'
                      }`}
                    >
                      Girl / Feminine
                    </button>
                    <button
                      onClick={() => setPresetFilter('neutral')}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
                        presetFilter === 'neutral' ? 'bg-[#2563FF] text-white' : 'text-[#A7ADB5] hover:text-white'
                      }`}
                    >
                      Neutral / Tech
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredPresets.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handleApplyPreset(preset.config)}
                      className="p-3 rounded-xl bg-[#0F1318] border border-[#1A1F26] hover:border-[#2563FF]/50 text-left transition-all group flex items-start gap-3"
                    >
                      <PeerlyAvatarSVG config={preset.config} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-white group-hover:text-[#38BDF8] transition-colors truncate">
                          {preset.name}
                        </div>
                        <p className="text-xs text-[#A7ADB5] mt-0.5 leading-snug line-clamp-2">{preset.tagline}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Aesthetic Style Tab */}
            {activeTab === 'style' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Visual Archetype Style
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {stylesList.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => updateConfig({ style: item.id })}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          config.style === item.id
                            ? 'bg-[#2563FF]/10 border-[#2563FF] text-white'
                            : 'bg-[#0F1318] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        <div className="font-semibold text-sm text-white flex items-center justify-between">
                          {item.label}
                          {config.style === item.id && <Check className="w-4 h-4 text-[#2563FF]" />}
                        </div>
                        <div className="text-xs text-[#8E97A4] mt-1">{item.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Skin Tone Palette
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {AVATAR_SKIN_TONES.map((tone) => (
                      <button
                        key={tone.value}
                        onClick={() => updateConfig({ skinTone: tone.value })}
                        style={{ backgroundColor: tone.value }}
                        className={`w-8 h-8 rounded-full transition-transform border ${
                          config.skinTone === tone.value
                            ? 'scale-125 ring-2 ring-[#2563FF] border-white'
                            : 'border-white/10 hover:scale-110'
                        }`}
                        title={tone.label}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Face & Hair Tab */}
            {activeTab === 'face-hair' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5]">
                      Hairstyle
                    </label>
                    <span className="text-[11px] text-[#8E97A4]">Feminine, Unisex & Chic cuts</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {hairStylesList.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => updateConfig({ hairStyle: item.id })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border text-center transition-all ${
                          config.hairStyle === item.id
                            ? 'bg-[#2563FF]/15 border-[#2563FF] text-white font-semibold'
                            : 'bg-[#0F1318] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Hair Pigment Color
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {AVATAR_HAIR_COLORS.map((hair) => (
                      <button
                        key={hair.value}
                        onClick={() => updateConfig({ hairColor: hair.value })}
                        style={{ backgroundColor: hair.value }}
                        className={`w-8 h-8 rounded-full transition-transform border ${
                          config.hairColor === hair.value
                            ? 'scale-125 ring-2 ring-[#2563FF] border-white'
                            : 'border-white/10 hover:scale-110'
                        }`}
                        title={hair.label}
                      />
                    ))}
                  </div>
                </div>

                {/* Eyelashes and Lip Color Details */}
                <div className="p-3.5 rounded-xl bg-[#0F1318] border border-[#1A1F26] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-white">Winged Eyelashes & Eyeliner</div>
                      <div className="text-[11px] text-[#8E97A4]">Add chic winged eyeliner and eyelash detail</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateConfig({ eyelashes: !config.eyelashes })}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        config.eyelashes ? 'bg-[#2563FF]' : 'bg-[#1E293B]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          config.eyelashes ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                      Lip Color Tint
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => updateConfig({ lipColor: undefined })}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition-all ${
                          !config.lipColor
                            ? 'bg-[#2563FF]/20 border-[#2563FF] text-white'
                            : 'bg-[#0B0D10] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        Natural
                      </button>
                      {AVATAR_LIP_COLORS.map((lip) => (
                        <button
                          key={lip.value}
                          onClick={() => updateConfig({ lipColor: lip.value })}
                          style={{ backgroundColor: lip.value }}
                          className={`w-7 h-7 rounded-full transition-transform border ${
                            config.lipColor === lip.value
                              ? 'scale-125 ring-2 ring-white border-white'
                              : 'border-white/10 hover:scale-110'
                          }`}
                          title={lip.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Facial Expression & Demeanor
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {expressionsList.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => updateConfig({ facialExpression: item.id })}
                        className={`p-2.5 rounded-lg text-left border transition-all ${
                          config.facialExpression === item.id
                            ? 'bg-[#2563FF]/15 border-[#2563FF] text-white'
                            : 'bg-[#0F1318] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        <div className="text-xs font-semibold text-white">{item.label}</div>
                        <div className="text-[10px] text-[#8E97A4]">{item.vibe}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Gear & Optics Tab */}
            {activeTab === 'gear' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Eyewear & Optical Frames
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {glassesList.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => updateConfig({ glasses: item.id })}
                        className={`px-3 py-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                          config.glasses === item.id
                            ? 'bg-[#2563FF]/15 border-[#2563FF] text-white font-semibold'
                            : 'bg-[#0F1318] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Jewelry, Hair Clips & Audio Accessories
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {accessoriesList.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => updateConfig({ accessory: item.id })}
                        className={`px-3 py-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                          config.accessory === item.id
                            ? 'bg-[#2563FF]/15 border-[#2563FF] text-white font-semibold'
                            : 'bg-[#0F1318] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Outfit Tab */}
            {activeTab === 'outfit' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Apparel & Layering
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {clothingList.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => updateConfig({ clothing: item.id })}
                        className={`px-3 py-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                          config.clothing === item.id
                            ? 'bg-[#2563FF]/15 border-[#2563FF] text-white font-semibold'
                            : 'bg-[#0F1318] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Apparel Color Tone
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {AVATAR_CLOTHING_COLORS.map((clr) => (
                      <button
                        key={clr.value}
                        onClick={() => updateConfig({ clothingColor: clr.value })}
                        style={{ backgroundColor: clr.value }}
                        className={`w-8 h-8 rounded-full transition-transform border ${
                          config.clothingColor === clr.value
                            ? 'scale-125 ring-2 ring-[#2563FF] border-white'
                            : 'border-white/10 hover:scale-110'
                        }`}
                        title={clr.label}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Atmosphere & Aura Tab */}
            {activeTab === 'atmosphere' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Background Gradient Canvas
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {backgroundsList.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => updateConfig({ background: item.id })}
                        className={`px-3 py-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                          config.background === item.id
                            ? 'bg-[#2563FF]/15 border-[#2563FF] text-white font-semibold'
                            : 'bg-[#0F1318] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Ecosystem Floating Aura
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {aurasList.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => updateConfig({ aura: item.id })}
                        className={`p-2.5 rounded-lg text-left border transition-all ${
                          config.aura === item.id
                            ? 'bg-[#2563FF]/15 border-[#2563FF] text-white'
                            : 'bg-[#0F1318] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                        }`}
                      >
                        <div className="text-xs font-semibold text-white">{item.label}</div>
                        <div className="text-[10px] text-[#8E97A4]">{item.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-2">
                    Electric Accent Glow
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {AVATAR_ACCENT_COLORS.map((accent) => (
                      <button
                        key={accent.value}
                        onClick={() => updateConfig({ accentColor: accent.value })}
                        style={{ backgroundColor: accent.value }}
                        className={`w-8 h-8 rounded-full transition-transform border ${
                          config.accentColor === accent.value
                            ? 'scale-125 ring-2 ring-white border-white'
                            : 'border-white/10 hover:scale-110'
                        }`}
                        title={accent.label}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* AI Prompt Synthesis Tab */}
            {activeTab === 'ai-prompt' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#2563FF]/10 border border-[#2563FF]/30 flex items-start gap-3">
                  <Wand2 className="w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <span className="font-semibold text-white">AI Vector Synthesis Engine</span>
                    <p className="text-[#A7ADB5] mt-0.5">
                      Synthesize 2D vector traits from natural language via Gemini AI. Describe your role, vibe, or technical specialty to generate matching layered SVG attributes.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] block mb-1.5">
                    Describe Your Avatar Identity
                  </label>
                  <textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. Female machine learning engineer with pink space buns, gold hoops, crop hoodie, and sparkle aura..."
                    rows={3}
                    className="w-full bg-[#0F1318] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none rounded-xl p-3 text-sm text-white placeholder-[#8E97A4] resize-none"
                  />
                </div>

                <div>
                  <span className="text-[11px] font-mono text-[#8E97A4] block mb-2">Or try prompt seeds:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {promptSuggestions.map((promptText, idx) => (
                      <button
                        key={idx}
                        onClick={() => setAiPrompt(promptText)}
                        className="px-2.5 py-1 rounded-md bg-[#0F1318] hover:bg-white/5 border border-[#1A1F26] text-[11px] text-[#A7ADB5] hover:text-white text-left transition-colors"
                      >
                        {promptText.substring(0, 45)}...
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  className="w-full"
                  icon={<Wand2 className="w-4 h-4" />}
                  onClick={handleGenerateAI}
                  disabled={isGeneratingAI || !aiPrompt.trim()}
                >
                  {isGeneratingAI ? 'Synthesizing Layers...' : 'Synthesize Avatar with AI'}
                </Button>
              </div>
            )}
          </div>

          {/* Action Bar Footer */}
          <div className="p-4 bg-[#080A0D] border-t border-[#1A1F26] flex items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Cancel
            </Button>

            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                icon={<Check className="w-4 h-4" />}
                onClick={handleConfirmSave}
              >
                Confirm Canonical Avatar
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

