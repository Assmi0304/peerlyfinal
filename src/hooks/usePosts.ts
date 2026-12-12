import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  CollaborationPost, 
  CreatePostPayload, 
  UpdatePostPayload,
  PostSortOption,
  PostEngagementState,
  PostComment,
  CollaborationInterest
} from '../types';
import { postService } from '../services/postService';
import { engagementService } from '../services/engagementService';
import { useCurrentStudent } from './useCurrentStudent';

export type PostTab = 'all' | 'my-posts' | 'bookmarked';

export interface UsePostsReturn {
  posts: CollaborationPost[];
  filteredPosts: CollaborationPost[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  // Filters & Discovery
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  selectedProjectType: string;
  setSelectedProjectType: (pt: string) => void;
  selectedUrgency: string;
  setSelectedUrgency: (urgency: string) => void;
  selectedSkill: string;
  setSelectedSkill: (skill: string) => void;
  selectedRole: string;
  setSelectedRole: (role: string) => void;
  selectedAvailability: string;
  setSelectedAvailability: (availability: string) => void;
  sortBy: PostSortOption;
  setSortBy: (sort: PostSortOption) => void;
  activeTab: PostTab;
  setActiveTab: (tab: PostTab) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  // Engagement States
  engagements: Record<string, PostEngagementState>;
  getEngagement: (postId: string) => PostEngagementState;
  // Stats
  counts: {
    total: number;
    myPosts: number;
    bookmarked: number;
  };
  // Mutations & Actions
  createPost: (payload: CreatePostPayload) => Promise<CollaborationPost>;
  updatePost: (id: string, updates: UpdatePostPayload) => Promise<CollaborationPost>;
  deletePost: (id: string) => Promise<boolean>;
  toggleLike: (id: string) => Promise<boolean>;
  toggleBookmark: (id: string) => Promise<boolean>;
  applyToPost: (id: string, note?: string) => Promise<{ success: boolean; applicantsCount: number }>;
  addComment: (id: string, content: string) => Promise<PostComment>;
  getPostComments: (id: string) => Promise<PostComment[]>;
  getPostInterests: (id: string) => Promise<CollaborationInterest[]>;
  refreshPosts: () => Promise<void>;
}

export function usePosts(): UsePostsReturn {
  const { currentStudent, studentId, authorIdentity } = useCurrentStudent();

  const [posts, setPosts] = useState<CollaborationPost[]>([]);
  const [engagements, setEngagements] = useState<Record<string, PostEngagementState>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Discovery & Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProjectType, setSelectedProjectType] = useState<string>('All');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('All');
  const [selectedSkill, setSelectedSkill] = useState<string>('All');
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('All');
  const [sortBy, setSortBy] = useState<PostSortOption>('newest');
  const [activeTab, setActiveTab] = useState<PostTab>('all');

  const fetchPostsAndEngagements = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const postData = await postService.getAllPosts();
      setPosts(postData);

