import HTMLtoDOCX from '@turbodocx/html-to-docx';
import mammoth from 'mammoth';
import { htmlToPlainText } from './sanitizeContent.js';

export const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const PAGE_BREAK = '<div class="page-break" style="page-break-after: always;"></div>';

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// In the Word file each note title is Heading 1, so headings inside a note move down one level.
function shiftHeadings(html, step) {
  return String(html || '').replace(/<(\/?)h([1-6])(\s[^>]*)?>/gi, (tag, slash, level, attrs = '') => {
    const next = Math.min(Math.max(Number(level) + step, 1), 6);
    return `<${slash}h${next}${slash ? '' : attrs}>`;
  });
}

export async function notesToDocx(notes, title = 'Leafnote notes') {
  const body = notes
    .map((note) => `<h1>${escapeHtml(note.title)}</h1>${shiftHeadings(note.content, 1)}`)
    .join(PAGE_BREAK);
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${body || '<p></p>'}</body></html>`;
  return HTMLtoDOCX(html, null, { title, creator: 'Leafnote', font: 'Calibri' });
}

const STYLE_MAP = ['u => u', "p[style-name='Quote'] => blockquote > p:fresh"];

// Every Heading 1 in the file starts a new note. Text before the first heading becomes a note
// named after the file, so a normal Word document with no headings is imported as one note.
export async function docxToNotes(buffer, fallbackTitle = 'Imported note') {
  const { value: html } = await mammoth.convertToHtml({ buffer }, { styleMap: STYLE_MAP });
  const parts = html.split(/(<h1[^>]*>[\s\S]*?<\/h1>)/i);
  const notes = [];

  let current = { title: fallbackTitle, content: parts[0] };
  for (let i = 1; i < parts.length; i += 2) {
    notes.push(current);
    current = { title: htmlToPlainText(parts[i]) || 'Untitled note', content: parts[i + 1] ?? '' };
  }
  notes.push(current);

  return notes
    .map((note) => ({ title: note.title.slice(0, 200).trim(), content: shiftHeadings(note.content, -1).trim() }))
    .filter((note, index) => index > 0 || htmlToPlainText(note.content) !== '');
}
