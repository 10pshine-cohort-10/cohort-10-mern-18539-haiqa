import { useState } from 'react';

const inputClass =
  'h-11 w-full rounded-lg border border-line bg-white px-3 focus:border-sage-400 focus:ring-2 focus:ring-sage-200 focus:outline-none';

export default function ProfileForm({ user, onSave, onCancel }) {
  const [name, setName] = useState(user.name ?? '');
  const [bio, setBio] = useState(user.bio ?? '');
  const [phone, setPhone] = useState(user.phone ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave({ name: name.trim(), bio: bio.trim(), phone: phone.trim(), dateOfBirth });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Full name
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} required className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Email
          <input value={user.email} disabled className={`${inputClass} cursor-not-allowed bg-sage-50 text-ink-muted`} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Phone
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 300 1234567"
            maxLength={20}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Date of birth
          <input
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            min="1900-01-01"
            max={today}
            className={inputClass}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        About me
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={160}
          rows={3}
          placeholder="A short line about you"
          className="rounded-lg border border-line bg-white px-3 py-2 focus:border-sage-400 focus:ring-2 focus:ring-sage-200 focus:outline-none"
        />
        <span className="text-xs font-normal text-ink-muted">{bio.length}/160</span>
      </label>
      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-line bg-white px-4 py-2 font-medium hover:bg-sage-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-sage-600 px-5 py-2 font-medium text-white hover:bg-sage-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
