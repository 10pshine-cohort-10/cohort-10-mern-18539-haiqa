const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function checkNoteFields({ title, content }, errors) {
  if (title !== undefined) {
    if (!isText(title)) errors.push('Title cannot be empty');
    else if (title.trim().length > 200) errors.push('Title must be 200 characters or less');
  }
  if (content !== undefined) {
    if (typeof content !== 'string') errors.push('Content must be text');
    else if (content.length > 100000) errors.push('Content is too long');
  }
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

  if (body.title === undefined && body.content === undefined) {
    errors.push('Send a title or content to update');
  }
  checkNoteFields(body, errors);

  if (errors.length > 0) return sendErrors(res, errors);
  next();
}
