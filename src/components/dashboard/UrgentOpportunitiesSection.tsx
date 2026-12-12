import React from 'react';
import { 
  FileText, 
  ArrowRight, 
  Clock, 
  Users, 
  Sparkles, 
  Flame,
  CheckCircle2
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { CollaborationPost, AppRoute } from '../../types';

export interface UrgentOpportunitiesSectionProps {
  posts: CollaborationPost[];
  onExpressInterest: (post: CollaborationPost) => void;
  appliedPostIds: Set<string>;
  onNavigate: (route: AppRoute) => void;
}

export const UrgentOpportunitiesSection: React.FC<UrgentOpportunitiesSectionProps> = ({
  posts,
  onExpressInterest,
  appliedPostIds,
  onNavigate,
}) => {
  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Urgent Collaboration Opportunities
            </h2>
            <p className="text-xs text-[#A7ADB5]">
              Active project teams with impending registration deadlines & open roles
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('/posts')}
          className="text-xs font-mono text-[#38BDF8] hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
        >
          Explore all posts <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Posts List */}
      <div className="space-y-3.5">
        {posts.map((post) => {
          const hasApplied = appliedPostIds.has(post.id);

          return (
            <Card
              key={post.id}
              variant="default"
              className="p-5 sm:p-6 border-[#1A1F26] hover:border-[#2563FF]/40 transition-all duration-200"
            >
              {/* Category, Urgency & Deadlines */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="tech" size="sm">
                    {post.category}
                  </Badge>
                  {post.urgency === 'High' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 text-[11px] font-mono font-semibold border border-rose-500/30">
                      <Flame className="w-3 h-3" /> Urgent Need
                    </span>
                  )}
                  <span className="text-xs font-mono text-[#8E97A4] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#2563FF]" /> Deadline: {post.deadline}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-[#A7ADB5]">
                  <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>{post.teamSize}</span>
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="text-base sm:text-lg font-bold text-white mt-3 tracking-tight">
                {post.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1.5 line-clamp-2 leading-relaxed">
                {post.description}
              </p>

              {/* Roles & Tech Stack */}
              <div className="mt-3.5 flex flex-wrap gap-1.5 items-center">
                <span className="text-[11px] font-mono text-[#8E97A4] uppercase mr-1">
                  Roles needed:
                </span>
                {post.requiredRoles.map((role) => (
                  <Badge key={role} variant="dark" size="sm">
                    {role}
                  </Badge>
                ))}
              </div>

              {/* Author & Action Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4 pt-4 border-t border-[#141920]">
                <div className="flex items-center gap-2.5">
                  <Avatar
                    name={post.authorName}
                    seed={post.authorAvatarSeed}
                    size="sm"
                  />
                  <div>
                    <span className="text-xs font-semibold text-white block">
                      {post.authorName}
                    </span>
                    <span className="text-[11px] font-mono text-[#8E97A4]">
                      {post.authorBranch}
                    </span>
                  </div>
                </div>

                <Button
                  variant={hasApplied ? 'outline' : 'secondary'}
                  size="sm"
                  onClick={() => onExpressInterest(post)}
                  disabled={hasApplied}
                  icon={hasApplied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : undefined}
                >
                  {hasApplied ? 'Interest Submitted' : 'Express Interest'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
