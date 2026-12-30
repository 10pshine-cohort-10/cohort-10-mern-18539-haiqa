import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from '../src/pages/Login';
import { renderWithAuth } from './renderWithAuth';

const routes = [['/dashboard', 'Dashboard page']];

describe('Login page', () => {
  it('shows the email and password fields', () => {
    renderWithAuth(<Login />, { path: '/login' });

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('logs in and goes to the dashboard', async () => {
    const user = userEvent.setup();
    const login = jest.fn().mockResolvedValue();
    renderWithAuth(<Login />, { path: '/login', auth: { login }, extraRoutes: routes });

    await user.type(screen.getByLabelText(/email/i), 'haiqa@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(login).toHaveBeenCalledWith('haiqa@example.com', 'secret123');
    expect(await screen.findByText('Dashboard page')).toBeInTheDocument();
  });

  it('shows the error from the server when login fails', async () => {
    const user = userEvent.setup();
    const login = jest.fn().mockRejectedValue(new Error('Invalid email or password'));
    renderWithAuth(<Login />, { path: '/login', auth: { login } });

    await user.type(screen.getByLabelText(/email/i), 'haiqa@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'wrong-pass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('can show and hide the password', async () => {
    const user = userEvent.setup();
    renderWithAuth(<Login />, { path: '/login' });
    const input = screen.getByLabelText(/^password/i);

    expect(input).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('sends a logged-in user straight to the dashboard', () => {
    renderWithAuth(<Login />, { path: '/login', auth: { user: { name: 'Haiqa' } }, extraRoutes: routes });

    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
  });
});
