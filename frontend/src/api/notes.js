import { apiRequest } from './client';

export async function fetchNotes() {
  const data = await apiRequest('/notes');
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
