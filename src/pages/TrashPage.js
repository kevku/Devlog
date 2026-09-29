import React, { useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LuTrash2 } from 'react-icons/lu';
import { useWorkspace } from '../context/WorkspaceProvider';
import Toolbar from '../components/shell/Toolbar';
import LogGrid from '../components/logs/LogGrid';
import LogCard from '../components/logs/LogCard';
import EmptyState from '../components/ui/EmptyState';
import { plural } from '../lib/format';
import ui from '../components/ui/ui.module.css';

export default function TrashPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, trashedLogs, projectsById, restoreLog, deleteLogForever, emptyTrash } = useWorkspace();
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return trashedLogs;
    return trashedLogs.filter((l) => (l.title || '').toLowerCase().includes(q) || (l.content || '').toLowerCase().includes(q));
  }, [trashedLogs, query]);

  const handleEmpty = async () => {
    if (window.confirm(`Permanently delete ${plural(trashedLogs.length, 'log')}? This cannot be undone.`)) await emptyTrash();
  };

  const handleDeleteForever = async (log) => {
    if (window.confirm(`Permanently delete "${log.title || 'Untitled log'}"?`)) await deleteLogForever(log.id);
  };

  return (
    <>
      <Toolbar
        title={<h1>Trash</h1>}
        search={{ value: query, onChange: setQuery, placeholder: 'Search trash', inputRef: searchRef }}
      >
        {trashedLogs.length > 0 && (
          <button type="button" className={`${ui.btn} ${ui.btnDanger}`} onClick={handleEmpty}>
            <LuTrash2 /> Empty trash
          </button>
        )}
      </Toolbar>

      <LogGrid>
        {loading ? (
          <EmptyState title="Loading…" />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<LuTrash2 />}
            title={query ? 'Nothing matches' : 'Trash is empty'}
            body={query ? 'Try a different search.' : 'Logs you move to trash stay here until you restore or delete them.'}
          />
        ) : (
          visible.map((log) => (
            <LogCard
              key={log.id}
              variant="trash"
              log={log}
              project={projectsById[log.project_id]}
              onOpen={(l) => navigate(`/notes/${l.id}`, { state: { from: location.pathname } })}
              onRestore={(l) => restoreLog(l.id)}
              onDeleteForever={handleDeleteForever}
            />
          ))
        )}
      </LogGrid>
    </>
  );
}
