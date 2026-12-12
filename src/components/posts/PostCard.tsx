import React, { useState } from 'react';
import { 
  Clock, 
  Users, 
  Flame, 
  Bookmark, 
  BookmarkCheck, 
  ArrowRight, 
  CheckCircle2, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  Layers, 
  Eye, 
  ChevronDown, 
  ChevronUp, 
  Calendar,
  Briefcase,
  Heart,
  MessageSquare,
  Share2,
  Send
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { useToast } from '../ui/Toast';
import { CollaborationPost } from '../../types';
import { cn } from '../../lib/utils/cn';

export interface PostCardProps {
  post: CollaborationPost;
  currentStudentId?: string | null;
  isApplied?: boolean;
  isLiked?: boolean;
  likesCount?: number;
  commentsCount?: number;
  isBookmarked?: boolean;
  onExpressInterest: (post: CollaborationPost) => void;
  onToggleBookmark: (postId: string) => void;
  onToggleLike?: (postId: string) => void;
  onEditPost?: (post: CollaborationPost) => void;
  onDeletePost?: (post: CollaborationPost) => void;
  onViewDetails: (post: CollaborationPost, initialTab?: 'overview' | 'comments' | 'applicants') => void;
  onAddComment?: (postId: string, content: string) => Promise<unknown>;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  currentStudentId,
  isApplied = false,
  isLiked = false,
  likesCount,
  commentsCount,
  isBookmarked,
  onExpressInterest,
  onToggleBookmark,
  onToggleLike,
  onEditPost,
  onDeletePost,
  onViewDetails,
  onAddComment,
}) => {
  const { success } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showQuickComments, setShowQuickComments] = useState(false);
  const [quickCommentText, setQuickCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const isAuthor = Boolean(currentStudentId && post.authorId === currentStudentId);
  const isLongDescription = post.description.length > 220;
  const activeLikes = likesCount !== undefined ? likesCount : (post.likesCount || 0);
  const activeComments = commentsCount !== undefined ? commentsCount : (post.commentsCount || 0);
  const activeBookmarked = isBookmarked !== undefined ? isBookmarked : Boolean(post.isBookmarked);

  const urgencyStyles = {
    High: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    Normal: 'bg-[#2563FF]/15 text-[#38BDF8] border-[#2563FF]/30',
    Flexible: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  };

  const statusStyles = {
    Open: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    Filled: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    Archived: 'bg-[#1A1F26] text-[#8E97A4] border-[#262D38]',
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/posts?id=${post.id}`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        success('Link Copied', `Sharable link for "${post.title.substring(0, 30)}..." copied!`);
      } else {
        success('Share Link', shareUrl);
      }
    } catch {
      success('Post Link', shareUrl);
    }
  };

  const handleQuickCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCommentText.trim() || !onAddComment) return;

    try {
      setIsSubmittingComment(true);
      await onAddComment(post.id, quickCommentText.trim());
      setQuickCommentText('');
      success('Comment Posted', 'Your reply has been added to the discussion.');
    } catch (err) {
      console.error('Failed to post quick comment', err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <Card
      id={`post-card-${post.id}`}
      variant="default"
      className={cn(
        'group relative flex flex-col p-5 sm:p-6 transition-all duration-200 border-[#1A1F26] hover:border-[#2563FF]/40 bg-[#0B0D10]',
        post.status === 'Archived' && 'opacity-70 bg-[#07090C]'
      )}
    >
      {/* Top Header: Author Metadata & Bookmark / Menu Actions */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            name={post.authorName}
            seed={post.authorAvatarSeed}
            bgColor={post.authorAvatarBgColor}
            size="md"
            className="shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-white tracking-tight truncate">
                {post.authorName}
              </span>
              {isAuthor && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-[#2563FF]/20 text-[#38BDF8] border border-[#2563FF]/30">
                  You
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-[#A7ADB5] truncate">
              <span className="truncate">{post.authorCollege}</span>
              <span className="text-[#3A424E]">•</span>
              <span className="truncate text-[#8E97A4] font-mono">{post.authorBranch}</span>
            </div>
          </div>
        </div>

        {/* Right side: Bookmark & Author Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleBookmark(post.id)}
            aria-label={activeBookmarked ? 'Remove bookmark' : 'Bookmark post'}
            className={cn(
              'p-2 rounded-lg text-xs font-mono transition-colors cursor-pointer border',
              activeBookmarked
                ? 'bg-[#2563FF]/15 text-[#38BDF8] border-[#2563FF]/40'
                : 'bg-[#11151A] text-[#8E97A4] hover:text-white border-[#1A1F26] hover:border-[#262D38]'
            )}
          >
            {activeBookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-[#38BDF8]" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </button>

          {/* Author drop-down menu if this is user's post */}
          {isAuthor && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Author options"
                aria-expanded={menuOpen}
                className="p-2 rounded-lg text-[#8E97A4] hover:text-white bg-[#11151A] hover:bg-[#161B22] border border-[#1A1F26] cursor-pointer transition-colors"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1.5 w-36 rounded-lg bg-[#11151A] border border-[#1A1F26] shadow-xl py-1 z-30 font-mono text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onEditPost?.(post);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-[#A7ADB5] hover:text-white hover:bg-[#1A1F26] transition-colors text-left cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#38BDF8]" />
                      Edit Post
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDeletePost?.(post);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-rose-400 hover:bg-rose-500/10 transition-colors text-left cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Post
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Category, Status & Urgency Bar */}
      <div className="flex items-center gap-2 flex-wrap mt-3.5">
        <Badge variant="tech" size="sm">
          {post.category}
        </Badge>

        {post.projectType && (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#11151A] text-[#A7ADB5] border border-[#1A1F26]">
            {post.projectType}
          </span>
        )}

        <span
          className={cn(
            'inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium border',
            urgencyStyles[post.urgency]
          )}
        >
          {post.urgency === 'High' && <Flame className="w-3 h-3 text-rose-400" />}
          {post.urgency} Urgency
        </span>

        {post.status !== 'Open' && (
          <span
            className={cn(
              'px-2 py-0.5 rounded text-[11px] font-mono font-semibold border',
              statusStyles[post.status]
            )}
          >
            {post.status}
          </span>
        )}
      </div>

      {/* Post Title */}
      <h3 
        onClick={() => onViewDetails(post)}
        className="text-base sm:text-lg font-bold text-white tracking-tight mt-3 hover:text-[#38BDF8] transition-colors cursor-pointer"
      >
        {post.title}
      </h3>

      {/* Description */}
      <div className="mt-2 text-xs sm:text-sm text-[#A7ADB5] leading-relaxed">
        <p className={cn(!isExpanded && isLongDescription && 'line-clamp-2')}>
          {post.description}
        </p>
        {isLongDescription && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="mt-1 text-xs font-mono text-[#38BDF8] hover:underline flex items-center gap-1 cursor-pointer"
          >
            {isExpanded ? (
              <>Show less <ChevronUp className="w-3 h-3" /></>
            ) : (
              <>Show more <ChevronDown className="w-3 h-3" /></>
            )}
          </button>
        )}
      </div>

      {/* Roles Needed */}
      {post.requiredRoles.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono uppercase text-[#8E97A4] flex items-center gap-1 mr-1">
            <Briefcase className="w-3 h-3 text-[#2563FF]" /> Roles:
          </span>
          {post.requiredRoles.map((role) => (
            <span
              key={role}
              className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-[#161B22] text-[#38BDF8] border border-[#2563FF]/30"
            >
              {role}
            </span>
          ))}
        </div>
      )}

      {/* Skills Required */}
      {post.requiredSkills.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono uppercase text-[#8E97A4] flex items-center gap-1 mr-1">
            <Layers className="w-3 h-3 text-[#38BDF8]" /> Skills:
          </span>
          {post.requiredSkills.map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-[#11151A] text-[#A7ADB5] border border-[#1A1F26]"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Meta Specs: Commitment, Team Size, Deadline */}
      <div className="mt-4 pt-3.5 border-t border-[#1A1F26] grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono text-[#8E97A4]">
        <div className="flex items-center gap-1.5 truncate">
          <Users className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
          <span className="text-[#A7ADB5] truncate">{post.teamSize}</span>
        </div>

        {post.availability && (
          <div className="flex items-center gap-1.5 truncate">
            <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-[#A7ADB5] truncate">{post.availability}</span>
          </div>
        )}

        {post.deadline && (
          <div className="flex items-center gap-1.5 truncate col-span-2 sm:col-span-1">
            <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-[#A7ADB5] truncate">Due {post.deadline}</span>
          </div>
        )}
      </div>

      {/* Engagement Action Bar */}
      <div className="mt-4 pt-3 border-t border-[#1A1F26]/70 flex flex-wrap items-center justify-between gap-3">
        {/* Engagement Interaction Buttons */}
        <div className="flex items-center gap-2">
          {/* Like Button */}
          <button
            type="button"
            onClick={() => onToggleLike?.(post.id)}
            aria-label={isLiked ? 'Unlike post' : 'Like post'}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer border',
              isLiked
                ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                : 'bg-[#11151A] text-[#A7ADB5] hover:text-white border-[#1A1F26] hover:border-[#262D38]'
            )}
          >
            <Heart className={cn('w-3.5 h-3.5', isLiked && 'fill-rose-400')} />
            <span>{activeLikes}</span>
          </button>

          {/* Comment Button */}
          <button
            type="button"
            onClick={() => setShowQuickComments((prev) => !prev)}
            aria-label="Toggle comments"
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer border',
              showQuickComments
                ? 'bg-[#2563FF]/15 text-[#38BDF8] border-[#2563FF]/40'
                : 'bg-[#11151A] text-[#A7ADB5] hover:text-white border-[#1A1F26] hover:border-[#262D38]'
            )}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{activeComments}</span>
          </button>

          {/* Share Button */}
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share post"
            title="Copy link to post"
            className="p-1.5 rounded-lg text-xs font-mono bg-[#11151A] text-[#A7ADB5] hover:text-white border border-[#1A1F26] hover:border-[#262D38] transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>

          {post.viewsCount && (
            <span className="text-[11px] font-mono text-[#8E97A4] flex items-center gap-1 ml-1">
              <Eye className="w-3 h-3" /> {post.viewsCount}
            </span>
          )}
        </div>

        {/* Primary Status / Application Action */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewDetails(post)}
            className="text-xs font-mono text-[#A7ADB5] hover:text-white"
          >
            Details
          </Button>

          {isAuthor ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEditPost?.(post)}
              className="text-xs font-mono border-[#1A1F26] hover:border-[#2563FF] text-[#38BDF8]"
            >
              <Edit3 className="w-3.5 h-3.5 mr-1" /> Manage
            </Button>
          ) : isApplied ? (
            <Button
              variant="outline"
              size="sm"
              disabled
              className="text-xs font-mono border-emerald-500/40 text-emerald-400 bg-emerald-500/10 opacity-90 cursor-default"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Applied
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              disabled={post.status !== 'Open'}
              onClick={() => onExpressInterest(post)}
              className="text-xs font-mono"
            >
              Express Interest <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          )}
        </div>
      </div>

      {/* Expandable Quick Comment Tray */}
      {showQuickComments && (
        <div className="mt-3.5 pt-3 border-t border-[#1A1F26] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono text-[#8E97A4]">
            <span>Discussion ({activeComments})</span>
            <button
              type="button"
              onClick={() => onViewDetails(post, 'comments')}
              className="text-[#38BDF8] hover:underline cursor-pointer"
            >
              Open all in details →
            </button>
          </div>

          {/* Quick Comment Input */}
          <form onSubmit={handleQuickCommentSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={quickCommentText}
              onChange={(e) => setQuickCommentText(e.target.value)}
              placeholder="Ask a question or leave a reply..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-[#161B22] border border-[#262D38] text-xs text-white placeholder-[#8E97A4] focus:outline-none focus:border-[#2563FF]"
            />
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              disabled={isSubmittingComment || !quickCommentText.trim()}
              className="text-xs font-mono shrink-0 px-3 py-1.5"
            >
              {isSubmittingComment ? (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </Button>
          </form>
        </div>
      )}
    </Card>
  );
};
