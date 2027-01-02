import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Notes from '../src/pages/Notes';
import { fetchNotes, deleteNote, updateNote } from '../src/api/notes';
import { renderWithAuth } from './renderWithAuth';

jest.mock('../src/api/notes', () => ({
  fetchNotes: jest.fn(),
  deleteNote: jest.fn(),
  updateNote: jest.fn(),
  exportNotes: jest.fn(),
  importNotes: jest.fn(),
}));

const notes = [
  { _id: '1', title: 'Shopping list', content: '<p>Milk</p>', updatedAt: '2026-11-25T10:00:00.000Z' },
  { _id: '2', title: 'Ideas', content: '<p>Garden</p>', updatedAt: '2026-11-24T10:00:00.000Z' },
];

describe('Notes page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads and shows the user notes as cards', async () => {
    fetchNotes.mockResolvedValue(notes);
    renderWithAuth(<Notes />, { path: '/notes' });

    expect(await screen.findByRole('heading', { name: 'Shopping list' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ideas' })).toBeInTheDocument();
    expect(fetchNotes).toHaveBeenCalledWith('', { sort: 'newest', period: 'all', color: 'all' });
  });

  it('shows a friendly message when there are no notes', async () => {
    fetchNotes.mockResolvedValue([]);
    renderWithAuth(<Notes />, { path: '/notes' });

    expect(await screen.findByText(/No notes yet/)).toBeInTheDocument();
  });

  it('searches with what the user types', async () => {
    const user = userEvent.setup();
    fetchNotes.mockResolvedValue(notes);
    renderWithAuth(<Notes />, { path: '/notes' });
    await screen.findByRole('heading', { name: 'Shopping list' });

    await user.type(screen.getByRole('searchbox', { name: 'Search notes' }), 'milk');

    await waitFor(() => expect(fetchNotes).toHaveBeenLastCalledWith('milk', { sort: 'newest', period: 'all', color: 'all' }));
  });

  it('removes a note after it is deleted', async () => {
    const user = userEvent.setup();
    fetchNotes.mockResolvedValueOnce(notes).mockResolvedValue([notes[0]]);
    deleteNote.mockResolvedValue();
    renderWithAuth(<Notes />, { path: '/notes' });
    await screen.findByRole('heading', { name: 'Ideas' });

    await user.click(screen.getByRole('button', { name: 'Delete Ideas' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));

    expect(deleteNote).toHaveBeenCalledWith('2');
    await waitFor(() => expect(fetchNotes).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByText('Loading notes...')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Shopping list' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Ideas' })).not.toBeInTheDocument();
  });

  it('shows an error when notes cannot be loaded', async () => {
    fetchNotes.mockRejectedValue(new Error('Could not reach the server. Is the backend running?'));
    renderWithAuth(<Notes />, { path: '/notes' });

    expect(await screen.findByText(/Could not reach the server/)).toBeInTheDocument();
  });

  it('loads notes again when the sort or filter changes', async () => {
    const user = userEvent.setup();
    fetchNotes.mockResolvedValue(notes);
    renderWithAuth(<Notes />, { path: '/notes' });
    await screen.findByRole('heading', { name: 'Ideas' });

    await user.selectOptions(screen.getByLabelText('Sort by'), 'title');
    await waitFor(() => expect(fetchNotes).toHaveBeenLastCalledWith('', { sort: 'title', period: 'all', color: 'all' }));

    await user.selectOptions(screen.getByLabelText('Edited'), 'week');
    await waitFor(() => expect(fetchNotes).toHaveBeenLastCalledWith('', { sort: 'title', period: 'week', color: 'all' }));

    await user.selectOptions(screen.getByLabelText('Colour'), 'blue');
    await waitFor(() => expect(fetchNotes).toHaveBeenLastCalledWith('', { sort: 'title', period: 'week', color: 'blue' }));
  });

  it('pins a note and loads the list again so it moves to the top', async () => {
    const user = userEvent.setup();
    fetchNotes.mockResolvedValue(notes);
    updateNote.mockResolvedValue({ ...notes[1], pinned: true });
    renderWithAuth(<Notes />, { path: '/notes' });
    await screen.findByRole('heading', { name: 'Ideas' });
    const callsBefore = fetchNotes.mock.calls.length;

    await user.click(screen.getByRole('button', { name: 'Pin Ideas' }));

    expect(updateNote).toHaveBeenCalledWith('2', { pinned: true });
    await waitFor(() => expect(fetchNotes.mock.calls.length).toBeGreaterThan(callsBefore));
  });
});
