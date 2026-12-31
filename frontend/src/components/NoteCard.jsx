import { useState } from 'react';
import DOMPurify from 'dompurify';
import { Clock, Pencil, Pin, PinOff, Trash2 } from 'lucide-react';
import { noteColor } from '../utils/noteColors';

export default function NoteCard({ note, onEdit, onDelete, onTogglePin }) {
  const color = noteColor(note.color);
  const [confirming, setConfirming] = useState(false);
  const updated = new Date(note.updatedAt).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-card border shadow-card backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover ${color.tint} ${
        note.pinned ? 'border-sage-300' : 'border-line'
      }`}
    >
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1.5 ${color.stripe}`} />

      <div className="flex flex-1 flex-col py-4 pr-4 pl-6">
        <div className="flex items-start justify-between gap-3">
          <button type="button" onClick={onEdit} className="min-w-0 text-left">
            <h2 className="line-clamp-2 text-lg leading-snug font-bold text-ink group-hover:text-sage-800">
              {note.title}
            </h2>
          </button>
          <div className="-mt-1 -mr-1 flex shrink-0 items-center gap-0.5">
            {onTogglePin && (
              <button
                type="button"
                onClick={onTogglePin}
                aria-label={`${note.pinned ? 'Unpin' : 'Pin'} ${note.title}`}
                aria-pressed={Boolean(note.pinned)}
                title={note.pinned ? 'Unpin' : 'Pin to top'}
                className={`rounded-lg p-2 hover:bg-sage-100 ${note.pinned ? 'text-sage-700' : 'text-ink-muted'}`}
              >
                {note.pinned ? (
                  <PinOff aria-hidden="true" className="size-4" />
                ) : (
                  <Pin aria-hidden="true" className="size-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit ${note.title}`}
              className="rounded-lg p-2 text-sage-700 hover:bg-sage-100"
            >
              <Pencil aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Delete ${note.title}`}
              className="rounded-lg p-2 text-danger hover:bg-danger-soft"
            >
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>

        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-sage-700">
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-3.5" />
            Updated {updated}
          </span>
          {note.pinned && (
            <span className="flex items-center gap-1 rounded-full bg-sage-100 px-2 py-0.5 text-sage-800">
              <Pin aria-hidden="true" className="size-3" />
              Pinned
            </span>
          )}
        </p>

        <div className="mt-3 max-h-32 flex-1 overflow-hidden border-t border-line pt-3">
          {note.content ? (
            <div
              className="note-content text-sm text-ink-muted [&_h1]:text-base [&_h1]:font-semibold [&_h2]:text-sm [&_h2]:font-semibold"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(note.content) }}
            />
          ) : (
            <p className="text-sm text-ink-muted italic">No content yet</p>
          )}
        </div>
      </div>

      {confirming && (
        <div className="flex items-center justify-between gap-2 border-t border-danger/20 bg-danger-soft px-4 py-2.5 pl-6 text-sm">
          <span className="font-medium whitespace-nowrap text-danger">Delete note?</span>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setConfirming(false)} className="whitespace-nowrap text-ink-muted hover:underline">
              Keep it
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="rounded-md bg-danger px-3 py-1 font-medium whitespace-nowrap text-white hover:opacity-90"
            >
              Yes, delete
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
