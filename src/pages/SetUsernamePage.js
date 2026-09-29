import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase-config';
import { AuthContext } from '../context/AuthProvider';
import styles from '../styles/pages/Auth.module.css';
import ui from '../components/ui/ui.module.css';

export default function SetUsernamePage() {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [hasRow, setHasRow] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('users')
      .select('username')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        setHasRow(Boolean(data));
        if (data?.username) navigate('/dashboard', { replace: true });
      });
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const next = username.trim();
    if (!/^[a-zA-Z0-9]+$/.test(next)) {
      setError('Usernames are letters and numbers only.');
      return;
    }
    setBusy(true);
    const { data: taken, error: checkError } = await supabase.from('users').select('id').eq('username', next);
    if (checkError) {
      setBusy(false);
      setError(checkError.message);
      return;
    }
    if (taken.length) {
      setBusy(false);
      setError('That username is taken. Try another.');
      return;
    }
    const { error: saveError } = hasRow
      ? await supabase.from('users').update({ username: next }).eq('id', user.id)
      : await supabase
          .from('users')
          .insert({ id: user.id, username: next, email: user.email, is_admin: false, favorites: [], projects: [], trash: [] });
    setBusy(false);
    if (saveError) setError(saveError.message);
    else navigate('/dashboard', { replace: true });
  };

  return (
    <div className={`public-layout ${styles.wrap}`}>
      <div className={styles.card}>
        <div>
          <h1 className={styles.title}>Pick a username</h1>
          <p className={styles.sub}>It shows in the sidebar. Letters and numbers only.</p>
        </div>
        {error && <div className={styles.error}>{error}</div>}
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="set-username">Username</label>
            <input id="set-username" className={ui.input} value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
          </div>
          <button type="submit" className={`${ui.btn} ${ui.btnPrimary} ${styles.full}`} disabled={busy}>
            {busy ? 'Saving…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
