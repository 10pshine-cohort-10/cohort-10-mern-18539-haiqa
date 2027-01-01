import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import NoteCard from '../components/NoteCard';
import SearchBar from '../components/SearchBar';
import WelcomeBanner from '../components/WelcomeBanner';
import NoteFilters from '../components/NoteFilters';
import ImportExport from '../components/ImportExport';
import { fetchNotes, deleteNote, updateNote } from '../api/notes';

export default function Notes() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [period, setPeriod] = useState('all');
  const [color, setColor] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);

  // Loading means the latest requested list has not finished yet
  const requestKey = `${reloadKey}:${search}:${sort}:${period}:${color}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      fetchNotes(search, { sort, period, color })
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
  }, [search, sort, period, color, reloadKey, requestKey]);

  async function handleDelete(id) {
    setError('');
    try {
      await deleteNote(id);
      setNotes((current) => current.filter((n) => n._id !== id));
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleTogglePin(note) {
    setError('');
    try {
      const updated = await updateNote(note._id, { pinned: !note.pinned });
      if (updated) setNotes((current) => current.map((n) => (n._id === note._id ? updated : n)));
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const isFiltering = search.trim().length > 0 || period !== 'all' || color !== 'all';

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <NoteFilters
          sort={sort}
          period={period}
          color={color}
          onSortChange={setSort}
          onPeriodChange={setPeriod}
          onColorChange={setColor}
        />
        <ImportExport onImported={() => setReloadKey((key) => key + 1)} />
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}
      {loading && <p className="text-ink-muted">Loading notes...</p>}
      {!loading && notes.length === 0 && !error && (
        <p className="rounded-card border border-dashed border-sage-300 bg-paper/80 p-8 text-center text-ink-muted">
          {isFiltering ? 'No notes match your search or filter.' : 'No notes yet. Click "New note" to write your first one.'}
        </p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {notes.map((note) => (
          <li key={note._id}>
            <NoteCard
              note={note}
              onEdit={() => navigate(`/notes/${note._id}/edit`, { state: { from: '/notes' } })}
              onDelete={() => handleDelete(note._id)}
              onTogglePin={() => handleTogglePin(note)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}