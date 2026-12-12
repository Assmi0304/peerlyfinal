import { postRepository, IPostRepository } from '../repositories/postRepository';
import { engagementRepository, IEngagementRepository } from '../repositories/engagementRepository';
import { 
  CollaborationPost, 
  CreatePostPayload, 
  UpdatePostPayload, 
  PostFilterOptions,
  PostCategory,
  PostUrgency,
  PostStatus,
  PostSortOption
} from '../types';

export interface AuthorIdentity {
  id: string;
  name: string;
  avatarSeed: string;
  avatarBgColor?: string;
  college: string;
  branch: string;
}

export class PostService {
  constructor(
    private repo: IPostRepository = postRepository,
    private engagementRepo: IEngagementRepository = engagementRepository
  ) {}

  private async simulateLatency(ms: number = 180): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  async getAllPosts(filters?: PostFilterOptions): Promise<CollaborationPost[]> {
    await this.simulateLatency();
    let posts = await this.repo.getAll();

    if (!filters) return posts;

    if (filters.tab === 'my-posts' && filters.authorId) {
      posts = posts.filter((p) => p.authorId === filters.authorId);
    } else if (filters.tab === 'bookmarked') {
      if (filters.authorId) {
        const bookmarkedIds = await this.engagementRepo.getBookmarkedPostIds(filters.authorId);
        posts = posts.filter((p) => bookmarkedIds.includes(p.id) || Boolean(p.isBookmarked));
      } else {
        posts = posts.filter((p) => Boolean(p.isBookmarked));
      }
    }

    if (filters.category && filters.category !== 'All') {
      const catLower = filters.category.toLowerCase();
      posts = posts.filter((p) => p.category.toLowerCase() === catLower);
    }

    if (filters.projectType && filters.projectType !== 'All') {
      const ptLower = filters.projectType.toLowerCase();
      posts = posts.filter((p) => p.projectType?.toLowerCase() === ptLower);
    }

    if (filters.urgency && filters.urgency !== 'All') {
      const uLower = filters.urgency.toLowerCase();
      posts = posts.filter((p) => p.urgency.toLowerCase() === uLower);
    }

    if (filters.availability && filters.availability !== 'All') {
      const availLower = filters.availability.toLowerCase();
      posts = posts.filter((p) => p.availability?.toLowerCase().includes(availLower));
    }

    if (filters.skill && filters.skill !== 'All') {
      const skillLower = filters.skill.toLowerCase();
      posts = posts.filter((p) => 
        p.requiredSkills.some((s) => s.toLowerCase() === skillLower)
      );
    }

    if (filters.role && filters.role !== 'All') {
      const roleLower = filters.role.toLowerCase();
      posts = posts.filter((p) => 
        p.requiredRoles.some((r) => r.toLowerCase() === roleLower) ||
        p.preferredRoles?.some((r) => r.toLowerCase() === roleLower)
      );
    }

    if (filters.status && filters.status !== 'All') {
      posts = posts.filter((p) => p.status === filters.status);
    }

    if (filters.query && filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      posts = posts.filter((p) => {
        return (
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.authorCollege.toLowerCase().includes(q) ||
          p.authorBranch.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.projectType && p.projectType.toLowerCase().includes(q)) ||
          p.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
          p.requiredRoles.some((r) => r.toLowerCase().includes(q))
        );
      });
    }

    // Deterministic Sorting
    if (filters.sortBy) {
      posts = this.sortPosts(posts, filters.sortBy, filters.query);
    }

