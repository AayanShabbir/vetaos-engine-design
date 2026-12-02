import { SYSTEM_SECURITY_ITEMS, SYSTEM_STORAGE } from '../../../../data/engine';
import { useOptics } from '../../../../hooks/useOptics';
import styles from '../EngineSystemView.module.css';

export function SystemSecurityCard() {
  return (
    <section id="system-security-posture" className={styles.card}>
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle}>Security & access</h2>
      </div>
      <ul className={styles.securityList}>
        {SYSTEM_SECURITY_ITEMS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function SystemOpticsCard() {
  const { optics, setEarthBackdrop, setReducedMotion, setHighContrast, setReduceTransparency } = useOptics();
  const switches = [
    {
      id: 'sys-switch-earth-backdrop',
      label: 'Earth behind tabs',
      desc: 'Keep 3D Earth visible behind tabs.',
      checked: optics.earthBackdrop === 'on',
      toggle: () => setEarthBackdrop(optics.earthBackdrop === 'on' ? 'off' : 'on'),
    },
    {
      id: 'sys-switch-motion',
      label: 'Reduced motion',
      desc: 'Freeze Earth rotation & dock sweep.',
      checked: optics.reducedMotion,
      toggle: () => setReducedMotion(!optics.reducedMotion),
    },
    {
      id: 'sys-switch-contrast',
      label: 'High contrast',
      desc: 'Opaque plates & crisp focus rings.',
      checked: optics.highContrast,
      toggle: () => setHighContrast(!optics.highContrast),
    },
    {
      id: 'sys-switch-transparency',
      label: 'Reduce transparency',
      desc: 'Use opaque surfaces.',
      checked: optics.reduceTransparency,
      toggle: () => setReduceTransparency(!optics.reduceTransparency),
    },
  ];

  return (
    <section id="system-optics-studio" className={`${styles.card} ${styles.opticsCard}`}>
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle}>Appearance</h2>
      </div>
      <div className={styles.switchList}>
        {switches.map((item) => (
          <div key={item.id} className={styles.switchRow}>
            <div className={styles.switchCopy}>
              <span className={styles.switchLabel}>{item.label}</span>
              <span className={styles.switchDesc}>{item.desc}</span>
            </div>
            <button
              id={item.id}
              className={styles.switch}
              type="button"
              role="switch"
              aria-checked={item.checked}
              aria-label={`Toggle ${item.label}`}
              onClick={item.toggle}
            >
              <span className={styles.switchThumb} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SystemStorageCard() {
  return (
    <section id="system-storage" className={styles.card}>
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle}>Storage & sync</h2>
      </div>
      <dl className={styles.facts}>
        <div>
          <dt>Knowledge snapshot</dt>
          <dd id="system-snapshot-date">{SYSTEM_STORAGE.snapshotDate}</dd>
        </div>
        <div>
          <dt>Local cache size</dt>
          <dd>{SYSTEM_STORAGE.cacheSize}</dd>
        </div>
        <div>
          <dt>Knowledge notes</dt>
          <dd id="system-knowledge-count">{SYSTEM_STORAGE.knowledgeNotes}</dd>
        </div>
        <div>
          <dt>Savant sync</dt>
          <dd>{SYSTEM_STORAGE.savantSync}</dd>
        </div>
        <div>
          <dt>Next sync</dt>
          <dd>{SYSTEM_STORAGE.nextSync}</dd>
        </div>
      </dl>
    </section>
  );
}
