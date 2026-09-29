import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase-config';
import styles from '../styles/pages/Auth.module.css';
import ui from '../components/ui/ui.module.css';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const signInWithGoogle = async () => {
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (err) setError(err.message);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) {
      setBusy(false);
      setError(signUpError.message);
      return;
    }
    const user = data.user;
    if (!user) {
      setBusy(false);
      setError('Check your inbox to confirm your email, then log in.');
      return;
    }
    const { error: insertError } = await supabase
      .from('users')
      .upsert(
        { id: user.id, username: null, email: user.email, is_admin: false, favorites: [], projects: [], trash: [] },
        { onConflict: 'id', ignoreDuplicates: true }
      );
    setBusy(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    navigate('/set-username');
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div>
          <h1 className={styles.title}>Create your account</h1>
          <p className={styles.sub}>A journal for the work behind the work.</p>
        </div>
        {error && <div className={styles.error}>{error}</div>}
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="reg-email">Email</label>
            <input id="reg-email" className={ui.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="reg-password">Password</label>
            <input id="reg-password" className={ui.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
          </div>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="reg-confirm">Confirm password</label>
            <input id="reg-confirm" className={ui.input} type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required autoComplete="new-password" />
          </div>
          <button type="submit" className={`${ui.btn} ${ui.btnPrimary} ${styles.full}`} disabled={busy}>
            {busy ? 'Creating…' : 'Sign up'}
          </button>
        </form>
        <div className={styles.divider}>or</div>
        <button type="button" className={`${ui.btn} ${styles.full}`} onClick={signInWithGoogle}>Continue with Google</button>
        <p className={styles.foot}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
