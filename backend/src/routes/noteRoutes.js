import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { validateNoteCreate, validateNoteUpdate } from '../middleware/validate.js';
import {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
} from '../controllers/noteController.js';

const router = Router();

router.use(protect);

router.get('/', getNotes);
router.post('/', validateNoteCreate, createNote);
router.get('/:id', getNote);
router.put('/:id', validateNoteUpdate, updateNote);
router.delete('/:id', deleteNote);

export default router;
