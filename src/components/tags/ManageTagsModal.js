import React, { useState } from 'react';
import { LuCheck, LuPencil, LuTrash2, LuX } from 'react-icons/lu';
import Modal from '../ui/Modal';
import { tagCounts, useWorkspace } from '../../context/WorkspaceProvider';
import { plural } from '../../lib/format';
import styles from './ManageTagsModal.module.css';
import ui from '../ui/ui.module.css';

/** Rename or delete tags across every log. */
export default function ManageTagsModal({ onClose }) {
  const { activeLogs, allTags, renameTag, deleteTag } = useWorkspace();
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');
  const counts = tagCounts(activeLogs, allTags);

  const startEdit = (name) => {
    setEditing(name);
    setDraft(name);
  };

  const commit = async () => {
    if (editing && draft.trim() && draft.trim() !== editing) await renameTag(editing, draft);
    setEditing(null);
  };

  const remove = async (name, count) => {
    const ok = count === 0 || window.confirm(`Remove "${name}" from ${plural(count, 'log')}?`);
    if (ok) await deleteTag(name);
  };

  return (
    <Modal title="Manage tags" onClose={onClose} footer={<button type="button" className={`${ui.btn} ${ui.btnPrimary}`} onClick={onClose}>Done</button>}>
      {counts.length === 0 && <p className={ui.hint}>No tags yet. Add one from the filter bar or inside a log.</p>}
      <div>
        {counts.map(({ name, count }) => (
          <div key={name} className={styles.row}>
            {editing === name ? (
              <>
                <input
                  className={`${ui.input} ${styles.editInput}`}
                  value={draft}
                  autoFocus
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commit();
                    if (e.key === 'Escape') setEditing(null);
                  }}
                />
                <button type="button" className={`${ui.btn} ${ui.btnIcon}`} onClick={commit} title="Save"><LuCheck /></button>
                <button type="button" className={`${ui.btn} ${ui.btnIcon}`} onClick={() => setEditing(null)} title="Cancel"><LuX /></button>
              </>
            ) : (
              <>
                <span className={ui.pill}>{name}</span>
                <span className={styles.name} />
                <span className={styles.count}>{plural(count, 'log')}</span>
                <button type="button" className={`${ui.btn} ${ui.btnIcon}`} onClick={() => startEdit(name)} title="Rename"><LuPencil /></button>
                <button type="button" className={`${ui.btn} ${ui.btnIcon}`} onClick={() => remove(name, count)} title="Delete"><LuTrash2 /></button>
              </>
            )}
          </div>
        ))}
      </div>
    </Modal>
  );
}

/** Small prompt used by "+ tag". */
export function TagNameModal({ onClose, onSubmit }) {
  const [name, setName] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(name.trim().replace(/\s+/g, '-').toLowerCase());
    onClose();
  };
  return (
    <Modal
      title="New tag"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={ui.btn} onClick={onClose}>Cancel</button>
          <button type="submit" form="tag-form" className={`${ui.btn} ${ui.btnPrimary}`} disabled={!name.trim()}>Add tag</button>
        </>
      }
    >
      <form id="tag-form" onSubmit={submit} className={ui.field}>
        <label className={ui.label} htmlFor="tag-name">Name</label>
        <input id="tag-name" className={ui.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="system-prompt" autoFocus />
        <span className={ui.hint}>Spaces become hyphens. The tag shows in the filter bar right away.</span>
      </form>
    </Modal>
  );
}
