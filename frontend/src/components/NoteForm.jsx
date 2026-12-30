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
      if (!initialNote) {
        setTitle('');
        setContent('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-card border border-line bg-paper shadow-card p-4">
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
        disabled={saving}
        aria-label="Title"
        className="rounded-lg border border-line bg-paper p-2 font-medium disabled:opacity-60"
      />
      <textarea
        placeholder="Write your note..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        disabled={saving}
        aria-label="Content"
        className="rounded-lg border border-line bg-paper p-2 disabled:opacity-60"
      />
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-sage-600 font-medium px-4 py-2 text-white hover:bg-sage-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 text-ink-muted hover:bg-sage-50">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}