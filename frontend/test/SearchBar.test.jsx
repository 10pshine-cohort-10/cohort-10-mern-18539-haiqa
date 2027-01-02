import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from '../src/components/SearchBar';

function Wrapper({ onChange }) {
  const [value, setValue] = useState('');
  return (
    <SearchBar
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

describe('SearchBar', () => {
  it('reports what the user types', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<Wrapper onChange={onChange} />);

    await user.type(screen.getByRole('searchbox', { name: 'Search notes' }), 'milk');

    expect(onChange).toHaveBeenLastCalledWith('milk');
  });

  it('shows a Clear button only when there is text, and clears it', async () => {
    const user = userEvent.setup();
    render(<Wrapper onChange={jest.fn()} />);
    const input = screen.getByRole('searchbox', { name: 'Search notes' });

    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    await user.type(input, 'milk');
    await user.click(screen.getByRole('button', { name: 'Clear' }));

    expect(input).toHaveValue('');
  });
});
