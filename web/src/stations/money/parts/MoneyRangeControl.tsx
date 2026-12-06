import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { useDomains } from '../../../data/domainsStore';
import { DEMO_MONEY_RANGES } from '../../../data/money';
import styles from '../MoneyStation.module.css';

const CUT_XS = { '--cut': '4px' } as CSSProperties;

export function MoneyRangeControl() {
  const { moneyRange, setMoneyRange } = useDomains();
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
  }, [moneyRange]);

  return (
    <div
      ref={trackRef}
      className={`${chamferStyles.chamfer} ${styles.moneyRange} money-range motion-segmented`}
      style={CUT_XS}
      role="group"
      aria-label="Chart range"
    >
      <span
        ref={indicatorRef}
        className={`${chamferStyles.chamfer} ${styles.moneyRangeIndicator} motion-indicator`}
        style={CUT_XS}
        aria-hidden="true"
      />
      {DEMO_MONEY_RANGES.map((id) => {
        const active = moneyRange === id;
        return (
          <button
            key={id}
            type="button"
            className={`${chamferStyles.chamfer} ${styles.moneyRangeBtn} money-range-btn${
              active ? ` ${styles.isActive} is-active` : ''
            }`}
            style={CUT_XS}
            data-testid={`money-range-${id.toLowerCase()}`}
            aria-pressed={active ? 'true' : 'false'}
            onClick={() => setMoneyRange(id)}
          >
            <span className="money-range-label">
              <span>{id}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
