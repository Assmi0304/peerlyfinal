import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Sparkles, 
  FolderSearch, 
  Bookmark, 
  UserCheck, 
  Compass
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { usePosts } from '../hooks/usePosts';
import { useCurrentStudent } from '../hooks/useCurrentStudent';
import { PostCard } from '../components/posts/PostCard';
import { PostFilterBar } from '../components/posts/PostFilterBar';
import { CreateEditPostModal } from '../components/posts/CreateEditPostModal';
import { PostDetailModal } from '../components/posts/PostDetailModal';
import { DeletePostDialog } from '../components/posts/DeletePostDialog';
import { AppRoute, CollaborationPost, CreatePostPayload, UpdatePostPayload } from '../types';

interface PostsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function PostsPage({ onNavigate }: PostsPageProps) {
  const { toast } = useToast();
  const { studentId, isAuthenticated } = useCurrentStudent();

  const {
    posts,
    filteredPosts,
    isLoading,
    isMutating,
    error,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedProjectType,
    setSelectedProjectType,
    selectedUrgency,
    setSelectedUrgency,
    selectedSkill,
    setSelectedSkill,
    selectedRole,
    setSelectedRole,
    selectedAvailability,
    setSelectedAvailability,
    sortBy,
    setSortBy,
    activeTab,
    setActiveTab,
    clearFilters,
    hasActiveFilters,
    counts,
    engagements,
    getEngagement,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    toggleBookmark,
    applyToPost,
    addComment,
    getPostComments,
    getPostInterests,
    refreshPosts,
  } = usePosts();

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [postToEdit, setPostToEdit] = useState<CollaborationPost | null>(null);
  const [postToView, setPostToView] = useState<CollaborationPost | null>(null);
  const [initialModalTab, setInitialModalTab] = useState<'overview' | 'comments' | 'applicants'>('overview');
  const [postToDelete, setPostToDelete] = useState<CollaborationPost | null>(null);

  // Local tracking of applied posts for instant UI feedback
  const [appliedPostIds, setAppliedPostIds] = useState<Set<string>>(() => new Set());

