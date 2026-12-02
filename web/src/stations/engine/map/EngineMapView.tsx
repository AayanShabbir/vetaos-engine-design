import { HarnessCommDock } from './parts/HarnessCommDock';
import { HarnessDock } from './parts/HarnessDock';
import { HarnessInspector } from './parts/HarnessInspector';
import styles from './EngineMapView.module.css';

export function EngineMapView() {
  return (
    <div className={styles.overlay}>
      <HarnessDock />
      <HarnessInspector />
      <HarnessCommDock />
    </div>
  );
}
