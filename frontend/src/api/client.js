const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'leafnote_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// body is sent as JSON. file is sent as it is (for uploads), with fileType as its Content-Type.
// With asBlob the answer is returned as a Blob, for file downloads.
export async function apiRequest(path, { method = 'GET', body, file, fileType, asBlob = false } = {}) {
  const headers = { 'Content-Type': file ? fileType || file.type : 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: file ?? (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new Error('Could not reach the server. Is the backend running?');
  }

  if (asBlob && response.ok) return response.blob();

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.errors?.join('. ') || data.message || 'Something went wrong');
    error.status = response.status;
    throw error;
  }
  return data;
}
