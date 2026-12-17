import { Link, Outlet, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Logo from './Logo';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-line bg-paper">
        <nav className="mx-auto flex max-w-4xl items-center justify-between p-4">
          <Link to="/notes" aria-label="Leafnote home">
            <Logo />
          </Link>
          {user ? (
            <div className="flex items-center gap-4 text-sm">
              <span className="text-ink-muted">Hi, {user.name}</span>
              <button type="button" onClick={handleLogout} className="font-medium text-sage-700 hover:underline">
                Log out
              </button>
            </div>
          ) : (
            <div className="flex gap-4 text-sm font-medium">
              <Link to="/login" className="text-sage-700 hover:underline">Login</Link>
              <Link to="/signup" className="text-sage-700 hover:underline">Sign up</Link>
            </div>
          )}
        </nav>
      </header>
      <main className="mx-auto max-w-4xl animate-fade-in p-4">
        <Outlet />
      </main>
    </div>
  );
}
