import { useCallback, useEffect, useState } from 'react';
import { useEngine } from '../../../data/engineStore';
import { useStation } from '../../../shell/useStation';
import { EngineWorkspacesView } from '../workspaces/EngineWorkspacesView';
import { PipelineCanvas } from './parts/PipelineCanvas';
import { PipelineTaskInspector } from './parts/PipelineTaskInspector';
import styles from './EnginePipelinesView.module.css';

export function EnginePipelinesView() {
  const { subView } = useStation();
  const { selectTask } = useEngine();

  const [inspectorCollapsed, setInspectorCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1600,
  );
  const [popoverOpen, setPopoverOpen] = useState(false);

  // Responsive inspector auto-collapse at < 1600px
  useEffect(() => {
    let compactInspector = window.innerWidth < 1600;
    const onResize = () => {
      const compact = window.innerWidth < 1600;
      if (compact !== compactInspector) {
        compactInspector = compact;
        setInspectorCollapsed(compact);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Escape collapses expanded inspector on < 1600px viewports
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && window.innerWidth < 1600 && !inspectorCollapsed) {
        setInspectorCollapsed(true);
        event.stopPropagation();
        document.getElementById('btn-toggle-pipeline-inspector')?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [inspectorCollapsed]);

  const handleSelectTaskWithExpand = useCallback(
    (taskId: string) => {
      selectTask(taskId);
      if (window.innerWidth < 1600) {
        setInspectorCollapsed(false);
      }
    },
    [selectTask],
  );

  const handleToggleInspector = useCallback(() => {
    setInspectorCollapsed((prev) => {
      const next = !prev;
      if (typeof CustomEvent === 'function') {
        window.dispatchEvent(
          new CustomEvent('veta:inspector-toggle', {
            detail: { panelId: 'pipeline-task-inspector', collapsed: next },
          }),
        );
      }
      return next;
    });
  }, []);

  return (
    <div
      id="v4-pipelines-stage"
      className={`v4-pipelines-stage spatial-pipeline-stage ${styles.v4PipelinesStage}`}
    >
      <PipelineCanvas
        inspectorCollapsed={inspectorCollapsed}
        popoverOpen={popoverOpen}
        onTogglePopover={() => setPopoverOpen((p) => !p)}
        onSelectTaskWithExpand={handleSelectTaskWithExpand}
      />

      <EngineWorkspacesView
        popoverOpen={popoverOpen}
        onClosePopover={() => setPopoverOpen(false)}
        autoFocusSearch={subView === 'workspaces'}
      />

      <PipelineTaskInspector
        collapsed={inspectorCollapsed}
        onToggleCollapse={handleToggleInspector}
        onSelectDepTask={handleSelectTaskWithExpand}
      />
    </div>
  );
}
