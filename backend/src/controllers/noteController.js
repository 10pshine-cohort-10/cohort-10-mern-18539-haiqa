import mongoose from 'mongoose';
import Note from '../models/Note.js';
import { sanitizeRichText, htmlToPlainText } from '../utils/sanitizeContent.js';
import { notesToDocx, docxToNotes, DOCX_MIME } from '../utils/wordDocs.js';
import { MAX_IMPORT_NOTES } from '../middleware/validate.js';

function notFound(res) {
  return res.status(404).json({ success: false, message: 'Note not found' });
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SORT_OPTIONS = {
  newest: { updatedAt: -1 },
  oldest: { updatedAt: 1 },
  title: { title: 1 },
};

const PERIOD_DAYS = { week: 7, month: 30 };

function buildNoteFilter(userId, { search, period }) {
  const filter = { user: userId };
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
    filter.$or = [{ title: pattern }, { contentText: pattern }];
  }
  if (Object.hasOwn(PERIOD_DAYS, period)) {
    filter.updatedAt = { $gte: new Date(Date.now() - PERIOD_DAYS[period] * 24 * 60 * 60 * 1000) };
  }
  return filter;
}

function pickNoteFields(body) {
  const fields = {};
  if (body.title !== undefined) fields.title = body.title.trim();
  if (body.content !== undefined) {
    fields.content = sanitizeRichText(body.content);
    fields.contentText = htmlToPlainText(fields.content);
  }
  return fields;
}

export async function getNotes(req, res, next) {
  try {
    const filter = buildNoteFilter(req.user._id, req.query);
    const sortKey = Object.hasOwn(SORT_OPTIONS, req.query.sort) ? req.query.sort : 'newest';
    const sort = SORT_OPTIONS[sortKey];
    const notes = await Note.find(filter).sort(sort).collation({ locale: 'en', strength: 2 });
    res.json({ success: true, notes });
  } catch (err) {
    next(err);
  }
}

export async function getNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return notFound(res);
    res.json({ success: true, note });
  } catch (err) {
    next(err);
  }
}

export async function createNote(req, res, next) {
  try {
    const note = await Note.create({ ...pickNoteFields(req.body), user: req.user._id });
    res.status(201).json({ success: true, note });
  } catch (err) {
    next(err);
  }
}

export async function updateNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      pickNoteFields(req.body),
      { returnDocument: 'after', runValidators: true },
    );
    if (!note) return notFound(res);
    res.json({ success: true, note });
  } catch (err) {
    next(err);
  }
}

export async function deleteNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) return notFound(res);
    res.json({ success: true, message: 'Note deleted' });
  } catch (err) {
    next(err);
  }
}

function sendWordFile(res, buffer, fileName) {
  res.set({
    'Content-Type': DOCX_MIME,
    'Content-Disposition': `attachment; filename="${fileName}"`,
  });
  res.send(buffer);
}

export async function exportNotes(req, res, next) {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ updatedAt: -1 });
    const buffer = await notesToDocx(notes);
    req.log.info({ userId: req.user.id, count: notes.length }, 'Notes exported to Word');
    sendWordFile(res, buffer, 'leafnote-notes.docx');
  } catch (err) {
    next(err);
  }
}

export async function exportNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return notFound(res);
    const buffer = await notesToDocx([note], note.title);
    req.log.info({ userId: req.user.id, noteId: note.id }, 'Note exported to Word');
    sendWordFile(res, buffer, 'leafnote-note.docx');
  } catch (err) {
    next(err);
  }
}

function importError(res, message) {
  return res.status(400).json({ success: false, message });
}

export async function importNotes(req, res, next) {
  let notes;
  try {
    const fileName = typeof req.query.title === 'string' ? req.query.title.trim().slice(0, 200) : '';
    notes = await docxToNotes(req.body, fileName || 'Imported note');
  } catch (err) {
    req.log.warn({ userId: req.user.id, err: err.message }, 'Word import could not be read');
    return importError(res, 'This file could not be read as a Word document');
  }

  try {
    if (notes.length === 0) return importError(res, 'This Word file has no text to import');
    if (notes.length > MAX_IMPORT_NOTES) {
      return importError(res, `You can import up to ${MAX_IMPORT_NOTES} notes at a time`);
    }
    const docs = notes.map((note) => ({ ...pickNoteFields(note), user: req.user._id }));
    if (docs.some((doc) => doc.content.length > 100000)) {
      return importError(res, 'A note in this file is too long');
    }
    const created = await Note.insertMany(docs);
    req.log.info({ userId: req.user.id, count: created.length }, 'Notes imported from Word');
    res.status(201).json({ success: true, imported: created.length });
  } catch (err) {
    next(err);
  }
}
