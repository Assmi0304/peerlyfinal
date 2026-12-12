import React, { useState } from 'react';
import { Container } from '../components/ui/Container';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { PeerlyLogo } from '../components/branding/PeerlyLogo';
import { BrandTokensSection } from '../components/design-system/BrandTokensSection';
import { ButtonsInputsSection } from '../components/design-system/ButtonsInputsSection';
import { CardsIdentitySection } from '../components/design-system/CardsIdentitySection';
import { InteractiveFeedbackSection } from '../components/design-system/InteractiveFeedbackSection';

const DESIGN_SECTIONS = [
  { id: 'brand', label: 'Brand & Wordmark' },
  { id: 'colors', label: 'Color Tokens' },
  { id: 'typography', label: 'Typography' },
  { id: 'buttons', label: 'Button System' },
  { id: 'inputs', label: 'Input System' },
  { id: 'cards', label: 'Card System' },
  { id: 'profile', label: 'Profile Card' },
  { id: 'avatars', label: 'Avatar System' },
  { id: 'badges', label: 'Badge System' },
  { id: 'match', label: 'Match Score' },
  { id: 'ai', label: 'AI Indicators' },
  { id: 'navigation', label: 'Tabs & Navigation' },
  { id: 'dropdowns', label: 'Dropdowns' },
  { id: 'dialogs', label: 'Dialog / Modal' },
  { id: 'toasts', label: 'Toast Notifications' },
  { id: 'feedback', label: 'Lifecycle States' },
  { id: 'motion', label: 'Motion Primitives' },
];

export const DesignSystemPage: React.FC = () => {
  const toast = useToast();
  const [activeUnderlineTab, setActiveUnderlineTab] = useState('overview');
  const [activePillTab, setActivePillTab] = useState('skills');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [removableBadges, setRemovableBadges] = useState(['React', 'TypeScript', 'Node.js', 'Go']);
  const [buttonLoading, setButtonLoading] = useState(false);

  const handleRemoveBadge = (item: string) => {
    setRemovableBadges((prev) => prev.filter((b) => b !== item));
  };

  const simulateLoading = () => {
    setButtonLoading(true);
    setTimeout(() => {
      setButtonLoading(false);
      toast.success('Action Completed', 'Async operation finished successfully.');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white selection:bg-[#2563FF] selection:text-white pb-32">
      {/* Header Banner */}
      <div className="border-b border-[#1A1F26] bg-[#0B0D10]/80 backdrop-blur-md sticky top-0 z-30">
        <Container size="xl">
          <div className="py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <PeerlyLogo variant="sm" showDot />
                <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-[#2563FF]/15 text-[#60A5FA] border border-[#2563FF]/30">
                  DESIGN SYSTEM v2.0
                </span>
              </div>
              <p className="text-xs text-[#8E97A4] font-mono mt-1">
                Foundational component library, tokens, and primitives for Peerly.
              </p>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 md:pb-0 no-scrollbar">
              <select
                aria-label="Jump to section"
                onChange={(e) => {
                  const el = document.getElementById(e.target.value);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-[#11151A] text-xs font-mono text-[#A7ADB5] border border-[#1E2530] rounded-lg px-3 py-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] focus:border-[#2563FF]"
              >
                <option value="">Jump to component section...</option>
                {DESIGN_SECTIONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Container>
      </div>

      <Container size="xl" className="mt-10">
        {/* Intro Overview */}
        <div className="mb-14 p-6 sm:p-8 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#2563FF]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
              Design System &amp; Core UI Foundation
            </h1>
            <p className="text-sm sm:text-base text-[#A7ADB5] leading-relaxed mb-6 font-light">
              Peerly is designed with an <span className="text-white font-medium">editorial minimal</span> visual language,
              punctuated by <span className="text-[#60A5FA] font-medium">electric blue</span> accents and restrained cinematic motion.
              Every component adheres to strict accessibility standards, WCAG AA contrast, and zero AI slop principles.
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <Badge variant="blue">React 19 + TypeScript</Badge>
              <Badge variant="neutral">Tailwind CSS</Badge>
              <Badge variant="neutral">Motion Primitives</Badge>
              <Badge variant="neutral">Accessible HTML5</Badge>
            </div>
          </div>
        </div>

        <div className="space-y-20">
          <BrandTokensSection />
          <ButtonsInputsSection
            buttonLoading={buttonLoading}
            onSimulateLoading={simulateLoading}
            searchValue={searchValue}
            onSearchChange={setSearchValue}
          />
          <CardsIdentitySection
            removableBadges={removableBadges}
            onRemoveBadge={handleRemoveBadge}
            onResetBadges={() => setRemovableBadges(['React', 'TypeScript', 'Node.js', 'Go'])}
          />
          <InteractiveFeedbackSection
            activeUnderlineTab={activeUnderlineTab}
            onUnderlineTabChange={setActiveUnderlineTab}
            activePillTab={activePillTab}
            onPillTabChange={setActivePillTab}
            isDialogOpen={isDialogOpen}
            onDialogOpenChange={setIsDialogOpen}
          />
        </div>
      </Container>
    </div>
  );
};
