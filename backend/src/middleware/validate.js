import { NOTE_COLORS } from '../models/Note.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{6,18}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PROFILE_FIELDS = ['name', 'bio', 'phone', 'dateOfBirth'];

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sendErrors(res, errors) {
  return res.status(400).json({ success: false, message: 'Invalid input', errors });
}

export function validateRegister(req, res, next) {
  const { name, email, password } = req.body ?? {};
  const errors = [];

  if (!isText(name)) errors.push('Name is required');
  else if (name.trim().length > 50) errors.push('Name must be 50 characters or less');
  if (!isText(email) || email.trim().length > 254 || !EMAIL_PATTERN.test(email.trim())) {
    errors.push('A valid email is required');
  }
  if (typeof password !== 'string' || password.trim().length === 0 || password.length < 6) {
    errors.push('Password must be at least 6 characters');
  } else if (Buffer.byteLength(password, 'utf8') > 72) {
    errors.push('Password must be 72 bytes or less');
  }

  if (errors.length > 0) return sendErrors(res, errors);
  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body ?? {};
  const errors = [];

  if (!isText(email)) errors.push('Email is required');
  if (!isText(password)) errors.push('Password is required');

  if (errors.length > 0) return sendErrors(res, errors);
  next();
}

function checkDateOfBirth(value, errors) {
  if (value === '' || value === null) return;
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    errors.push('Date of birth must be a valid date (YYYY-MM-DD)');
    return;
  }
  const date = new Date(`${value}T00:00:00Z`);
  const isRealDate = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  if (!isRealDate) {
    errors.push('Date of birth must be a valid date (YYYY-MM-DD)');
  } else if (date > new Date() || date.getUTCFullYear() < 1900) {
    errors.push('Date of birth must be between 1900 and today');
  }
}

export function validateProfile(req, res, next) {
  const body = req.body ?? {};
  const errors = [];

  if (!PROFILE_FIELDS.some((field) => body[field] !== undefined)) {
    errors.push('Send at least one field to update');
  }
  if (body.name !== undefined) {
    if (!isText(body.name)) errors.push('Name cannot be empty');
    else if (body.name.trim().length > 50) errors.push('Name must be 50 characters or less');
  }
  if (body.bio !== undefined) {
    if (typeof body.bio !== 'string') errors.push('Bio must be text');
    else if (body.bio.trim().length > 160) errors.push('Bio must be 160 characters or less');
  }
  if (body.phone !== undefined) {
    if (typeof body.phone !== 'string') errors.push('Phone must be text');
    else if (body.phone.trim() && !PHONE_PATTERN.test(body.phone.trim())) {
      errors.push('Phone number is not valid');
    }
  }
  if (body.dateOfBirth !== undefined) checkDateOfBirth(body.dateOfBirth, errors);

  if (errors.length > 0) return sendErrors(res, errors);
  next();
}

export function validatePasswordChange(req, res, next) {
  const { currentPassword, newPassword } = req.body ?? {};
  const errors = [];

  if (!isText(currentPassword)) errors.push('Current password is required');
  if (typeof newPassword !== 'string' || newPassword.trim().length === 0 || newPassword.length < 6) {
    errors.push('New password must be at least 6 characters');
  } else if (Buffer.byteLength(newPassword, 'utf8') > 72) {
    errors.push('New password must be 72 bytes or less');
  } else if (newPassword === currentPassword) {
    errors.push('New password must be different from the current one');
  }

  if (errors.length > 0) return sendErrors(res, errors);
  next();
}

function checkNoteFields({ title, content, color, pinned }, errors) {
  if (title !== undefined) {
    if (!isText(title)) errors.push('Title cannot be empty');
    else if (title.trim().length > 200) errors.push('Title must be 200 characters or less');
  }
  if (content !== undefined) {
    if (typeof content !== 'string') errors.push('Content must be text');
    else if (content.length > 100000) errors.push('Content is too long');
  }
  if (color !== undefined && !NOTE_COLORS.includes(color)) {
    errors.push(`Color must be one of: ${NOTE_COLORS.join(', ')}`);
  }
  if (pinned !== undefined && typeof pinned !== 'boolean') errors.push('Pinned must be true or false');
}

export function validateNoteCreate(req, res, next) {
  const body = req.body ?? {};
  const errors = [];

  if (body.title === undefined) errors.push('Title is required');
  checkNoteFields(body, errors);

  if (errors.length > 0) return sendErrors(res, errors);
  next();
}

export function validateNoteUpdate(req, res, next) {
  const body = req.body ?? {};
  const errors = [];

  if (['title', 'content', 'color', 'pinned'].every((field) => body[field] === undefined)) {
    errors.push('Send a title, content, color or pinned value to update');
  }
  checkNoteFields(body, errors);

  if (errors.length > 0) return sendErrors(res, errors);
  next();
}

export const MAX_IMPORT_NOTES = 500;

export function validateImportFile(req, res, next) {
  const file = req.body;
  if (!Buffer.isBuffer(file) || file.length === 0) {
    return sendErrors(res, ['Send a Word (.docx) file to import']);
  }
  if (file.subarray(0, 2).toString() !== 'PK') {
    return sendErrors(res, ['Only Word (.docx) files can be imported']);
  }
  next();
}
