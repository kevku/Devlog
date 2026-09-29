import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LuFolder,
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuSettings,
  LuStar,
  LuTrash2,
} from 'react-icons/lu';
import { supabase } from '../../supabase-config';
import { useWorkspace } from '../../context/WorkspaceProvider';
import { initialOf } from '../../lib/format';
import styles from './Sidebar.module.css';

/**
 * Flat navigation: Dashboard, Projects, Favorites, Trash, Settings.
 * The hamburger lives here (top-left) and stays put in the collapsed rail.
 */
export default function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const { username, activeLogs, projects, favoriteLogs, trashedLogs } = useWorkspace();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) navigate('/login');
  };

  const items = [
    { to: '/dashboard', label: 'Dashboard', icon: <LuLayoutDashboard />, count: activeLogs.length },
    { to: '/projects', label: 'Projects', icon: <LuFolder />, count: projects.length },
    { to: '/favorites', label: 'Favorites', icon: <LuStar />, count: favoriteLogs.length },
    { to: '/trash', label: 'Trash', icon: <LuTrash2 />, count: trashedLogs.length || null },
    { to: '/settings', label: 'Settings', icon: <LuSettings />, count: null },
  ];

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.top}>
        <button
          type="button"
          className={styles.hamburger}
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
        >
          <LuMenu />
        </button>
        <Link to="/dashboard" className={styles.brand}>
          <span className={styles.mark}>D</span>
          <span className={styles.wordmark}>Devlog</span>
        </Link>
      </div>

      <nav className={styles.nav} aria-label="Primary">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
          >
            {item.icon}
            <span className={styles.itemLabel}>{item.label}</span>
            {item.count != null && <span className={styles.count}>{item.count}</span>}
          </NavLink>
        ))}
      </nav>

      <div className={styles.bottom}>
        <Link to="/settings" className={styles.user} title={username}>
          <span className={styles.avatar}>{initialOf(username)}</span>
          <span className={styles.username}>{username}</span>
        </Link>
        <button type="button" className={styles.logout} onClick={handleLogout} title="Sign out" aria-label="Sign out">
          <LuLogOut />
        </button>
      </div>
    </aside>
  );
}
