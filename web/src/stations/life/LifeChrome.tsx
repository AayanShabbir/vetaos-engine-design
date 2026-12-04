import { type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { Segmented } from '../../components/Segmented';
import { useStation } from '../../shell';
import { onPlanetListKey } from '../../shell/planetListKey';
import { selectLife, useLifeSelection } from './lifeSelection';
import styles from './LifeStation.module.css';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

const LIFE_TABS = [
  ['today', 'Today'],
  ['week', 'Week'],
  ['goals', 'Goals'],
] as const;

export function LifeListHeader() {
  const { activeSubTabs, selectSubTab } = useStation();
  const pane = activeSubTabs.life ?? 'today';
  const options = LIFE_TABS.map(([id, label]) => ({
    value: id,
    label,
    testId: `life-tab-${id}`,
    attrs: { 'data-life-id': `life-tab-${id}`, 'data-life-label': label },
    content: (
      <span data-testid={`menubar-word-${id}`} aria-pressed={pane === id ? 'true' : 'false'}>
        {label}
      </span>
    ),
  }));

  return (
    <div className={styles.lifeHeader}>
      <span className={styles.lifeWord}>Life</span>
      <span className={`${styles.lifeMeta} life-muted`}>Earth</span>
      <Segmented
        variant="hud"
        className={`${chamferStyles.chamfer} ${styles.lifeTabs}`}
        ariaLabel="Life sections"
        testId="life-tabs"
        options={options}
        value={pane}
        onChange={(id) => {
          selectSubTab('life', id);
          selectLife(`life-tab-${id}`);
        }}
      />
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
  // The tablist inside the listbox owns its own Arrow/Home/End keys; the row handler must not steal focus from it.
  if ((event.target as HTMLElement).closest('[role="tablist"]')) return;
  onPlanetListKey(event, 'data-life-id', selectLife);
}
