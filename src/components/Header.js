import React from 'react';
import { Link } from 'react-router-dom';
import styles from '../styles/Header.module.css';

/** Header for the public pages only. Signed-in pages use the sidebar. */
export default function Header() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        <span className={styles.mark}>D</span>
        <span className={styles.wordmark}>Devlog</span>
      </Link>
      <nav className={styles.nav}>
        <Link to="/login" className={styles.link}>Log in</Link>
        <Link to="/register" className={`${styles.link} ${styles.linkPrimary}`}>Sign up</Link>
      </nav>
    </header>
  );
}
