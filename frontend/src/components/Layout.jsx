import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookHeart, BookOpen, Home, NotebookPen, Timer, User } from 'lucide-react';
import { cn } from './ui.jsx';

const TABS = [
  { to: '/', label: 'Accueil', icon: Home, end: true },
  { to: '/journal', label: 'Journal', icon: BookHeart },
  { to: '/notes', label: 'Notes', icon: NotebookPen },
  { to: '/quran', label: 'Coran', icon: BookOpen },
  { to: '/tools', label: 'Chrono', icon: Timer },
  { to: '/profile', label: 'Profil', icon: User },
];

export default function Layout() {
  const { pathname } = useLocation();
  // Pas de barre du bas dans l'éditeur d'entrée (plus de place pour écrire)
  const hideNav = pathname.startsWith('/journal/') || pathname.startsWith('/quran/') || pathname === '/ai';

  return (
    <div className="mx-auto min-h-screen max-w-md">
      <main className={cn('rise', hideNav ? 'pb-0' : 'pb-28')}>
        <Outlet />
      </main>
      {!hideNav && (
        <nav className="pb-safe fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md rounded-t-xl bg-surface-container-lowest px-1.5 pt-2 shadow-lift">
          <ul className="flex justify-around">
            {TABS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end}
                  className={({ isActive }) =>
                    cn('flex min-w-12 flex-col items-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-semibold transition',
                      isActive ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant')}>
                  <Icon size={22} />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
