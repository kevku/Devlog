import React, { useState } from 'react';
import Modal from '../ui/Modal';
import ColorPicker from '../ui/ColorPicker';
import { suggestColor } from '../../lib/colors';
import { useWorkspace } from '../../context/WorkspaceProvider';
import ui from '../ui/ui.module.css';

/** Create (project == null) or edit a project. */
export default function ProjectModal({ project, onClose, onSaved }) {
  const { projects, createProject, updateProject } = useWorkspace();
  const [name, setName] = useState(project?.name || '');
  const [description, setDescription] = useState(project?.description || '');
  const [color, setColor] = useState(project?.color || suggestColor(projects));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Give the project a name.');
      return;
    }
    setBusy(true);
    const patch = { name: trimmed, description: description.trim(), color };
    const row = project ? await updateProject(project.id, patch) : await createProject(patch);
    setBusy(false);
    if (row) {
      onSaved?.(row);
      onClose();
    }
  };

  return (
    <Modal
      title={project ? 'Edit project' : 'New project'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={ui.btn} onClick={onClose}>Cancel</button>
          <button type="submit" form="project-form" className={`${ui.btn} ${ui.btnPrimary}`} disabled={busy}>
            {busy ? 'Saving…' : project ? 'Save' : 'Create project'}
          </button>
        </>
      }
    >
      <form id="project-form" onSubmit={submit} className={ui.modalBody} style={{ padding: 0 }}>
        <div className={ui.field}>
          <label className={ui.label} htmlFor="project-name">Name</label>
          <input
            id="project-name"
            className={ui.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ledger API"
            autoFocus
          />
          {error && <span className={ui.errorText}>{error}</span>}
        </div>
        <div className={ui.field}>
          <label className={ui.label} htmlFor="project-desc">Description</label>
          <textarea
            id="project-desc"
            className={ui.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Payments service. Review prompts, migration notes and postmortems."
          />
        </div>
        <div className={ui.field}>
          <span className={ui.label}>Colour</span>
          <ColorPicker value={color} onChange={setColor} />
          <span className={ui.hint}>Logs filed under this project carry this colour on their spine.</span>
        </div>
      </form>
    </Modal>
  );
}
