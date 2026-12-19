export function noteSnippet(content = '', maxLength = 120) {
  const spaced = content
    .replace(/<(br|hr)\s*\/?>/gi, ' ')
    .replace(/<\/(p|li|h[1-6]|blockquote|pre)>/gi, ' </$1>');
  const doc = new DOMParser().parseFromString(spaced, 'text/html');
  const text = (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  const chars = Array.from(text);
  return chars.length > maxLength ? `${chars.slice(0, maxLength).join('')}...` : text;
}