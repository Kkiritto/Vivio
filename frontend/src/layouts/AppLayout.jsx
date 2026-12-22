import {
  CircleHelp,
  Clock3,
  Home,
  LibraryBig,
  LogOut,
  Settings,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

import { useAppData } from '../context/AppContext.jsx';
import VivioLogo from '../components/ui/VivioLogo.jsx';

const mainNavigation = [
  { label: 'Главная', path: '/', icon: Home, end: true },
  { label: 'Пациенты', path: '/patients', icon: UsersRound },
  { label: 'Профиль', path: '/profile', icon: UserRound },
  { label: 'Сессии', path: '/sessions', icon: Clock3 },
  { label: 'Библиотека сцен', path: '/scenes', icon: LibraryBig },
];

const bottomNavigation = [
  { label: 'Помощь', path: '/help', icon: CircleHelp },
  { label: 'Настройки', path: '/settings', icon: Settings },
];

function getPageTitle(pathname) {
  if (pathname === '/') return 'Главная';
  if (pathname.startsWith('/patients')) return 'Пациенты';
  if (pathname.startsWith('/session')) return 'Сессии';
  if (pathname.startsWith('/sessions')) return 'Сессии';
  if (pathname.startsWith('/scenes')) return 'Библиотека сцен';
  if (pathname.startsWith('/profile')) return 'Профиль';
  if (pathname.startsWith('/help')) return 'Помощь';
  if (pathname.startsWith('/settings')) return 'Настройки';

  return 'VIVIO';
}

function NavigationItem({ item }) {
  const { label, path, icon: Icon, end } = item;

  return (
    <NavLink
      to={path}
      end={end}
      className={({ isActive }) =>
        `nav-item ${isActive ? 'nav-item--active' : ''}`
      }
    >
      <Icon size={16} strokeWidth={1.7} />
      <span>{label}</span>
    </NavLink>
  );
}

export default function AppLayout() {
  const location = useLocation();
  const { therapist } = useAppData();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink
          className="sidebar__brand"
          to="/"
          aria-label="VIVIO — главная"
        >
          <VivioLogo />
        </NavLink>

        <nav className="sidebar__nav" aria-label="Основная навигация">
          {mainNavigation.map((item) => (
            <NavigationItem key={item.path} item={item} />
          ))}

          <button
            className="nav-item nav-item--logout"
            type="button"
            onClick={() => {
              window.alert('Выход из аккаунта подключим вместе с авторизацией.');
            }}
          >
            <LogOut size={16} strokeWidth={1.7} />
            <span>Выход</span>
          </button>
        </nav>

        <nav
          className="sidebar__bottom"
          aria-label="Дополнительная навигация"
        >
          {bottomNavigation.map((item) => (
            <NavigationItem key={item.path} item={item} />
          ))}
        </nav>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar__title">{pageTitle}</div>

          <div className="topbar__therapist">
            <strong>{therapist.fullName}</strong>
            <span>{therapist.role}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}