      // Load user-specific engagement states
      const postIds = postData.map((p) => p.id);
      const engagementData = await engagementService.getBulkEngagementStates(postIds, studentId);
      setEngagements(engagementData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load collaboration posts.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchPostsAndEngagements();
  }, [fetchPostsAndEngagements]);

  // Dynamic filter reset
  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedProjectType('All');
    setSelectedUrgency('All');
    setSelectedSkill('All');
    setSelectedRole('All');
    setSelectedAvailability('All');
    setSortBy('newest');
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      selectedCategory !== 'All' ||
      selectedProjectType !== 'All' ||
      selectedUrgency !== 'All' ||
      selectedSkill !== 'All' ||
      selectedRole !== 'All' ||
      selectedAvailability !== 'All' ||
      sortBy !== 'newest'
    );
  }, [
    searchQuery, 
    selectedCategory, 
    selectedProjectType, 
    selectedUrgency, 
    selectedSkill, 
    selectedRole, 
    selectedAvailability,
    sortBy
  ]);

  const getEngagement = useCallback(
    (postId: string): PostEngagementState => {
      if (engagements[postId]) {
        return engagements[postId];
      }
      const post = posts.find((p) => p.id === postId);
      return {
        postId,
        likesCount: post?.likesCount || 0,
        isLiked: false,
        isBookmarked: false,
        hasApplied: false,
        commentsCount: post?.commentsCount || 0,
      };
    },
    [engagements, posts]
  );

  // Tab counts
  const counts = useMemo(() => {
    const total = posts.length;
    const myPosts = studentId ? posts.filter((p) => p.authorId === studentId).length : 0;
    const bookmarked = posts.filter((p) => {
      const state = engagements[p.id];
      return state ? state.isBookmarked : Boolean(p.isBookmarked);
    }).length;
    return { total, myPosts, bookmarked };
  }, [posts, studentId, engagements]);

  // Deterministic filtered view with multi-criteria sorting
  const filteredPosts = useMemo(() => {
    let result = posts.filter((post) => {
      // 1. Tab filter
      if (activeTab === 'my-posts') {
        if (!studentId || post.authorId !== studentId) {
          return false;
        }
      } else if (activeTab === 'bookmarked') {
        const state = engagements[post.id];
        const isSaved = state ? state.isBookmarked : Boolean(post.isBookmarked);
        if (!isSaved) {
          return false;
        }
      }

      // 2. Category / Collaboration Type
      if (selectedCategory !== 'All') {
        if (post.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      // 3. Project Type
      if (selectedProjectType !== 'All') {
        if (!post.projectType || post.projectType.toLowerCase() !== selectedProjectType.toLowerCase()) {
          return false;
        }
      }

      // 4. Urgency
      if (selectedUrgency !== 'All') {
        if (post.urgency.toLowerCase() !== selectedUrgency.toLowerCase()) {
          return false;
        }
      }

      // 5. Availability
      if (selectedAvailability !== 'All') {
        const target = selectedAvailability.toLowerCase();
        if (!post.availability || !post.availability.toLowerCase().includes(target)) {
          return false;
        }
      }

      // 6. Skill Required
      if (selectedSkill !== 'All') {
        const targetSkill = selectedSkill.toLowerCase();
        const hasSkill = post.requiredSkills.some((s) => s.toLowerCase() === targetSkill);
        if (!hasSkill) return false;
      }

      // 7. Role Needed
      if (selectedRole !== 'All') {
        const targetRole = selectedRole.toLowerCase();
        const hasRole = 
          post.requiredRoles.some((r) => r.toLowerCase() === targetRole) ||
          post.preferredRoles?.some((r) => r.toLowerCase() === targetRole);
        if (!hasRole) return false;
      }

      // 8. Keyword Search
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesTitle = post.title.toLowerCase().includes(q);
        const matchesDesc = post.description.toLowerCase().includes(q);
        const matchesAuthor = post.authorName.toLowerCase().includes(q);
        const matchesCollege = post.authorCollege.toLowerCase().includes(q);
        const matchesCategory = post.category.toLowerCase().includes(q);
        const matchesProjectType = post.projectType?.toLowerCase().includes(q) || false;
        const matchesSkills = post.requiredSkills.some((s) => s.toLowerCase().includes(q));
        const matchesRoles = post.requiredRoles.some((r) => r.toLowerCase().includes(q));

        if (
          !matchesTitle &&
          !matchesDesc &&
          !matchesAuthor &&
          !matchesCollege &&
          !matchesCategory &&
          !matchesProjectType &&
          !matchesSkills &&
          !matchesRoles
        ) {
          return false;
        }
      }

      return true;
    });

    // Deterministic Sorting
    result = [...result].sort((a, b) => {
      const stateA = engagements[a.id];
      const stateB = engagements[b.id];
      const likesA = stateA ? stateA.likesCount : (a.likesCount || 0);
      const likesB = stateB ? stateB.likesCount : (b.likesCount || 0);
      const commentsA = stateA ? stateA.commentsCount : (a.commentsCount || 0);
      const commentsB = stateB ? stateB.commentsCount : (b.commentsCount || 0);

      switch (sortBy) {
        case 'urgency': {
          const urgencyWeight: Record<string, number> = { High: 3, Normal: 2, Flexible: 1 };
          const weightDiff = (urgencyWeight[b.urgency] || 1) - (urgencyWeight[a.urgency] || 1);
          if (weightDiff !== 0) return weightDiff;
          return (b.applicantsCount || 0) - (a.applicantsCount || 0);
        }

        case 'engagement': {
          const scoreA = likesA * 2 + (a.applicantsCount || 0) * 3 + commentsA * 2 + (a.viewsCount || 0) * 0.1;
          const scoreB = likesB * 2 + (b.applicantsCount || 0) * 3 + commentsB * 2 + (b.viewsCount || 0) * 0.1;
          return scoreB - scoreA;
        }

        case 'relevance': {
          let scoreA = 0;
          let scoreB = 0;

          // Authenticated student skill overlap
          if (currentStudent?.skills) {
            const userSkills = currentStudent.skills.map((s) => s.toLowerCase());
            a.requiredSkills.forEach((s) => {
              if (userSkills.includes(s.toLowerCase())) scoreA += 4;
            });
            b.requiredSkills.forEach((s) => {
              if (userSkills.includes(s.toLowerCase())) scoreB += 4;
            });
          }

          // Authenticated student preferred roles match
          if (currentStudent?.preferredRoles) {
            const userRoles = currentStudent.preferredRoles.map((r) => r.toLowerCase());
            a.requiredRoles.forEach((r) => {
              if (userRoles.includes(r.toLowerCase())) scoreA += 5;
            });
            b.requiredRoles.forEach((r) => {
              if (userRoles.includes(r.toLowerCase())) scoreB += 5;
            });
          }

          // Search text query bonus
          if (searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();
            if (a.title.toLowerCase().includes(q)) scoreA += 8;
            if (b.title.toLowerCase().includes(q)) scoreB += 8;
          }

          // Baseline tie-breaker
          if (scoreB !== scoreA) {
            return scoreB - scoreA;
          }
          return likesB - likesA;
        }

        case 'newest':
        default:
          return 0; // maintain feed sequence
      }
    });

    return result;
  }, [
    posts,
    engagements,
    activeTab,
    studentId,
    currentStudent,
    selectedCategory,
    selectedProjectType,
    selectedUrgency,
    selectedAvailability,
    selectedSkill,
    selectedRole,
    searchQuery,
    sortBy,
  ]);

  // Mutations & Actions
  const createPost = useCallback(
    async (payload: CreatePostPayload): Promise<CollaborationPost> => {
      if (!authorIdentity) {
        throw new Error('You must be signed in to create a collaboration post.');
      }
      setIsMutating(true);
      try {
        const created = await postService.createPost(payload, authorIdentity);
        setPosts((prev) => [created, ...prev]);
        setEngagements((prev) => ({
          ...prev,
          [created.id]: {
            postId: created.id,
            likesCount: 0,
            isLiked: false,
            isBookmarked: false,
            hasApplied: false,
            commentsCount: 0,
          },
        }));
        return created;
      } finally {
        setIsMutating(false);
      }
    },
    [authorIdentity]
  );

  const updatePost = useCallback(
    async (id: string, updates: UpdatePostPayload): Promise<CollaborationPost> => {
      if (!studentId) {
        throw new Error('You must be signed in to edit a collaboration post.');
      }
      setIsMutating(true);
      try {
        const updated = await postService.updatePost(id, updates, studentId);
        setPosts((prev) => prev.map((p) => (p.id === id ? updated : p)));
        return updated;
      } finally {
        setIsMutating(false);
      }
    },
    [studentId]
  );

  const deletePost = useCallback(
    async (id: string): Promise<boolean> => {
      if (!studentId) {
        throw new Error('You must be signed in to delete a collaboration post.');
      }
      setIsMutating(true);
      try {
        const success = await postService.deletePost(id, studentId);
        if (success) {
          setPosts((prev) => prev.filter((p) => p.id !== id));
          setEngagements((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }
        return success;
      } finally {
        setIsMutating(false);
      }
    },
    [studentId]
  );

  const toggleLike = useCallback(
    async (id: string): Promise<boolean> => {
      if (!studentId) {
        throw new Error('You must be signed in to like posts.');
      }

      // Optimistic update
      const currentState = getEngagement(id);
      const nextLiked = !currentState.isLiked;
      const nextLikesCount = nextLiked ? currentState.likesCount + 1 : Math.max(0, currentState.likesCount - 1);

      setEngagements((prev) => ({
        ...prev,
        [id]: {
          ...currentState,
          isLiked: nextLiked,
          likesCount: nextLikesCount,
        },
      }));

      try {
        const result = await engagementService.toggleLike(id, studentId);
        setEngagements((prev) => ({
          ...prev,
          [id]: {
            ...currentState,
            isLiked: result.isLiked,
            likesCount: result.likesCount,
          },
        }));
        return result.isLiked;
      } catch (err) {
        // Rollback
        setEngagements((prev) => ({
          ...prev,
          [id]: currentState,
        }));
        throw err;
      }
    },
    [studentId, getEngagement]
  );

  const toggleBookmark = useCallback(
    async (id: string): Promise<boolean> => {
      if (!studentId) {
        throw new Error('You must be signed in to save posts.');
      }

      // Optimistic update
      const currentState = getEngagement(id);
      const nextBookmarked = !currentState.isBookmarked;

      setEngagements((prev) => ({
        ...prev,
        [id]: {
          ...currentState,
          isBookmarked: nextBookmarked,
        },
      }));

      try {
        const result = await engagementService.toggleBookmark(id, studentId);
        setEngagements((prev) => ({
          ...prev,
          [id]: {
            ...currentState,
            isBookmarked: result,
          },
        }));
        return result;
      } catch (err) {
        // Rollback
        setEngagements((prev) => ({
          ...prev,
          [id]: currentState,
        }));
        throw err;
      }
    },
    [studentId, getEngagement]
  );

  const applyToPost = useCallback(
    async (id: string, note?: string): Promise<{ success: boolean; applicantsCount: number }> => {
      if (!currentStudent || !studentId) {
        throw new Error('You must be signed in with a student profile to express interest.');
      }

      setIsMutating(true);
      try {
        const res = await engagementService.expressInterest(id, currentStudent, note);
        setPosts((prev) =>
          prev.map((p) =>
            p.id === id ? { ...p, applicantsCount: res.totalApplicants } : p
          )
        );
        setEngagements((prev) => ({
          ...prev,
          [id]: {
            ...getEngagement(id),
            hasApplied: true,
          },
        }));
        return {
          success: res.success,
          applicantsCount: res.totalApplicants,
        };
      } finally {
        setIsMutating(false);
      }
    },
    [currentStudent, studentId, getEngagement]
  );

  const addComment = useCallback(
    async (id: string, content: string): Promise<PostComment> => {
      if (!authorIdentity) {
        throw new Error('You must be signed in to comment.');
      }

      const newComment = await engagementService.addComment(id, authorIdentity, content);
      
      // Update comments count optimistically
      setEngagements((prev) => {
        const current = getEngagement(id);
        return {
          ...prev,
          [id]: {
            ...current,
            commentsCount: current.commentsCount + 1,
          },
        };
      });

      setPosts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, commentsCount: (p.commentsCount || 0) + 1 } : p
        )
      );

      return newComment;
    },
    [authorIdentity, getEngagement]
  );

  const getPostComments = useCallback(
    async (id: string): Promise<PostComment[]> => {
      return engagementService.getComments(id);
    },
    []
  );

  const getPostInterests = useCallback(
    async (id: string): Promise<CollaborationInterest[]> => {
      return engagementService.getInterestsForPost(id, studentId || '');
    },
    [studentId]
  );

  return {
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
    engagements,
    getEngagement,
    counts,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    toggleBookmark,
    applyToPost,
    addComment,
    getPostComments,
    getPostInterests,
    refreshPosts: fetchPostsAndEngagements,
  };
}
