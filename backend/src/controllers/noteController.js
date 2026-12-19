import mongoose from 'mongoose';
import Note from '../models/Note.js';
import { sanitizeRichText, htmlToPlainText } from '../utils/sanitizeContent.js';

function notFound(res) {
  return res.status(404).json({ success: false, message: 'Note not found' });
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildNoteFilter(userId, search) {
  const filter = { user: userId };
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
    filter.$or = [{ title: pattern }, { contentText: pattern }];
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
    const filter = buildNoteFilter(req.user._id, req.query.search);
    const notes = await Note.find(filter).sort({ updatedAt: -1 });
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
