import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  List,
  ListChecks,
  ListOrdered,
  Quote,
  Redo2,
  Underline,
  Undo2,
} from 'lucide-react';

function ToolbarButton({ label, icon: Icon, isActive = false, disabled = false, onClick }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={isActive}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`grid size-8 place-items-center rounded-md transition-colors disabled:opacity-40 ${
        isActive ? 'bg-sage-200 text-sage-800' : 'text-ink-muted hover:bg-sage-100 hover:text-ink'
      }`}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}

export default function EditorToolbar({ editor }) {
  const chain = () => editor.chain().focus();

  const buttons = [
    { label: 'Bold', icon: Bold, active: ['bold'], run: () => chain().toggleBold().run() },
    { label: 'Italic', icon: Italic, active: ['italic'], run: () => chain().toggleItalic().run() },
    { label: 'Underline', icon: Underline, active: ['underline'], run: () => chain().toggleUnderline().run() },
    {
      label: 'Heading 1',
      icon: Heading1,
      active: ['heading', { level: 1 }],
      run: () => chain().toggleHeading({ level: 1 }).run(),
    },
    {
      label: 'Heading 2',
      icon: Heading2,
      active: ['heading', { level: 2 }],
      run: () => chain().toggleHeading({ level: 2 }).run(),
    },
    { label: 'Bullet list', icon: List, active: ['bulletList'], run: () => chain().toggleBulletList().run() },
    {
      label: 'Numbered list',
      icon: ListOrdered,
      active: ['orderedList'],
      run: () => chain().toggleOrderedList().run(),
    },
    { label: 'Checklist', icon: ListChecks, active: ['taskList'], run: () => chain().toggleTaskList().run() },
    { label: 'Quote', icon: Quote, active: ['blockquote'], run: () => chain().toggleBlockquote().run() },
  ];

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap items-center gap-0.5 border-b border-line px-2 py-1.5"
    >
      {buttons.map((button) => (
        <ToolbarButton
          key={button.label}
          label={button.label}
          icon={button.icon}
          isActive={editor.isActive(...button.active)}
          onClick={button.run}
        />
      ))}
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />
      <ToolbarButton label="Undo" icon={Undo2} disabled={!editor.can().undo()} onClick={() => chain().undo().run()} />
      <ToolbarButton label="Redo" icon={Redo2} disabled={!editor.can().redo()} onClick={() => chain().redo().run()} />
    </div>
  );
}
