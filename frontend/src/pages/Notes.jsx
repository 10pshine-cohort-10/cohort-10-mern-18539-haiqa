import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import NoteCard from '../components/NoteCard';
import SearchBar from '../components/SearchBar';
import WelcomeBanner from '../components/WelcomeBanner';
import { fetchNotes, deleteNote } from '../api/notes';

export default function Notes() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);

  // Loading means the latest requested search has not finished yet
  const requestKey = `${refreshKey}:${search}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      fetchNotes(search)
        .then((result) => {
          if (!ignore) {
            setNotes(result);
            setError('');
          }
        })
        .catch((err) => {
          if (!ignore) setError(err.message);
        })
        .finally(() => {
          if (!ignore) setLoadedKey(requestKey);
        });
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, refreshKey, requestKey]);

  async function handleDelete(id) {
    setError('');
    try {
      await deleteNote(id);
      setNotes((current) => current.filter((n) => n._id !== id));
      // Refetch so an older search response cannot bring the deleted note back
      setRefreshKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const isSearching = search.trim().length > 0;

  return (
    <div className="flex flex-col gap-5">
      <WelcomeBanner title="My notes" subtitle="Create, edit, search and delete your notes.">
        <Link
          to="/notes/new"
          state={{ from: '/notes' }}
          className="inline-flex items-center gap-2 rounded-lg bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sage-700"
        >
          <Plus aria-hidden="true" className="size-4" />
          New note
        </Link>
      </WelcomeBanner>

      <SearchBar value={search} onChange={setSearch} />

      {error && <p className="text-sm text-danger">{error}</p>}
      {loading && <p className="text-ink-muted">Loading notes...</p>}
      {!loading && notes.length === 0 && !error && (
        <p className="rounded-card border border-dashed border-sage-300 bg-paper/80 p-8 text-center text-ink-muted">
          {isSearching ? `No notes match "${search.trim()}".` : 'No notes yet. Click "New note" to write your first one.'}
        </p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {notes.map((note) => (
          <li key={note._id}>
            <NoteCard
              note={note}
              onEdit={() => navigate(`/notes/${note._id}/edit`, { state: { from: '/notes' } })}
              onDelete={() => handleDelete(note._id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}