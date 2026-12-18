import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, FileText, Plus, Search } from 'lucide-react';
import WelcomeBanner from '../components/WelcomeBanner';
import useAuth from '../hooks/useAuth';
import { fetchNotes } from '../api/notes';
import { noteSnippet } from '../utils/noteText';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-card border border-line bg-paper/90 p-5 shadow-card backdrop-blur">
      <span className="grid size-11 place-items-center rounded-xl bg-sage-100 text-sage-700">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div>
        <p className="text-2xl font-bold text-ink">{value}</p>
        <p className="text-sm text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [editedThisWeek, setEditedThisWeek] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchNotes()
      .then((result) => {
        if (ignore) return;
        const weekAgo = Date.now() - WEEK_MS;
        setNotes(result);
        setEditedThisWeek(result.filter((n) => new Date(n.updatedAt).getTime() >= weekAgo).length);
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
  }, []);

  const recent = notes.slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      <WelcomeBanner userName={user?.name} title="Dashboard" subtitle="Here is a quick look at your notes.">
        <Link
          to="/notes/new"
          state={{ from: '/dashboard' }}
          className="inline-flex items-center gap-2 rounded-lg bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sage-700"
        >
          <Plus aria-hidden="true" className="size-4" />
          New note
        </Link>
      </WelcomeBanner>

      <section aria-label="Note statistics" className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={FileText} label="Total notes" value={loading || error ? '-' : notes.length} />
        <StatCard icon={Clock} label="Updated in the last 7 days" value={loading || error ? '-' : editedThisWeek} />
        <Link
          to="/notes"
          className="flex items-center gap-4 rounded-card border border-line bg-paper/90 p-5 shadow-card backdrop-blur transition-shadow hover:shadow-card-hover"
        >
          <span className="grid size-11 place-items-center rounded-xl bg-sage-100 text-sage-700">
            <Search aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className="font-semibold text-ink">Search notes</p>
            <p className="text-sm text-ink-muted">Find anything fast</p>
          </div>
        </Link>
      </section>

      <section aria-labelledby="recent-title" className="rounded-card border border-line bg-paper/90 p-5 shadow-card backdrop-blur sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="recent-title" className="text-lg font-semibold text-ink">
            Your notes
          </h2>
          <Link to="/notes" className="text-sm font-medium text-sage-700 hover:underline">
            View all
          </Link>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}
        {loading && <p className="text-ink-muted">Loading notes...</p>}
        {!loading && !error && recent.length === 0 && (
          <p className="text-ink-muted">
            No notes yet.{' '}
            <Link to="/notes/new" state={{ from: '/dashboard' }} className="font-medium text-sage-700 hover:underline">
              Write your first one
            </Link>
            .
          </p>
        )}

        <ul className="grid gap-3 sm:grid-cols-2">
          {recent.map((note) => (
            <li key={note._id}>
              <Link
                to={`/notes/${note._id}/edit`}
                state={{ from: '/dashboard' }}
                className="block h-full rounded-xl border border-line bg-white/70 p-4 transition-colors hover:border-sage-300 hover:bg-white"
              >
                <p className="truncate font-semibold text-ink">{note.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{noteSnippet(note.content) || 'No content'}</p>
                <p className="mt-2 text-xs text-ink-muted">Updated {formatDate(note.updatedAt)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
