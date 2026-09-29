import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { LuFolder, LuPin, LuTag } from 'react-icons/lu';
import { AuthContext } from '../context/AuthProvider';
import styles from '../styles/pages/Home.module.css';

export default function HomePage() {
  const { user } = useContext(AuthContext);
  return (
    <section className={styles.hero}>
      <span className={styles.mark}>D</span>
      <h1 className={styles.title}>Devlog</h1>
      <p className={styles.sub}>
        A developer's journal. Keep prompts, notes and decisions in one place, filed by project and tagged so you can find them again.
      </p>
      <div className={styles.actions}>
        {user ? (
          <Link to="/dashboard" className={styles.primary}>Open dashboard</Link>
        ) : (
          <>
            <Link to="/register" className={styles.primary}>Get started</Link>
            <Link to="/login" className={styles.secondary}>Log in</Link>
          </>
        )}
      </div>
      <div className={styles.features}>
        <div className={styles.feature}>
          <div className={styles.featureTitle}><LuFolder /> Projects</div>
          <div className={styles.featureBody}>Every log carries its project's colour, so the grid reads at a glance.</div>
        </div>
        <div className={styles.feature}>
          <div className={styles.featureTitle}><LuTag /> Tags</div>
          <div className={styles.featureBody}>Filter by tag from the bar. Rename or remove one everywhere in a click.</div>
        </div>
        <div className={styles.feature}>
          <div className={styles.featureTitle}><LuPin /> Favorites and trash</div>
          <div className={styles.featureBody}>Pin what matters. Nothing is deleted until you say so.</div>
        </div>
      </div>
    </section>
  );
}
