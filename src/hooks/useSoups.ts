import { useState, useEffect, useCallback } from 'react';
import { Soup, Difficulty } from '../../shared/types';

const API_BASE = import.meta.env.VITE_API_URL || '';

export interface SearchParams {
  keyword?: string;
  difficulty?: string;
  type?: string;
}

export interface PaginationResult {
  data: Soup[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function useSoups() {
  const [soups, setSoups] = useState<Soup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSoups = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/soups?pageSize=999`);
      if (!response.ok) {
        throw new Error('Failed to fetch soups');
      }
      const data = await response.json();
      setSoups(data.data || data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSoups();
  }, []);

  return { soups, loading, error, refetch: fetchSoups };
}

export function useSearchSoups() {
  const [result, setResult] = useState<PaginationResult>({
    data: [],
    total: 0,
    page: 1,
    pageSize: 12,
    totalPages: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (params: SearchParams, page = 1, pageSize = 12) => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams();
      if (params.keyword) query.set('keyword', params.keyword);
      if (params.difficulty && params.difficulty !== 'all') query.set('difficulty', params.difficulty);
      if (params.type && params.type !== 'all') query.set('type', params.type);
      query.set('page', page.toString());
      query.set('pageSize', pageSize.toString());

      const response = await fetch(`${API_BASE}/api/soups?${query}`);
      if (!response.ok) {
        throw new Error('Failed to fetch soups');
      }
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, search };
}

export function useSoup(id: number) {
  const [soup, setSoup] = useState<Soup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSoup = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE}/api/soups/${id}`);
        if (!response.ok) {
          throw new Error('Soup not found');
        }
        const data = await response.json();
        setSoup(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchSoup();
  }, [id]);

  return { soup, loading, error };
}

export function createSoup(soupData: Omit<Soup, 'id' | 'order' | 'createdAt'>) {
  return fetch(`${API_BASE}/api/soups`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(soupData),
  });
}

export function updateSoup(id: number, soupData: Partial<Soup>) {
  return fetch(`${API_BASE}/api/soups/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(soupData),
  });
}

export function deleteSoup(id: number) {
  return fetch(`${API_BASE}/api/soups/${id}`, {
    method: 'DELETE',
  });
}

export function reorderSoups(ids: number[]) {
  return fetch(`${API_BASE}/api/soups/reorder`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
  });
}

export function loginAdmin(password: string) {
  return fetch(`${API_BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
}

export function changePassword(currentPassword: string, newPassword: string) {
  return fetch(`${API_BASE}/api/admin/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export interface ImportSoup {
  title: string;
  soupFace: string;
  answer: string;
  difficulty: Difficulty;
  type: string;
  coverImage?: string;
}

export interface ImportResult {
  message: string;
  success: number;
  failed: number;
}

export function importSoups(soupsData: ImportSoup[]) {
  return fetch(`${API_BASE}/api/soups/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(soupsData),
  });
}

export function getDifficultyLabel(difficulty: Difficulty): string {
  const labels: Record<Difficulty, string> = {
    easy: '简单',
    medium: '中等',
    hard: '困难',
  };
  return labels[difficulty];
}

export function getDifficultyColor(difficulty: Difficulty): string {
  const colors: Record<Difficulty, string> = {
    easy: 'bg-green-500',
    medium: 'bg-amber-500',
    hard: 'bg-red-500',
  };
  return colors[difficulty];
}

export function getDefaultGradient(type: string): string {
  const gradients: Record<string, string> = {
    '恐怖': 'bg-gradient-to-br from-red-900/80 via-purple-900/80 to-black/80',
    '悬疑': 'bg-gradient-to-br from-blue-900/80 via-gray-900/80 to-black/80',
    '推理': 'bg-gradient-to-br from-indigo-900/80 via-purple-900/80 to-black/80',
    '温情': 'bg-gradient-to-br from-pink-900/80 via-orange-900/80 to-black/80',
    '搞笑': 'bg-gradient-to-br from-yellow-900/80 via-orange-900/80 to-black/80',
    '脑洞': 'bg-gradient-to-br from-cyan-900/80 via-purple-900/80 to-black/80',
  };
  return gradients[type] || 'bg-gradient-to-br from-purple-900/80 via-indigo-900/80 to-black/80';
}
