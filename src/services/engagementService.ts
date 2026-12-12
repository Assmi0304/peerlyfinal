import { 
  engagementRepository, 
  IEngagementRepository 
} from '../repositories/engagementRepository';
import { 
  postRepository, 
  IPostRepository 
} from '../repositories/postRepository';
import { 
  PostComment, 
  CollaborationInterest, 
  PostEngagementState, 
  StudentProfile 
} from '../types';
import { AuthorIdentity } from './postService';

export class EngagementService {
  constructor(
    private engagementRepo: IEngagementRepository = engagementRepository,
    private postRepo: IPostRepository = postRepository
  ) {}

  private async simulateLatency(ms: number = 150): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  async toggleLike(
    postId: string, 
    studentId: string
  ): Promise<{ isLiked: boolean; likesCount: number }> {
    if (!studentId) {
      throw new Error('You must be signed in to like collaboration posts.');
    }
    await this.simulateLatency(100);
    const result = await this.engagementRepo.toggleLike(postId, studentId);
    
    // Synchronize likesCount on post in postRepository if present
    const post = await this.postRepo.getById(postId);
    if (post) {
      await this.postRepo.update(postId, { likesCount: result.likesCount });
    }
    
    return result;
  }

  async toggleBookmark(
    postId: string, 
    studentId: string
  ): Promise<boolean> {
    if (!studentId) {
      throw new Error('You must be signed in to save collaboration posts.');
    }
    await this.simulateLatency(100);
    return this.engagementRepo.toggleBookmark(postId, studentId);
  }

  async getBookmarkedPostIds(studentId: string): Promise<string[]> {
    if (!studentId) return [];
    return this.engagementRepo.getBookmarkedPostIds(studentId);
  }

  async expressInterest(
    postId: string,
    student: StudentProfile,
    note?: string
  ): Promise<{ success: boolean; interest: CollaborationInterest; totalApplicants: number }> {
    if (!student || !student.id) {
      throw new Error('You must be signed in with a student profile to express interest.');
    }

    const post = await this.postRepo.getById(postId);
    if (!post) {
      throw new Error('Collaboration post not found.');
    }

    if (post.authorId === student.id) {
      throw new Error('You cannot apply to a collaboration post you authored.');
    }

    if (post.status !== 'Open') {
      throw new Error('This collaboration post is no longer accepting applications.');
    }

    const alreadyApplied = await this.engagementRepo.hasExpressedInterest(postId, student.id);
    if (alreadyApplied) {
      throw new Error('You have already expressed interest in this collaboration.');
    }

    await this.simulateLatency(200);

    const { interest } = await this.engagementRepo.expressInterest(postId, student, note);
    const totalApplicants = await this.postRepo.incrementApplicants(postId);

    return {
      success: true,
      interest,
      totalApplicants,
    };
  }

  async getInterestsForPost(
    postId: string, 
    requestingStudentId: string
  ): Promise<CollaborationInterest[]> {
    const post = await this.postRepo.getById(postId);
    if (!post) {
      throw new Error('Post not found.');
    }
    // Only post author or active applicant can view specific applicants list
    if (post.authorId !== requestingStudentId) {
      // Return only the applicant's own record if they applied
      const all = await this.engagementRepo.getInterestsForPost(postId);
      return all.filter((i) => i.studentId === requestingStudentId);
    }
    return this.engagementRepo.getInterestsForPost(postId);
  }

  async getComments(postId: string): Promise<PostComment[]> {
    await this.simulateLatency(80);
    return this.engagementRepo.getComments(postId);
  }

  async addComment(
    postId: string,
    author: AuthorIdentity,
    content: string
  ): Promise<PostComment> {
    if (!author || !author.id) {
      throw new Error('You must be signed in to comment on collaboration posts.');
    }

    const trimmed = content.trim();
    if (!trimmed || trimmed.length < 2) {
      throw new Error('Comment must contain at least 2 characters.');
    }
    if (trimmed.length > 1000) {
      throw new Error('Comment cannot exceed 1000 characters.');
    }

    await this.simulateLatency(180);
    const newComment = await this.engagementRepo.addComment(postId, author, trimmed);

    // Sync count on post
    const comments = await this.engagementRepo.getComments(postId);
    await this.postRepo.update(postId, { commentsCount: comments.length });

    return newComment;
  }

  async deleteComment(
    commentId: string, 
    studentId: string, 
    postId: string
  ): Promise<boolean> {
    if (!studentId) return false;
    const deleted = await this.engagementRepo.deleteComment(commentId, studentId);
    if (deleted) {
      const comments = await this.engagementRepo.getComments(postId);
      await this.postRepo.update(postId, { commentsCount: comments.length });
    }
    return deleted;
  }

  async getEngagementState(
    postId: string, 
    studentId?: string | null
  ): Promise<PostEngagementState> {
    return this.engagementRepo.getEngagementState(postId, studentId);
  }

  async getBulkEngagementStates(
    postIds: string[], 
    studentId?: string | null
  ): Promise<Record<string, PostEngagementState>> {
    return this.engagementRepo.getBulkEngagementStates(postIds, studentId);
  }
}

export const engagementService = new EngagementService();
