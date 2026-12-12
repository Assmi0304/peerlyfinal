import { 
  PostComment, 
  CollaborationInterest, 
  PostEngagementState, 
  StudentProfile 
} from '../types';
import { AuthorIdentity } from '../services/postService';
import { MOCK_COMMENTS } from '../data/mock/comments';
import { MOCK_POSTS } from '../data/mock/posts';

export interface IEngagementRepository {
  getLikesCount(postId: string): Promise<number>;
  isPostLiked(postId: string, studentId: string): Promise<boolean>;
  toggleLike(postId: string, studentId: string): Promise<{ isLiked: boolean; likesCount: number }>;
  
  isPostBookmarked(postId: string, studentId: string): Promise<boolean>;
  toggleBookmark(postId: string, studentId: string): Promise<boolean>;
  getBookmarkedPostIds(studentId: string): Promise<string[]>;

  hasExpressedInterest(postId: string, studentId: string): Promise<boolean>;
  expressInterest(
    postId: string, 
    student: StudentProfile, 
    note?: string
  ): Promise<{ success: boolean; interest: CollaborationInterest }>;
  getInterestsForPost(postId: string): Promise<CollaborationInterest[]>;
  getUserApplications(studentId: string): Promise<CollaborationInterest[]>;

  getComments(postId: string): Promise<PostComment[]>;
  addComment(postId: string, author: AuthorIdentity, content: string): Promise<PostComment>;
  deleteComment(commentId: string, studentId: string): Promise<boolean>;

  getEngagementState(postId: string, studentId?: string | null): Promise<PostEngagementState>;
  getBulkEngagementStates(postIds: string[], studentId?: string | null): Promise<Record<string, PostEngagementState>>;
}

const STORAGE_ENGAGEMENTS_KEY = 'peerly_post_engagements_v2';

interface StoredEngagementData {
  likes: Record<string, string[]>; // postId -> array of studentIds
  baseLikeCounts: Record<string, number>; // postId -> base count
  bookmarks: Record<string, string[]>; // studentId -> array of postIds
  interests: CollaborationInterest[];
  comments: PostComment[];
}

export class MockEngagementRepository implements IEngagementRepository {
  private data: StoredEngagementData;

  constructor() {
    this.data = this.loadInitialData();
  }

  private loadInitialData(): StoredEngagementData {
    try {
      const stored = sessionStorage.getItem(STORAGE_ENGAGEMENTS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as StoredEngagementData;
        if (parsed && typeof parsed.likes === 'object' && Array.isArray(parsed.comments)) {
          return parsed;
        }
      }
    } catch {
      // safe fallback
    }

    // Default base state from seed data
    const baseLikeCounts: Record<string, number> = {};
    MOCK_POSTS.forEach((p) => {
      baseLikeCounts[p.id] = p.likesCount || 10;
    });

    const initialBookmarks: Record<string, string[]> = {
      'student-1': ['post-2', 'post-5'],
      'student-current': ['post-2', 'post-5'],
    };

    const initialInterests: CollaborationInterest[] = [
      {
        id: 'interest-1',
        postId: 'post-1',
        studentId: 'student-7',
        studentName: 'Kabir Mehta',
        studentAvatarSeed: 'kabir',
        studentAvatarBgColor: '#241F35',
        studentCollege: 'PSIT Kanpur',
        studentBranch: 'Design • 3rd Year',
        note: 'Built design systems in Figma and React/Tailwind. Excited to lead the UI sprint.',
        createdAt: '1 day ago',
      },
      {
        id: 'interest-2',
        postId: 'post-1',
        studentId: 'student-2',
        studentName: 'Ananya Verma',
        studentAvatarSeed: 'ananya',
        studentAvatarBgColor: '#0F2B3C',
        studentCollege: 'PSIT Kanpur',
        studentBranch: 'IT • 3rd Year',
        note: 'Can assist on the frontend React integration and API wiring.',
        createdAt: '2 days ago',
      },
    ];

    return {
      likes: {},
      baseLikeCounts,
      bookmarks: initialBookmarks,
      interests: initialInterests,
      comments: [...MOCK_COMMENTS],
    };
  }

  private persist(): void {
    try {
      sessionStorage.setItem(STORAGE_ENGAGEMENTS_KEY, JSON.stringify(this.data));
    } catch {
      // storage quota or incognito fallback
    }
  }

  async getLikesCount(postId: string): Promise<number> {
    const base = this.data.baseLikeCounts[postId] ?? 0;
    const userLikes = this.data.likes[postId]?.length ?? 0;
    return base + userLikes;
  }

  async isPostLiked(postId: string, studentId: string): Promise<boolean> {
    if (!studentId) return false;
    const likedUsers = this.data.likes[postId] || [];
    return likedUsers.includes(studentId);
  }

