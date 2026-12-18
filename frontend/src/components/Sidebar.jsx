import { NavLink } from 'react-router-dom';
import { LayoutDashboard, LogOut, NotebookPen, UserRound, X } from 'lucide-react';
import Logo from './Logo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/notes', label: 'My notes', icon: NotebookPen },
  { to: '/profile', label: 'My profile', icon: UserRound },
];

const baseItem =
  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150';

export default function Sidebar({ isOpen, onClose, user, onLogout }) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close menu overlay"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-[1px] lg:hidden"
        />
      )}
      <aside
        id="app-sidebar"
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto bg-sage-800/95 px-4 backdrop-blur py-6 text-white transition-[transform,visibility] duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible'
        }`}
      >
        <div className="mb-8 flex items-center justify-between px-2">
          <Logo tone="light" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-md p-1.5 text-white/80 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <nav>
          <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-white/50 uppercase">Menu</p>
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${baseItem} ${
                      isActive
                        ? 'bg-white/15 text-white shadow-inner'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon aria-hidden="true" className="size-[18px]" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-white/15 pt-4">
          {user && (
            <div className="flex items-center gap-3 px-2">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-sm font-semibold uppercase"
              >
                {user.name.charAt(0)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-white/65">{user.email}</p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            className={`${baseItem} text-white/85 hover:bg-white/10 hover:text-white`}
          >
            <LogOut aria-hidden="true" className="size-[18px]" />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
