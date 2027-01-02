import { noteSnippet } from '../src/utils/noteText';

describe('noteSnippet', () => {
  it('turns note HTML into plain text with spaces between blocks', () => {
    expect(noteSnippet('<h2>Plan</h2><p><strong>Bold</strong> text</p><ul><li>One</li></ul>')).toBe(
      'Plan Bold text One',
    );
  });

  it('cuts long text and adds dots', () => {
    const result = noteSnippet(`<p>${'a'.repeat(200)}</p>`, 10);

    expect(result).toBe('aaaaaaaaaa...');
  });

  it('returns an empty string for an empty note', () => {
    expect(noteSnippet('')).toBe('');
  });
});
