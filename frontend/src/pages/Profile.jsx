import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, FileText, LogOut, Mail, UserRound } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { fetchNotes } from '../api/notes';
import heroBanner from '../assets/hero-banner.jpg';

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 py-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage-100 text-sage-700">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium tracking-wide text-ink-muted uppercase">{label}</dt>
        <dd className="truncate font-medium text-ink">{value}</dd>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [noteCount, setNoteCount] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetchNotes()
      .then((notes) => {
        if (!ignore) setNoteCount(notes.length);
      })
      .catch(() => {
        if (!ignore) setNoteCount(null);
      });
    return () => {
      ignore = true;
    };
  }, []);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <section className="overflow-hidden rounded-card border border-line bg-paper/90 shadow-card backdrop-blur">
        <div className="relative h-36 overflow-hidden bg-sage-800">
          <img src={heroBanner} alt="" aria-hidden="true" className="size-full object-cover opacity-70" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-sage-900/70 via-sage-800/30 to-transparent" />
        </div>
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="relative z-10 -mt-10 grid size-20 shrink-0 place-items-center rounded-full border-4 border-paper bg-sage-100 text-3xl font-bold text-sage-700 uppercase"
            >
              {user.name.charAt(0)}
            </span>
            <div className="min-w-0 pt-3">
              <h1 className="text-2xl font-bold text-ink">{user.name}</h1>
              <p className="text-sm text-ink-muted">My profile</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-line bg-white px-4 py-2 sm:mt-4 text-sm font-medium text-ink hover:bg-sage-50"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Log out
          </button>
        </div>
      </section>

      <section className="rounded-card border border-line bg-paper/90 px-6 py-2 shadow-card backdrop-blur">
        <dl className="divide-y divide-line">
          <InfoRow icon={UserRound} label="Full name" value={user.name} />
          <InfoRow icon={Mail} label="Email" value={user.email} />
          <InfoRow icon={CalendarDays} label="Member since" value={formatDate(user.createdAt) || '-'} />
          <InfoRow icon={FileText} label="Notes" value={noteCount ?? '-'} />
        </dl>
      </section>
    </div>
  );
}
