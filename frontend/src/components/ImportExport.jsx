import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { exportNotes, importNotes } from '../api/notes';
import { downloadFile, today } from '../utils/download';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function countNotes(count) {
  return `${count} note${count === 1 ? '' : 's'}`;
}

const buttonClass =
  'inline-flex items-center gap-2 rounded-lg border border-line bg-paper/95 px-3 py-2 text-sm font-medium text-ink hover:bg-sage-50 disabled:opacity-60';

export default function ImportExport({ onImported }) {
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function handleExport() {
    setBusy(true);
    setMessage(null);
    try {
      const file = await exportNotes();
      downloadFile(file, `leafnote-notes-${today()}.docx`);
      setMessage({ type: 'success', text: 'Your notes were downloaded as a Word file' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setMessage(null);
    if (!file.name.toLowerCase().endsWith('.docx')) {
      setMessage({ type: 'error', text: 'Please choose a Word (.docx) file' });
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setMessage({ type: 'error', text: 'The file is too big (5 MB max)' });
      return;
    }
    setBusy(true);
    try {
      const imported = await importNotes(file);
      setMessage({ type: 'success', text: `Imported ${countNotes(imported)}` });
      onImported();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <div className="flex gap-2">
        <button type="button" onClick={handleExport} disabled={busy} className={buttonClass}>
          <Download aria-hidden="true" className="size-4" />
          Export to Word
        </button>
        <button type="button" onClick={() => fileInput.current?.click()} disabled={busy} className={buttonClass}>
          <Upload aria-hidden="true" className="size-4" />
          Import from Word
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFile}
          aria-label="Import Word file"
          className="hidden"
        />
      </div>
      {message && (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          className={`text-sm ${message.type === 'error' ? 'text-danger' : 'text-sage-700'}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
