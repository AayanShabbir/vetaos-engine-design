import { SystemOpticsCard, SystemSecurityCard, SystemStorageCard } from './parts/SystemOpticsCard';
import { SystemRigCard, SystemRuntimesCard } from './parts/SystemRigCard';
import styles from './EngineSystemView.module.css';

export function EngineSystemView() {
  return (
    <div className={styles.layout}>
      <header className={styles.masthead}>
        <div className={styles.mastCopy}>
          <h1 className={styles.mastTitle}>System</h1>
          <p className={styles.mastSubtitle}>Rig, runtimes and harness health</p>
        </div>
        <span className={styles.badge}>Local snapshot</span>
      </header>
      <div className={styles.grid}>
        <SystemRigCard />
        <SystemRuntimesCard />
        <SystemSecurityCard />
        <SystemOpticsCard />
        <SystemStorageCard />
      </div>
    </div>
  );
}
