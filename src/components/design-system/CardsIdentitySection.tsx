import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { ProfileCard } from '../ui/ProfileCard';
import { MatchScore } from '../ui/MatchScore';
import { AIIndicator } from '../ui/AIIndicator';
import { useToast } from '../ui/Toast';
import { StudentProfile } from '../../types';

const MOCK_PROFILE: StudentProfile = {
  id: 'stu_demo_01',
  name: 'Aarav Sharma',
  avatarSeed: 'aarav_sharma',
  avatarBgColor: '#1E293B',
  college: 'IIT Delhi',
  branch: 'Computer Science & Eng',
  year: '3rd Year',
  rollNumber: '2023CSB1042',
  headline: 'Full-Stack Systems & ML Engineer • Building Distributed Peer Mesh',
  bio: 'Passionate about high-throughput backend services and deep learning. Seeking teammates for upcoming Smart India Hackathon.',
  skills: ['TypeScript', 'React', 'Go', 'PyTorch', 'PostgreSQL', 'Docker'],
  interests: ['Distributed Systems', 'Edge AI', 'Competitive Programming'],
  goals: ['Hackathon Teammates', 'Open Source Contributor'],
  experienceLevel: 'Advanced',
  availability: 'Actively Looking',
  preferredRoles: ['Backend Lead', 'ML Specialist'],
  hackathonsCount: 5,
  projectsCount: 8,
  matchScore: 96,
  matchReason: 'Direct alignment in Go backend architecture and hackathon leadership experience.',
};

interface CardsIdentitySectionProps {
  removableBadges: string[];
  onRemoveBadge: (badge: string) => void;
  onResetBadges: () => void;
}

