import React from 'react';
import styles from './FilterBar.module.css';
import ui from '../ui/ui.module.css';

/**
 * Row of pill filters with counts. `items` = [{ key, label, count, active, onClick }].
 * `trailing` is rendered right-aligned (e.g. "+ tag", "Manage tags").
 */
export default function FilterBar({ items, trailing }) {
  return (
    <div className={styles.bar}>
      <div className={styles.pills} role="tablist">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={item.active}
            className={`${ui.pill} ${ui.pillButton} ${item.active ? ui.pillActive : ''}`}
            onClick={item.onClick}
          >
            {item.label}
            {item.count != null && <span className={ui.pillCount}>{item.count}</span>}
          </button>
        ))}
      </div>
      {trailing && <div className={styles.trailing}>{trailing}</div>}
    </div>
  );
}

export function FilterLink({ icon, children, onClick }) {
  return (
    <button type="button" className={styles.link} onClick={onClick}>
      {icon}
      {children}
    </button>
  );
}
