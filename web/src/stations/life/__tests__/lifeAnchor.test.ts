import { anchorForId, lifeAnchor, LIFE_BANDS, pillText, shortestYaw, stepYaw, yawTarget } from '../../../shell/planetAnchor';

describe('life anchors', () => {
  it('hashes ids into the tab band', () => {
    expect(lifeAnchor('due-sch-1', LIFE_BANDS.today)).toEqual({ lat: 25.39, lon: -126.81 });
    expect(lifeAnchor('due-sch-1', LIFE_BANDS.today)).toEqual(lifeAnchor('due-sch-1', LIFE_BANDS.today));
    expect(lifeAnchor('week-Mon-0', LIFE_BANDS.week).lat).toBeGreaterThanOrEqual(-10);
    expect(lifeAnchor('week-Mon-0', LIFE_BANDS.week).lat).toBeLessThanOrEqual(16);
    expect(lifeAnchor('goal-life-1', LIFE_BANDS.goals)).toEqual({ lat: -15.7, lon: 14.37 });
  });

  it('uses band centres for tab anchors', () => {
    expect(anchorForId('life-tab-today')).toEqual({ lat: 33, lon: 0 });
    expect(anchorForId('life-tab-week')).toEqual({ lat: 3, lon: 60 });
    expect(anchorForId('life-tab-goals')).toEqual({ lat: -28, lon: 120 });
    expect(anchorForId('glance-focus')).toEqual({ lat: 26.33, lon: 46.29 });
  });

  it('takes the shortest yaw path across the wrap', () => {
    const current = 0.2;
    const longTarget = current + Math.PI * 2 - 0.3;
    expect(shortestYaw(current, longTarget)).toBeCloseTo(current - 0.3, 6);
    expect(yawTarget(1, 0, 0.4)).toBeCloseTo(2.1 - 0.4, 6);
  });

  it('snaps yaw in one step when motion is reduced', () => {
    expect(stepYaw(0.4, 1.8, 0.6, 0.016, true)).toEqual({ yaw: 1.8, vel: 0, settled: true });
    const spring = stepYaw(0, 1, 0, 0.016, false);
    expect(spring.yaw).not.toBe(1);
    expect(spring.settled).toBe(false);
  });

  it('truncates pill text to 22 characters', () => {
    expect(pillText('PHYS-131 Exam 1 review & Kinematics check')).toBe('PHYS-131 Exam 1 review…');
    expect(pillText('', 'Week', 'life-tab-week')).toBe('Week');
    expect(pillText('', '', 'due-sch-1')).toBe('due-sch-1');
  });
});
