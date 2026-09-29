import React from 'react';
import { Link } from 'react-router-dom';
import styles from '../styles/pages/Home.module.css';

export default function ErrorPage() {
  return (
    <div className="public-layout">
      <section className={styles.hero}>
        <span className={styles.mark}>D</span>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.sub}>That link does not go anywhere. Head back to your logs.</p>
        <div className={styles.actions}>
          <Link to="/dashboard" className={styles.primary}>Go to dashboard</Link>
        </div>
      </section>
    </div>
  );
}
