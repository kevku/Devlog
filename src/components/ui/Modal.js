import React, { useEffect } from 'react';
import { LuX } from 'react-icons/lu';
import ui from './ui.module.css';

/**
 * Minimal modal. Closes on overlay click and Escape.
 * Pass `footer` for the action row.
 */
export default function Modal({ title, onClose, children, footer, wide = false }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={ui.overlay} onMouseDown={onClose} role="presentation">
      <div
        className={`${ui.modal} ${wide ? ui.modalWide : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className={ui.modalHeader}>
          <h2 className={ui.modalTitle}>{title}</h2>
          <button type="button" className={`${ui.btn} ${ui.btnIcon}`} onClick={onClose} aria-label="Close">
            <LuX />
          </button>
        </div>
        <div className={ui.modalBody}>{children}</div>
        {footer && <div className={ui.modalFooter}>{footer}</div>}
      </div>
    </div>
  );
}
