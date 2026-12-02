import { useMemo, useState } from 'react';
import { type SavantTask, type WorkspaceStats } from '../../../../data/savant';
import styles from '../EngineOverviewView.module.css';

type WorkstreamSortKey = 'name' | 'status' | 'tasks' | 'edges';
const COLUMNS: readonly { key: WorkstreamSortKey; label: string; numeric?: boolean }[] = [
  { key: 'name', label: 'Workstream' },
  { key: 'status', label: 'Status' },
  { key: 'tasks', label: 'Tasks', numeric: true },
  { key: 'edges', label: 'Edges', numeric: true },
];

export interface OverviewWorkstreamsCardProps {
  workspaces: WorkspaceStats[];
  allTasks: readonly SavantTask[];
  onJumpToWorkspace: (workspaceId: string) => void;
}

function workstreamStatus(ws: WorkspaceStats): { cls: string; text: string } {
  if (ws.edgeCount > 0 && ws.isOpen) {
    return { cls: styles.pillBlue ?? '', text: '● Active' };
  }
  if (ws.isOpen && ws.taskCount === 0) {
    return { cls: styles.pillAmber ?? '', text: '▲ Empty' };
  }
  if (ws.isOpen) {
    return { cls: styles.pillGreen ?? '', text: '✓ Healthy' };
  }
  return { cls: styles.pillNeutral ?? '', text: '○ Closed' };
}

function MiniTopologySvg({
  ws,
  tasks,
}: {
  ws: WorkspaceStats;
  tasks: readonly SavantTask[];
}) {
  const wsTasks = tasks.filter((t) => t.workspace_id === ws.workspace_id);
  if (!wsTasks.length) {
    return <span className={styles.topologyEmpty}>No tasks yet</span>;
  }

  const shown = wsTasks.slice(0, 9);
  const points = new Map(
    shown.map((task, i) => [
      String(task.task_id),
      { x: 32 + (i % 3) * 88, y: 12 + Math.floor(i / 3) * 20 },
    ]),
  );

  const edges: { key: string; d: string }[] = [];
  shown.forEach((task) => {
    (Array.isArray(task.depends_on) ? task.depends_on : []).forEach((dep) => {
      const from = points.get(String(dep));
      const to = points.get(String(task.task_id));
      if (!from || !to) return;
      const middle = (from.x + to.x) / 2;
      edges.push({
        key: `${dep}->${task.task_id}`,
        d: `M ${from.x} ${from.y} H ${middle} V ${to.y} H ${to.x}`,
      });
    });
  });

  return (
    <svg viewBox="0 0 240 64" className={`v4-mini-topology ${styles.miniTopology}`} aria-hidden="true">
      {edges.map((edge) => (
        <path key={edge.key} d={edge.d} className={`v4-mini-edge ${styles.miniEdge}`} />
      ))}
      {Array.from(points.entries()).map(([id, pt]) => (
        <circle key={id} cx={pt.x} cy={pt.y} r={3} className={`v4-mini-node ${styles.miniNode}`} />
      ))}
    </svg>
  );
}

export function OverviewWorkstreamsCard({
  workspaces,
  allTasks,
  onJumpToWorkspace,
}: OverviewWorkstreamsCardProps) {
  const [sortKey, setSortKey] = useState<WorkstreamSortKey>('edges');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [hasExplicitSort, setHasExplicitSort] = useState(false);

  const sortedWorkspaces = useMemo(() => {
    const list = [...workspaces];
    const dir = sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (sortKey === 'name') return dir * String(a.name || '').localeCompare(String(b.name || ''));
      if (sortKey === 'status') return dir * (Number(b.isOpen) - Number(a.isOpen));
      if (sortKey === 'tasks') return dir * ((a.taskCount || 0) - (b.taskCount || 0));
      return dir * ((a.edgeCount || 0) - (b.edgeCount || 0));
    });
    return list;
  }, [workspaces, sortDir, sortKey]);

  const handleSort = (key: WorkstreamSortKey) => {
    setHasExplicitSort(true);
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  return (
    <section
      id="overview-workstreams"
      className={`v4-bento-card v4-liquid-glass hv-glass-island hv-wing-left ${styles.bentoCard} ${styles.workstreamsCard}`}
      aria-label="Active workstreams"
    >
      <header className={styles.topologyHead}>
        <div>
          <h2 className={`panel-title ${styles.panelTitle}`}>Active workstreams</h2>
          <p className={`panel-meta ${styles.panelMeta}`} id="overview-topology-meta">
            Click a workstream to inspect its dependency graph
          </p>
        </div>
        <div className={styles.topologyActions}>
          <span id="overview-topology-badge" className={`v4-badge is-blue ${styles.badge} ${styles.badgeBlue}`}>
            Synced
          </span>
          <button
            id="btn-overview-retry"
            className="obs-btn obs-btn-pill obs-btn-ghost"
            type="button"
            hidden
          >
            Retry
          </button>
        </div>
      </header>

      <div className={styles.bentoTableScroll}>
        <table className={`dense-table ${styles.denseTable}`} aria-label="Active workstreams">
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const active = hasExplicitSort && sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={col.numeric ? styles.numCol : undefined}
                    aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleSort(col.key)}
                  >
                    {col.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedWorkspaces.map((ws) => {
              const status = workstreamStatus(ws);
              return (
                <tr
                  key={ws.workspace_id}
                  className={`dense-row overview-row ${styles.overviewTableRow}`}
                  data-overview-ws={ws.workspace_id}
                  tabIndex={0}
                  onClick={() => onJumpToWorkspace(ws.workspace_id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onJumpToWorkspace(ws.workspace_id);
                    }
                  }}
                >
                  <td>{ws.name || ws.workspace_id}</td>
                  <td>
                    <span className={`status-pill ${styles.statusPill} ${status.cls}`}>
                      {status.text}
                    </span>
                  </td>
                  <td className={`num-col ${styles.numCol}`}>{ws.taskCount || 0}</td>
                  <td className={`num-col ${styles.numCol}`}>{ws.edgeCount || 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div id="overview-topology-strip" className={styles.topologyStrip}>
        {workspaces.slice(0, 3).map((ws) => (
          <button
            key={ws.workspace_id}
            type="button"
            className={`v4-topology-node-btn ${styles.topologyNodeBtn}`}
            onClick={() => onJumpToWorkspace(ws.workspace_id)}
          >
            <span className={styles.topologyNodeTitle}>{ws.name || ws.workspace_id}</span>
            <span className={styles.topologyNodeMeta}>
              {`${ws.taskCount || 0} tasks · ${ws.edgeCount || 0} edges`}
            </span>
            <MiniTopologySvg ws={ws} tasks={allTasks} />
          </button>
        ))}
      </div>

      <button
        id="overview-topology-note"
        className="obs-btn obs-btn-ghost obs-btn-pill"
        type="button"
        hidden
      />
    </section>
  );
}
