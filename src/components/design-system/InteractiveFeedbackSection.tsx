import React from 'react';
import { motion } from 'motion/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Tabs } from '../ui/Tabs';
import { Dropdown } from '../ui/Dropdown';
import { Dialog } from '../ui/Dialog';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { useToast } from '../ui/Toast';
import { LoadingState } from '../ui/LoadingState';
import { EmptyState } from '../ui/EmptyState';
import { ErrorState } from '../ui/ErrorState';
import { fadeUp, staggerContainer } from '../../lib/utils/motion';
import { User, SlidersHorizontal, ChevronDown, Trash2, Share2, Users } from 'lucide-react';

interface InteractiveFeedbackSectionProps {
  activeUnderlineTab: string;
  onUnderlineTabChange: (tab: string) => void;
  activePillTab: string;
  onPillTabChange: (tab: string) => void;
  isDialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
}

export const InteractiveFeedbackSection: React.FC<InteractiveFeedbackSectionProps> = ({
  activeUnderlineTab,
  onUnderlineTabChange,
  activePillTab,
  onPillTabChange,
  isDialogOpen,
  onDialogOpenChange,
}) => {
  const toast = useToast();

  return (
    <>
      {/* 12. TABS & NAVIGATION */}
      <section id="navigation" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>12.</span> Tabs &amp; Navigation
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<Tabs />'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card variant="default">
            <CardHeader>
              <CardTitle>Underline Tabs (Peerly Editorial Style)</CardTitle>
              <CardDescription>Default typography-driven tab switcher with smooth indicator.</CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <Tabs
                variant="underline"
                activeTab={activeUnderlineTab}
                onChange={onUnderlineTabChange}
                tabs={[
                  { id: 'overview', label: 'Overview', count: 12 },
                  { id: 'members', label: 'Members', count: 4 },
                  { id: 'projects', label: 'Projects', count: 8 },
                  { id: 'activity', label: 'Activity' },
                ]}
              />
              <div className="mt-4 p-4 rounded-xl bg-[#11151A] text-xs text-[#A7ADB5] font-mono">
                Active tab state: <strong className="text-white">{activeUnderlineTab}</strong>
              </div>
            </CardContent>
          </Card>

          <Card variant="default">
            <CardHeader>
              <CardTitle>Pill Tabs</CardTitle>
              <CardDescription>Enclosed pill tab bar for filter controls and segment toggles.</CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <Tabs
                variant="pill"
                activeTab={activePillTab}
                onChange={onPillTabChange}
                tabs={[
                  { id: 'skills', label: 'Skills' },
                  { id: 'hackathons', label: 'Hackathons', count: 3 },
                  { id: 'availability', label: 'Availability' },
                ]}
              />
              <div className="mt-4 p-4 rounded-xl bg-[#11151A] text-xs text-[#A7ADB5] font-mono">
                Active pill state: <strong className="text-white">{activePillTab}</strong>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 13. DROPDOWNS */}
      <section id="dropdowns" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>13.</span> Dropdown Menus
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<Dropdown />'}</span>
        </div>

        <Card variant="default">
          <CardContent className="flex flex-wrap items-center gap-6 pt-4">
            <Dropdown
              trigger={
                <Button variant="secondary" icon={<ChevronDown className="w-3.5 h-3.5" />} iconPosition="right">
                  Manage Peer Connection
                </Button>
              }
              items={[
                {
                  id: 'view',
                  label: 'View Full Student Profile',
                  icon: <User className="w-3.5 h-3.5" />,
                  onClick: () => toast.info('Profile', 'Opening student profile'),
                },
                {
                  id: 'share',
                  label: 'Share Profile Link',
                  icon: <Share2 className="w-3.5 h-3.5" />,
                  shortcut: '⌘C',
                  onClick: () => toast.success('Link Copied', 'Profile link copied to clipboard'),
                },
                {
                  id: 'invite',
                  label: 'Invite to Active Squad',
                  icon: <Users className="w-3.5 h-3.5" />,
                  onClick: () => toast.success('Invitation Sent', 'Added student to pending roster'),
                },
                {
                  id: 'disconnect',
                  label: 'Remove Connection',
                  icon: <Trash2 className="w-3.5 h-3.5" />,
                  destructive: true,
                  dividerBefore: true,
                  onClick: () => toast.error('Removed', 'Connection disconnected'),
                },
              ]}
            />

            <Dropdown
              align="left"
              trigger={
                <Button variant="outline" icon={<SlidersHorizontal className="w-3.5 h-3.5" />}>
                  Filter by Branch
                </Button>
              }
              items={[
                { id: 'cs', label: 'Computer Science (CSE)' },
                { id: 'ece', label: 'Electronics & Comm (ECE)' },
                { id: 'ee', label: 'Electrical Engineering' },
                { id: 'me', label: 'Mechanical Engineering' },
              ]}
            />
          </CardContent>
        </Card>
      </section>

      {/* 14. MODAL / DIALOG */}
      <section id="dialogs" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>14.</span> Dialog / Modal
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<Dialog />'}</span>
        </div>

        <Card variant="default">
          <CardHeader>
            <CardTitle>Accessible Dialog Trigger</CardTitle>
            <CardDescription>
              Supports ESC key, backdrop dismiss, focus trap, body scroll lock, and Framer Motion entrance.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button variant="primary" onClick={() => onDialogOpenChange(true)}>
              Open Demo Dialog
            </Button>

            <Dialog
              isOpen={isDialogOpen}
              onClose={() => onDialogOpenChange(false)}
              title="Invite Aarav Sharma to Hackathon Squad"
              description="Aarav will receive an invitation alert with your team's target competition and open roles."
              footer={
                <>
                  <Button variant="ghost" onClick={() => onDialogOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      onDialogOpenChange(false);
                      toast.success('Squad Invitation Sent', 'Aarav has been notified of your invite.');
                    }}
                  >
                    Send Squad Invite
                  </Button>
                </>
              }
            >
              <div className="space-y-4 my-2">
                <Select
                  label="Assigned Role"
                  options={[
                    { value: 'backend', label: 'Backend Architecture Lead' },
                    { value: 'ml', label: 'Machine Learning Specialist' },
                    { value: 'fullstack', label: 'Full-Stack Developer' },
                  ]}
                />
                <Textarea
                  label="Personal Note (Optional)"
                  placeholder="Hey Aarav! We are forming a 4-person squad for SIH 2026..."
                  maxLength={150}
                />
              </div>
            </Dialog>
          </CardContent>
        </Card>
      </section>

      {/* 15. TOAST NOTIFICATIONS */}
      <section id="toasts" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>15.</span> Toast Notification System
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">useToast()</span>
        </div>

        <Card variant="default">
          <CardHeader>
            <CardTitle>Toast Notification Triggers</CardTitle>
            <CardDescription>
              Visual notification layer supporting success, error, warning, and info with auto-dismiss timers.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 pt-2">
            <Button
              variant="primary"
              onClick={() => toast.success('Connection Request Accepted', 'You are now connected with Dev Singh.')}
            >
              Trigger Success
            </Button>
            <Button
              variant="destructive"
              onClick={() => toast.error('Authentication Error', 'Session timed out. Please re-authenticate.')}
            >
              Trigger Error
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.warning('Squad Roster Full', 'This team has reached its 4-member limit.')}
            >
              Trigger Warning
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.info('New Match Available', 'AI found 3 new high-compatibility peers for you.')}
            >
              Trigger Info
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* 16. LIFECYCLE STATES */}
      <section id="feedback" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>16.</span> Lifecycle Feedback States
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<LoadingState /> <EmptyState /> <ErrorState />'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <LoadingState message="Calculating squad compatibility scores..." />
          <EmptyState
            title="No active squads found"
            description="Try broadening your skill filter or create a new team to begin recruiting."
            actionLabel="Create Squad"
            onAction={() => toast.info('Create Squad', 'Squad creation flow')}
          />
          <ErrorState
            title="Failed to load peer feed"
            message="Unable to establish real-time stream. Check network connectivity."
            onRetry={() => toast.info('Retrying', 'Reloading peer stream')}
          />
        </div>
      </section>

      {/* 17. MOTION PRIMITIVES */}
      <section id="motion" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>17.</span> Motion Primitives
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">motion/react</span>
        </div>

        <Card variant="default">
          <CardHeader>
            <CardTitle>Stagger &amp; Fade-Up Demo</CardTitle>
            <CardDescription>
              Restrained, cinematic transitions using cubic bezier easing <code className="text-[#60A5FA]">[0.22, 1, 0.36, 1]</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <motion.div
              variants={staggerContainer(0.1, 0)}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4"
            >
              {['01. Discover Peers', '02. Verify College ID', '03. Form Squads', '04. Win Hackathons'].map((step) => (
                <motion.div
                  key={step}
                  variants={fadeUp}
                  className="p-4 rounded-xl bg-[#11151A] border border-[#1A1F26] text-xs font-mono text-white flex items-center justify-between"
                >
                  <span>{step}</span>
                  <span className="w-2 h-2 rounded-full bg-[#2563FF]" />
                </motion.div>
              ))}
            </motion.div>
          </CardContent>
        </Card>
      </section>
    </>
  );
};
