import sanitizeHtml from 'sanitize-html';

const RICH_TEXT_OPTIONS = {
  allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'a', 'hr'],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    // Checklists: the editor marks the list and each item, and whether the item is ticked
    ul: [{ name: 'data-type', values: ['taskList'] }],
    li: [
      { name: 'data-type', values: ['taskItem'] },
      { name: 'data-checked', values: ['true', 'false'] },
    ],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer nofollow' }),
  },
};

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };

export function sanitizeRichText(html) {
  return sanitizeHtml(String(html || ''), RICH_TEXT_OPTIONS);
}

export function htmlToPlainText(html) {
  const spaced = String(html || '').replace(/<\/(p|h1|h2|h3|li|blockquote|pre)>|<br\s*\/?>/gi, ' ');
  const text = sanitizeHtml(spaced, { allowedTags: [], allowedAttributes: {} });
  return text
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, ' ')
    .trim();
}
