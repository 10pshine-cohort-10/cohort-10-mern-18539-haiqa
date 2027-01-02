import HTMLtoDOCX from '@turbodocx/html-to-docx';
import mammoth from 'mammoth';
import JSZip from 'jszip';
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

function shiftHeadings(html, step) {
  return String(html || '').replace(/<(\/?)h([1-6])(\s[^>]*)?>/gi, (tag, slash, level, attrs = '') => {
    const next = Math.min(Math.max(Number(level) + step, 1), 6);
    return `<${slash}h${next}${slash ? '' : attrs}>`;
  });
}

function markChecklistItems(html) {
  return String(html || '').replace(
    /(<li[^>]*data-checked="(true|false)"[^>]*>\s*<p[^>]*>)/gi,
    (match, start, checked) => `${start}${checked === 'true' ? '☑' : '☐'} `,
  );
}

export async function notesToDocx(notes, title = 'Leafnote notes') {
  const body = notes
    .map((note) => `<h1>${escapeHtml(note.title)}</h1>${shiftHeadings(markChecklistItems(note.content), 1)}`)
    .join(PAGE_BREAK);
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${body || '<p></p>'}</body></html>`;
  return HTMLtoDOCX(html, null, { title, creator: 'Leafnote', font: 'Calibri' });
}

const STYLE_MAP = ['u => u', "p[style-name='Quote'] => blockquote > p:fresh"];

const MAX_UNZIPPED_BYTES = 20 * 1024 * 1024; 
function countEntryBytes(entry, limit, alreadyCounted) {
  return new Promise((resolve, reject) => {
    let total = alreadyCounted;
    let settled = false;
    const stream = entry.nodeStream('nodebuffer');

    stream.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > limit) {
        settled = true;
        stream.pause();
        reject(new Error('This Word file is too large to import'));
      }
    });
    stream.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
    stream.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(total);
    });
  });
}

async function assertDocxIsSmallEnough(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  let total = 0;
  for (const entry of Object.values(zip.files)) {
    if (entry.dir) continue;
    total = await countEntryBytes(entry, MAX_UNZIPPED_BYTES, total);
  }
}

export async function docxToNotes(buffer, fallbackTitle = 'Imported note') {
  await assertDocxIsSmallEnough(buffer);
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