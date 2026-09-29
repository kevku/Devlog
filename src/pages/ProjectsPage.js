import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuFolder, LuPlus } from 'react-icons/lu';
import { useWorkspace } from '../context/WorkspaceProvider';
import Toolbar from '../components/shell/Toolbar';
import FilterBar, { FilterLink } from '../components/shell/FilterBar';
import LogGrid from '../components/logs/LogGrid';
import ProjectCard, { NewProjectCard } from '../components/projects/ProjectCard';
import ProjectModal from '../components/projects/ProjectModal';
import ManageColorsModal from '../components/projects/ManageColorsModal';
import EmptyState from '../components/ui/EmptyState';
import { plural } from '../lib/format';

const SORTS = [
  { value: 'active', label: 'Recently active' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'logs', label: 'Most logs' },
];

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { loading, projects, activeLogs, updateProject, deleteProject } = useWorkspace();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all'); // all | active | archived
  const [sort, setSort] = useState('active');
  const [modal, setModal] = useState(null); // { type: 'create' } | { type: 'edit', project } | { type: 'colors' }
  const searchRef = useRef(null);

  const logsByProject = useMemo(() => {
    const map = {};
    activeLogs.forEach((l) => {
      if (!l.project_id) return;
      (map[l.project_id] ||= []).push(l);
    });
    return map;
  }, [activeLogs]);

  const visible = useMemo(() => {
    const lastActivity = (p) => {
      const logs = logsByProject[p.id] || [];
      const latest = logs.reduce((acc, l) => Math.max(acc, new Date(l.updated_at || l.created_at).getTime()), 0);
      return Math.max(latest, new Date(p.updated_at || p.created_at).getTime());
    };
    const q = query.trim().toLowerCase();
    let rows = projects;
    if (status === 'active') rows = rows.filter((p) => !p.archived);
    if (status === 'archived') rows = rows.filter((p) => p.archived);
    if (q) rows = rows.filter((p) => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
    const sorted = rows.slice();
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'logs') sorted.sort((a, b) => (logsByProject[b.id]?.length || 0) - (logsByProject[a.id]?.length || 0));
    else sorted.sort((a, b) => lastActivity(b) - lastActivity(a));
    return sorted;
  }, [projects, status, query, sort, logsByProject]);

  const activeCount = projects.filter((p) => !p.archived).length;
  const archivedCount = projects.length - activeCount;

  const openProject = (p) => navigate(`/projects/${p.id}`);

  const handleDelete = async (p) => {
    const n = logsByProject[p.id]?.length || 0;
    const msg = n
      ? `Delete "${p.name}"? Its ${plural(n, 'log')} will stay in your workspace as unfiled.`
      : `Delete "${p.name}"?`;
    if (window.confirm(msg)) await deleteProject(p.id);
  };

  return (
    <>
      <Toolbar
        title={<h1>Projects</h1>}
        search={{ value: query, onChange: setQuery, placeholder: 'Search projects', inputRef: searchRef }}
        sort={{ value: sort, options: SORTS, onChange: setSort }}
        primary={{ label: 'New Project', icon: <LuPlus />, onClick: () => setModal({ type: 'create' }) }}
      />
      <FilterBar
        items={[
          { key: 'all', label: 'All', count: projects.length, active: status === 'all', onClick: () => setStatus('all') },
          { key: 'active', label: 'Active', count: activeCount, active: status === 'active', onClick: () => setStatus('active') },
          { key: 'archived', label: 'Archived', count: archivedCount, active: status === 'archived', onClick: () => setStatus('archived') },
        ]}
        trailing={
          <>
            <FilterLink icon={<LuPlus />} onClick={() => setModal({ type: 'create' })}>project</FilterLink>
            <FilterLink onClick={() => setModal({ type: 'colors' })}>Manage colours</FilterLink>
          </>
        }
      />

      <LogGrid>
        {loading ? (
          <EmptyState title="Loading…" />
        ) : visible.length === 0 && query ? (
          <EmptyState icon={<LuFolder />} title="No projects match" body="Try a different search." />
        ) : (
          <>
            {visible.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                logs={logsByProject[p.id] || []}
                onOpen={openProject}
                onEdit={(proj) => setModal({ type: 'edit', project: proj })}
                onToggleArchive={(proj) => updateProject(proj.id, { archived: !proj.archived })}
                onDelete={handleDelete}
              />
            ))}
            {status !== 'archived' && <NewProjectCard onClick={() => setModal({ type: 'create' })} />}
          </>
        )}
      </LogGrid>

      {modal?.type === 'create' && <ProjectModal project={null} onClose={() => setModal(null)} />}
      {modal?.type === 'edit' && <ProjectModal project={modal.project} onClose={() => setModal(null)} />}
      {modal?.type === 'colors' && <ManageColorsModal onClose={() => setModal(null)} />}
    </>
  );
}
