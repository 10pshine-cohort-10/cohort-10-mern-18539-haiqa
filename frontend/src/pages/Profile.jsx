import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Cake,
  CheckCircle2,
  FileText,
  KeyRound,
  LogOut,
  Mail,
  Pencil,
  Phone,
  UserRound,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { fetchNotes } from '../api/notes';
import ProfileForm from '../components/ProfileForm';
import ChangePasswordForm from '../components/ChangePasswordForm';
import heroBanner from '../assets/hero-banner.jpg';

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-line bg-white/70 p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage-100 text-sage-700">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium tracking-wide text-ink-muted uppercase">{label}</dt>
        <dd className={`truncate font-medium ${value ? 'text-ink' : 'text-ink-muted italic'}`}>
          {value || 'Not added yet'}
        </dd>
      </div>
    </div>
  );
}

const cardClass = 'rounded-card border border-line bg-paper/90 p-5 shadow-card backdrop-blur sm:p-6';

export default function Profile() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const navigate = useNavigate();
  const [noteCount, setNoteCount] = useState(null);
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [message, setMessage] = useState('');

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

  async function handleSaveProfile(changes) {
    await updateProfile(changes);
    setEditing(false);
    setMessage('Profile updated');
  }

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <section className="overflow-hidden rounded-card border border-line bg-paper/90 shadow-card backdrop-blur">
        <div className="relative h-40 overflow-hidden bg-sage-800">
          <img src={heroBanner} alt="" aria-hidden="true" className="size-full object-cover opacity-70" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-r from-sage-900/70 via-sage-800/30 to-transparent"
          />
        </div>
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
            <span
              aria-hidden="true"
              className="relative z-10 -mt-12 grid size-24 shrink-0 place-items-center rounded-full border-4 border-paper bg-sage-100 text-4xl font-bold text-sage-700 uppercase shadow-card"
            >
              {user.name.charAt(0)}
            </span>
            <div className="min-w-0 sm:pt-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-ink">{user.name}</h1>
              <p className="mt-1 text-ink-muted">{user.bio || 'Add a short line about yourself.'}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-3 py-1 text-xs font-medium text-sage-700">
                <CalendarDays aria-hidden="true" className="size-3.5" />
                Member since {formatDate(user.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex gap-2 sm:pt-4">
            {!editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  setMessage('');
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-sage-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sage-700"
              >
                <Pencil aria-hidden="true" className="size-4" />
                Edit profile
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-sage-50"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Log out
            </button>
          </div>
        </div>
      </section>

      {message && (
        <p role="status" className="flex items-center gap-2 rounded-lg bg-sage-100 px-4 py-3 text-sm font-medium text-sage-800">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          {message}
        </p>
      )}

      <section aria-labelledby="details-title" className={cardClass}>
        <h2 id="details-title" className="mb-4 text-lg font-semibold text-ink">
          {editing ? 'Edit your details' : 'Personal information'}
        </h2>
        {editing ? (
          <ProfileForm user={user} onSave={handleSaveProfile} onCancel={() => setEditing(false)} />
        ) : (
          <dl className="grid gap-3 sm:grid-cols-2">
            <InfoItem icon={UserRound} label="Full name" value={user.name} />
            <InfoItem icon={Mail} label="Email" value={user.email} />
            <InfoItem icon={Phone} label="Phone" value={user.phone} />
            <InfoItem icon={Cake} label="Date of birth" value={formatDate(user.dateOfBirth)} />
            <InfoItem icon={FileText} label="Notes" value={noteCount === null ? '' : String(noteCount)} />
            <InfoItem icon={CalendarDays} label="Member since" value={formatDate(user.createdAt)} />
          </dl>
        )}
      </section>

      <section aria-labelledby="security-title" className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="security-title" className="text-lg font-semibold text-ink">
              Password and security
            </h2>
            <p className="text-sm text-ink-muted">Use a password you don't use anywhere else.</p>
          </div>
          {!changingPassword && (
            <button
              type="button"
              onClick={() => {
                setChangingPassword(true);
                setMessage('');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-sage-600 px-4 py-2 text-sm font-semibold text-sage-700 hover:bg-sage-50"
            >
              <KeyRound aria-hidden="true" className="size-4" />
              Change password
            </button>
          )}
        </div>
        {changingPassword && (
          <div className="mt-5">
            <ChangePasswordForm
              onSave={async (current, next) => {
                await changePassword(current, next);
                setMessage('Password updated');
              }}
              onDone={() => setChangingPassword(false)}
            />
          </div>
        )}
      </section>
    </div>
  );
}
