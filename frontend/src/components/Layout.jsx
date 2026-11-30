import { Link, Outlet, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800">
      <header className="border-b border-stone-200 bg-white">
        <nav className="mx-auto flex max-w-4xl items-center justify-between p-4">
          <Link to="/notes" className="text-xl font-bold text-emerald-700">
            Leafnote
          </Link>
          {user ? (
            <div className="flex items-center gap-4 text-sm">
              <span>Hi, {user.name}</span>
              <button type="button" onClick={handleLogout} className="text-emerald-700 hover:underline">
                Log out
              </button>
            </div>
          ) : (
            <div className="flex gap-4 text-sm">
              <Link to="/login">Login</Link>
              <Link to="/signup">Sign up</Link>
            </div>
          )}
        </nav>
      </header>
      <main className="mx-auto max-w-4xl p-4">
        <Outlet />
      </main>
    </div>
  );
}
