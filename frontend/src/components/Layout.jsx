import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BriefcaseBusiness, CalendarDays, BarChart3, Bell, StickyNote, UserCircle, Moon, Sun, LogOut, Menu, X } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const links = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/applications', 'Applications', BriefcaseBusiness],
  ['/interviews', 'Interviews', CalendarDays],
  ['/calendar', 'Calendar', CalendarDays],
  ['/analytics', 'Analytics', BarChart3],
  ['/followups', 'Follow-ups', StickyNote],
  ['/notifications', 'Notifications', Bell],
  ['/profile', 'Profile', UserCircle]
];

export default function Layout() {
  const [dark, setDark] = useState(() => localStorage.getItem('interntrack_theme') === 'dark');
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('interntrack_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    api.get('/notifications').then(({ data }) => setUnread(data.notifications.filter((item) => !item.read).length)).catch(() => {});
  }, []);

  const signOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="brand"><div className="brand-mark">IT</div><span>InternTrack</span><button className="icon-button close-menu" onClick={() => setOpen(false)}><X /></button></div>
        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <Icon size={18} /><span>{label}</span>{label === 'Notifications' && unread > 0 && <b className="badge-count">{unread}</b>}
            </NavLink>
          ))}
        </nav>
        <button className="sidebar-user" onClick={() => navigate('/profile')}><div className="avatar">{user?.name?.charAt(0)?.toUpperCase()}</div><div><strong>{user?.name}</strong><small>{user?.email}</small></div></button>
      </aside>
      {open && <button className="overlay" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setOpen(true)}><Menu /></button>
          <div className="topbar-actions">
            <button className="icon-button" title="Toggle theme" onClick={() => setDark((value) => !value)}>{dark ? <Sun /> : <Moon />}</button>
            <button className="icon-button" title="Notifications" onClick={() => navigate('/notifications')}><Bell /><span className="notification-dot" /></button>
            <button className="icon-button" title="Sign out" onClick={signOut}><LogOut /></button>
          </div>
        </header>
        <section className="page-content"><Outlet /></section>
      </main>
    </div>
  );
}
