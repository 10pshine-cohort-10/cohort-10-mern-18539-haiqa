import { useEffect, useState } from 'react';
import NoteForm from '../components/NoteForm';
import NoteCard from '../components/NoteCard';
import { fetchNotes, createNote, updateNote, deleteNote } from '../api/notes';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchNotes()
      .then((fetched) => {
        setNotes((current) => {
          const fetchedIds = new Set(fetched.map((n) => n._id));
          const createdMeanwhile = current.filter((n) => !fetchedIds.has(n._id));
          return [...createdMeanwhile, ...fetched];
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(note) {
    const created = await createNote(note);
    setNotes((current) => [created, ...current]);
  }

  async function handleUpdate(id, changes) {
    const updated = await updateNote(id, changes);
    setNotes((current) => [updated, ...current.filter((n) => n._id !== id)]);
    setEditingId((current) => (current === id ? null : current));
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteNote(id);
      setNotes((current) => current.filter((n) => n._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">My notes</h1>
      <NoteForm submitLabel="Add note" onSubmit={handleCreate} />

      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && <p className="text-stone-500">Loading notes...</p>}
      {!loading && notes.length === 0 && !error && (
        <p className="text-stone-500">No notes yet. Write your first one above.</p>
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