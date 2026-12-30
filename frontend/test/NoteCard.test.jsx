import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NoteCard from '../src/components/NoteCard';

const note = {
  _id: '1',
  title: 'Shopping list',
  content: '<p><strong>Milk</strong> and eggs</p>',
  updatedAt: '2026-11-25T10:00:00.000Z',
};

describe('NoteCard', () => {
  it('shows the title and the formatted content', () => {
    render(<NoteCard note={note} onEdit={jest.fn()} onDelete={jest.fn()} />);

    expect(screen.getByRole('heading', { name: 'Shopping list' })).toBeInTheDocument();
    expect(screen.getByText('Milk').tagName).toBe('STRONG');
  });

  it('removes dangerous HTML before showing it', () => {
    const unsafe = { ...note, content: '<p>Hi</p><img src="x" onerror="alert(1)"><script>alert(2)</script>' };
    const { container } = render(<NoteCard note={unsafe} onEdit={jest.fn()} onDelete={jest.fn()} />);

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('[onerror]')).toBeNull();
    expect(screen.getByText('Hi')).toBeInTheDocument();
  });

  it('calls onEdit when the edit button is clicked', async () => {
    const user = userEvent.setup();
    const onEdit = jest.fn();
    render(<NoteCard note={note} onEdit={onEdit} onDelete={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Edit Shopping list' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('asks for confirmation before deleting', async () => {
    const user = userEvent.setup();
    const onDelete = jest.fn();
    render(<NoteCard note={note} onEdit={jest.fn()} onDelete={onDelete} />);

    await user.click(screen.getByRole('button', { name: 'Delete Shopping list' }));
    expect(onDelete).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Keep it' }));
    expect(screen.queryByRole('button', { name: 'Yes, delete' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Shopping list' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
