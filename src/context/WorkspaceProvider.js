import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { supabase } from '../supabase-config';

export const WorkspaceContext = createContext(null);

export const useWorkspace = () => {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
};

const SCHEMA_HINT =
  'Run supabase/migrations/20260929000000_projects_tags_trash.sql in the Supabase SQL editor.';

const describe = (error) => {
  if (!error) return null;
  const msg = error.message || String(error);
  const schemaProblem = /relation|column|does not exist|schema cache/i.test(msg);
  return schemaProblem ? `${msg}. ${SCHEMA_HINT}` : msg;
};

const replaceById = (list, row) => list.map((item) => (item.id === row.id ? row : item));
const byUpdatedDesc = (a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at);

/**
 * Loads everything the signed-in user owns and exposes CRUD helpers.
 * Mutations update local state from the row Supabase returns, so the
 * `updated_at` trigger and defaults are reflected without a refetch.
 */
export function WorkspaceProvider({ user, username, children }) {
  const [logs, setLogs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tagRows, setTagRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = user?.id;

  const reload = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const [logsRes, projectsRes, tagsRes] = await Promise.all([
      supabase.from('logs').select('*').eq('created_by', userId),
      supabase.from('projects').select('*').eq('created_by', userId).order('created_at'),
      supabase.from('tags').select('*').eq('created_by', userId).order('name'),
    ]);
    const firstError = logsRes.error || projectsRes.error || tagsRes.error;
    if (firstError) setError(describe(firstError));
    setLogs((logsRes.data || []).slice().sort(byUpdatedDesc));
    setProjects(projectsRes.data || []);
    setTagRows(tagsRes.data || []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    reload();
  }, [reload]);

  /** Wrap a Supabase call: surface the error, return data or null. */
  const run = useCallback(async (promise) => {
    const { data, error: err } = await promise;
    if (err) {
      setError(describe(err));
      return null;
    }
    return data;
  }, []);

  // ---------------------------------------------------------------- logs
  const createLog = useCallback(
    async ({ title = 'Untitled log', content = '', project_id = null, tags = [] } = {}) => {
      const row = await run(
        supabase
          .from('logs')
          .insert({ created_by: userId, title, content, project_id, tags })
          .select()
          .single()
      );
      if (row) setLogs((prev) => [row, ...prev]);
      return row;
    },
    [run, userId]
  );

  const updateLog = useCallback(
    async (id, patch) => {
      const row = await run(supabase.from('logs').update(patch).eq('id', id).select().single());
      if (row) setLogs((prev) => replaceById(prev, row).sort(byUpdatedDesc));
      return row;
    },
    [run]
  );

  const toggleFavorite = useCallback(
    (log) => updateLog(log.id, { is_favorite: !log.is_favorite }),
    [updateLog]
  );

  const trashLog = useCallback(
    (id) => updateLog(id, { deleted_at: new Date().toISOString() }),
    [updateLog]
  );

  const restoreLog = useCallback((id) => updateLog(id, { deleted_at: null }), [updateLog]);

  const deleteLogForever = useCallback(
    async (id) => {
      const ok = await run(supabase.from('logs').delete().eq('id', id).select());
      if (ok) setLogs((prev) => prev.filter((l) => l.id !== id));
      return Boolean(ok);
    },
    [run]
  );

  const emptyTrash = useCallback(async () => {
    const ok = await run(
      supabase.from('logs').delete().eq('created_by', userId).not('deleted_at', 'is', null).select()
    );
    if (ok) setLogs((prev) => prev.filter((l) => !l.deleted_at));
    return Boolean(ok);
  }, [run, userId]);

  // ------------------------------------------------------------ projects
  const createProject = useCallback(
    async ({ name, description = '', color = 'slate' }) => {
      const row = await run(
        supabase
          .from('projects')
          .insert({ created_by: userId, name, description, color })
          .select()
          .single()
      );
      if (row) setProjects((prev) => [...prev, row]);
      return row;
    },
    [run, userId]
  );

  const updateProject = useCallback(
    async (id, patch) => {
      const row = await run(supabase.from('projects').update(patch).eq('id', id).select().single());
      if (row) setProjects((prev) => replaceById(prev, row));
      return row;
    },
    [run]
  );

  const deleteProject = useCallback(
    async (id) => {
      const ok = await run(supabase.from('projects').delete().eq('id', id).select());
      if (ok) {
        setProjects((prev) => prev.filter((p) => p.id !== id));
        // FK is ON DELETE SET NULL; mirror that locally.
        setLogs((prev) => prev.map((l) => (l.project_id === id ? { ...l, project_id: null } : l)));
      }
      return Boolean(ok);
    },
    [run]
  );

  // ---------------------------------------------------------------- tags
  const createTag = useCallback(
    async (rawName) => {
      const name = rawName.trim();
      if (!name) return null;
      if (tagRows.some((t) => t.name === name)) return tagRows.find((t) => t.name === name);
      const row = await run(
        supabase.from('tags').insert({ created_by: userId, name }).select().single()
      );
      if (row) setTagRows((prev) => [...prev, row].sort((a, b) => a.name.localeCompare(b.name)));
      return row;
    },
    [run, tagRows, userId]
  );

  /** Rewrite a tag on every log that carries it, then in the tags table. */
  const rewriteTagOnLogs = useCallback(
    async (from, mapper) => {
      const affected = logs.filter((l) => (l.tags || []).includes(from));
      const results = await Promise.all(
        affected.map((l) =>
          supabase
            .from('logs')
            .update({ tags: mapper(l.tags) })
            .eq('id', l.id)
            .select()
            .single()
        )
      );
      const failed = results.find((r) => r.error);
      if (failed) setError(describe(failed.error));
      const rows = results.filter((r) => r.data).map((r) => r.data);
      if (rows.length) {
        setLogs((prev) => {
          let next = prev;
          rows.forEach((row) => {
            next = replaceById(next, row);
          });
          return next.sort(byUpdatedDesc);
        });
      }
      return !failed;
    },
    [logs]
  );

  const renameTag = useCallback(
    async (from, rawTo) => {
      const to = rawTo.trim();
      if (!to || to === from) return false;
      const ok = await rewriteTagOnLogs(from, (tags) =>
        Array.from(new Set(tags.map((t) => (t === from ? to : t))))
      );
      if (!ok) return false;
      const existing = tagRows.find((t) => t.name === from);
      const clash = tagRows.find((t) => t.name === to);
      if (existing && clash) {
        await run(supabase.from('tags').delete().eq('id', existing.id).select());
        setTagRows((prev) => prev.filter((t) => t.id !== existing.id));
      } else if (existing) {
        const row = await run(
          supabase.from('tags').update({ name: to }).eq('id', existing.id).select().single()
        );
        if (row) setTagRows((prev) => replaceById(prev, row).sort((a, b) => a.name.localeCompare(b.name)));
      } else {
        await createTag(to);
      }
      return true;
    },
    [createTag, rewriteTagOnLogs, run, tagRows]
  );

  const deleteTag = useCallback(
    async (name) => {
      const ok = await rewriteTagOnLogs(name, (tags) => tags.filter((t) => t !== name));
      if (!ok) return false;
      const existing = tagRows.find((t) => t.name === name);
      if (existing) {
        await run(supabase.from('tags').delete().eq('id', existing.id).select());
        setTagRows((prev) => prev.filter((t) => t.id !== existing.id));
      }
      return true;
    },
    [rewriteTagOnLogs, run, tagRows]
  );

  // ------------------------------------------------------------- derived
  const activeLogs = useMemo(() => logs.filter((l) => !l.deleted_at), [logs]);
  const trashedLogs = useMemo(
    () => logs.filter((l) => l.deleted_at).sort((a, b) => new Date(b.deleted_at) - new Date(a.deleted_at)),
    [logs]
  );
  const favoriteLogs = useMemo(() => activeLogs.filter((l) => l.is_favorite), [activeLogs]);
  const projectsById = useMemo(() => Object.fromEntries(projects.map((p) => [p.id, p])), [projects]);

  /** All known tag names: the tags table plus anything used on an active log. */
  const allTags = useMemo(() => {
    const names = new Set(tagRows.map((t) => t.name));
    activeLogs.forEach((l) => (l.tags || []).forEach((t) => names.add(t)));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [tagRows, activeLogs]);

  const value = {
    user,
    username,
    loading,
    error,
    clearError: () => setError(null),
    reload,
    logs,
    activeLogs,
    trashedLogs,
    favoriteLogs,
    projects,
    projectsById,
    allTags,
    createLog,
    updateLog,
    toggleFavorite,
    trashLog,
    restoreLog,
    deleteLogForever,
    emptyTrash,
    createProject,
    updateProject,
    deleteProject,
    createTag,
    renameTag,
    deleteTag,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

/** Count tag usage across a set of logs, sorted by count desc then name. */
export function tagCounts(logList, extraNames = []) {
  const counts = new Map();
  extraNames.forEach((n) => counts.set(n, 0));
  logList.forEach((l) => (l.tags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
