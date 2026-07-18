export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Soup {
  id: number;
  title: string;
  soupFace: string;
  answer: string;
  difficulty: Difficulty;
  type: string;
  coverImage: string;
  order: number;
  createdAt: string;
}

export interface CreateSoupRequest {
  title: string;
  soupFace: string;
  answer: string;
  difficulty: Difficulty;
  type: string;
  coverImage: string;
}

export interface UpdateSoupRequest {
  title?: string;
  soupFace?: string;
  answer?: string;
  difficulty?: Difficulty;
  type?: string;
  coverImage?: string;
}

export interface ReorderRequest {
  ids: number[];
}

export interface LoginRequest {
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
}
