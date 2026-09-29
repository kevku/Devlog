import React, { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { LuChevronDown, LuFileText, LuListFilter, LuPlus, LuStar } from 'react-icons/lu';
import { tagCounts, useWorkspace } from '../context/WorkspaceProvider';
import Toolbar from '../components/shell/Toolbar';
import FilterBar, { FilterLink } from '../components/shell/FilterBar';
import LogGrid from '../components/logs/LogGrid';
import LogCard from '../components/logs/LogCard';
import EmptyState from '../components/ui/EmptyState';
import Dropdown from '../components/ui/Dropdown';
import ColorDot from '../components/ui/ColorDot';
import ManageTagsModal, { TagNameModal } from '../components/tags/ManageTagsModal';
import toolbarStyles from '../components/shell/Toolbar.module.css';
import ui from '../components/ui/ui.module.css';

const SORTS = [
  { value: 'edited', label: 'Recently edited' },
  { value: 'created', label: 'Recently created' },
  { value: 'title', label: 'Title A–Z' },
];

const sorters = {
  edited: (a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at),
  created: (a, b) => new Date(b.created_at) - new Date(a.created_at),
  title: (a, b) => (a.title || '').localeCompare(b.title || ''),
};

/**
 * The log grid. `mode` picks the source:
 *   all       → every active log            (/dashboard)
 *   project   → one project's logs          (/projects/:id)
 *   favorites → pinned logs                 (/favorites)
 */
export default function DashboardPage({ mode = 'all' }) {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    loading,
    activeLogs,
    favoriteLogs,
    projects,
    projectsById,
    allTags,
    createLog,
    createTag,
    toggleFavorite,
    trashLog,
  } = useWorkspace();

  const [query, setQuery] = useState('');
  const [tag, setTag] = useState(null);
  const [projectFilter, setProjectFilter] = useState('any'); // 'any' | 'unfiled' | project id
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sort, setSort] = useState('edited');
  const [modal, setModal] = useState(null); // 'tags' | 'newTag'
  const searchRef = useRef(null);

  const project = mode === 'project' ? projectsById[projectId] : null;

  // Source rows for this mode, before the toolbar filters.
  const source = useMemo(() => {
    if (mode === 'favorites') return favoriteLogs;
    if (mode === 'project') return activeLogs.filter((l) => l.project_id === projectId);
    return activeLogs;
  }, [mode, activeLogs, favoriteLogs, projectId]);

  // Project / favourites filter (from the Filter dropdown).
  const scoped = useMemo(() => {
    let rows = source;
    if (mode !== 'project' && projectFilter !== 'any') {
      rows = rows.filter((l) => (projectFilter === 'unfiled' ? !l.project_id : l.project_id === projectFilter));
    }
    if (favoritesOnly) rows = rows.filter((l) => l.is_favorite);
    return rows;
  }, [source, mode, projectFilter, favoritesOnly]);

  // Free-text search: title, body, tags, project name.
  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scoped;
    return scoped.filter((l) => {
      const proj = projectsById[l.project_id]?.name || '';
      return (
        (l.title || '').toLowerCase().includes(q) ||
        (l.content || '').toLowerCase().includes(q) ||
        (l.tags || []).some((t) => t.toLowerCase().includes(q)) ||
        proj.toLowerCase().includes(q)
      );
    });
  }, [scoped, query, projectsById]);

  const visible = useMemo(
    () => (tag ? searched.filter((l) => (l.tags || []).includes(tag)) : searched).slice().sort(sorters[sort]),
    [searched, tag, sort]
  );

  const counts = useMemo(() => tagCounts(searched, mode === 'all' ? allTags : []), [searched, allTags, mode]);

  if (mode === 'project' && !loading && !project) return <Navigate to="/projects" replace />;

  const open = (log) => navigate(`/notes/${log.id}`, { state: { from: location.pathname } });

  const handleNew = async () => {
    const targetProject =
      mode === 'project' ? projectId : projectFilter !== 'any' && projectFilter !== 'unfiled' ? projectFilter : null;
    const row = await createLog({ project_id: targetProject, tags: tag ? [tag] : [] });
    if (row) open(row);
  };

  const title =
    mode === 'favorites' ? (
      <h1>Favorites</h1>
    ) : mode === 'project' ? (
      <>
        <Link to="/projects" className={toolbarStyles.crumb}>Projects</Link>
        <span className={toolbarStyles.crumbSep}>/</span>
        <ColorDot color={project?.color} size={9} />
        <h1>{project?.name || '…'}</h1>
      </>
    ) : (
      <h1>All logs</h1>
    );

  const filterActive = projectFilter !== 'any' || favoritesOnly;
  const filterMenu =
    mode === 'project' ? null : (
      <Dropdown
        trigger={({ toggle }) => (
          <button type="button" className={ui.btn} onClick={toggle} aria-haspopup="menu" style={filterActive ? { borderColor: 'var(--text)' } : undefined}>
            <LuListFilter />
            Filter
            <LuChevronDown className={toolbarStyles.chev} />
          </button>
        )}
        items={[
          { heading: 'Project' },
          { key: 'any', label: 'Any project', active: projectFilter === 'any', onSelect: () => setProjectFilter('any') },
          ...projects
            .filter((p) => !p.archived || projectFilter === p.id)
            .map((p) => ({
              key: p.id,
              label: p.name,
              icon: <ColorDot color={p.color} />,
              active: projectFilter === p.id,
              onSelect: () => setProjectFilter(p.id),
            })),
          { key: 'unfiled', label: 'Unfiled', icon: <ColorDot color={null} />, active: projectFilter === 'unfiled', onSelect: () => setProjectFilter('unfiled') },
          ...(mode === 'all'
            ? [
                { divider: true },
                { key: 'fav', label: 'Favorites only', icon: <LuStar />, active: favoritesOnly, onSelect: () => setFavoritesOnly((v) => !v) },
              ]
            : []),
        ]}
      />
    );

  const filterItems = [
    { key: '__all', label: 'All', count: searched.length, active: tag === null, onClick: () => setTag(null) },
    ...counts.map(({ name, count }) => ({
      key: name,
      label: name,
      count,
      active: tag === name,
      onClick: () => setTag(tag === name ? null : name),
    })),
  ];

  const emptyTitle = query || tag || filterActive ? 'No logs match' : mode === 'favorites' ? 'No favorites yet' : 'No logs yet';
  const emptyBody =
    query || tag || filterActive
      ? 'Try a different search or clear the filters.'
      : mode === 'favorites'
        ? 'Pin a log from its card or from the editor and it will show up here.'
        : 'Create your first log. Notes, prompts, decisions — anything worth keeping.';

  return (
    <>
      <Toolbar
        title={title}
        search={{ value: query, onChange: setQuery, placeholder: 'Search title, body or tag', inputRef: searchRef }}
        filter={filterMenu}
        sort={{ value: sort, options: SORTS, onChange: setSort }}
        primary={{ label: 'New Log', icon: <LuPlus />, onClick: handleNew }}
      />
      <FilterBar
        items={filterItems}
        trailing={
          <>
            <FilterLink icon={<LuPlus />} onClick={() => setModal('newTag')}>tag</FilterLink>
            <FilterLink onClick={() => setModal('tags')}>Manage tags</FilterLink>
          </>
        }
      />

      <LogGrid>
        {loading ? (
          <EmptyState title="Loading…" />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={mode === 'favorites' ? <LuStar /> : <LuFileText />}
            title={emptyTitle}
            body={emptyBody}
            action={
              mode !== 'favorites' && !(query || tag || filterActive) ? (
                <button type="button" className={`${ui.btn} ${ui.btnPrimary}`} onClick={handleNew} style={{ marginTop: 8 }}>
                  <LuPlus /> New Log
                </button>
              ) : null
            }
          />
        ) : (
          visible.map((log) => (
            <LogCard
              key={log.id}
              log={log}
              project={projectsById[log.project_id]}
              onOpen={open}
              onToggleFavorite={toggleFavorite}
              onTrash={(l) => trashLog(l.id)}
            />
          ))
        )}
      </LogGrid>

      {modal === 'tags' && <ManageTagsModal onClose={() => setModal(null)} />}
      {modal === 'newTag' && (
        <TagNameModal
          onClose={() => setModal(null)}
          onSubmit={async (name) => {
            await createTag(name);
            setTag(name);
          }}
        />
      )}
    </>
  );
}
