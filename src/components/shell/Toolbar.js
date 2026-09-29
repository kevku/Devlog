import React, { useEffect } from 'react';
import { LuChevronDown, LuSearch } from 'react-icons/lu';
import Dropdown from '../ui/Dropdown';
import styles from './Toolbar.module.css';
import ui from '../ui/ui.module.css';

/**
 * Page header row: title · search (⌘K) · filter · sort · primary action.
 * `sort` = { value, options: [{ value, label }], onChange }.
 */
export default function Toolbar({
  title,
  search,
  filter,
  sort,
  primary,
  children,
}) {
  const inputRef = search?.inputRef;

  useEffect(() => {
    if (!inputRef) return undefined;
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [inputRef]);

  const activeSort = sort?.options.find((o) => o.value === sort.value);

  return (
    <header className={styles.toolbar}>
      <div className={styles.title}>{title}</div>

      {search && (
        <label className={styles.search}>
          <LuSearch />
          <input
            ref={inputRef}
            type="search"
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            placeholder={search.placeholder || 'Search'}
            aria-label={search.placeholder || 'Search'}
          />
          <span className={ui.kbd}>⌘K</span>
        </label>
      )}

      <div className={styles.right}>
        {children}
        {filter}
        {sort && (
          <Dropdown
            trigger={({ toggle }) => (
              <button type="button" className={ui.btn} onClick={toggle} aria-haspopup="menu">
                {activeSort?.label}
                <LuChevronDown className={styles.chev} />
              </button>
            )}
            items={sort.options.map((o) => ({
              key: o.value,
              label: o.label,
              active: o.value === sort.value,
              onSelect: () => sort.onChange(o.value),
            }))}
          />
        )}
        {primary && (
          <button type="button" className={`${ui.btn} ${ui.btnPrimary}`} onClick={primary.onClick}>
            {primary.icon}
            {primary.label}
          </button>
        )}
      </div>
    </header>
  );
}
