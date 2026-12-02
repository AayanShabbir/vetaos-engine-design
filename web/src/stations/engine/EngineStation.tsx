import { ENGINE_TAB_LABELS } from '../../data/shell';
import { useStation } from '../../shell/useStation';
import { EngineMapView } from './map/EngineMapView';
import { EnginePipelinesView } from './pipelines/EnginePipelinesView';
import { EngineSystemView } from './system/EngineSystemView';
import styles from './EngineStation.module.css';

export function EngineStation() {
  const { activeEngineTab } = useStation();

  if (activeEngineTab === 'pipelines') {
    return <EnginePipelinesView />;
  }
  if (activeEngineTab === 'orbital') {
    return <EngineMapView />;
  }
  if (activeEngineTab === 'system') {
    return <EngineSystemView />;
  }

  return (
    <div
      className={styles.enginePlaceholder}
      data-engine-slot={activeEngineTab}
      aria-label={`${ENGINE_TAB_LABELS[activeEngineTab]} view pending`}
    />
  );
}
