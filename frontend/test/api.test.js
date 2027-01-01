import { apiRequest, saveToken, clearToken } from '../src/api/client';
import { fetchNotes } from '../src/api/notes';

function mockFetch(status, body) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

describe('API client', () => {
  afterEach(() => {
    clearToken();
    delete global.fetch;
  });

  it('sends the saved token in the Authorization header', async () => {
    mockFetch(200, { ok: true });
    saveToken('abc123');

    await apiRequest('/auth/me');

    const [, options] = global.fetch.mock.calls[0];
    expect(options.headers.Authorization).toBe('Bearer abc123');
  });

  it('turns validation errors into one readable message', async () => {
    mockFetch(400, { errors: ['Title is required', 'Content is too long'] });

    await expect(apiRequest('/notes', { method: 'POST', body: {} })).rejects.toThrow(
      'Title is required. Content is too long',
    );
  });

  it('gives a clear message when the server cannot be reached', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(apiRequest('/notes')).rejects.toThrow('Could not reach the server');
  });

  it('adds the search text to the notes URL', async () => {
    mockFetch(200, { notes: [] });

    await fetchNotes('  milk & eggs ');

    expect(global.fetch.mock.calls[0][0]).toMatch(/\/notes\?search=milk%20%26%20eggs$/);
  });
});
