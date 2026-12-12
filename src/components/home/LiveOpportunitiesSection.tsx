import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { AppRoute } from '../../types';
import { MOCK_POSTS } from '../../data/mock/posts';
import { MOCK_TEAMS } from '../../data/mock/teams';
import { cn } from '../../lib/utils/cn';

export interface LiveOpportunitiesSectionProps {
  onNavigate: (path: AppRoute) => void;
}

export const LiveOpportunitiesSection: React.FC<LiveOpportunitiesSectionProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'teams'>('posts');
  const shouldReduceMotion = useReducedMotion();

  const previewPosts = MOCK_POSTS.slice(0, 3);
  const previewTeams = MOCK_TEAMS.slice(0, 2);

  return (
    <div className="w-full relative" id="live-opportunities-section">
      {/* Header with Segmented Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#60A5FA] mb-2.5">
            Campus Activity · Active Openings
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
            Active projects seeking collaborators
          </h2>
          <p className="text-sm sm:text-base text-[#B4BCC8] mt-2 max-w-xl leading-relaxed">
            Real collaboration briefs and forming hackathon squads led by verified college builders.
          </p>
        </div>

        {/* Segmented Tab Toggle */}
        <div
          className="inline-flex items-center p-1 rounded-xl bg-[#080B12] border border-white/[0.09] self-start md:self-auto"
          role="tablist"
          aria-label="Live campus feed view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'posts'}
            onClick={() => setActiveTab('posts')}
            className={cn(
              'relative px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]',
              activeTab === 'posts' ? 'text-white' : 'text-[#8E97A4] hover:text-white'
            )}
            id="tab-toggle-posts"
          >
            {activeTab === 'posts' && (
              <motion.span
                layoutId="live-opportunities-tab"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[#2563FF]"
              />
            )}
            <span className="relative z-10 tabular-nums">Open Posts ({MOCK_POSTS.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'teams'}
            onClick={() => setActiveTab('teams')}
            className={cn(
              'relative px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]',
              activeTab === 'teams' ? 'text-white' : 'text-[#8E97A4] hover:text-white'
            )}
            id="tab-toggle-teams"
          >
            {activeTab === 'teams' && (
              <motion.span
                layoutId="live-opportunities-tab"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[#2563FF]"
              />
            )}
            <span className="relative z-10 tabular-nums">Active Squads ({MOCK_TEAMS.length})</span>
          </button>
        </div>
      </div>

      {/* Content Grid */}
      {activeTab === 'posts' ? (
        <motion.div
          key="posts"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
            {previewPosts.map((post) => (
              <motion.article
                key={post.id}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                transition={{ duration: 0.22 }}
                className="p-6 rounded-2xl bg-[#080B12]/94 border border-white/[0.09] hover:border-[#3B82FF]/50 flex flex-col justify-between transition-colors group"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        name={post.authorName}
                        seed={post.authorAvatarSeed}
                        size="md"
                        status="online"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-white truncate">
                            {post.authorName}
                          </h3>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#3B82FF] shrink-0" aria-hidden="true" />
                        </div>
                        <p className="text-[11px] font-mono text-[#8E97A4] truncate">
                          {post.authorBranch} · {post.category}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-white text-base leading-snug line-clamp-2">
                      {post.title}
                    </h4>
                    <p className="text-xs text-[#B4BCC8] line-clamp-3 mt-2 leading-relaxed">
                      {post.description}
                    </p>
                  </div>

                  <p className="text-[11px] font-mono text-[#60A5FA] pt-1">
                    {post.requiredSkills.slice(0, 3).join(' · ')}
                    {post.requiredSkills.length > 3 ? ` · +${post.requiredSkills.length - 3}` : ''}
                  </p>
                </div>

                <div className="pt-4 mt-5 border-t border-white/[0.08] flex items-center justify-between gap-2">
                  <div className="text-[11px] font-mono text-[#8E97A4] tabular-nums">
                    <span>{post.teamSize}</span>
                    <span> · </span>
                    <span className="text-emerald-400">{post.applicantsCount} applied</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onNavigate('/posts')}
                    icon={<ArrowRight className="w-3.5 h-3.5" />}
                    iconPosition="right"
                  >
                    View Post
                  </Button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="teams"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {previewTeams.map((team) => (
              <motion.article
                key={team.id}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                transition={{ duration: 0.22 }}
                className="p-6 sm:p-7 rounded-2xl bg-[#080B12]/94 border border-white/[0.09] hover:border-[#3B82FF]/50 flex flex-col justify-between transition-colors group"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-[#60A5FA] mb-1">
                        {team.category} · {team.targetCompetition}
                      </p>
                      <h3 className="text-xl font-bold text-white">{team.name}</h3>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-sm font-mono font-bold text-emerald-400">
                        {team.strengthScore}/100
                      </div>
                      <div className="text-[10px] font-mono text-[#8E97A4]">Readiness</div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#B4BCC8] leading-relaxed">
                    {team.description}
                  </p>

                  <div className="pt-2">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#8E97A4] mb-2">
                      Roster ({team.members.length} confirmed{team.openSpots > 0 ? ` · ${team.openSpots} open` : ''})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {team.members.map((m) => (
                        <div
                          key={m.studentId}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0D121C] border border-white/[0.07]"
                        >
                          <Avatar name={m.name} seed={m.avatarSeed} size="xs" />
                          <span className="text-xs text-white font-medium">{m.name}</span>
                          <span className="text-[10px] font-mono text-[#8E97A4]">{m.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-white/[0.08] flex items-center justify-between gap-3">
                  <span className="text-xs font-mono text-[#8E97A4]">{team.meetingSchedule}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate('/teams')}
                    icon={<ArrowRight className="w-3.5 h-3.5" />}
                    iconPosition="right"
                  >
                    View Squad
                  </Button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}

      <div className="mt-8 flex justify-center">
        <Button
          variant="outline"
          size="md"
          onClick={() => onNavigate(activeTab === 'posts' ? '/posts' : '/teams')}
          icon={<ArrowRight className="w-4 h-4" />}
          iconPosition="right"
        >
          {activeTab === 'posts' ? 'View All Collaboration Posts' : 'Browse All Hackathon Squads'}
        </Button>
      </div>
    </div>
  );
};
