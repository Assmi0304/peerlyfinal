import { MOCK_POSTS } from '../data/mock/posts';
import { CollaborationPost } from '../types';
import { apiClient, isRemoteApiEnabled } from '../lib/api';

export interface IPostRepository {
  getAll(): Promise<CollaborationPost[]>;
  getById(id: string): Promise<CollaborationPost | null>;
  getByCategory(category: string): Promise<CollaborationPost[]>;
  getByAuthorId(authorId: string): Promise<CollaborationPost[]>;
  toggleBookmark(id: string): Promise<boolean>;
  create(post: Omit<CollaborationPost, 'id' | 'createdAt' | 'applicantsCount'>): Promise<CollaborationPost>;
  update(id: string, updates: Partial<CollaborationPost>): Promise<CollaborationPost | null>;
  delete(id: string): Promise<boolean>;
  incrementApplicants(id: string): Promise<number>;
}

const STORAGE_POSTS_KEY = 'peerly_collaboration_posts';

export class MockPostRepository implements IPostRepository {
  private posts: CollaborationPost[];

  constructor() {
    this.posts = this.loadInitialPosts();
  }

  private loadInitialPosts(): CollaborationPost[] {
    try {
      const stored = sessionStorage.getItem(STORAGE_POSTS_KEY);
      if (stored) {
        const parsed: CollaborationPost[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // safe fallback
    }
    return [...MOCK_POSTS];
  }

  private persist(): void {
    try {
      sessionStorage.setItem(STORAGE_POSTS_KEY, JSON.stringify(this.posts));
    } catch {
      // safe fallback if storage is blocked
    }
  }

  async getAll(): Promise<CollaborationPost[]> {
    return this.posts.map((p) => ({ ...p }));
  }

  async getById(id: string): Promise<CollaborationPost | null> {
    const post = this.posts.find((p) => p.id === id);
    return post ? { ...post } : null;
  }

  async getByCategory(category: string): Promise<CollaborationPost[]> {
    if (!category || category === 'All') return this.getAll();
    return this.posts
      .filter((p) => p.category.toLowerCase() === category.toLowerCase())
      .map((p) => ({ ...p }));
  }

  async getByAuthorId(authorId: string): Promise<CollaborationPost[]> {
    return this.posts
      .filter((p) => p.authorId === authorId)
      .map((p) => ({ ...p }));
  }

  async toggleBookmark(id: string): Promise<boolean> {
    const post = this.posts.find((p) => p.id === id);
    if (post) {
      post.isBookmarked = !post.isBookmarked;
      this.persist();
      return post.isBookmarked;
    }
    return false;
  }

  async create(postData: Omit<CollaborationPost, 'id' | 'createdAt' | 'applicantsCount'>): Promise<CollaborationPost> {
    const newPost: CollaborationPost = {
      ...postData,
      id: `post-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: 'Just now',
      applicantsCount: 0,
      viewsCount: 1,
      status: postData.status || 'Open',
    };
    this.posts.unshift(newPost);
    this.persist();
    return { ...newPost };
  }

  async update(id: string, updates: Partial<CollaborationPost>): Promise<CollaborationPost | null> {
    const index = this.posts.findIndex((p) => p.id === id);
    if (index === -1) {
      return null;
    }

    const updatedPost: CollaborationPost = {
      ...this.posts[index],
      ...updates,
      id, // protect ID
      authorId: this.posts[index].authorId, // protect author
      updatedAt: 'Just now',
    };

    this.posts[index] = updatedPost;
    this.persist();
    return { ...updatedPost };
  }

  async delete(id: string): Promise<boolean> {
    const prevLength = this.posts.length;
    this.posts = this.posts.filter((p) => p.id !== id);
    const deleted = this.posts.length < prevLength;
    if (deleted) {
      this.persist();
    }
    return deleted;
  }

  async incrementApplicants(id: string): Promise<number> {
    const post = this.posts.find((p) => p.id === id);
    if (post) {
      post.applicantsCount = (post.applicantsCount || 0) + 1;
      this.persist();
      return post.applicantsCount;
    }
    return 0;
  }
}

export class ApiPostRepository implements IPostRepository {
  async getAll(): Promise<CollaborationPost[]> {
    return apiClient.get<CollaborationPost[]>('/posts');
  }

  async getById(id: string): Promise<CollaborationPost | null> {
    return apiClient.get<CollaborationPost | null>(`/posts/${encodeURIComponent(id)}`);
  }

  async getByCategory(category: string): Promise<CollaborationPost[]> {
    return apiClient.get<CollaborationPost[]>('/posts', { query: { category } });
  }

  async getByAuthorId(authorId: string): Promise<CollaborationPost[]> {
    return apiClient.get<CollaborationPost[]>('/posts', { query: { authorId } });
  }

  async toggleBookmark(id: string): Promise<boolean> {
    const res = await apiClient.post<{ isBookmarked: boolean }>(`/posts/${encodeURIComponent(id)}/bookmark`);
    return res.isBookmarked;
  }

  async create(post: Omit<CollaborationPost, 'id' | 'createdAt' | 'applicantsCount'>): Promise<CollaborationPost> {
    return apiClient.post<CollaborationPost>('/posts', post);
  }

  async update(id: string, updates: Partial<CollaborationPost>): Promise<CollaborationPost | null> {
    return apiClient.patch<CollaborationPost | null>(`/posts/${encodeURIComponent(id)}`, updates);
  }

  async delete(id: string): Promise<boolean> {
    const res = await apiClient.delete<{ deleted: boolean }>(`/posts/${encodeURIComponent(id)}`);
    return res.deleted;
  }

  async incrementApplicants(id: string): Promise<number> {
    const res = await apiClient.post<{ applicantsCount: number }>(`/posts/${encodeURIComponent(id)}/applicants`);
    return res.applicantsCount;
  }
}

export const postRepository: IPostRepository = isRemoteApiEnabled()
  ? new ApiPostRepository()
  : new MockPostRepository();
