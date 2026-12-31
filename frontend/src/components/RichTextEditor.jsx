import { useEffect, useRef } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extensions';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import EditorToolbar from './EditorToolbar';

const TRACKED = ['bold', 'italic', 'underline', 'bulletList', 'orderedList', 'taskList', 'blockquote'];
const WORDS_PER_MINUTE = 200;

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function toolbarSnapshot(editor) {
  if (!editor) return null;
  return {
    active: TRACKED.map((name) => editor.isActive(name)),
    headings: [1, 2].map((level) => editor.isActive('heading', { level })),
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
    words: countWords(editor.getText({ blockSeparator: ' ' })),
  };
}

export default function RichTextEditor({ value, onChange, label = 'Note content', disabled = false }) {
  const valueRef = useRef(value);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2] },
        link: false,
        trailingNode: false,
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: 'Write your note...' }),
    ],
    content: value,
    editorProps: {
      attributes: {
        'aria-label': label,
        'aria-multiline': 'true',
        role: 'textbox',
        class: 'note-content min-h-72 px-3 py-2.5 focus:outline-none',
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = current.isEmpty ? '' : current.getHTML();
      if (html === valueRef.current) return;
      valueRef.current = html;
      onChange(html);
    },
  });

  const snapshot = useEditorState({ editor, selector: ({ editor: current }) => toolbarSnapshot(current) });
  const words = snapshot?.words ?? 0;

  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? '' : editor.getHTML();
    if (value !== current) {
      valueRef.current = value;
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [editor, value]);

  useEffect(() => {
    if (editor) editor.setEditable(!disabled);
  }, [editor, disabled]);

  if (!editor) return null;

  return (
    <div
      className={`overflow-hidden rounded-lg border border-line bg-white focus-within:border-sage-400 focus-within:ring-2 focus-within:ring-sage-200 ${
        disabled ? 'opacity-60' : ''
      }`}
    >
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} />
      <p aria-live="polite" className="border-t border-line px-3 py-1.5 text-right text-xs text-ink-muted">
        {words} {words === 1 ? 'word' : 'words'}
        {words > 0 && ` · ${Math.ceil(words / WORDS_PER_MINUTE)} min read`}
      </p>
    </div>
  );
}
