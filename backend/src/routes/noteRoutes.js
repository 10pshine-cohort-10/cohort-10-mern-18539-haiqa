import express, { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { validateNoteCreate, validateNoteUpdate, validateImportFile } from '../middleware/validate.js';
import { DOCX_MIME } from '../utils/wordDocs.js';
import {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  exportNotes,
  exportNote,
  importNotes,
} from '../controllers/noteController.js';

const router = Router();
const readWordFile = express.raw({ type: DOCX_MIME, limit: '5mb' });

router.use(protect);

router.get('/', getNotes);
router.get('/export', exportNotes);
router.post('/import', readWordFile, validateImportFile, importNotes);
router.post('/', validateNoteCreate, createNote);
router.get('/:id', getNote);
router.get('/:id/export', exportNote);
router.put('/:id', validateNoteUpdate, updateNote);
router.delete('/:id', deleteNote);

export default router;
