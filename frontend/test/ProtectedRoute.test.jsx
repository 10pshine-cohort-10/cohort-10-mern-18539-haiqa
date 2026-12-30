import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../src/components/ProtectedRoute';
import { AuthContext } from '../src/context/authContext';

function renderAt(auth) {
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/notes']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/notes" element={<p>Secret notes</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('ProtectedRoute', () => {
  it('sends a logged-out visitor to the login page', () => {
    renderAt({ user: null, loading: false });

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(screen.queryByText('Secret notes')).not.toBeInTheDocument();
  });

  it('shows the page to a logged-in user', () => {
    renderAt({ user: { name: 'Haiqa' }, loading: false });

    expect(screen.getByText('Secret notes')).toBeInTheDocument();
  });

  it('shows a loading message while checking the session', () => {
    renderAt({ user: null, loading: true });

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
