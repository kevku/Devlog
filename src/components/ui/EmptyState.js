import React from 'react';
import ui from './ui.module.css';

export default function EmptyState({ icon, title, body, action }) {
  return (
    <div className={ui.empty}>
      {icon}
      <div className={ui.emptyTitle}>{title}</div>
      {body && <div className={ui.emptyBody}>{body}</div>}
      {action}
    </div>
  );
}