export const CardsIdentitySection: React.FC<CardsIdentitySectionProps> = ({
  removableBadges,
  onRemoveBadge,
  onResetBadges,
}) => {
  const toast = useToast();

  return (
    <>
      {/* 6. CARD SYSTEM */}
      <section id="cards" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>6.</span> Card System
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<Card />'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="default">
            <CardHeader>
              <CardTitle>Default Card</CardTitle>
              <CardDescription>Standard flat dark surface `#0B0D10` with subtle border.</CardDescription>
            </CardHeader>
            <CardContent>
              General container for layout sections and static content blocks.
            </CardContent>
            <CardFooter>
              <span className="text-xs text-[#8E97A4] font-mono">Border: #1A1F26</span>
            </CardFooter>
          </Card>

          <Card variant="interactive">
            <CardHeader>
              <CardTitle>Interactive Card</CardTitle>
              <CardDescription>Hover micro-elevation and electric-blue border transition.</CardDescription>
            </CardHeader>
            <CardContent>
              Ideal for clickable list items, posts, and discoverable profiles.
            </CardContent>
            <CardFooter>
              <span className="text-xs text-[#60A5FA] font-mono">Hover to inspect →</span>
            </CardFooter>
          </Card>

          <Card variant="ai">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>AI Match Card</CardTitle>
                <AIIndicator variant="badge" />
              </div>
              <CardDescription>Subtle electric-blue glow and ambient radial depth.</CardDescription>
            </CardHeader>
            <CardContent>
              Employed for compatibility results and squad strength diagnostics.
            </CardContent>
            <CardFooter>
              <MatchScore score={96} mode="ai" />
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* 7. PROFILE CARD */}
      <section id="profile" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>7.</span> Student Profile Card
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<ProfileCard />'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
          <ProfileCard
            profile={MOCK_PROFILE}
            onConnect={() => toast.success('Connection Request Sent', `Sent peer invitation to ${MOCK_PROFILE.name}`)}
            onViewProfile={() => toast.info('Profile Viewer', `Opening detailed student card for ${MOCK_PROFILE.name}`)}
          />

          <ProfileCard
            profile={{
              ...MOCK_PROFILE,
              id: 'stu_demo_02',
              name: 'Priya Nair',
              avatarSeed: 'priya_nair',
              avatarBgColor: '#2D1B4E',
              branch: 'Electronics & Comm',
              year: '2nd Year',
              headline: 'UI/UX Designer & Mobile Engineer • Flutter & Figma Maestro',
              skills: ['Figma', 'Flutter', 'Tailwind', 'Design Systems'],
              matchScore: 91,
              hackathonsCount: 3,
              projectsCount: 6,
            }}
            onConnect={() => toast.success('Connection Request Sent', 'Sent peer invitation to Priya Nair')}
            onViewProfile={() => toast.info('Profile Viewer', 'Opening detailed student card for Priya Nair')}
          />
        </div>
      </section>

      {/* 8. AVATAR SYSTEM */}
      <section id="avatars" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>8.</span> Avatar System
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<Avatar />'}</span>
        </div>

        <Card variant="default">
          <CardContent className="space-y-6 pt-4">
            <div>
              <div className="text-xs font-mono text-[#8E97A4] mb-3 uppercase">Sizes (xs, sm, md, lg, xl)</div>
              <div className="flex items-center gap-4">
                <Avatar name="Aarav Sharma" size="xs" />
                <Avatar name="Aarav Sharma" size="sm" />
                <Avatar name="Aarav Sharma" size="md" />
                <Avatar name="Aarav Sharma" size="lg" />
                <Avatar name="Aarav Sharma" size="xl" />
              </div>
            </div>

            <div className="border-t border-[#141920] pt-4">
              <div className="text-xs font-mono text-[#8E97A4] mb-3 uppercase">Status Indicators (online, busy, away, offline)</div>
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <Avatar name="Rohan Mehta" size="md" status="online" />
                  <span className="text-xs text-[#A7ADB5] font-mono">Online</span>
                </div>
                <div className="flex items-center gap-2">
                  <Avatar name="Kavya Patel" size="md" status="busy" />
                  <span className="text-xs text-[#A7ADB5] font-mono">Busy</span>
                </div>
                <div className="flex items-center gap-2">
                  <Avatar name="Dev Singh" size="md" status="away" />
                  <span className="text-xs text-[#A7ADB5] font-mono">Away</span>
                </div>
                <div className="flex items-center gap-2">
                  <Avatar name="Tanvi Joshi" size="md" status="offline" />
                  <span className="text-xs text-[#A7ADB5] font-mono">Offline</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 9. BADGE SYSTEM */}
      <section id="badges" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>9.</span> Badge System
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<Badge />'}</span>
        </div>

        <Card variant="default">
          <CardContent className="space-y-6 pt-4">
            <div>
              <div className="text-xs font-mono text-[#8E97A4] mb-3 uppercase">Semantic Variants</div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="blue">Electric Blue</Badge>
                <Badge variant="success">Verified Student</Badge>
                <Badge variant="warning">Recruiting Lead</Badge>
                <Badge variant="danger">Deadline Approaching</Badge>
                <Badge variant="neutral">Default Neutral</Badge>
                <Badge variant="surface">Surface Solid</Badge>
                <Badge variant="outline">Outline</Badge>
              </div>
            </div>

            <div className="border-t border-[#141920] pt-4">
              <div className="text-xs font-mono text-[#8E97A4] mb-3 uppercase">With Status Pulse Dot</div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="blue" dot>Actively Looking</Badge>
                <Badge variant="success" dot>Team Forming</Badge>
                <Badge variant="warning" dot>1 Spot Left</Badge>
                <Badge variant="danger" dot>Submission Due</Badge>
              </div>
            </div>

            <div className="border-t border-[#141920] pt-4">
              <div className="text-xs font-mono text-[#8E97A4] mb-3 uppercase">Interactive / Removable Tags</div>
              <div className="flex flex-wrap gap-2">
                {removableBadges.map((badge) => (
                  <Badge
                    key={badge}
                    variant="neutral"
                    onRemove={() => onRemoveBadge(badge)}
                  >
                    {badge}
                  </Badge>
                ))}
                {removableBadges.length === 0 && (
                  <button
                    type="button"
                    onClick={onResetBadges}
                    className="text-xs font-mono text-[#60A5FA] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded px-1"
                  >
                    Reset Tags
                  </button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 10 & 11. MATCH SCORE & AI INDICATORS */}
      <section id="match" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>10 &amp; 11.</span> Match Score &amp; AI Indicators
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<MatchScore /> <AIIndicator />'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card variant="default">
            <CardHeader>
              <CardTitle>Match Score UI</CardTitle>
              <CardDescription>Pure visual compatibility metrics without mock backend logic.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#8E97A4]">AI Mode (Hero Score)</span>
                <MatchScore score={96} mode="ai" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#8E97A4]">Default (Standard)</span>
                <MatchScore score={88} mode="default" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#8E97A4]">Compact (List Row)</span>
                <MatchScore score={92} mode="compact" />
              </div>
            </CardContent>
          </Card>

          <Card variant="default">
            <CardHeader>
              <CardTitle>AI Indicators</CardTitle>
              <CardDescription>Restrained electric-blue accents for AI-assisted features.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#8E97A4]">Badge Variant</span>
                <AIIndicator label="AI Compatibility" variant="badge" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#8E97A4]">Pill Variant</span>
                <AIIndicator label="Squad Diagnostic" variant="pill" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#8E97A4]">Inline Variant</span>
                <AIIndicator label="Matched via Shared Tech Stack" variant="inline" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#8E97A4]">Subtle Node</span>
                <AIIndicator label="Autonomous Team Balance" variant="subtle" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
};
