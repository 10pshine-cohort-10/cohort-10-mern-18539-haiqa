import { useState } from 'react';

export default function NoteCard({ note, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <article className="rounded-card border border-line bg-paper shadow-card p-4">
      <h2 className="text-lg font-semibold">{note.title}</h2>
      {note.content && <p className="mt-1 whitespace-pre-wrap text-ink">{note.content}</p>}
      <p className="mt-2 text-xs text-ink-muted">
        Updated {new Date(note.updatedAt).toLocaleString()}
      </p>
      <div className="mt-3 flex gap-3 text-sm">
        <button type="button" onClick={onEdit} className="text-sage-700 hover:underline">
          Edit
        </button>
        {confirming ? (
          <>
            <button type="button" onClick={onDelete} className="font-medium text-danger hover:underline">
              Yes, delete
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="text-ink-muted hover:underline">
              Keep it
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="text-danger hover:underline">
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
