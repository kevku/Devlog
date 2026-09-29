import React from 'react';
import { LuArchiveRestore, LuPin, LuTrash2, LuX } from 'react-icons/lu';
import ColorDot from '../ui/ColorDot';
import { colorHex } from '../../lib/colors';
import { excerpt, formatRelative } from '../../lib/format';
import styles from './LogCard.module.css';
import ui from '../ui/ui.module.css';

/**
 * A log card: project (dot + name), title, excerpt, neutral tag pills and
 * edited date. A 3px spine on the left carries the project colour.
 */
export default function LogCard({
  log,
  project,
  onOpen,
  onToggleFavorite,
  onTrash,
  onRestore,
  onDeleteForever,
  variant = 'default',
}) {
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn?.(log);
  };
  const text = excerpt(log.content);
  const isTrash = variant === 'trash';

  return (
    <article
      className={styles.card}
      style={{ '--spine': colorHex(project?.color) }}
      onClick={() => onOpen?.(log)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.(log);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={log.title || 'Untitled log'}
    >
      <div className={styles.head}>
        <span className={styles.project}>
          <ColorDot color={project?.color} />
          {project?.name || 'Unfiled'}
        </span>
        <div className={styles.actions}>
          {isTrash ? (
            <>
              <button type="button" className={`${ui.btn} ${ui.btnIcon}`} onClick={stop(onRestore)} title="Restore">
                <LuArchiveRestore />
              </button>
              <button type="button" className={`${ui.btn} ${ui.btnIcon}`} onClick={stop(onDeleteForever)} title="Delete forever">
                <LuX />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`${ui.btn} ${ui.btnIcon} ${log.is_favorite ? styles.pinned : styles.hoverOnly}`}
                onClick={stop(onToggleFavorite)}
                title={log.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                aria-pressed={log.is_favorite}
              >
                <LuPin />
              </button>
              <button type="button" className={`${ui.btn} ${ui.btnIcon} ${styles.hoverOnly}`} onClick={stop(onTrash)} title="Move to trash">
                <LuTrash2 />
              </button>
            </>
          )}
        </div>
      </div>

      <h3 className={styles.title}>{log.title || 'Untitled log'}</h3>
      <p className={`${styles.excerpt} ${text ? '' : styles.excerptEmpty}`}>{text || 'Nothing written yet.'}</p>

      <div className={styles.foot}>
        <div className={styles.tags}>
          {(log.tags || []).slice(0, 3).map((t) => (
            <span key={t} className={`${ui.pill} ${ui.pillTiny}`}>{t}</span>
          ))}
          {(log.tags || []).length > 3 && (
            <span className={`${ui.pill} ${ui.pillTiny}`}>+{log.tags.length - 3}</span>
          )}
        </div>
        <time className={styles.time} dateTime={isTrash ? log.deleted_at : log.updated_at}>
          {isTrash ? `Deleted · ${formatRelative(log.deleted_at)}` : formatRelative(log.updated_at || log.created_at)}
        </time>
      </div>
    </article>
  );
}
