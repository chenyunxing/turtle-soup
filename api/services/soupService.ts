import fs from 'fs';
import path from 'path';
import { Soup, CreateSoupRequest, UpdateSoupRequest, Difficulty } from '../../shared/types.js';

const DATA_FILE = path.join(process.cwd(), 'api', 'data', 'soups.json');

interface DataStore {
  soups: Soup[];
}

function readData(): DataStore {
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

function writeData(data: DataStore): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[，。！？、；：“”‘’（）【】《》<>]/g, '');
}

function isDuplicate(existingSoups: Soup[], newTitle: string, newSoupFace: string): { isDuplicate: boolean; existingId?: number; existingTitle?: string } {
  const normalizedNewTitle = normalizeText(newTitle);
  const normalizedNewSoupFace = normalizeText(newSoupFace);

  for (const soup of existingSoups) {
    const normalizedExistingTitle = normalizeText(soup.title);
    const normalizedExistingSoupFace = normalizeText(soup.soupFace);

    if (normalizedNewTitle === normalizedExistingTitle && normalizedNewSoupFace === normalizedExistingSoupFace) {
      return { isDuplicate: true, existingId: soup.id, existingTitle: soup.title };
    }

    const titleSimilarity = calculateSimilarity(normalizedNewTitle, normalizedExistingTitle);
    const soupFaceSimilarity = calculateSimilarity(normalizedNewSoupFace, normalizedExistingSoupFace);

    if (titleSimilarity > 0.8 && soupFaceSimilarity > 0.7) {
      return { isDuplicate: true, existingId: soup.id, existingTitle: soup.title };
    }
  }

  return { isDuplicate: false };
}

function calculateSimilarity(str1: string, str2: string): number {
  if (!str1 || !str2) return 0;
  if (str1 === str2) return 1;

  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  const longerLength = longer.length;
  if (longerLength === 0) return 1;

  const editDistance = levenshteinDistance(longer, shorter);
  return (longerLength - editDistance) / longerLength;
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= str1.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str2.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str1.length; i++) {
    for (let j = 1; j <= str2.length; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[str1.length][str2.length];
}

export interface SearchOptions {
  keyword?: string;
  difficulty?: string;
  type?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginationResult {
  data: Soup[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function getAllSoups(): Soup[] {
  const data = readData();
  return data.soups.sort((a, b) => a.order - b.order);
}

export function searchSoups(options: SearchOptions): PaginationResult {
  const data = readData();
  let filtered = data.soups.sort((a, b) => a.order - b.order);

  if (options.keyword) {
    const keyword = options.keyword.toLowerCase();
    filtered = filtered.filter(soup => 
      soup.title.toLowerCase().includes(keyword) ||
      soup.soupFace.toLowerCase().includes(keyword) ||
      soup.answer.toLowerCase().includes(keyword)
    );
  }

  if (options.difficulty && options.difficulty !== 'all') {
    filtered = filtered.filter(soup => soup.difficulty === options.difficulty);
  }

  if (options.type && options.type !== 'all') {
    filtered = filtered.filter(soup => soup.type === options.type);
  }

  const page = options.page || 1;
  const pageSize = options.pageSize || 12;
  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize);

  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const paginatedData = filtered.slice(start, end);

  return {
    data: paginatedData,
    total,
    page,
    pageSize,
    totalPages
  };
}

export function getSoupById(id: number): Soup | undefined {
  const data = readData();
  return data.soups.find(soup => soup.id === id);
}

export function createSoup(request: CreateSoupRequest): Soup | { error: string } {
  const data = readData();

  const duplicateCheck = isDuplicate(data.soups, request.title, request.soupFace);
  if (duplicateCheck.isDuplicate) {
    return { error: `检测到重复内容，已存在标题为「${duplicateCheck.existingTitle}」的海龟汤` };
  }

  const newId = Math.max(...data.soups.map(s => s.id), 0) + 1;
  const newOrder = data.soups.length + 1;
  
  const newSoup: Soup = {
    ...request,
    id: newId,
    order: newOrder,
    createdAt: new Date().toISOString()
  };
  
  data.soups.push(newSoup);
  writeData(data);
  
  return newSoup;
}

export function updateSoup(id: number, request: UpdateSoupRequest): Soup | undefined {
  const data = readData();
  const index = data.soups.findIndex(soup => soup.id === id);
  
  if (index === -1) {
    return undefined;
  }
  
  data.soups[index] = {
    ...data.soups[index],
    ...request
  };
  
  writeData(data);
  return data.soups[index];
}

export function deleteSoup(id: number): boolean {
  const data = readData();
  const initialLength = data.soups.length;
  
  data.soups = data.soups.filter(soup => soup.id !== id);
  
  data.soups.forEach((soup, index) => {
    soup.order = index + 1;
  });
  
  writeData(data);
  return data.soups.length !== initialLength;
}

export function reorderSoups(ids: number[]): Soup[] {
  const data = readData();
  
  const soupMap = new Map(data.soups.map(soup => [soup.id, soup]));
  
  const reorderedSoups = ids.map((id, index) => {
    const soup = soupMap.get(id);
    if (soup) {
      soup.order = index + 1;
    }
    return soup;
  }).filter(Boolean) as Soup[];
  
  data.soups = reorderedSoups;
  writeData(data);
  
  return reorderedSoups;
}

export interface ImportSoup {
  title: string;
  soupFace: string;
  answer: string;
  difficulty: Difficulty;
  type: string;
  coverImage?: string;
}

export interface ImportResultDetail {
  title: string;
  reason: string;
}

export function importSoups(soupsData: ImportSoup[]): { 
  success: number; 
  failed: number; 
  skipped: number; 
  newSoups: Soup[];
  successList: string[];
  failedList: ImportResultDetail[];
  skippedList: ImportResultDetail[];
} {
  const data = readData();
  let success = 0;
  let failed = 0;
  let skipped = 0;
  const newSoups: Soup[] = [];
  const successList: string[] = [];
  const failedList: ImportResultDetail[] = [];
  const skippedList: ImportResultDetail[] = [];

  for (const soupData of soupsData) {
    try {
      if (!soupData.title || !soupData.soupFace || !soupData.answer) {
        failed++;
        failedList.push({
          title: soupData.title || '(无标题)',
          reason: '缺少必要字段（标题、汤面、汤底）'
        });
        continue;
      }

      const duplicateCheck = isDuplicate(data.soups, soupData.title, soupData.soupFace);
      if (duplicateCheck.isDuplicate) {
        skipped++;
        skippedList.push({
          title: soupData.title,
          reason: `内容重复，已存在标题为「${duplicateCheck.existingTitle}」的海龟汤`
        });
        continue;
      }

      const newId = Math.max(...data.soups.map(s => s.id), 0) + 1;
      const newOrder = data.soups.length + 1;

      const newSoup: Soup = {
        ...soupData,
        id: newId,
        order: newOrder,
        coverImage: soupData.coverImage || '',
        createdAt: new Date().toISOString()
      };

      data.soups.push(newSoup);
      newSoups.push(newSoup);
      success++;
      successList.push(soupData.title);
    } catch (error) {
      failed++;
      failedList.push({
        title: soupData.title || '(无标题)',
        reason: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  writeData(data);

  return { success, failed, skipped, newSoups, successList, failedList, skippedList };
}
