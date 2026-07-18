import express from 'express';
import {
  getAllSoups,
  getSoupById,
  createSoup,
  updateSoup,
  deleteSoup,
  reorderSoups,
  searchSoups,
  importSoups
} from '../services/soupService.js';
import { CreateSoupRequest, UpdateSoupRequest, ReorderRequest } from '../../shared/types.js';

const router = express.Router();

router.get('/', (req, res) => {
  const keyword = req.query.keyword as string;
  const difficulty = req.query.difficulty as string;
  const type = req.query.type as string;
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 12;

  const result = searchSoups({
    keyword,
    difficulty,
    type,
    page,
    pageSize
  });

  res.json(result);
});

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const soup = getSoupById(id);
  
  if (!soup) {
    res.status(404).json({ message: 'Soup not found' });
    return;
  }
  
  res.json(soup);
});

router.post('/', (req, res) => {
  const request: CreateSoupRequest = req.body;
  
  if (!request.title || !request.soupFace || !request.answer) {
    res.status(400).json({ message: 'Missing required fields' });
    return;
  }
  
  const newSoup = createSoup(request);
  
  if ('error' in newSoup) {
    res.status(409).json({ message: newSoup.error });
    return;
  }
  
  res.status(201).json(newSoup);
});

router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const request: UpdateSoupRequest = req.body;
  
  const updatedSoup = updateSoup(id, request);
  
  if (!updatedSoup) {
    res.status(404).json({ message: 'Soup not found' });
    return;
  }
  
  res.json(updatedSoup);
});

router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const success = deleteSoup(id);
  
  if (!success) {
    res.status(404).json({ message: 'Soup not found' });
    return;
  }
  
  res.json({ message: 'Soup deleted successfully' });
});

router.post('/reorder', (req, res) => {
  const request: ReorderRequest = req.body;
  
  if (!request.ids || !Array.isArray(request.ids)) {
    res.status(400).json({ message: 'Invalid request' });
    return;
  }
  
  const reorderedSoups = reorderSoups(request.ids);
  res.json(reorderedSoups);
});

router.post('/import', (req, res) => {
  const soupsData = req.body;
  
  if (!Array.isArray(soupsData)) {
    res.status(400).json({ message: 'Invalid request body' });
    return;
  }
  
  const result = importSoups(soupsData);
  res.json({
    message: `导入完成：成功 ${result.success} 条，失败 ${result.failed} 条，跳过重复 ${result.skipped} 条`,
    success: result.success,
    failed: result.failed,
    skipped: result.skipped,
    successList: result.successList,
    failedList: result.failedList,
    skippedList: result.skippedList
  });
});

export default router;
