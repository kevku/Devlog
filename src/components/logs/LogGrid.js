import React from 'react';
import styles from './Grid.module.css';

export default function LogGrid({ children }) {
  return (
    <div className={styles.scroll}>
      <div className={styles.grid}>{children}</div>
    </div>
  );
}
