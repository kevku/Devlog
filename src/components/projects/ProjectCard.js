import React from 'react';
import { LuArchive, LuArchiveRestore, LuEllipsis, LuFolderOpen, LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import ColorDot from '../ui/ColorDot';
import Dropdown from '../ui/Dropdown';
import { colorHex } from '../../lib/colors';
import { formatRelative, plural } from '../../lib/format';
import styles from './ProjectCard.module.css';
import ui from '../ui/ui.module.css';

/** Card sized for a project: name, description, two recent logs, counts. */
export default function ProjectCard({ project, logs, onOpen, onEdit, onToggleArchive, onDelete }) {
  const recent = logs
    .slice()
    .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));
  const favourites = logs.filter((l) => l.is_favorite).length;
  const lastActivity = recent[0]?.updated_at || project.updated_at || project.created_at;

  const meta = project.archived
    ? `${plural(logs.length, 'log')} · Archived`
    : `${plural(logs.length, 'log')} · ${plural(favourites, 'favourite')}`;

  return (
    <article
      className={`${styles.card} ${project.archived ? styles.archived : ''}`}
      style={{ '--spine': colorHex(project.color) }}
      onClick={() => onOpen(project)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(project);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={project.name}
    >
      <div className={styles.head}>
        <span className={styles.name}>
          <ColorDot color={project.color} size={9} />
          {project.name}
        </span>
        <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <Dropdown
            trigger={({ toggle }) => (
              <button type="button" className={`${ui.btn} ${ui.btnIcon} ${styles.menuBtn}`} onClick={toggle} aria-label="Project actions">
                <LuEllipsis />
              </button>
            )}
            items={[
              { key: 'open', label: 'Open', icon: <LuFolderOpen />, onSelect: () => onOpen(project) },
              { key: 'edit', label: 'Edit', icon: <LuPencil />, onSelect: () => onEdit(project) },
              {
                key: 'archive',
                label: project.archived ? 'Unarchive' : 'Archive',
                icon: project.archived ? <LuArchiveRestore /> : <LuArchive />,
                onSelect: () => onToggleArchive(project),
              },
              { divider: true },
              { key: 'delete', label: 'Delete project', icon: <LuTrash2 />, danger: true, onSelect: () => onDelete(project) },
            ]}
          />
        </div>
      </div>

      <p className={`${styles.desc} ${project.description ? '' : styles.descEmpty}`}>
        {project.description || 'No description yet.'}
      </p>

      {recent.length ? (
        <ul className={styles.recent}>
          {recent.slice(0, 2).map((l) => (
            <li key={l.id}>{l.title || 'Untitled log'}</li>
          ))}
        </ul>
      ) : (
        <div className={styles.recentEmpty}>No logs filed here yet.</div>
      )}

      <div className={styles.foot}>
        <span className={styles.meta}>{meta}</span>
        <time dateTime={lastActivity}>{formatRelative(lastActivity)}</time>
      </div>
    </article>
  );
}

export function NewProjectCard({ onClick }) {
  return (
    <button type="button" className={styles.newCard} onClick={onClick}>
      <span className={styles.newIcon}><LuPlus /></span>
      <span className={styles.newTitle}>New project</span>
      <span className={styles.newBody}>Name it, pick a colour. Logs you file here inherit it.</span>
    </button>
  );
}
