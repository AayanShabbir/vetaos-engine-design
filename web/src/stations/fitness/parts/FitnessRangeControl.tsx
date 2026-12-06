import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { useDomains } from '../../../data/domainsStore';
import { FITNESS_WEIGHT_RANGES } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';

const CUT_XS = { '--cut': '4px' } as CSSProperties;

export function FitnessRangeControl() {
  const { fitnessWeightRange, setFitnessWeightRange } = useDomains();
  const trackRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const update = () => {
      const track = trackRef.current;
      const ind = indicatorRef.current;
      const btn = track?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
      if (!track || !ind || !btn) return;
      ind.style.width = `${btn.offsetWidth}px`;
      ind.style.height = `${btn.offsetHeight}px`;
      ind.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [fitnessWeightRange]);

  return (
    <div
      ref={trackRef}
      className={`${chamferStyles.chamfer} ${styles.fitnessRange} fitness-range motion-segmented`}
      style={CUT_XS}
      role="group"
      aria-label="Weight range"
    >
      <span
        ref={indicatorRef}
        className={`${chamferStyles.chamfer} ${styles.fitnessRangeIndicator} motion-indicator`}
        style={CUT_XS}
        aria-hidden="true"
      />
      {FITNESS_WEIGHT_RANGES.map((id) => {
        const active = fitnessWeightRange === id;
        return (
          <button
            key={id}
            type="button"
            className={`${chamferStyles.chamfer} ${styles.fitnessRangeBtn} fitness-range-btn${
              active ? ` ${styles.isActive} is-active` : ''
            }`}
            style={CUT_XS}
            data-testid={`fitness-range-${id.toLowerCase()}`}
            aria-pressed={active ? 'true' : 'false'}
            onClick={() => setFitnessWeightRange(id)}
          >
            <span className="fitness-range-label">
              <span>{id}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
