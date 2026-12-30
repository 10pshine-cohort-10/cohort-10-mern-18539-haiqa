import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChangePasswordForm from '../src/components/ChangePasswordForm';

async function fillForm(user, { current, next, confirm }) {
  await user.type(screen.getByLabelText('Current password'), current);
  await user.type(screen.getByLabelText('New password'), next);
  await user.type(screen.getByLabelText('Confirm new password'), confirm);
  await user.click(screen.getByRole('button', { name: 'Update password' }));
}

describe('ChangePasswordForm', () => {
  it('stops when the new passwords do not match', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    render(<ChangePasswordForm onSave={onSave} onDone={jest.fn()} />);

    await fillForm(user, { current: 'secret123', next: 'newpass1', confirm: 'newpass2' });

    expect(screen.getByRole('alert')).toHaveTextContent('New passwords do not match');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves the new password and closes the form', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn().mockResolvedValue();
    const onDone = jest.fn();
    render(<ChangePasswordForm onSave={onSave} onDone={onDone} />);

    await fillForm(user, { current: 'secret123', next: 'newpass1', confirm: 'newpass1' });

    expect(onSave).toHaveBeenCalledWith('secret123', 'newpass1');
    expect(onDone).toHaveBeenCalled();
  });

  it('shows the server error when the current password is wrong', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn().mockRejectedValue(new Error('Current password is incorrect'));
    const onDone = jest.fn();
    render(<ChangePasswordForm onSave={onSave} onDone={onDone} />);

    await fillForm(user, { current: 'wrong-pass', next: 'newpass1', confirm: 'newpass1' });

    expect(await screen.findByRole('alert')).toHaveTextContent('Current password is incorrect');
    expect(onDone).not.toHaveBeenCalled();
  });
});