    return posts;
  }

  private sortPosts(
    posts: CollaborationPost[], 
    sortBy: PostSortOption, 
    query?: string
  ): CollaborationPost[] {
    const list = [...posts];

    switch (sortBy) {
      case 'urgency': {
        const urgencyWeight: Record<string, number> = { High: 3, Normal: 2, Flexible: 1 };
        return list.sort((a, b) => {
          const diff = (urgencyWeight[b.urgency] || 1) - (urgencyWeight[a.urgency] || 1);
          if (diff !== 0) return diff;
          return (b.applicantsCount || 0) - (a.applicantsCount || 0);
        });
      }

      case 'engagement': {
        return list.sort((a, b) => {
          const scoreA = (a.likesCount || 0) * 2 + (a.applicantsCount || 0) * 3 + (a.commentsCount || 0) * 2 + (a.viewsCount || 0) * 0.1;
          const scoreB = (b.likesCount || 0) * 2 + (b.applicantsCount || 0) * 3 + (b.commentsCount || 0) * 2 + (b.viewsCount || 0) * 0.1;
          return scoreB - scoreA;
        });
      }

      case 'relevance': {
        if (!query || !query.trim()) {
          // If no specific text query, order by urgency and engagement
          return list.sort((a, b) => {
            const scoreA = (a.likesCount || 0) + (a.applicantsCount || 0) * 2;
            const scoreB = (b.likesCount || 0) + (b.applicantsCount || 0) * 2;
            return scoreB - scoreA;
          });
        }
        const q = query.trim().toLowerCase();
        return list.sort((a, b) => {
          let scoreA = 0;
          let scoreB = 0;
          if (a.title.toLowerCase().includes(q)) scoreA += 10;
          if (b.title.toLowerCase().includes(q)) scoreB += 10;
          if (a.requiredSkills.some((s) => s.toLowerCase().includes(q))) scoreA += 5;
          if (b.requiredSkills.some((s) => s.toLowerCase().includes(q))) scoreB += 5;
          if (a.requiredRoles.some((r) => r.toLowerCase().includes(q))) scoreA += 5;
          if (b.requiredRoles.some((r) => r.toLowerCase().includes(q))) scoreB += 5;
          return scoreB - scoreA;
        });
      }

      case 'newest':
      default:
        // Already default order from repository (or newest created)
        return list;
    }
  }

  async getPostById(id: string): Promise<CollaborationPost | null> {
    await this.simulateLatency(100);
    return this.repo.getById(id);
  }

  async getPostsByCategory(category: string): Promise<CollaborationPost[]> {
    await this.simulateLatency(120);
    return this.repo.getByCategory(category);
  }

  async getPostsByAuthor(authorId: string): Promise<CollaborationPost[]> {
    await this.simulateLatency(120);
    return this.repo.getByAuthorId(authorId);
  }

  async toggleBookmark(id: string): Promise<boolean> {
    return this.repo.toggleBookmark(id);
  }

  async createPost(
    payload: CreatePostPayload, 
    author: AuthorIdentity
  ): Promise<CollaborationPost> {
    await this.simulateLatency(250);

    // Business validation
    if (!payload.title || payload.title.trim().length < 5) {
      throw new Error('Title must be at least 5 characters long.');
    }
    if (!payload.description || payload.description.trim().length < 20) {
      throw new Error('Description must be at least 20 characters long.');
    }
    if (!payload.requiredSkills || payload.requiredSkills.length === 0) {
      throw new Error('At least one required skill must be specified.');
    }
    if (!payload.requiredRoles || payload.requiredRoles.length === 0) {
      throw new Error('At least one role must be specified.');
    }

    const postData: Omit<CollaborationPost, 'id' | 'createdAt' | 'applicantsCount'> = {
      authorId: author.id,
      authorName: author.name,
      authorAvatarSeed: author.avatarSeed,
      authorAvatarBgColor: author.avatarBgColor,
      authorCollege: author.college,
      authorBranch: author.branch,
      title: payload.title.trim(),
      description: payload.description.trim(),
      category: payload.category,
      collaborationType: `${payload.category} Collaboration`,
      projectType: payload.projectType || 'Interdisciplinary',
      requiredRoles: payload.requiredRoles,
      preferredRoles: payload.preferredRoles || [],
      requiredSkills: payload.requiredSkills,
      teamSize: payload.teamSize || '3-4 Students',
      urgency: payload.urgency || 'Normal',
      availability: payload.availability || '10-15 hrs/week',
      deadline: payload.deadline?.trim() || 'Flexible',
      status: 'Open',
      isBookmarked: false,
      viewsCount: 1,
    };

    return this.repo.create(postData);
  }

  async updatePost(
    id: string, 
    updates: UpdatePostPayload, 
    requestingUserId: string
  ): Promise<CollaborationPost> {
    await this.simulateLatency(250);

    const existing = await this.repo.getById(id);
    if (!existing) {
      throw new Error('Collaboration post not found.');
    }

    // Author verification
    if (existing.authorId !== requestingUserId) {
      throw new Error('Unauthorized: You can only edit posts you authored.');
    }

    if (updates.title && updates.title.trim().length < 5) {
      throw new Error('Title must be at least 5 characters long.');
    }
    if (updates.description && updates.description.trim().length < 20) {
      throw new Error('Description must be at least 20 characters long.');
    }

    const cleanedUpdates: Partial<CollaborationPost> = {
      ...updates,
      title: updates.title?.trim(),
      description: updates.description?.trim(),
      deadline: updates.deadline?.trim(),
    };

    const result = await this.repo.update(id, cleanedUpdates);
    if (!result) {
      throw new Error('Failed to update collaboration post.');
    }
    return result;
  }

  async deletePost(id: string, requestingUserId: string): Promise<boolean> {
    await this.simulateLatency(200);

    const existing = await this.repo.getById(id);
    if (!existing) {
      throw new Error('Collaboration post not found.');
    }

    // Author verification
    if (existing.authorId !== requestingUserId) {
      throw new Error('Unauthorized: You can only delete posts you authored.');
    }

    return this.repo.delete(id);
  }

  async applyToPost(
    postId: string, 
    _studentId: string, 
    _note?: string
  ): Promise<{ success: boolean; applicantsCount: number }> {
    await this.simulateLatency(250);
    const count = await this.repo.incrementApplicants(postId);
    return {
      success: true,
      applicantsCount: count,
    };
  }
}

export const postService = new PostService();
