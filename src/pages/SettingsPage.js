import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuLogOut, LuTrash2 } from 'react-icons/lu';
import { supabase } from '../supabase-config';
import { useWorkspace } from '../context/WorkspaceProvider';
import Toolbar from '../components/shell/Toolbar';
import { initialOf, plural } from '../lib/format';
import styles from '../styles/pages/Settings.module.css';
import ui from '../components/ui/ui.module.css';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, username, activeLogs, projects, allTags, trashedLogs, emptyTrash } = useWorkspace();
  const [draft, setDraft] = useState(username || '');
  const [savedName, setSavedName] = useState(username || '');
  const [status, setStatus] = useState({ error: '', ok: '' });
  const [busy, setBusy] = useState(false);

  const saveUsername = async (e) => {
    e.preventDefault();
    const next = draft.trim();
    setStatus({ error: '', ok: '' });
    if (!/^[a-zA-Z0-9]+$/.test(next)) {
      setStatus({ error: 'Usernames are letters and numbers only.', ok: '' });
      return;
    }
    if (next === savedName) return;
    setBusy(true);
    const { data: taken } = await supabase.from('users').select('id').eq('username', next).neq('id', user.id);
    if (taken && taken.length) {
      setStatus({ error: 'That username is taken.', ok: '' });
      setBusy(false);
      return;
    }
    const { error } = await supabase.from('users').update({ username: next }).eq('id', user.id);
    setBusy(false);
    if (error) setStatus({ error: error.message, ok: '' });
    else {
      setSavedName(next);
      setStatus({ error: '', ok: 'Username updated. It shows in the sidebar after your next reload.' });
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) navigate('/login');
  };

  const handleEmpty = async () => {
    if (window.confirm(`Permanently delete ${plural(trashedLogs.length, 'log')}?`)) await emptyTrash();
  };

  return (
    <>
      <Toolbar title={<h1>Settings</h1>} />
      <div className={styles.scroll}>
        <div className={styles.page}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Profile</h2>
            <form className={styles.row} onSubmit={saveUsername}>
              <span className={styles.avatar}>{initialOf(draft || savedName)}</span>
              <div className={ui.field}>
                <label className={ui.label} htmlFor="settings-username">Username</label>
                <input id="settings-username" className={ui.input} value={draft} onChange={(e) => setDraft(e.target.value)} />
              </div>
              <button type="submit" className={`${ui.btn} ${ui.btnPrimary}`} disabled={busy || draft.trim() === savedName} style={{ alignSelf: 'flex-end' }}>
                {busy ? 'Saving…' : 'Save'}
              </button>
            </form>
            {status.error && <span className={ui.errorText}>{status.error}</span>}
            {status.ok && <span className={styles.success}>{status.ok}</span>}
            <div className={ui.field}>
              <span className={ui.label}>Email</span>
              <input className={ui.input} value={user?.email || ''} readOnly disabled />
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Workspace</h2>
            <div className={styles.stats}>
              <div className={styles.stat}><div className={styles.statValue}>{activeLogs.length}</div><div className={styles.statLabel}>Logs</div></div>
              <div className={styles.stat}><div className={styles.statValue}>{projects.length}</div><div className={styles.statLabel}>Projects</div></div>
              <div className={styles.stat}><div className={styles.statValue}>{allTags.length}</div><div className={styles.statLabel}>Tags</div></div>
            </div>
            <div className={styles.row}>
              <span className={styles.sectionBody}>{plural(trashedLogs.length, 'log')} in trash.</span>
              <button type="button" className={`${ui.btn} ${ui.btnDanger}`} onClick={handleEmpty} disabled={!trashedLogs.length}>
                <LuTrash2 /> Empty trash
              </button>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Account</h2>
            <div className={styles.row}>
              <span className={styles.sectionBody}>Signed in as {user?.email}.</span>
              <button type="button" className={ui.btn} onClick={signOut}>
                <LuLogOut /> Sign out
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
