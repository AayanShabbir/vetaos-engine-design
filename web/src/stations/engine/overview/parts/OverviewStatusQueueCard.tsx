import { OVERVIEW_QUEUE_ITEMS, getGateMeta } from '../../../../data/engine';
import { DEMO_SNAPSHOT } from '../../../../data/savant';
import {
  HARNESS_MAPPED_COUNT,
  HARNESS_TOTAL_COUNT,
  HARNESS_UNMAPPED_COUNT,
  type HarnessProvenance,
} from '../../../../data/engineProvenance';
import styles from '../EngineOverviewView.module.css';

export interface OverviewStatusQueueCardProps {
  workspacesTotal: number;
  workspacesOpen: number;
  tasksTotal: number;
  edgesTotal: number;
  allHarnesses: HarnessProvenance[];
  onJumpToTask: (wsId: string, taskId: string) => void;
}

function gatePillClass(cls: string): string {
  if (cls === 'is-green') return styles.pillGreen ?? '';
  if (cls === 'is-amber') return styles.pillAmber ?? '';
  if (cls === 'is-red') return styles.pillRed ?? '';
  return styles.pillNeutral ?? '';
}

export function OverviewStatusQueueCard({
  workspacesTotal,
  workspacesOpen,
  tasksTotal,
  edgesTotal,
  allHarnesses,
  onJumpToTask,
}: OverviewStatusQueueCardProps) {
  const totalQueued = allHarnesses.reduce((sum, h) => sum + h.sampleQueue, 0);

  return (
    <section
      id="overview-status-queue"
      className={`v4-bento-card v4-liquid-glass hv-glass-island hv-wing-right ${styles.bentoCard} ${styles.statusQueueCard}`}
      aria-label="Task status and blocked queue"
    >
      <header className={styles.cardHead}>
        <h2 className={`panel-title ${styles.panelTitle}`}>
          {`Needs attention · ${OVERVIEW_QUEUE_ITEMS.length} of ${totalQueued} queued`}
        </h2>
        <span className={`v4-badge is-blue ${styles.badge} ${styles.badgeBlue}`}>Active</span>
      </header>

      <div className={styles.kpiStrip}>
        <div className={styles.kpiCell}>
          <span className={`v4-kpi-label ${styles.kpiLabel}`}>Workspaces</span>
          <span className={styles.kpiValue} id="kpi-val-workspaces">
            {workspacesTotal}
          </span>
          <span className={styles.kpiSub} id="kpi-sub-workspaces">
            {`${workspacesOpen} open`}
          </span>
          <span id="kpi-badge-workspaces" className="sr-only">
            Active
          </span>
        </div>
        <div className={styles.kpiCell}>
          <span className={`v4-kpi-label ${styles.kpiLabel}`}>Tasks</span>
          <span className={styles.kpiValue} id="kpi-val-tasks">
            {tasksTotal}
          </span>
          <span className={styles.kpiSub} id="kpi-sub-tasks">
            Tracked tasks
          </span>
          <span id="kpi-badge-tasks" className="sr-only">
            Active
          </span>
        </div>
        <div className={styles.kpiCell}>
          <span className={`v4-kpi-label ${styles.kpiLabel}`}>Edges</span>
          <span className={styles.kpiValue} id="kpi-val-edges">
            {edgesTotal}
          </span>
          <span className={styles.kpiSub} id="kpi-sub-edges">
            DAG links
          </span>
          <span id="kpi-badge-edges" className="sr-only">
            Active
          </span>
        </div>
        <div className={styles.kpiCell}>
          <span className={`v4-kpi-label ${styles.kpiLabel}`}>Harnesses</span>
          <span className={styles.kpiValue} id="kpi-val-harnesses">
            {HARNESS_TOTAL_COUNT}
          </span>
          <span className={styles.kpiSub}>{`${HARNESS_MAPPED_COUNT} mapped · ${HARNESS_UNMAPPED_COUNT} unmapped`}</span>
        </div>
      </div>

      <div className={styles.priorityStrip} aria-label="Task priority breakdown">
        <div className={styles.priorityCell}>
          <div className={styles.priorityHead}>
            <span>P0 Critical</span>
            <span>2</span>
          </div>
          <div className={styles.priorityTrack}>
            <span className={`${styles.priorityFill} ${styles.isP0}`} />
          </div>
        </div>
        <div className={styles.priorityCell}>
          <div className={styles.priorityHead}>
            <span>P1 High</span>
            <span>4</span>
          </div>
          <div className={styles.priorityTrack}>
            <span className={`${styles.priorityFill} ${styles.isP1}`} />
          </div>
        </div>
        <div className={styles.priorityCell}>
          <div className={styles.priorityHead}>
            <span>P2 Medium</span>
            <span>6</span>
          </div>
          <div className={styles.priorityTrack}>
            <span className={`${styles.priorityFill} ${styles.isP2}`} />
          </div>
        </div>
      </div>

      <ul className={`bento-queue-list ${styles.bentoQueueList}`}>
        {OVERVIEW_QUEUE_ITEMS.map((item) => {
          const task = DEMO_SNAPSHOT.tasks.find((t) => t.task_id === item.taskId);
          const meta = getGateMeta(task ? task.gateState : 'UNVERIFIED');
          const short = meta.label === 'AWAITING APPROVAL' ? 'AWAITING' : meta.label;
          return (
            <li
              key={item.taskId}
              className={`dense-row overview-row ${styles.overviewRow} ${styles.queueRow}`}
              onClick={() => onJumpToTask(item.wsId, item.taskId)}
            >
              <span className={`status-pill ${styles.statusPill} ${gatePillClass(meta.cls)}`}>
                {`${meta.glyph} ${short}`}
              </span>
              <span className={`queue-title ${styles.queueTitle}`}>{item.title}</span>
              <span className={`dense-meta ${styles.denseMeta}`}>{item.reason}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
