export function noteSnippet(content = '', maxLength = 120) {
  const spaced = content
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|li|h[1-6]|blockquote|pre)>/gi, ' </$1>');
  const doc = new DOMParser().parseFromString(spaced, 'text/html');
  const text = (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}
