import { useEffect, useRef, useState } from 'react';
import { useEngine, type WorkspaceFilterScope } from '../../../data/engineStore';
import { HARNESS_TOTAL_COUNT } from '../../../data/engineProvenance';
import { RECENT_RUNS } from '../../../data/savant';
import styles from '../pipelines/EnginePipelinesView.module.css';

interface EngineWorkspacesViewProps {
  popoverOpen: boolean;
  onClosePopover: () => void;
  autoFocusSearch?: boolean;
}

const WORKSPACE_FILTERS: ReadonlyArray<{
  key: WorkspaceFilterScope;
  label: string;
  testId: string;
}> = [
  { key: 'open', label: 'Open', testId: 'pipeline-filter-open' },
  { key: 'edges', label: 'Edges', testId: 'pipeline-filter-edges' },
  { key: 'all', label: 'All', testId: 'pipeline-filter-all' },
];

const STATUS_FILTERS: ReadonlyArray<{ key: string; label: string }> = [
  { key: 'active', label: '● Active' },
  { key: 'blocked', label: '▲ Blocked' },
  { key: 'done', label: '✓ Done' },
];

const PRIORITY_FILTERS: ReadonlyArray<{ key: string; label: string }> = [
  { key: 'critical', label: 'Critical' },
  { key: 'high', label: 'High' },
  { key: 'medium', label: 'Medium' },
];

