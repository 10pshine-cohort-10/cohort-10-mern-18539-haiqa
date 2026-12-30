import { useState } from 'react';

export default function NoteForm({ initialNote, submitLabel, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialNote?.title ?? '');
  const [content, setContent] = useState(initialNote?.content ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSubmit({ title: title.trim(), content });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-card border border-line bg-paper/95 p-5 shadow-card backdrop-blur sm:p-6"
    >
      <input
        type="text"
        placeholder="Note title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
        disabled={saving}
        aria-label="Title"
        className="rounded-lg border border-line bg-white px-3 py-2.5 text-lg font-semibold focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200 disabled:opacity-60"
      />
      <textarea
        placeholder="Write your note..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={12}
        disabled={saving}
        aria-label="Content"
        className="rounded-lg border border-line bg-white px-3 py-2.5 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200 disabled:opacity-60"
      />
      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-line bg-white px-4 py-2 font-medium text-ink hover:bg-sage-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-sage-600 px-5 py-2 font-medium text-white hover:bg-sage-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
