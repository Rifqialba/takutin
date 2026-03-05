// User types
export interface User {
  id: string;
  email: string;
  username: string;
  bio?: string | null;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfile extends User {
  followersCount?: number;
  followingCount?: number;
  storiesCount?: number;
}

// Story types
export interface Author {
  id: string;
  username: string;
  avatar_url?: string | null;
}

export interface Story {
  id: string;
  title: string;
  content: string;
  excerpt?: string | null;
  cover_image?: string | null;
  author_id: string;
  status: 'draft' | 'published';
  view_count: number;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  author: Author;
  likes_count?: number;
  comments_count?: number;
  liked?: boolean;
}

// Comment types
export interface Comment {
  id: string;
  content: string;
  story_id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  user: Author;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  username: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}