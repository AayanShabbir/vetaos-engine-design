import { ENGINE_TAB_LABELS } from '../../data/shell';
import { useStation } from '../../shell/useStation';
import { EnginePipelinesView } from './pipelines/EnginePipelinesView';
import styles from './EngineStation.module.css';

export function EngineStation() {
  const { activeEngineTab } = useStation();

  if (activeEngineTab === 'pipelines') {
    return <EnginePipelinesView />;
  }

  return (
    <div
      className={styles.enginePlaceholder}
      data-engine-slot={activeEngineTab}
      aria-label={`${ENGINE_TAB_LABELS[activeEngineTab]} view pending`}
    />
  );
}
