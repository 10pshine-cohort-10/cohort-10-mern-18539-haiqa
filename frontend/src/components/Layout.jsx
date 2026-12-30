import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import Logo from './Logo';
import heroBanner from '../assets/hero-banner.jpg';
import useAuth from '../hooks/useAuth';

export default function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="relative min-h-screen text-ink lg:flex">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-cream"
      >
        <img src={heroBanner} alt="" className="size-full scale-105 object-cover opacity-60 blur-[3px]" />
        <div className="absolute inset-0 bg-linear-to-br from-cream/75 via-cream/45 to-sage-100/55" />
      </div>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-cream/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open menu"
            aria-controls="app-sidebar"
            aria-expanded={isSidebarOpen}
            className="rounded-lg p-2 text-ink hover:bg-sage-100"
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>
          <Logo />
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 animate-fade-in px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
