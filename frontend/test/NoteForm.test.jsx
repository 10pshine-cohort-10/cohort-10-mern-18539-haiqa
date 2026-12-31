import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NoteForm from '../src/components/NoteForm';

const savedNote = {
  _id: '1',
  title: 'Shopping list',
  content: '<p>Milk eggs and bread</p>',
  color: 'blue',
};

function renderForm(props = {}) {
  const onSubmit = jest.fn().mockResolvedValue();
  const onCancel = jest.fn();
  render(<NoteForm submitLabel="Save note" onSubmit={onSubmit} onCancel={onCancel} {...props} />);
  return { onSubmit, onCancel };
}

// jsdom does not measure layout, but the editor asks for it when it scrolls to the cursor
function noRects() {
  return [];
}
function emptyRect() {
  return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
}

describe('NoteForm', () => {
  beforeAll(() => {
    for (const target of [Range.prototype, Text.prototype, Element.prototype]) {
      target.getClientRects ??= noRects;
      target.getBoundingClientRect ??= emptyRect;
    }
  });

  it('shows the word count and reading time', async () => {
    renderForm({ initialNote: savedNote });

    expect(await screen.findByText('4 words · 1 min read')).toBeInTheDocument();
  });

  it('starts with the note colour selected and saves the new colour', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm({ initialNote: savedNote });

    expect(screen.getByRole('radio', { name: 'Blue' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Pink' }));
    await user.click(screen.getByRole('button', { name: 'Save note' }));

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Shopping list', content: savedNote.content, color: 'pink' });
  });

  it('uses green for a new note', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'New idea');
    await user.click(screen.getByRole('button', { name: 'Save note' }));

    expect(onSubmit).toHaveBeenCalledWith({ title: 'New idea', content: '', color: 'green' });
  });

  it('leaves straight away when nothing was changed', async () => {
    const user = userEvent.setup();
    const { onCancel } = renderForm({ initialNote: savedNote });

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('asks before throwing away unsaved changes', async () => {
    const user = userEvent.setup();
    const { onCancel } = renderForm({ initialNote: savedNote });

    await user.type(screen.getByRole('textbox', { name: 'Title' }), ' for Friday');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog', { name: 'Unsaved changes' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Discard changes' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('turns the text into a checklist', async () => {
    const user = userEvent.setup();
    renderForm({ initialNote: savedNote });
    const editor = screen.getByRole('textbox', { name: 'Note content' });

    await user.click(screen.getByRole('button', { name: 'Checklist' }));

    expect(editor.querySelector('ul[data-type="taskList"] input[type="checkbox"]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Checklist' })).toHaveAttribute('aria-pressed', 'true');
  });
});
