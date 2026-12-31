import { apiRequest, saveToken, clearToken } from '../src/api/client';
import { fetchNotes, exportNotes, importNotes } from '../src/api/notes';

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

    expect(global.fetch.mock.calls[0][0]).toMatch(/\/notes\?search=milk\+%26\+eggs$/);
  });

  it('adds sort and filter options only when they are not the default', async () => {
    mockFetch(200, { notes: [] });

    await fetchNotes('', { sort: 'title', period: 'week', color: 'blue' });
    await fetchNotes('', { sort: 'newest', period: 'all' });

    expect(global.fetch.mock.calls[0][0]).toMatch(/\/notes\?sort=title&period=week&color=blue$/);
    expect(global.fetch.mock.calls[1][0]).toMatch(/\/notes$/);
  });

  it('uploads a Word file with its name as the title', async () => {
    mockFetch(201, { imported: 3 });
    const file = new File(['docx'], 'Meeting notes.docx');

    const imported = await importNotes(file);

    const [url, options] = global.fetch.mock.calls[0];
    expect(imported).toBe(3);
    expect(url).toMatch(/\/notes\/import\?title=Meeting%20notes$/);
    expect(options.body).toBe(file);
    expect(options.headers['Content-Type']).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
  });

  it('downloads the export as a file', async () => {
    const blob = new Blob(['docx']);
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, blob: () => Promise.resolve(blob) });

    await expect(exportNotes()).resolves.toBe(blob);
  });
});
