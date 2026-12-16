import { useEffect, useState } from 'react';
import NoteForm from '../components/NoteForm';
import NoteCard from '../components/NoteCard';
import SearchBar from '../components/SearchBar';
import { fetchNotes, createNote, updateNote, deleteNote } from '../api/notes';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);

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

  async function handleCreate(note) {
    const created = await createNote(note);
    setNotes((current) => [created, ...current]);
    setRefreshKey((key) => key + 1);
  }

  async function handleUpdate(id, changes) {
    const updated = await updateNote(id, changes);
    setNotes((current) => [updated, ...current.filter((n) => n._id !== id)]);
    setEditingId((current) => (current === id ? null : current));
    setRefreshKey((key) => key + 1);
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteNote(id);
      setNotes((current) => current.filter((n) => n._id !== id));
      setRefreshKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const isSearching = search.trim().length > 0;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">My notes</h1>
      <NoteForm submitLabel="Add note" onSubmit={handleCreate} />
      <SearchBar value={search} onChange={setSearch} />

      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && <p className="text-stone-500">Loading notes...</p>}
      {!loading && notes.length === 0 && !error && (
        <p className="text-stone-500">
          {isSearching ? `No notes match "${search.trim()}".` : 'No notes yet. Write your first one above.'}
        </p>
      )}

      {notes.map((note) =>
        editingId === note._id ? (
          <NoteForm
            key={note._id}
            initialNote={note}
            submitLabel="Save"
            onSubmit={(changes) => handleUpdate(note._id, changes)}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <NoteCard
            key={note._id}
            note={note}
            onEdit={() => setEditingId(note._id)}
            onDelete={() => handleDelete(note._id)}
          />
        ),
      )}
    </div>
  );
}