import { apiRequest } from './client';

export async function fetchNotes(search = '') {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  const data = await apiRequest(`/notes${query}`);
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
