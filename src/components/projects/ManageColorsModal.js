import React from 'react';
import Modal from '../ui/Modal';
import ColorPicker from '../ui/ColorPicker';
import ColorDot from '../ui/ColorDot';
import { useWorkspace } from '../../context/WorkspaceProvider';
import ui from '../ui/ui.module.css';

/** Change every project's colour from one place. */
export default function ManageColorsModal({ onClose }) {
  const { projects, updateProject } = useWorkspace();

  return (
    <Modal title="Manage colours" onClose={onClose} wide footer={<button type="button" className={`${ui.btn} ${ui.btnPrimary}`} onClick={onClose}>Done</button>}>
      {projects.length === 0 && <p className={ui.hint}>No projects yet.</p>}
      {projects.map((p) => (
        <div key={p.id} className={ui.field}>
          <span className={ui.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ColorDot color={p.color} size={9} />
            {p.name}
          </span>
          <ColorPicker value={p.color} onChange={(color) => updateProject(p.id, { color })} />
        </div>
      ))}
    </Modal>
  );
}