export function EngineWorkspacesView({
  popoverOpen,
  onClosePopover,
  autoFocusSearch = false,
}: EngineWorkspacesViewProps) {
  const {
    mode,
    workspaceFilter,
    statusFilters,
    priorityFilters,
    searchQuery,
    selectedWorkspaceId,
    filteredWorkspaces,
    setWorkspaceFilter,
    toggleStatusFilter,
    togglePriorityFilter,
    setSearchQuery,
    resetFilters,
    selectWorkspace,
    refresh,
  } = useEngine();

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [nowMs] = useState(() => Date.now());

  useEffect(() => {
    if (popoverOpen || autoFocusSearch) {
      searchInputRef.current?.focus();
    }
  }, [popoverOpen, autoFocusSearch]);

  useEffect(() => {
    if (!popoverOpen) return;
    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as Node | null;
      const trigger = document.getElementById('btn-workspace-picker');
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        (!trigger || !trigger.contains(target))
      ) {
        onClosePopover();
      }
    };
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, [popoverOpen, onClosePopover]);

  return (
    <>
      <aside
        id="pipeline-left-nav"
        className={`pipeline-left-nav v4-liquid-glass hv-glass-island hv-wing-left ${styles.pipelineLeftNav} ${styles.v4LiquidGlass} ${styles.hvGlassIsland} ${styles.hvWingLeft}`}
        aria-label="Pipeline workspace navigator"
      >
        <header className={`panel-header ${styles.panelHeader}`}>
          <div className={`panel-heading-group ${styles.panelHeadingGroup}`}>
            <h2 className={`panel-title ${styles.panelTitle}`}>
              Workspaces ·{' '}
              <span id="pipeline-ws-count">{mode === 'demo' ? filteredWorkspaces.length : 0}</span>
            </h2>
            <p id="pipeline-workspace-subtitle" className={`panel-meta ${styles.panelMeta}`}>
              {mode === 'demo' ? `${HARNESS_TOTAL_COUNT}-harness workflow` : 'Offline preview · Zero network calls'}
            </p>
          </div>
          <button
            id="btn-pipeline-refresh"
            className={`v4-ornament-icon-btn ${styles.v4OrnamentIconBtn}`}
            type="button"
            aria-label="Refresh pipeline view"
            title="Refresh view"
            onClick={refresh}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M13.5 8A5.5 5.5 0 1 1 12 4.2M13.5 2.5V5.5H10.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </header>

        <div className={`pipeline-nav-search ${styles.pipelineNavSearch}`}>
          <label className="sr-only" htmlFor="pipeline-workspace-search">
            Search workspaces or tasks
          </label>
          <div className={`dock-search-field ${styles.dockSearchField}`}>
            <svg
              className={`dock-search-icon ${styles.dockSearchIcon}`}
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.75" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M10.7 10.7L14 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <input
              ref={searchInputRef}
              id="pipeline-workspace-search"
              className={`dock-search-input ${styles.dockSearchInput}`}
              type="search"
              placeholder="Filter pipelines…"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div
          id="pipeline-filter-bar"
          className={`pipeline-filter-bar ${styles.pipelineFilterBar}`}
          aria-label="Filter pipelines by workspace, status, and priority"
        >
          <span className={`filter-group-label ${styles.filterGroupLabel}`}>Show</span>
          <div
            className={`pipeline-filter-row ${styles.pipelineFilterRow}`}
            role="group"
            aria-label="Workspace scope filter"
          >
            {WORKSPACE_FILTERS.map((f) => {
              const active = workspaceFilter === f.key;
              return (
                <button
                  key={f.key}
                  className={`obs-btn obs-btn-pill ${styles.obsBtn} ${styles.obsBtnPill} ${active ? `is-active ${styles.isActive}` : ''}`}
                  type="button"
                  data-workspace-filter={f.key}
                  data-testid={f.testId}
                  aria-pressed={active}
                  onClick={() => setWorkspaceFilter(f.key)}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          <div
            className={`pipeline-filter-group ${styles.pipelineFilterGroup}`}
            role="group"
            aria-label="Status filter"
          >
            <span className={`filter-group-label ${styles.filterGroupLabel}`}>Status</span>
            <div className={`pipeline-filter-chips ${styles.pipelineFilterChips}`}>
              {STATUS_FILTERS.map((s) => {
                const active = statusFilters.has(s.key);
                return (
                  <button
                    key={s.key}
                    className={`obs-btn obs-btn-pill ${styles.obsBtn} ${styles.obsBtnPill} ${active ? `is-active ${styles.isActive}` : ''}`}
                    type="button"
                    data-pipeline-status={s.key}
                    aria-pressed={active}
                    onClick={() => toggleStatusFilter(s.key)}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div
            className={`pipeline-filter-group ${styles.pipelineFilterGroup}`}
            role="group"
            aria-label="Priority filter"
          >
            <span className={`filter-group-label ${styles.filterGroupLabel}`}>Priority</span>
            <div className={`pipeline-filter-chips ${styles.pipelineFilterChips}`}>
              {PRIORITY_FILTERS.map((p) => {
                const active = priorityFilters.has(p.key);
                return (
                  <button
                    key={p.key}
                    className={`obs-btn obs-btn-pill ${styles.obsBtn} ${styles.obsBtnPill} ${active ? `is-active ${styles.isActive}` : ''}`}
                    type="button"
                    data-pipeline-priority={p.key}
                    aria-pressed={active}
                    onClick={() => togglePriorityFilter(p.key)}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={`pipeline-nav-scroll ${styles.pipelineNavScroll}`}>
          <ul
            id="pipeline-project-list"
            className={`pipeline-project-list ${styles.pipelineProjectList}`}
            role="listbox"
            aria-label="Pipeline workspaces"
          >
            {mode !== 'demo' ? (
              <li className={`pipeline-list-state ${styles.pipelineListState}`}>
                <p>
                  Offline / Snapshot preview active. Switch back to Active to inspect DAG flows.
                </p>
              </li>
            ) : (
              filteredWorkspaces.map((ws) => {
                const days = Math.max(
                  0,
                  Math.floor((nowMs - Date.parse(ws.updated_at)) / 86400000),
                );
                const updatedLabel =
                  ws.updated_at && Number.isFinite(days)
                    ? `updated ${days}d ago`
                    : 'Last run unavailable';
                const selected = ws.workspace_id === selectedWorkspaceId;
                return (
                  <li key={ws.workspace_id} role="presentation">
                    <button
                      className={`pipeline-ws-btn ${styles.pipelineWsBtn}`}
                      type="button"
                      role="option"
                      data-workspace-id={ws.workspace_id}
                      data-testid={`pipeline-ws-${ws.workspace_id}`}
                      aria-selected={selected}
                      onClick={() => {
                        selectWorkspace(ws.workspace_id);
                        onClosePopover();
                      }}
                    >
                      <span className={`pipeline-ws-top ${styles.pipelineWsTop}`}>
                        <span className={`pipeline-ws-name ${styles.pipelineWsName}`}>
                          {ws.name || ws.workspace_id}
                        </span>
                        <span className={`pipeline-ws-status ${styles.pipelineWsStatus}`}>
                          {ws.isOpen ? 'Open' : 'Closed'}
                        </span>
                      </span>
                      <span className={`pipeline-ws-meta ${styles.pipelineWsMeta}`}>
                        <span>{`${ws.taskCount} tasks ·`}</span>
                        <span>{updatedLabel}</span>
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          <section
            className={`pipeline-recent-runs ${styles.pipelineRecentRuns}`}
            aria-label="Recent sample runs"
          >
            <h3>Recent runs</h3>
            <ul>
              {RECENT_RUNS.map((run) => (
                <li key={`${run.time}-${run.workspace}`}>
                  <time>{run.time}</time>
                  <span>{run.workspace}</span>
                  <i
                    className={`run-dot ${run.tone === 'amber' ? `is-amber ${styles.isAmber}` : ''} ${styles.runDot}`}
                    aria-hidden="true"
                  />
                  <time>{run.duration}</time>
                </li>
              ))}
            </ul>
          </section>

          <div
            id="pipeline-ws-empty"
            className={`pipeline-list-state ${styles.pipelineListState}`}
            hidden={mode !== 'demo' || filteredWorkspaces.length > 0}
          >
            <p id="pipeline-ws-empty-text">No workspaces match this filter.</p>
            <button
              id="btn-pipeline-ws-reset"
              className={`obs-btn obs-btn-ghost ${styles.obsBtn} ${styles.obsBtnGhost}`}
              type="button"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          </div>
        </div>
      </aside>

      <div
        ref={popoverRef}
        id="pipeline-workspace-popover"
        className={`pipeline-workspace-popover v4-liquid-glass ${styles.pipelineWorkspacePopover} ${styles.v4LiquidGlass}`}
        hidden={!popoverOpen}
        role="dialog"
        aria-label="Quick workspace switcher"
      >
        <p className={`panel-meta ${styles.panelMeta}`}>
          Use the left navigator to filter and pick workspaces.
        </p>
      </div>
    </>
  );
}
