import React, { useId, useState } from 'react';
import { LuTag, LuX } from 'react-icons/lu';
import styles from './TagInput.module.css';

const normalise = (s) => s.trim().replace(/\s+/g, '-').toLowerCase();

/**
 * Chips + text input. Enter or comma adds a tag; Backspace on an empty
 * input removes the last one. `onCreate` is told about tags not yet known.
 */
export default function TagInput({ value = [], onChange, suggestions = [], onCreate, placeholder = 'Add tag…' }) {
  const [draft, setDraft] = useState('');
  const listId = useId();

  const add = (raw) => {
    const name = normalise(raw);
    if (!name) return;
    if (!value.includes(name)) {
      onChange([...value, name]);
      if (!suggestions.includes(name)) onCreate?.(name);
    }
    setDraft('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(draft);
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className={styles.wrap}>
      <LuTag />
      {value.map((t) => (
        <span key={t} className={styles.chip}>
          {t}
          <button type="button" className={styles.chipRemove} onClick={() => onChange(value.filter((v) => v !== t))} aria-label={`Remove ${t}`}>
            <LuX />
          </button>
        </span>
      ))}
      <input
        className={styles.input}
        list={listId}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => draft && add(draft)}
        placeholder={value.length ? '' : placeholder}
        aria-label="Tags"
      />
      <datalist id={listId}>
        {suggestions.filter((s) => !value.includes(s)).map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
    </div>
  );
}
