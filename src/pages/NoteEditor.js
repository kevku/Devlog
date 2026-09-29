import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useDebouncedCallback } from 'use-debounce';
import { LuArchiveRestore, LuArrowLeft, LuColumns2, LuEye, LuPenLine, LuPin, LuTrash2 } from 'react-icons/lu';
import { useWorkspace } from '../context/WorkspaceProvider';
import ColorDot from '../components/ui/ColorDot';
import TagInput from '../components/tags/TagInput';
import styles from '../styles/pages/NoteEditor.module.css';
import ui from '../components/ui/ui.module.css';

const MODES = [
  { value: 'edit', label: 'Edit', icon: <LuPenLine /> },
  { value: 'split', label: 'Split', icon: <LuColumns2 /> },
  { value: 'preview', label: 'Preview', icon: <LuEye /> },
];

export default function NoteEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, logs, projects, projectsById, allTags, updateLog, toggleFavorite, trashLog, restoreLog, createTag } =
    useWorkspace();

  const log = logs.find((l) => String(l.id) === String(id));
  const backTo = location.state?.from || '/dashboard';

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mode, setMode] = useState('split');
  const [saving, setSaving] = useState(false);
  const loadedId = useRef(null);

  // Seed local state once per log id so autosave round-trips don't move the caret.
  useEffect(() => {
    if (log && loadedId.current !== log.id) {
      loadedId.current = log.id;
      setTitle(log.title || '');
      setContent(log.content || '');
    }
  }, [log]);

  const debouncedSave = useDebouncedCallback(async (nextTitle, nextContent) => {
    setSaving(true);
    await updateLog(id, { title: nextTitle, content: nextContent });
    setSaving(false);
  }, 800);

  useEffect(() => () => debouncedSave.flush(), [debouncedSave]);

  if (loading) return <div className="app-loading">Loading…</div>;
  if (!log) return <Navigate to="/dashboard" replace />;

  const project = projectsById[log.project_id];

  const onTitle = (e) => {
    setTitle(e.target.value);
    debouncedSave(e.target.value, content);
  };
  const onContent = (e) => {
    setContent(e.target.value);
    debouncedSave(title, e.target.value);
  };
  const back = () => {
    debouncedSave.flush();
    navigate(backTo);
  };
  const moveToTrash = async () => {
    debouncedSave.flush();
    await trashLog(log.id);
    navigate(backTo === `/notes/${id}` ? '/dashboard' : backTo);
  };

  return (
    <div className={styles.editor}>
      <div className={styles.bar}>
        <button type="button" className={`${ui.btn} ${ui.btnGhost}`} onClick={back}>
          <LuArrowLeft /> Back
        </button>

        <label className={styles.projectSelect} title="Project">
          <ColorDot color={project?.color} size={9} />
          <select value={log.project_id || ''} onChange={(e) => updateLog(log.id, { project_id: e.target.value || null })}>
            <option value="">Unfiled</option>
            {projects
              .filter((p) => !p.archived || p.id === log.project_id)
              .map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
          </select>
        </label>

        <button
          type="button"
          className={`${ui.btn} ${ui.btnIcon}`}
          onClick={() => toggleFavorite(log)}
          title={log.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={log.is_favorite}
          style={log.is_favorite ? { color: 'var(--text)' } : undefined}
        >
          <LuPin />
        </button>

        <span className={styles.spacer} />

        {saving && <span className={styles.saving}>Saving…</span>}

        <div className={ui.segmented} role="tablist" aria-label="Editor mode">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              role="tab"
              aria-selected={mode === m.value}
              className={`${ui.segment} ${mode === m.value ? ui.segmentActive : ''}`}
              onClick={() => setMode(m.value)}
            >
              {m.icon}
              {m.label}
            </button>
          ))}
        </div>

        {log.deleted_at ? (
          <button type="button" className={ui.btn} onClick={() => restoreLog(log.id)}>
            <LuArchiveRestore /> Restore
          </button>
        ) : (
          <button type="button" className={`${ui.btn} ${ui.btnIcon}`} onClick={moveToTrash} title="Move to trash">
            <LuTrash2 />
          </button>
        )}
      </div>

      <div className={styles.meta}>
        {log.deleted_at && <span className={styles.trashed}>This log is in the trash. Restore it to keep editing.</span>}
        <input
          className={styles.titleInput}
          type="text"
          value={title}
          onChange={onTitle}
          placeholder="Untitled log"
          disabled={Boolean(log.deleted_at)}
        />
        <TagInput
          value={log.tags || []}
          suggestions={allTags}
          onCreate={createTag}
          onChange={(tags) => updateLog(log.id, { tags })}
        />
      </div>

      <div className={styles.body}>
        {mode !== 'preview' && (
          <div className={styles.pane}>
            <textarea
              className={styles.textarea}
              value={content}
              onChange={onContent}
              placeholder="Write in markdown…"
              disabled={Boolean(log.deleted_at)}
            />
          </div>
        )}
        {mode !== 'edit' && (
          <div className={`${styles.pane} ${styles.preview}`}>
            <div style={{ width: '100%' }}>
              {content.trim() ? <ReactMarkdown>{content}</ReactMarkdown> : <p className={styles.previewEmpty}>Nothing to preview yet.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
