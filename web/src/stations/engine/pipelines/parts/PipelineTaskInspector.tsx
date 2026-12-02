import { useEngine } from '../../../../data/engineStore';
import { canonicalHarnessName } from '../../../../data/harnesses';
import {
  formatPriorityLabel,
  formatStatusLabel,
  formatTimestamp,
  gateBadgeInfo,
  mapTaskStage,
  stageDisplayLabel,
  type SavantTask,
} from '../../../../data/savant';
import styles from '../EnginePipelinesView.module.css';

interface PipelineTaskInspectorProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectDepTask: (taskId: string) => void;
}

const STAGE_CLASS_MAP = {
  done: styles.isDone,
  blocked: styles.isBlocked,
  active: styles.isActive,
  todo: styles.isTodo,
} as const;

const GATE_CLASS_MAP = {
  'is-green': styles.isGreen,
  'is-amber': styles.isAmber,
  'is-red': styles.isRed,
  'is-neutral': styles.isNeutral,
} as const;

export function PipelineTaskInspector({
  collapsed,
  onToggleCollapse,
  onSelectDepTask,
}: PipelineTaskInspectorProps) {
  const {
    mode,
    activeWorkspace,
    allWorkspaceTasks,
    selectedTask,
    layout,
    approveSelectedTask,
    reassignSelectedTask,
  } = useEngine();

  const task = mode === 'demo' && activeWorkspace ? selectedTask : null;
  const tid = task ? String(task.task_id) : '';
  const stageKey = task ? mapTaskStage(task.status) : 'todo';
  const depth = tid ? layout.depthMap.get(tid) : undefined;
  const gate = gateBadgeInfo(task?.gateState);
  const cleanHarness = task
    ? canonicalHarnessName(
        String(task.harness || 'Antigravity').replace(/\s*\(Design Sample\)/i, '').trim(),
      )
    : '';
  const statusGlyph =
    stageKey === 'done' ? '✓' : stageKey === 'blocked' ? '▲' : stageKey === 'active' ? '●' : '○';

  const allLogLines = allWorkspaceTasks.flatMap((item) =>
    Array.isArray(item.stepLog) ? item.stepLog : [],
  );
  const simLines = (task?.stepLog ?? []).filter((line) => line.includes('[sim:'));
  const baseLines = allLogLines.filter((line) => !simLines.includes(line));
  const logLines = [...baseLines, ...simLines].slice(-6);

  const stages = allWorkspaceTasks
    .filter((t) => t.elapsed)
    .map((t) => {
      const minutes = Number((String(t.elapsed).match(/(\d+)m/) || [])[1] || 0);
      const seconds = Number((String(t.elapsed).match(/(\d+)s/) || [])[1] || 0);
      return { task: t, duration: minutes * 60 + seconds };
    });
  const tickStep = Math.max(
    300,
    Math.ceil(stages.reduce((sum, item) => sum + item.duration, 0) / 1200) * 300,
  );
  const totalSeconds = tickStep * 4;
  const timelineBars = stages.reduce<
    Array<{
      task: SavantTask;
      duration: number;
      marginLeftPct: number;
      widthPct: number;
      nextOffset: number;
    }>
  >((acc, item) => {
    const startOffset = acc.length > 0 ? (acc[acc.length - 1]?.nextOffset ?? 0) : 0;
    return [
      ...acc,
      {
        ...item,
        marginLeftPct: (startOffset / totalSeconds) * 100,
        widthPct: (item.duration / totalSeconds) * 100,
        nextOffset: startOffset + item.duration,
      },
    ];
  }, []);
  const axisTicks: number[] = [];
  for (let s = 0; s <= totalSeconds; s += tickStep) {
    axisTicks.push(s);
  }

  const byId = new Map<string, SavantTask>(
    allWorkspaceTasks.map((t) => [String(t.task_id), t]),
  );
  const deps = task && Array.isArray(task.depends_on) ? task.depends_on : [];
  const downstream = task
    ? allWorkspaceTasks.filter(
        (candidate) =>
          Array.isArray(candidate.depends_on) && candidate.depends_on.map(String).includes(tid),
      )
    : [];

  return (
    <aside
      id="pipeline-task-inspector"
      className={`v4-inspector v4-liquid-glass hv-glass-island hv-wing-right pipeline-inspector-panel ${styles.pipelineInspectorPanel} ${styles.v4LiquidGlass} ${styles.hvGlassIsland} ${styles.hvWingRight}`}
      data-collapsed={String(collapsed)}
      aria-label="Task detail inspector"
    >
      <header className={`panel-header ${styles.panelHeader}`}>
        <div className={`panel-heading-group ${styles.panelHeadingGroup}`}>
          <h2 className={`panel-title ${styles.panelTitle}`}>Task inspector</h2>
          <p id="pipeline-inspector-subtitle" className={`panel-meta ${styles.panelMeta}`}>
            {mode === 'demo' ? 'Stage breakdown · Interactive' : 'Offline preview · Zero network'}
          </p>
        </div>
        <button
          id="btn-toggle-pipeline-inspector"
          className={`obs-btn obs-btn-ghost panel-toggle-btn ${styles.obsBtn} ${styles.obsBtnGhost} ${styles.panelToggleBtn}`}
          type="button"
          aria-expanded={String(!collapsed) as 'true' | 'false'}
          aria-controls="pipeline-inspector-body"
          aria-label={collapsed ? 'Open task inspector' : 'Collapse task inspector'}
          title={collapsed ? 'Open inspector' : 'Collapse inspector'}
          onClick={onToggleCollapse}
        >
          {collapsed ? 'Show' : 'Hide'}
        </button>
      </header>

      <div id="pipeline-inspector-body" className={`panel-body ${styles.panelBody}`}>
        <div className={`v4-inspector-scroll ${styles.v4InspectorScroll}`}>
          <div
            id="pipeline-inspector-empty"
            className={`pipeline-list-state ${styles.pipelineListState}`}
            hidden={Boolean(task && activeWorkspace)}
          >
            <p>
              Select a task node on the spatial topology canvas to inspect its metadata and upstream
              dependencies.
            </p>
          </div>

          <div
            id="pipeline-inspector-content"
            className={`v4-inspector-sections ${styles.v4InspectorSections}`}
            hidden={!task || !activeWorkspace}
          >
            <section className={`inspector-well ${styles.inspectorWell}`} aria-label="Task summary">
              <h3
                id="pipeline-task-title"
                className={`pipeline-task-title ${styles.pipelineTaskTitle}`}
              >
                {task?.title || tid}
              </h3>
              <div className={`pipeline-task-badges ${styles.pipelineTaskBadges}`}>
                <span
                  id="pipeline-task-status"
                  className={`pipeline-status-badge is-${stageKey} ${styles.pipelineStatusBadge} ${STAGE_CLASS_MAP[stageKey]}`}
                >
                  {`${statusGlyph} ${formatStatusLabel(task?.status)}`}
                </span>
                <span
                  id="pipeline-task-priority"
                  className={`pipeline-status-badge ${styles.pipelineStatusBadge}`}
                >
                  {`Priority: ${formatPriorityLabel(task?.priority)}`}
                </span>
                <span
                  id="pipeline-task-depth"
                  className={`pipeline-status-badge ${styles.pipelineStatusBadge}`}
                >
                  {typeof depth === 'number' ? `Depth ${depth}` : 'Unlinked'}
                </span>
                <span
                  id="pipeline-task-gate"
                  className={`status-pill ${gate.cls} ${styles.statusPill} ${GATE_CLASS_MAP[gate.cls]}`}
                >
                  {`${gate.glyph} ${gate.label}`}
                </span>
              </div>
            </section>

            <section
              className={`inspector-well ${styles.inspectorWell}`}
              aria-label="Sample stage durations"
            >
              <h4 className={`inspector-section-label ${styles.inspectorSectionLabel}`}>
                Stage timeline
              </h4>
              <p className={`pipeline-timeline-note ${styles.pipelineTimelineNote}`}>
                Stages in order, by duration
              </p>
              <div id="pipeline-timeline" className={`pipeline-timeline ${styles.pipelineTimeline}`}>
                {timelineBars.map(({ task: item, duration, marginLeftPct, widthPct }) => {
                  const barStage = mapTaskStage(item.status);
                  return (
                    <div
                      key={item.task_id}
                      className={`pipeline-timeline-row ${styles.pipelineTimelineRow}`}
                    >
                      <span
                        className={`pipeline-timeline-label ${styles.pipelineTimelineLabel}`}
                      >
                        {item.harness ? canonicalHarnessName(item.harness) : item.title}
                      </span>
                      <span
                        className={`pipeline-timeline-track ${styles.pipelineTimelineTrack}`}
                      >
                        <span
                          className={`pipeline-timeline-bar is-${barStage} ${styles.pipelineTimelineBar} ${barStage === 'blocked' ? styles.isBlocked : ''}`}
                          style={{
                            marginLeft: `${marginLeftPct}%`,
                            width: `${widthPct}%`,
                          }}
                          title={`${item.title}: ${duration}s`}
                        />
                      </span>
                    </div>
                  );
                })}
              </div>
              <div id="pipeline-time-axis" className={`pipeline-time-axis ${styles.pipelineTimeAxis}`}>
                {axisTicks.map((seconds) => (
                  <span key={seconds}>{seconds === 0 ? '0s' : `${seconds / 60}m`}</span>
                ))}
              </div>
            </section>

            <section className={`inspector-well ${styles.inspectorWell}`} aria-label="Task metadata">
              <h4 className={`inspector-section-label ${styles.inspectorSectionLabel}`}>
                Stage &amp; timing breakdown
              </h4>
              <dl
                className={`inspector-dl inspector-dl-grid ${styles.inspectorDl} ${styles.inspectorDlGrid}`}
              >
                <div className={`inspector-dl-row ${styles.inspectorDlRow}`}>
                  <dt className={`inspector-dt ${styles.inspectorDt}`}>Task</dt>
                  <dd
                    id="pipeline-task-id"
                    className={`inspector-dd ${styles.inspectorDd} ${styles.inspectorDdWrap}`}
                  >
                    {task?.title || tid || '—'}
                  </dd>
                </div>
                <div className={`inspector-dl-row ${styles.inspectorDlRow}`}>
                  <dt className={`inspector-dt ${styles.inspectorDt}`}>Pipeline stage</dt>
                  <dd id="pipeline-task-stage" className={`inspector-dd ${styles.inspectorDd}`}>
                    {stageDisplayLabel(stageKey)}
                  </dd>
                </div>
                <div className={`inspector-dl-row ${styles.inspectorDlRow}`}>
                  <dt className={`inspector-dt ${styles.inspectorDt}`}>Harness assignment</dt>
                  <dd
                    id="pipeline-task-harness-note"
                    className={`inspector-dd is-prose ${styles.inspectorDd} ${styles.isProse}`}
                  >
                    {cleanHarness}
                  </dd>
                </div>
                <div className={`inspector-dl-row ${styles.inspectorDlRow}`}>
                  <dt className={`inspector-dt ${styles.inspectorDt}`}>Isolation &amp; verifier</dt>
                  <dd
                    id="pipeline-task-isolation"
                    className={`inspector-dd ${styles.inspectorDd} ${styles.inspectorDdWrap}`}
                  >
                    {`${task?.workspaceMode || 'inherit'} · Verifier: ${canonicalHarnessName(task?.verifier || 'Codex')}`}
                  </dd>
                </div>
                <div className={`inspector-dl-row is-wide ${styles.inspectorDlRow} ${styles.isWide}`}>
                  <dt className={`inspector-dt ${styles.inspectorDt}`}>Workspace</dt>
                  <dd
                    id="pipeline-task-workspace"
                    className={`inspector-dd is-prose ${styles.inspectorDd} ${styles.isProse}`}
                  >
                    {activeWorkspace?.name || activeWorkspace?.workspace_id || ''}
                  </dd>
                </div>
                <div className={`inspector-dl-row is-wide ${styles.inspectorDlRow} ${styles.isWide}`}>
                  <dt className={`inspector-dt ${styles.inspectorDt}`}>Timing breakdown</dt>
                  <dd
                    id="pipeline-task-timestamps"
                    className={`inspector-dd ${styles.inspectorDd} ${styles.inspectorDdWrap}`}
                  >
                    {`Elapsed ${task?.elapsed || '00m 00s'} · Budget ${task?.budget || '15m'} · Updated ${formatTimestamp(task?.updated_at)}`}
                  </dd>
                </div>
              </dl>
            </section>

            <section
              className={`inspector-well ${styles.inspectorWell}`}
              aria-label="Task dependencies"
            >
              <h4 className={`inspector-section-label ${styles.inspectorSectionLabel}`}>
                Waits for
              </h4>
              <div id="pipeline-task-deps" className={`pipeline-dep-list ${styles.pipelineDepList}`}>
                {deps.length === 0 ? (
                  <p className={`inspector-dd is-prose ${styles.inspectorDd} ${styles.isProse}`}>
                    Ready immediately (no prerequisites)
                  </p>
                ) : (
                  deps.map((depId) => {
                    const linkedTask = byId.get(String(depId));
                    const owner = linkedTask
                      ? canonicalHarnessName(
                          String(linkedTask.harness || 'Engine')
                            .replace(/\s*\(Design Sample\)/i, '')
                            .trim(),
                        )
                      : '';
                    const lg = linkedTask ? gateBadgeInfo(linkedTask.gateState) : null;
                    return (
                      <button
                        key={depId}
                        type="button"
                        className={`obs-btn obs-btn-ghost pipeline-dep-link ${styles.obsBtn} ${styles.obsBtnGhost} ${styles.pipelineDepLink}`}
                        disabled={!linkedTask}
                        onClick={() => linkedTask && onSelectDepTask(String(linkedTask.task_id))}
                      >
                        <span
                          className={`pipeline-dep-link-title ${styles.pipelineDepLinkTitle}`}
                        >
                          {linkedTask ? linkedTask.title : 'External dependency'}
                        </span>
                        <span className={`pipeline-dep-link-id ${styles.pipelineDepLinkId}`}>
                          {linkedTask && lg ? `${owner} · ${lg.shortLabel}` : 'Details unavailable'}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            <section className={`inspector-well ${styles.inspectorWell}`} aria-label="Unlocks next">
              <h4 className={`inspector-section-label ${styles.inspectorSectionLabel}`}>
                Unlocks next
              </h4>
              <div
                id="pipeline-task-dependents"
                className={`pipeline-dep-list ${styles.pipelineDepList}`}
              >
                {downstream.length === 0 ? (
                  <p className={`inspector-dd is-prose ${styles.inspectorDd} ${styles.isProse}`}>
                    Final milestone in this chain
                  </p>
                ) : (
                  downstream.map((child) => {
                    const owner = canonicalHarnessName(
                      String(child.harness || 'Engine')
                        .replace(/\s*\(Design Sample\)/i, '')
                        .trim(),
                    );
                    const lg = gateBadgeInfo(child.gateState);
                    return (
                      <button
                        key={child.task_id}
                        type="button"
                        className={`obs-btn obs-btn-ghost pipeline-dep-link ${styles.obsBtn} ${styles.obsBtnGhost} ${styles.pipelineDepLink}`}
                        onClick={() => onSelectDepTask(String(child.task_id))}
                      >
                        <span
                          className={`pipeline-dep-link-title ${styles.pipelineDepLinkTitle}`}
                        >
                          {child.title}
                        </span>
                        <span className={`pipeline-dep-link-id ${styles.pipelineDepLinkId}`}>
                          {`${owner} · ${lg.shortLabel}`}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            <section className={`inspector-well ${styles.inspectorWell}`} aria-label="Run log">
              <h4 className={`inspector-section-label ${styles.inspectorSectionLabel}`}>
                Workspace log tail
              </h4>
              <pre
                id="pipeline-run-log"
                className={`pipeline-log-preview ${styles.pipelineLogPreview}`}
              >
                {logLines.length ? logLines.join('\n') : 'No sample log entries available.'}
              </pre>
            </section>
          </div>
        </div>

        <div className={`v4-inspector-bottom ${styles.v4InspectorBottom}`}>
          <footer className={`inspector-well inspector-footer ${styles.inspectorWell} ${styles.inspectorFooter}`}>
            <div
              className={`inspector-action-row pipeline-run-actions ${styles.inspectorActionRow} ${styles.pipelineRunActions}`}
              aria-label="Run actions unavailable in sample mode"
            >
              <button
                className={`obs-btn is-primary ${styles.obsBtn} ${styles.isPrimary}`}
                type="button"
                disabled
                title="Read-only sample"
              >
                Retry
              </button>
              <button
                className={`obs-btn ${styles.obsBtn}`}
                type="button"
                disabled
                title="Read-only sample"
              >
                Cancel
              </button>
            </div>
            <div className={`inspector-action-row ${styles.inspectorActionRow}`}>
              <button
                id="btn-pipeline-approve"
                className={`obs-btn obs-btn-pill is-primary ${styles.obsBtn} ${styles.obsBtnPill} ${styles.isPrimary}`}
                type="button"
                title="Approve or unblock selected task"
                onClick={() => {
                  approveSelectedTask();
                }}
              >
                <span>Approve / Unblock</span>
              </button>
              <button
                id="btn-pipeline-reassign"
                className={`obs-btn obs-btn-pill ${styles.obsBtn} ${styles.obsBtnPill}`}
                type="button"
                title="Reassign task to next harness"
                onClick={() => {
                  reassignSelectedTask();
                }}
              >
                <span>Reassign</span>
              </button>
            </div>
          </footer>
        </div>
      </div>
    </aside>
  );
}
