import React, { useState } from 'react';
import { Sparkles, Wand2, Sliders, Shuffle, ShieldCheck, Zap, Palette, Heart } from 'lucide-react';
import { PeerlyAvatarSVG } from '../avatar/PeerlyAvatarSVG';
import { AvatarCreatorModal } from '../avatar/AvatarCreatorModal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { AvatarConfig } from '../../types/avatar';
import { avatarService, AVATAR_PRESETS } from '../../services/avatarService';
import { useToast } from '../ui/Toast';

export interface StepAvatarIdentityProps {
  avatarConfig: AvatarConfig;
  onChange: (config: AvatarConfig) => void;
  studentName: string;
}

export const StepAvatarIdentity: React.FC<StepAvatarIdentityProps> = ({
  avatarConfig,
  onChange,
  studentName,
}) => {
  const { toast } = useToast();
  const [isStudioModalOpen, setIsStudioModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const handleRandomize = (genderPref?: 'feminine' | 'masculine') => {
    const random = avatarService.getRandomConfig(genderPref);
    onChange(random);
    toast.info('Avatar Randomized', 'Generated new vector combination.');
  };

  const handleApplyPreset = (presetConfig: AvatarConfig) => {
    onChange(presetConfig);
    toast.success('Preset Applied', 'Vector layers updated.');
  };

  const handleSynthesizePrompt = async () => {
    if (!aiPrompt.trim()) return;
    setIsSynthesizing(true);
    setTimeout(async () => {
      const generated = await avatarService.synthesizeAvatarFromPrompt(aiPrompt);
      onChange(generated);
      setIsSynthesizing(false);
      setAiPrompt('');
      toast.success('AI Synthesized', 'Avatar generated from your prompt.');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1A1F26] pb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#2563FF]" />
          Peerly Avatar Identity System
        </h3>
        <p className="text-sm text-[#A7ADB5] mt-1">
          Peerly preserves student privacy with customizable vector avatars. No real photo uploads required.
        </p>
      </div>

      {/* Main Avatar Centerpiece & Identity Card Preview */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#090B0E] border border-[#1A1F26] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#2563FF]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10">
          {/* Avatar Canvas */}
          <div className="relative">
            <div className="p-2 rounded-full border-2 border-[#2563FF]/40 shadow-[0_0_30px_rgba(37,99,255,0.2)] bg-[#000000]">
              <PeerlyAvatarSVG
                config={avatarConfig}
                size="2xl"
                className="transition-transform duration-200 hover:scale-105"
              />
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#2563FF] text-[10px] font-mono font-bold text-white shadow-lg whitespace-nowrap">
              CANONICAL ID
            </div>
          </div>

          <div className="text-center sm:text-left space-y-1.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h4 className="text-xl font-bold text-white">{studentName || 'Peerly Student'}</h4>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono border border-emerald-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified
              </span>
            </div>

            <p className="text-xs font-mono text-[#A7ADB5]">
              Style: <span className="text-white capitalize">{avatarConfig.style.replace('-', ' ')}</span> • Hair: <span className="text-white capitalize">{avatarConfig.hairStyle.replace('-', ' ')}</span>
            </p>

            <p className="text-xs text-[#8E97A4] max-w-sm">
              Your vector identity will appear across Discovery cards, Team rooms, Leaderboards, and Direct Chats.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <Button
                variant="primary"
                size="sm"
                icon={<Sliders className="w-3.5 h-3.5" />}
                onClick={() => setIsStudioModalOpen(true)}
              >
                Open Full Studio
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={<Shuffle className="w-3.5 h-3.5" />}
                onClick={() => handleRandomize()}
              >
                Random
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-pink-400 hover:text-pink-300 border-pink-500/30 hover:border-pink-500/60"
                icon={<Heart className="w-3.5 h-3.5" />}
                onClick={() => handleRandomize('feminine')}
              >
                Girl Avatar
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Fast Preset Archetypes */}
      <div>
        <label className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2.5">
          Quick Preset Archetypes
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {AVATAR_PRESETS.slice(0, 4).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset.config)}
              className="p-3 rounded-xl bg-[#0B0D10] border border-[#1A1F26] hover:border-[#2563FF]/50 text-left transition-all group flex items-center gap-3"
            >
              <PeerlyAvatarSVG config={preset.config} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white group-hover:text-[#38BDF8] truncate">
                  {preset.name}
                </div>
                <div className="text-[11px] text-[#8E97A4] truncate">{preset.tagline}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* AI Quick Generator Bar */}
      <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-2.5">
        <span className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] flex items-center gap-1.5">
          <Wand2 className="w-3.5 h-3.5 text-[#38BDF8]" />
          Quick AI Prompt Synthesis
        </span>
        <div className="flex gap-2">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="e.g. Female machine learning engineer with pink space buns, gold hoops and crop hoodie..."
            className="flex-1 h-10 px-3 bg-[#0F1318] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none rounded-xl text-xs text-white placeholder-[#8E97A4]"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleSynthesizePrompt}
            disabled={isSynthesizing || !aiPrompt.trim()}
          >
            {isSynthesizing ? 'Synthesizing...' : 'Generate'}
          </Button>
        </div>
      </div>

      {/* Full Avatar Creator Studio Modal */}
      <AvatarCreatorModal
        isOpen={isStudioModalOpen}
        onClose={() => setIsStudioModalOpen(false)}
        initialConfig={avatarConfig}
        onSave={(newConfig) => onChange(newConfig)}
      />
    </div>
  );
};
