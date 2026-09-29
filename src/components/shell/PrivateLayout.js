import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { LuTriangleAlert, LuX } from 'react-icons/lu';
import { supabase } from '../../supabase-config';
import { WorkspaceProvider, useWorkspace } from '../../context/WorkspaceProvider';
import Sidebar from './Sidebar';
import styles from './PrivateLayout.module.css';
import ui from '../ui/ui.module.css';

const STORAGE_KEY = 'devlog.sidebarCollapsed';

function ErrorBanner() {
  const { error, clearError } = useWorkspace();
  if (!error) return null;
  return (
    <div className={ui.banner} role="alert">
      <LuTriangleAlert />
      <span className={ui.bannerText}>{error}</span>
      <button type="button" className={styles.bannerClose} onClick={clearError} aria-label="Dismiss">
        <LuX />
      </button>
    </div>
  );
}

/**
 * Signed-in shell: sidebar + content. Makes sure the profile has a username
 * first, then provides the workspace data to every private page.
 */
export default function PrivateLayout({ user }) {
  const [profile, setProfile] = useState({ loading: true, username: null });
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === '1');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const { data } = await supabase.from('users').select('username').eq('id', user.id).maybeSingle();
      if (!cancelled) setProfile({ loading: false, username: data?.username || null });
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem(STORAGE_KEY, c ? '0' : '1');
      return !c;
    });
  };

  if (profile.loading) return <div className="app-loading">Loading…</div>;
  if (!profile.username) return <Navigate to="/set-username" replace />;

  return (
    <WorkspaceProvider user={user} username={profile.username}>
      <div className={styles.shell}>
        <Sidebar collapsed={collapsed} onToggle={toggle} />
        <div className={styles.main}>
          <ErrorBanner />
          <div className={styles.content}>
            <Outlet context={{ sidebarCollapsed: collapsed }} />
          </div>
        </div>
      </div>
    </WorkspaceProvider>
  );
}
