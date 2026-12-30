import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../src/context/authContext';

const defaultAuth = {
  user: null,
  loading: false,
  login: jest.fn(),
  register: jest.fn(),
  updateProfile: jest.fn(),
  changePassword: jest.fn(),
  logout: jest.fn(),
};

export function renderWithAuth(ui, { auth = {}, path = '/', extraRoutes = [] } = {}) {
  const value = { ...defaultAuth, ...auth };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={path} element={ui} />
          {extraRoutes.map(([routePath, text]) => (
            <Route key={routePath} path={routePath} element={<p>{text}</p>} />
          ))}
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return value;
}
