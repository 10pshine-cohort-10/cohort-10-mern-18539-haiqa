import { apiRequest } from './client';

export async function fetchNotes(search = '', { sort = 'newest', period = 'all', color = 'all' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (sort !== 'newest') params.set('sort', sort);
  if (period !== 'all') params.set('period', period);
  if (color !== 'all') params.set('color', color);
  const query = params.toString();
  const data = await apiRequest(`/notes${query ? `?${query}` : ''}`);
  return data.notes;
}

export async function createNote(note) {
  const data = await apiRequest('/notes', { method: 'POST', body: note });
  return data.note;
}

export async function updateNote(id, changes) {
  const data = await apiRequest(`/notes/${id}`, { method: 'PUT', body: changes });
  return data.note;
}

export async function deleteNote(id) {
  await apiRequest(`/notes/${id}`, { method: 'DELETE' });
}

export async function fetchNote(id) {
  const data = await apiRequest(`/notes/${id}`);
  return data.note;
}

const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export function exportNotes() {
  return apiRequest('/notes/export', { asBlob: true });
}

export async function importNotes(file) {
  const title = file.name.replace(/\.docx$/i, '');
  const data = await apiRequest(`/notes/import?title=${encodeURIComponent(title)}`, {
    method: 'POST',
    file,
    fileType: DOCX_TYPE,
  });
  return data.imported;
}
