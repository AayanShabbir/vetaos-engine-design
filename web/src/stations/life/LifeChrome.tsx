import { type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { useStation } from '../../shell';
import { onPlanetListKey } from '../../shell/planetListKey';
import { selectLife, useLifeSelection } from './lifeSelection';
import styles from './LifeStation.module.css';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

export function LifeListHeader() {
  const { activeSubTabs, selectSubTab } = useStation();
  const pane = activeSubTabs.life ?? 'today';
  const tabs = [
    ['today', 'Today'],
    ['week', 'Week'],
    ['goals', 'Goals'],
  ] as const;

  return (
    <div className={styles.lifeHeader}>
      <span className={styles.lifeWord}>Life</span>
      <span className={`${styles.lifeMeta} life-muted`}>Earth</span>
      <div id="life-tabs" className={`${chamferStyles.chamfer} ${styles.lifeTabs}`} role="tablist" aria-label="Life sections" style={CUT}>
        {tabs.map(([id, label]) => {
          const selected = pane === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              className={`${chamferStyles.chamfer} ${styles.lifeTab}`}
              style={CUT}
              data-testid={`life-tab-${id}`}
              data-life-id={`life-tab-${id}`}
              data-life-label={label}
              aria-selected={selected}
              onClick={() => {
                selectSubTab('life', id);
                selectLife(`life-tab-${id}`);
              }}
            >
              <span data-testid={`menubar-word-${id}`} aria-pressed={selected ? 'true' : 'false'}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LifeOption({
  id,
  label,
  className,
  children,
  pressed,
  onToggle,
}: {
  id: string;
  label: string;
  className?: string;
  children: ReactNode;
  pressed?: boolean;
  onToggle?: () => void;
}) {
  const { selectedId } = useLifeSelection();
  const selected = selectedId === id;
  return (
    <button
      type="button"
      role="option"
      className={`${chamferStyles.chamfer} ${styles.lifeOption} ${className ?? ''}`}
      style={CUT}
      data-life-id={id}
      data-life-label={label}
      aria-selected={selected}
      aria-pressed={pressed}
      onClick={() => {
        onToggle?.();
        selectLife(id);
      }}
    >
      {children}
    </button>
  );
}

export function onLifeListKey(event: KeyboardEvent<HTMLElement>): void {
  onPlanetListKey(event, 'data-life-id', selectLife);
}
