import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import NoteForm from '../components/NoteForm';
import { createNote, fetchNote, updateNote } from '../api/notes';

function EditorScreen({ id }) {
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from ?? '/dashboard';
  const mounted = useRef(true);

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!id) return undefined;
    let ignore = false;
    fetchNote(id)
      .then((result) => {
        if (!ignore) setNote(result);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleSave(values) {
    if (isEditing) {
      await updateNote(id, values);
    } else {
      await createNote(values);
    }
    if (mounted.current) navigate(returnTo);
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link
          to={returnTo}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-700 hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">
          {isEditing ? 'Edit note' : 'New note'}
        </h1>
      </div>

      {loading && <p className="text-ink-muted">Loading note...</p>}
      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      {!loading && !error && (
        <NoteForm
          key={note?._id ?? 'new'}
          initialNote={note}
          submitLabel={isEditing ? 'Save changes' : 'Save note'}
          onSubmit={handleSave}
          onCancel={() => navigate(returnTo)}
        />
      )}
    </div>
  );
}

export default function NoteEditor() {
  const { id } = useParams();
  return <EditorScreen key={id ?? 'new'} id={id} />;
}