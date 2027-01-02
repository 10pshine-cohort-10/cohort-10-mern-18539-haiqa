import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import RichTextEditor from './RichTextEditor';
import { NOTE_COLORS } from '../utils/noteColors';

function ColorPicker({ value, onChange, disabled }) {
  return (
    <fieldset disabled={disabled} className="flex flex-wrap items-center gap-2 disabled:opacity-60">
      <legend className="mr-1 float-left text-sm font-medium text-ink-muted">Colour</legend>
      {NOTE_COLORS.map((color) => {
        const selected = color.value === value;
        return (
          <label key={color.value} title={color.label} className="cursor-pointer">
            <input
              type="radio"
              name="note-color"
              value={color.value}
              checked={selected}
              onChange={() => onChange(color.value)}
              aria-label={color.label}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`grid size-7 place-items-center rounded-full ring-offset-2 peer-focus-visible:ring-2 peer-focus-visible:ring-sage-600 ${color.swatch} ${
                selected ? 'ring-2 ring-ink/60' : ''
              }`}
            >
              {selected && <Check className="size-4 text-white drop-shadow" />}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

export default function NoteForm({ initialNote, submitLabel, onSubmit, onCancel }) {
  const initial = {
    title: initialNote?.title ?? '',
    content: initialNote?.content ?? '',
    color: initialNote?.color ?? 'green',
  };
  const [title, setTitle] = useState(initial.title);
  const [content, setContent] = useState(initial.content);
  const [color, setColor] = useState(initial.color);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const isDirty =
    !saving && (title.trim() !== initial.title.trim() || content !== initial.content || color !== initial.color);

  useEffect(() => {
    if (!isDirty) return undefined;
    function warn(event) {
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  function handleCancel() {
    if (isDirty) setConfirmDiscard(true);
    else onCancel();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSubmit({ title: title.trim(), content, color });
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
      <ColorPicker value={color} onChange={setColor} disabled={saving} />
      <RichTextEditor value={content} onChange={setContent} disabled={saving} />
      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      {confirmDiscard ? (
        <div
          role="alertdialog"
          aria-label="Unsaved changes"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-soft px-4 py-3 text-sm"
        >
          <span className="font-medium text-warning">You have unsaved changes. Leave without saving?</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmDiscard(false)}
              className="rounded-lg border border-line bg-white px-3 py-1.5 font-medium text-ink hover:bg-sage-50"
            >
              Keep editing
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg bg-danger px-3 py-1.5 font-medium text-white hover:opacity-90"
            >
              Discard changes
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="rounded-lg border border-line bg-white px-4 py-2 font-medium text-ink hover:bg-sage-50 disabled:opacity-60"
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
      )}
    </form>
  );
}
