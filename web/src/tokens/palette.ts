export const CHART_PALETTE = {
  appleBlue: '#0A84FF',
  appleGreen: '#30D158',
  appleRed: '#FF453A',
  ringColors: ['#FA114F', '#92E82A', '#1EEAEF'] as const,
} as const;

export const STATION_COLORS = {
  life: '#0A84FF',
  school: '#FF9F0A',
  fitness: '#FF375F',
  money: '#30D158',
  knowledge: '#BF5AF2',
  engine: '#1C1C1E',
  settings: '#8E8E93',
} as const;

export const DOCK_ICON_PALETTE = {
  white: '#FFFFFF',
  whiteLower: '#ffffff',
  black: '#000000',
  bgStops: {
    life: [
      ['0%', '#5AC8FA'],
      ['45%', '#0A84FF'],
      ['100%', '#0049B8'],
    ],
    school: [
      ['0%', '#FFE074'],
      ['50%', '#FF9F0A'],
      ['100%', '#C95E00'],
    ],
    fitness: [
      ['0%', '#3A3E47'],
      ['50%', '#1C1F26'],
      ['100%', '#0B0D11'],
    ],
    money: [
      ['0%', '#68F198'],
      ['50%', '#28CD41'],
      ['100%', '#0D7A36'],
    ],
    knowledge: [
      ['0%', '#E09FFF'],
      ['50%', '#BF5AF2'],
      ['100%', '#6828B8'],
    ],
    engine: [
      ['0%', '#263E4F'],
      ['52%', '#0F1C26'],
      ['100%', '#060A10'],
    ],
    settings: [
      ['0%', '#D6DBE3'],
      ['52%', '#9197A2'],
      ['100%', '#525862'],
    ],
  },
  life: {
    wallBottom: '#DCEBFF',
    doorTop: '#0A5CD6',
    doorBottom: '#003B99',
    chimney: '#E5F0FF',
    window: '#6AC4FF',
  },
  school: {
    capBottom: '#FFF0CC',
    baseTop: '#F5EFE0',
    baseBottom: '#DFC99B',
    tassel: '#FFE799',
    button: '#FFB340',
    tasselTip: '#FFF2C2',
  },
  fitness: {
    r1a: '#FF2D55',
    r1b: '#FF6482',
    r2a: '#A6FF00',
    r2b: '#30D158',
    r3a: '#38E0FF',
    r3b: '#00B4D8',
    dot1: '#FFD1DC',
    dot2: '#E4FFBF',
    dot3: '#D1F8FF',
  },
  knowledge: {
    leftBottom: '#EFE4FA',
    rightTop: '#FBF8FF',
    rightBottom: '#E0CEF5',
    bookmark: '#FF9F0A',
  },
  engine: {
    orbTop: '#2E6280',
    orbBottom: '#0B1D2B',
    ringTop: '#C4F9FF',
    ringBottom: '#3CD6FF',
    aura: '#26D7FF',
    stroke: '#6FE3FF',
    core: '#D9FCFF',
  },
  settings: {
    gearBottom: '#C6CCD5',
    wellTop: '#3B4048',
    wellBottom: '#565D68',
    center: '#4E545E',
  },
} as const;
