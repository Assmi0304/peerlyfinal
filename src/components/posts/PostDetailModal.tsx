import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Users, 
  Briefcase, 
  Layers, 
  Flame, 
  Bookmark, 
  BookmarkCheck, 
  Send, 
  CheckCircle2, 
  Heart,
  MessageSquare,
  Share2,
  MessageCircle,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Textarea } from '../ui/Textarea';
import { useToast } from '../ui/Toast';
import { 
  CollaborationPost, 
  PostComment, 
  CollaborationInterest 
} from '../../types';
import { cn } from '../../lib/utils/cn';

export interface PostDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: CollaborationPost | null;
  currentStudentId?: string | null;
  isApplied?: boolean;
  isLiked?: boolean;
  isBookmarked?: boolean;
  likesCount?: number;
  commentsCount?: number;
  initialTab?: 'overview' | 'comments' | 'applicants';
  onApply: (postId: string, note?: string) => Promise<void>;
  onToggleBookmark: (postId: string) => void;
  onToggleLike?: (postId: string) => void;
  onAddComment?: (postId: string, content: string) => Promise<PostComment>;
  onGetComments?: (postId: string) => Promise<PostComment[]>;
  onGetInterests?: (postId: string) => Promise<CollaborationInterest[]>;
  onEdit?: (post: CollaborationPost) => void;
  onNavigateToMessages?: (studentId: string, studentName: string) => void;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  isOpen,
  onClose,
  post,
  currentStudentId,
  isApplied = false,
  isLiked = false,
  isBookmarked = false,
  likesCount,
  commentsCount,
  initialTab = 'overview',
  onApply,
  onToggleBookmark,
  onToggleLike,
  onAddComment,
  onGetComments,
  onGetInterests,
  onEdit,
  onNavigateToMessages,
}) => {
  const { success, error: toastError } = useToast();
  const [activeModalTab, setActiveModalTab] = useState<'overview' | 'comments' | 'applicants'>('overview');
  
  // Application form state
  const [note, setNote] = useState('');
  const [isSubmittingApply, setIsSubmittingApply] = useState(false);
  const [appliedSuccessfully, setAppliedSuccessfully] = useState(false);

  // Comments state
  const [comments, setComments] = useState<PostComment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Author view: Applicants list
  const [applicants, setApplicants] = useState<CollaborationInterest[]>([]);
  const [isLoadingApplicants, setIsLoadingApplicants] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveModalTab(initialTab);
      setAppliedSuccessfully(false);
      setNote('');
      setNewCommentText('');
    }
  }, [isOpen, initialTab]);

  // Load comments when comments tab is selected or modal opens
  useEffect(() => {
    if (isOpen && post && onGetComments) {
      setIsLoadingComments(true);
      onGetComments(post.id)
        .then((data) => setComments(data))
        .catch((err) => console.error('Failed to load comments', err))
        .finally(() => setIsLoadingComments(false));
    }
  }, [isOpen, post, onGetComments]);

  // Load applicants for author
  useEffect(() => {
    if (isOpen && post && onGetInterests && currentStudentId === post.authorId) {
      setIsLoadingApplicants(true);
      onGetInterests(post.id)
        .then((data) => setApplicants(data))
        .catch((err) => console.error('Failed to load applicants', err))
        .finally(() => setIsLoadingApplicants(false));
    }
  }, [isOpen, post, onGetInterests, currentStudentId]);

  if (!post) return null;

  const isAuthor = Boolean(currentStudentId && post.authorId === currentStudentId);
  const hasApplied = isApplied || appliedSuccessfully;
  const activeLikes = likesCount !== undefined ? likesCount : (post.likesCount || 0);
  const activeCommentsCount = comments.length > 0 ? comments.length : (commentsCount ?? (post.commentsCount || 0));

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasApplied || isAuthor) return;

    try {
      setIsSubmittingApply(true);
      await onApply(post.id, note.trim() || undefined);
      setAppliedSuccessfully(true);
      setNote('');
      success('Interest Submitted', `Your application has been delivered to ${post.authorName}!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit application';
      toastError('Application Failed', msg);
    } finally {
      setIsSubmittingApply(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !onAddComment) return;

    try {
      setIsSubmittingComment(true);
      const created = await onAddComment(post.id, newCommentText.trim());
      setComments((prev) => [created, ...prev]);
      setNewCommentText('');
      success('Comment Posted', 'Your reply has been added to the discussion.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to post comment';
      toastError('Comment Error', msg);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleShare = async () => {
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

  const handleMessageCreator = () => {
    if (onNavigateToMessages) {
      onClose();
      onNavigateToMessages(post.authorId, post.authorName);
    } else {
      success('Message Creator', `Opening direct message thread with ${post.authorName}...`);
      window.location.href = '/messages';
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title=""
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <div className="space-y-5 pt-1">
        {/* Author Header & Engagement Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1A1F26]">
          <div className="flex items-center gap-3.5">
            <Avatar
              name={post.authorName}
              seed={post.authorAvatarSeed}
              bgColor={post.authorAvatarBgColor}
              size="lg"
              className="shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-bold text-white tracking-tight">
                  {post.authorName}
                </h4>
                {isAuthor && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[#2563FF]/20 text-[#38BDF8] border border-[#2563FF]/30">
                    You (Author)
                  </span>
                )}
              </div>
              <p className="text-xs text-[#A7ADB5] mt-0.5">
                {post.authorCollege}
              </p>
              <p className="text-[11px] font-mono text-[#8E97A4] mt-0.5">
                {post.authorBranch}
              </p>
            </div>
          </div>

          {/* Quick Actions: Like, Bookmark, Share, Message */}
          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            {/* Like */}
            <button
              type="button"
              onClick={() => onToggleLike?.(post.id)}
              aria-label={isLiked ? 'Unlike' : 'Like'}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer border',
                isLiked
                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                  : 'bg-[#11151A] text-[#A7ADB5] hover:text-white border-[#1A1F26]'
              )}
            >
              <Heart className={cn('w-3.5 h-3.5', isLiked && 'fill-rose-400')} />
              <span>{activeLikes}</span>
            </button>

            {/* Bookmark */}
            <button
              type="button"
              onClick={() => onToggleBookmark(post.id)}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
              className={cn(
                'p-2 rounded-lg text-xs font-mono transition-colors cursor-pointer border',
                isBookmarked
                  ? 'bg-[#2563FF]/15 text-[#38BDF8] border-[#2563FF]/40'
                  : 'bg-[#11151A] text-[#8E97A4] hover:text-white border-[#1A1F26]'
              )}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-4 h-4 text-[#38BDF8]" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>

            {/* Share */}
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share post"
              title="Copy share link"
              className="p-2 rounded-lg text-xs font-mono bg-[#11151A] text-[#8E97A4] hover:text-white border border-[#1A1F26] cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {!isAuthor && (
              <button
                type="button"
                onClick={handleMessageCreator}
                aria-label="Direct message author"
                title={`Message ${post.authorName}`}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono bg-[#161B22] text-[#38BDF8] border border-[#2563FF]/30 hover:bg-[#2563FF]/20 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Message</span>
              </button>
            )}
          </div>
        </div>

        {/* Modal View Tabs: Overview, Discussion, Applicants */}
        <div className="flex items-center gap-1 border-b border-[#1A1F26] pb-2 text-xs font-mono">
          <button
            type="button"
            onClick={() => setActiveModalTab('overview')}
            className={cn(
              'px-3 py-1.5 rounded-lg transition-colors cursor-pointer',
              activeModalTab === 'overview'
                ? 'bg-[#161B22] text-white border border-[#2563FF]/40'
                : 'text-[#8E97A4] hover:text-[#A7ADB5]'
            )}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveModalTab('comments')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer',
              activeModalTab === 'comments'
                ? 'bg-[#161B22] text-white border border-[#2563FF]/40'
                : 'text-[#8E97A4] hover:text-[#A7ADB5]'
            )}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Discussion ({activeCommentsCount})</span>
          </button>
          {isAuthor && (
            <button
              type="button"
              onClick={() => setActiveModalTab('applicants')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer',
                activeModalTab === 'applicants'
                  ? 'bg-[#161B22] text-white border border-[#2563FF]/40'
                  : 'text-[#8E97A4] hover:text-[#A7ADB5]'
              )}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Applicants ({applicants.length || post.applicantsCount})</span>
            </button>
          )}
        </div>

        {/* Tab 1: Overview */}
        {activeModalTab === 'overview' && (
          <div className="space-y-5">
            {/* Metadata Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="tech" size="sm">
                {post.category}
              </Badge>
              {post.projectType && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#11151A] text-[#A7ADB5] border border-[#1A1F26]">
                  {post.projectType}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                {post.urgency === 'High' && <Flame className="w-3 h-3" />}
                {post.urgency} Urgency
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {post.status}
              </span>
            </div>

            {/* Title & Detailed Description */}
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-white tracking-tight leading-snug">
                {post.title}
              </h2>
              <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26] text-sm text-[#D1D5DB] leading-relaxed whitespace-pre-line">
                {post.description}
              </div>
            </div>

            {/* Specs Matrix: Team, Availability, Deadline, Engagement */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#0E1217] border border-[#1A1F26] text-xs font-mono">
              <div>
                <span className="text-[#8E97A4] text-[10px] uppercase block mb-1">Target Team</span>
                <div className="text-white flex items-center gap-1.5 truncate">
                  <Users className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span className="truncate">{post.teamSize}</span>
                </div>
              </div>

              <div>
                <span className="text-[#8E97A4] text-[10px] uppercase block mb-1">Commitment</span>
                <div className="text-white flex items-center gap-1.5 truncate">
                  <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{post.availability || 'Flexible'}</span>
                </div>
              </div>

              <div>
                <span className="text-[#8E97A4] text-[10px] uppercase block mb-1">Deadline</span>
                <div className="text-white flex items-center gap-1.5 truncate">
                  <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">{post.deadline || 'Rolling'}</span>
                </div>
              </div>

              <div>
                <span className="text-[#8E97A4] text-[10px] uppercase block mb-1">Interest</span>
                <div className="text-white flex items-center gap-1.5 truncate">
                  <span className="text-[#38BDF8] font-bold">{post.applicantsCount} applicants</span>
                </div>
              </div>
            </div>

            {/* Roles Needed */}
            {post.requiredRoles.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase text-[#8E97A4] flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#2563FF]" /> Roles Needed:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {post.requiredRoles.map((role) => (
                    <span
                      key={role}
                      className="px-3 py-1 rounded-lg text-xs font-mono bg-[#161B22] text-[#38BDF8] border border-[#2563FF]/30 font-medium"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Required Skills */}
            {post.requiredSkills.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase text-[#8E97A4] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#38BDF8]" /> Required Tech Stack & Skills:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {post.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-lg text-xs font-mono bg-[#11151A] text-[#D1D5DB] border border-[#1A1F26]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action / Application Area */}
            <div className="pt-4 border-t border-[#1A1F26]">
              {isAuthor ? (
                <div className="p-4 rounded-xl bg-[#161B22]/50 border border-[#2563FF]/30 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      You authored this collaboration opportunity.
                    </p>
                    <p className="text-xs text-[#A7ADB5] mt-0.5">
                      You currently have {post.applicantsCount} interested peer(s).
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setActiveModalTab('applicants')}
                      className="text-xs font-mono shrink-0"
                    >
                      View Applicants
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        onClose();
                        onEdit?.(post);
                      }}
                      className="text-xs font-mono shrink-0"
                    >
                      Edit Post
                    </Button>
                  </div>
                </div>
              ) : hasApplied ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 text-emerald-400">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">
                        Application Expressed!
                      </p>
                      <p className="text-xs text-emerald-300/80 mt-0.5">
                        Your profile card has been shared with {post.authorName}.
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleMessageCreator}
                    className="text-xs font-mono border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
                  >
                    <MessageCircle className="w-3.5 h-3.5 mr-1" /> Chat
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleApplySubmit} className="space-y-3">
                  <div>
                    <label className="text-xs font-mono text-[#A7ADB5] block mb-1.5">
                      Pitch or Introduce Yourself (Optional)
                    </label>
                    <Textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={3}
                      placeholder={`Hi ${post.authorName}, I'd love to collaborate on this! Here is my relevant experience in ${post.requiredSkills.slice(0, 2).join(' & ')}...`}
                      className="text-xs leading-relaxed"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-[11px] font-mono text-[#8E97A4]">
                      Your authenticated profile card will be attached to this application.
                    </span>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={isSubmittingApply || post.status !== 'Open'}
                      className="text-xs font-mono shrink-0"
                    >
                      {isSubmittingApply ? (
                        <span className="flex items-center gap-1.5">
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Submitting...
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5" /> Express Interest
                        </span>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Discussion / Comments */}
        {activeModalTab === 'comments' && (
          <div className="space-y-4">
            {/* New Comment Form */}
            <form onSubmit={handleCommentSubmit} className="space-y-2.5 p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26]">
              <label className="text-xs font-mono text-[#A7ADB5] block">
                Join the peer discussion:
              </label>
              <Textarea
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                rows={2}
                placeholder="Ask about team requirements, timeline, tech stack, or campus meetings..."
                className="text-xs leading-relaxed"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-mono text-[#8E97A4]">
                  {newCommentText.length} / 1000 characters
                </span>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmittingComment || !newCommentText.trim() || newCommentText.trim().length < 2}
                  className="text-xs font-mono shrink-0"
                >
                  {isSubmittingComment ? (
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Posting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" /> Post Comment
                    </span>
                  )}
                </Button>
              </div>
            </form>

            {/* Comment Thread List */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-mono uppercase text-[#8E97A4]">
                Comments & Inquiries ({comments.length})
              </h4>

              {isLoadingComments ? (
                <div className="p-8 text-center text-xs font-mono text-[#8E97A4]">
                  Loading discussion...
                </div>
              ) : comments.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#0B0D10] border border-[#1A1F26] text-center text-xs font-mono text-[#8E97A4]">
                  No comments yet. Be the first peer to start the conversation!
                </div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            name={c.authorName}
                            seed={c.authorAvatarSeed}
                            bgColor={c.authorAvatarBgColor}
                            size="sm"
                            className="shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-white truncate block">
                              {c.authorName}
                            </span>
                            <span className="text-[10px] font-mono text-[#8E97A4] truncate block">
                              {c.authorCollege} • {c.authorBranch}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-[#8E97A4] shrink-0">
                          {c.createdAt}
                        </span>
                      </div>
                      <p className="text-xs text-[#D1D5DB] leading-relaxed pl-8">
                        {c.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Applicants (Author Only) */}
        {activeModalTab === 'applicants' && isAuthor && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono uppercase text-[#8E97A4]">
                Expressed Collaboration Interests ({applicants.length})
              </h4>
              <span className="text-[11px] font-mono text-emerald-400">
                {post.teamSize} target
              </span>
            </div>

            {isLoadingApplicants ? (
              <div className="p-8 text-center text-xs font-mono text-[#8E97A4]">
                Loading applicants...
              </div>
            ) : applicants.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#0B0D10] border border-[#1A1F26] text-center text-xs font-mono text-[#8E97A4]">
                No students have expressed interest yet. Collaborations will appear here.
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {applicants.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Avatar
                        name={app.studentName}
                        seed={app.studentAvatarSeed}
                        bgColor={app.studentAvatarBgColor}
                        size="md"
                        className="shrink-0 mt-0.5"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white truncate">
                            {app.studentName}
                          </span>
                          <span className="text-[10px] font-mono text-[#8E97A4]">
                            {app.createdAt}
                          </span>
                        </div>
                        <p className="text-xs text-[#A7ADB5] truncate">
                          {app.studentCollege}
                        </p>
                        <p className="text-[11px] font-mono text-[#8E97A4] truncate">
                          {app.studentBranch}
                        </p>
                        {app.note && (
                          <div className="mt-2 p-2.5 rounded-lg bg-[#161B22] border border-[#262D38] text-xs text-[#E6EDF3] leading-relaxed italic">
                            "{app.note}"
                          </div>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        onClose();
                        if (onNavigateToMessages) {
                          onNavigateToMessages(app.studentId, app.studentName);
                        } else {
                          window.location.href = '/messages';
                        }
                      }}
                      className="text-xs font-mono shrink-0 self-end sm:self-auto"
                    >
                      <MessageCircle className="w-3.5 h-3.5 mr-1" /> Message
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
};
