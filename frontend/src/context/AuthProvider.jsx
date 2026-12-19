import { useEffect, useRef, useState } from 'react';
import { AuthContext } from './authContext';
import { apiRequest, getToken, saveToken, clearToken } from '../api/client';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));
  const sessionVersion = useRef(0);

  useEffect(() => {
    if (!getToken()) return;
    const startedAt = sessionVersion.current;

    apiRequest('/auth/me')
      .then((data) => {
        if (sessionVersion.current === startedAt) setUser(data.user);
      })
      .catch((err) => {
        if (sessionVersion.current !== startedAt) return;
        if (err.status === 401) clearToken();
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const startedAt = sessionVersion.current;
    const data = await apiRequest('/auth/login', { method: 'POST', body: { email, password } });
    if (sessionVersion.current !== startedAt) {
      throw new Error('Your session changed while signing in. Please try again.');
    }
    sessionVersion.current += 1;
    saveToken(data.token);
    setUser(data.user);
    setLoading(false);
  }

  async function register(name, email, password) {
    const startedAt = sessionVersion.current;
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    });
    if (sessionVersion.current !== startedAt) {
      throw new Error('Your session changed while signing up. Please try again.');
    }
    sessionVersion.current += 1;
    saveToken(data.token);
    setUser(data.user);
    setLoading(false);
  }

  async function updateProfile(changes) {
    const startedAt = sessionVersion.current;
    const data = await apiRequest('/auth/profile', { method: 'PUT', body: changes });
    // Do not bring a user back if they logged out while the request was running
    if (sessionVersion.current === startedAt) setUser(data.user);
  }

  async function changePassword(currentPassword, newPassword) {
    await apiRequest('/auth/password', { method: 'PUT', body: { currentPassword, newPassword } });
  }

  function logout() {
    sessionVersion.current += 1;
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateProfile, changePassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}