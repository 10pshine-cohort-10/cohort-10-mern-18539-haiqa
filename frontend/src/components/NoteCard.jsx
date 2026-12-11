import { useState } from 'react';

export default function NoteCard({ note, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <article className="rounded-lg border border-stone-200 bg-white p-4">
      <h2 className="text-lg font-semibold">{note.title}</h2>
      {note.content && <p className="mt-1 whitespace-pre-wrap text-stone-700">{note.content}</p>}
      <p className="mt-2 text-xs text-stone-400">
        Updated {new Date(note.updatedAt).toLocaleString()}
      </p>
      <div className="mt-3 flex gap-3 text-sm">
        <button type="button" onClick={onEdit} className="text-emerald-700 hover:underline">
          Edit
        </button>
        {confirming ? (
          <>
            <button type="button" onClick={onDelete} className="font-medium text-red-600 hover:underline">
              Yes, delete
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="text-stone-500 hover:underline">
              Keep it
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="text-red-600 hover:underline">
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