  async toggleLike(postId: string, studentId: string): Promise<{ isLiked: boolean; likesCount: number }> {
    if (!this.data.likes[postId]) {
      this.data.likes[postId] = [];
    }
    const likedUsers = this.data.likes[postId];
    const index = likedUsers.indexOf(studentId);
    let isLiked: boolean;

    if (index === -1) {
      likedUsers.push(studentId);
      isLiked = true;
    } else {
      likedUsers.splice(index, 1);
      isLiked = false;
    }

    this.persist();
    const count = await this.getLikesCount(postId);
    return { isLiked, likesCount: count };
  }

  async isPostBookmarked(postId: string, studentId: string): Promise<boolean> {
    if (!studentId) return false;
    const bookmarks = this.data.bookmarks[studentId] || [];
    return bookmarks.includes(postId);
  }

  async toggleBookmark(postId: string, studentId: string): Promise<boolean> {
    if (!studentId) return false;
    if (!this.data.bookmarks[studentId]) {
      this.data.bookmarks[studentId] = [];
    }
    const bookmarks = this.data.bookmarks[studentId];
    const index = bookmarks.indexOf(postId);
    let isBookmarked: boolean;

    if (index === -1) {
      bookmarks.push(postId);
      isBookmarked = true;
    } else {
      bookmarks.splice(index, 1);
      isBookmarked = false;
    }

    this.persist();
    return isBookmarked;
  }

  async getBookmarkedPostIds(studentId: string): Promise<string[]> {
    if (!studentId) return [];
    return [...(this.data.bookmarks[studentId] || [])];
  }

  async hasExpressedInterest(postId: string, studentId: string): Promise<boolean> {
    if (!studentId) return false;
    return this.data.interests.some(
      (i) => i.postId === postId && i.studentId === studentId
    );
  }

  async expressInterest(
    postId: string, 
    student: StudentProfile, 
    note?: string
  ): Promise<{ success: boolean; interest: CollaborationInterest }> {
    const existing = this.data.interests.find(
      (i) => i.postId === postId && i.studentId === student.id
    );
    if (existing) {
      return { success: true, interest: existing };
    }

    const newInterest: CollaborationInterest = {
      id: `interest-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      postId,
      studentId: student.id,
      studentName: student.name,
      studentAvatarSeed: student.avatarSeed,
      studentAvatarBgColor: student.avatarBgColor,
      studentCollege: student.college,
      studentBranch: `${student.branch} • ${student.year}`,
      note: note?.trim() || undefined,
      createdAt: 'Just now',
    };

    this.data.interests.push(newInterest);
    this.persist();
    return { success: true, interest: newInterest };
  }

  async getInterestsForPost(postId: string): Promise<CollaborationInterest[]> {
    return this.data.interests
      .filter((i) => i.postId === postId)
      .map((i) => ({ ...i }));
  }

  async getUserApplications(studentId: string): Promise<CollaborationInterest[]> {
    if (!studentId) return [];
    return this.data.interests
      .filter((i) => i.studentId === studentId)
      .map((i) => ({ ...i }));
  }

  async getComments(postId: string): Promise<PostComment[]> {
    return this.data.comments
      .filter((c) => c.postId === postId)
      .map((c) => ({ ...c }));
  }

  async addComment(
    postId: string, 
    author: AuthorIdentity, 
    content: string
  ): Promise<PostComment> {
    const newComment: PostComment = {
      id: `comment-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      postId,
      authorId: author.id,
      authorName: author.name,
      authorAvatarSeed: author.avatarSeed,
      authorAvatarBgColor: author.avatarBgColor,
      authorCollege: author.college,
      authorBranch: author.branch,
      content: content.trim(),
      createdAt: 'Just now',
    };

    this.data.comments.unshift(newComment);
    this.persist();
    return { ...newComment };
  }

  async deleteComment(commentId: string, studentId: string): Promise<boolean> {
    const index = this.data.comments.findIndex(
      (c) => c.id === commentId && c.authorId === studentId
    );
    if (index !== -1) {
      this.data.comments.splice(index, 1);
      this.persist();
      return true;
    }
    return false;
  }

  async getEngagementState(
    postId: string, 
    studentId?: string | null
  ): Promise<PostEngagementState> {
    const likesCount = await this.getLikesCount(postId);
    const isLiked = studentId ? await this.isPostLiked(postId, studentId) : false;
    const isBookmarked = studentId ? await this.isPostBookmarked(postId, studentId) : false;
    const hasApplied = studentId ? await this.hasExpressedInterest(postId, studentId) : false;
    const commentsCount = this.data.comments.filter((c) => c.postId === postId).length;

    return {
      postId,
      likesCount,
      isLiked,
      isBookmarked,
      hasApplied,
      commentsCount,
    };
  }

  async getBulkEngagementStates(
    postIds: string[], 
    studentId?: string | null
  ): Promise<Record<string, PostEngagementState>> {
    const results: Record<string, PostEngagementState> = {};
    for (const id of postIds) {
      results[id] = await this.getEngagementState(id, studentId);
    }
    return results;
  }
}

export const engagementRepository = new MockEngagementRepository();
