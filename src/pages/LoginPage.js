import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase-config';
import styles from '../styles/pages/Auth.module.css';
import ui from '../components/ui/ui.module.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (err) setError(err.message);
    else navigate('/dashboard');
  };

  const signInWithGoogle = async () => {
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (err) setError(err.message);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div>
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.sub}>Log in to your Devlog workspace.</p>
        </div>
        {error && <div className={styles.error}>{error}</div>}
        <form className={styles.form} onSubmit={handleLogin}>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="login-email">Email</label>
            <input id="login-email" className={ui.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="login-password">Password</label>
            <input id="login-password" className={ui.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <button type="submit" className={`${ui.btn} ${ui.btnPrimary} ${styles.full}`} disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </button>
        </form>
        <div className={styles.divider}>or</div>
        <button type="button" className={`${ui.btn} ${styles.full}`} onClick={signInWithGoogle}>Continue with Google</button>
        <p className={styles.foot}>
          No account? <Link to="/register">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