  // Check URL query parameters for deep linking (e.g., ?id=post-1)
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const linkedPostId = urlParams.get('id');
      if (linkedPostId && posts.length > 0) {
        const found = posts.find((p) => p.id === linkedPostId);
        if (found) {
          setPostToView(found);
          setInitialModalTab('overview');
        }
      }
    } catch {
      // Ignore if URL query reading fails
    }
  }, [posts]);

  const handleOpenCreate = () => {
    if (!isAuthenticated) {
      toast.info('Sign in Required', 'Please sign in to publish a collaboration opening.');
      onNavigate('/login');
      return;
    }
    setPostToEdit(null);
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (post: CollaborationPost) => {
    setPostToEdit(post);
    setIsCreateOpen(true);
  };

  const handleToggleBookmark = async (postId: string) => {
    try {
      const isBookmarked = await toggleBookmark(postId);
      toast.info(isBookmarked ? 'Post Bookmarked' : 'Bookmark Removed');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Please sign in to save posts';
      toast.error('Bookmark Failed', msg);
    }
  };

  const handleToggleLike = async (postId: string) => {
    try {
      await toggleLike(postId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Please sign in to like posts';
      toast.error('Like Failed', msg);
    }
  };

  const handleExpressInterest = async (post: CollaborationPost) => {
    if (!isAuthenticated) {
      toast.info('Sign in Required', 'Please sign in to express interest in collaboration opportunities.');
      onNavigate('/login');
      return;
    }
    setInitialModalTab('overview');
    setPostToView(post);
  };

  const handleModalApply = async (postId: string, note?: string) => {
    try {
      await applyToPost(postId, note);
      setAppliedPostIds((prev) => new Set([...prev, postId]));
      toast.success(
        'Interest Expressed', 
        'Your application has been submitted to the post author.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to express interest.';
      toast.error('Application Error', msg);
      throw err;
    }
  };

  const handleFormSubmit = async (data: CreatePostPayload | UpdatePostPayload) => {
    if (postToEdit) {
      await updatePost(postToEdit.id, data as UpdatePostPayload);
      toast.success('Post Updated', 'Your changes have been saved.');
    } else {
      await createPost(data as CreatePostPayload);
      toast.success('Opportunity Published', 'Your collaboration opening is live on campus.');
    }
  };

  const handleConfirmDelete = async (postId: string) => {
    try {
      await deletePost(postId);
      toast.success('Post Deleted', 'The collaboration requirement has been removed.');
      if (postToView?.id === postId) {
        setPostToView(null);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete post.';
      toast.error('Deletion Error', msg);
    }
  };

  const handleViewPostDetails = (
    post: CollaborationPost, 
    initialTab: 'overview' | 'comments' | 'applicants' = 'overview'
  ) => {
    setInitialModalTab(initialTab);
    setPostToView(post);
  };

  return (
    <div className="py-8 sm:py-12 bg-[#000000] text-white min-h-screen" id="posts-page">
      <Container>
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#1A1F26]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#2563FF]/10 text-[#38BDF8] text-xs font-mono border border-[#2563FF]/20 flex items-center gap-1.5">
                <Compass className="w-3 h-3 text-[#38BDF8]" /> PHASE 9 • DISCOVERY & ENGAGEMENT
              </span>
              <span className="text-xs font-mono text-[#8E97A4]">
                {counts.total} ACTIVE OPPORTUNITIES
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Campus Collaboration Feed
            </h1>
            <p className="text-sm sm:text-base text-[#A7ADB5] mt-1.5 max-w-2xl leading-relaxed">
              Discover active campus hackathon teams, startups, research groups, and open-source projects. Filter by skills and availability, like, discuss, or express interest directly.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button
              variant="primary"
              size="md"
              icon={<Plus className="w-4 h-4" />}
              onClick={handleOpenCreate}
              className="text-xs font-mono"
            >
              Post Opportunity
            </Button>
          </div>
        </div>

        {/* Enhanced Discovery & Filter Bar */}
        <div className="py-6">
          <PostFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedProjectType={selectedProjectType}
            onProjectTypeChange={setSelectedProjectType}
            selectedUrgency={selectedUrgency}
            onUrgencyChange={setSelectedUrgency}
            selectedSkill={selectedSkill}
            onSkillChange={setSelectedSkill}
            selectedRole={selectedRole}
            onRoleChange={setSelectedRole}
            selectedAvailability={selectedAvailability}
            onAvailabilityChange={setSelectedAvailability}
            sortBy={sortBy}
            onSortChange={setSortBy}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            counts={counts}
            isAuthenticated={isAuthenticated}
          />
        </div>

        {/* Posts Content Grid */}
        <div className="pt-2 pb-12">
          {isLoading ? (
            <LoadingState message="Loading collaboration opportunities..." size="md" />
          ) : error ? (
            <ErrorState
              title="Unable to load collaboration feed"
              message={error}
              onRetry={refreshPosts}
            />
          ) : filteredPosts.length === 0 ? (
            activeTab === 'my-posts' ? (
              <EmptyState
                icon={<UserCheck className="w-6 h-6 text-[#2563FF]" />}
                title="You haven't posted any opportunities yet"
                description="Publish an opening to find engineers, designers, or co-founders for your hackathon team or college project."
                actionLabel="Post Your First Opportunity"
                onAction={handleOpenCreate}
              />
            ) : activeTab === 'bookmarked' ? (
              <EmptyState
                icon={<Bookmark className="w-6 h-6 text-[#2563FF]" />}
                title="No saved collaboration posts"
                description="Bookmark posts to revisit requirements, compare team openings, or prepare an application later."
                actionLabel="Explore All Posts"
                onAction={() => setActiveTab('all')}
              />
            ) : hasActiveFilters ? (
              <EmptyState
                icon={<FolderSearch className="w-6 h-6 text-[#2563FF]" />}
                title="No matching collaboration posts"
                description="We couldn't find any opportunities matching your selected search or filter criteria."
                actionLabel="Clear Filters"
                onAction={clearFilters}
              />
            ) : (
              <EmptyState
                icon={<FolderSearch className="w-6 h-6 text-[#2563FF]" />}
                title="No collaboration posts available"
                description="Be the first student to publish an opening on campus!"
                actionLabel="Publish Opportunity"
                onAction={handleOpenCreate}
              />
            )
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredPosts.map((post) => {
                const engagement = getEngagement(post.id);
                const isApplied = engagement.hasApplied || appliedPostIds.has(post.id);

                return (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentStudentId={studentId}
                    isApplied={isApplied}
                    isLiked={engagement.isLiked}
                    likesCount={engagement.likesCount}
                    commentsCount={engagement.commentsCount}
                    isBookmarked={engagement.isBookmarked}
                    onExpressInterest={handleExpressInterest}
                    onToggleBookmark={handleToggleBookmark}
                    onToggleLike={handleToggleLike}
                    onAddComment={addComment}
                    onEditPost={handleOpenEdit}
                    onDeletePost={(p) => setPostToDelete(p)}
                    onViewDetails={handleViewPostDetails}
                  />
                );
              })}
            </div>
          )}
        </div>
      </Container>

      {/* Create / Edit Modal */}
      <CreateEditPostModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setPostToEdit(null);
        }}
        postToEdit={postToEdit}
        onSubmit={handleFormSubmit}
        isSubmitting={isMutating}
      />

      {/* Post Detail, Engagement & Discussion Modal */}
      {postToView && (
        <PostDetailModal
          isOpen={Boolean(postToView)}
          onClose={() => setPostToView(null)}
          post={postToView}
          currentStudentId={studentId}
          initialTab={initialModalTab}
          isApplied={getEngagement(postToView.id).hasApplied || appliedPostIds.has(postToView.id)}
          isLiked={getEngagement(postToView.id).isLiked}
          isBookmarked={getEngagement(postToView.id).isBookmarked}
          likesCount={getEngagement(postToView.id).likesCount}
          commentsCount={getEngagement(postToView.id).commentsCount}
          onApply={handleModalApply}
          onToggleBookmark={handleToggleBookmark}
          onToggleLike={handleToggleLike}
          onAddComment={addComment}
          onGetComments={getPostComments}
          onGetInterests={getPostInterests}
          onEdit={handleOpenEdit}
          onNavigateToMessages={() => onNavigate('/messages')}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeletePostDialog
        isOpen={Boolean(postToDelete)}
        onClose={() => setPostToDelete(null)}
        post={postToDelete}
        onConfirmDelete={handleConfirmDelete}
        isDeleting={isMutating}
      />
    </div>
  );
}
