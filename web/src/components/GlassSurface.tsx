import { useEffect, type HTMLAttributes } from 'react';
import chamferStyles from './chamfer.module.css';
import styles from './GlassSurface.module.css';

const SVG_NS = 'http://www.w3.org/2000/svg';
const FILTER_ID = 'veta-liquid-glass';

declare global {
  interface Window {
    VetaGlassMap?: string;
  }
}

function svgNode(tag: string, attrs: Record<string, string>): SVGElement {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, v);
  }
  return node;
}

function installSingletonGlassFilter(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(FILTER_ID)) return;

  const host = document.createElementNS(SVG_NS, 'svg');
  host.setAttribute('aria-hidden', 'true');
  host.setAttribute('width', '0');
  host.setAttribute('height', '0');
  host.style.position = 'absolute';

  const defs = svgNode('defs', {});
  const filter = svgNode('filter', {
    id: FILTER_ID,
    x: '-35%',
    y: '-35%',
    width: '170%',
    height: '170%',
    colorInterpolationFilters: 'sRGB',
  });

  if (window.VetaGlassMap) {
    const map = svgNode('feImage', {
      x: '0',
      y: '0',
      width: '100%',
      height: '100%',
      result: 'DISPLACEMENT_MAP',
      preserveAspectRatio: 'xMidYMid slice',
    });
    map.setAttribute('href', window.VetaGlassMap);
    filter.appendChild(map);
    filter.appendChild(
      svgNode('feColorMatrix', {
        in: 'DISPLACEMENT_MAP',
        type: 'matrix',
        values: '0.3 0.3 0.3 0 0  0.3 0.3 0.3 0 0  0.3 0.3 0.3 0 0  0 0 0 1 0',
        result: 'EDGE_INTENSITY',
      }),
    );
    const transfer = svgNode('feComponentTransfer', {
      in: 'EDGE_INTENSITY',
      result: 'EDGE_MASK',
    });
    transfer.appendChild(svgNode('feFuncA', { type: 'discrete', tableValues: '0 0.1 1' }));
    filter.appendChild(transfer);
    filter.appendChild(
      svgNode('feOffset', { in: 'SourceGraphic', dx: '0', dy: '0', result: 'CENTER_ORIGINAL' }),
    );
    const channels: Array<[string, string, number]> = [
      ['RED', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', -25],
      ['GREEN', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', -23.75],
      ['BLUE', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', -22.5],
    ];
    for (const [name, matrix, scale] of channels) {
      filter.appendChild(
        svgNode('feDisplacementMap', {
          in: 'SourceGraphic',
          in2: 'DISPLACEMENT_MAP',
          scale: String(scale),
          xChannelSelector: 'R',
          yChannelSelector: 'B',
          result: `${name}_DISPLACED`,
        }),
      );
      filter.appendChild(
        svgNode('feColorMatrix', {
          in: `${name}_DISPLACED`,
          type: 'matrix',
          values: matrix,
          result: `${name}_CHANNEL`,
        }),
      );
    }
    filter.appendChild(
      svgNode('feBlend', {
        in: 'GREEN_CHANNEL',
        in2: 'BLUE_CHANNEL',
        mode: 'screen',
        result: 'GB_COMBINED',
      }),
    );
    filter.appendChild(
      svgNode('feBlend', {
        in: 'RED_CHANNEL',
        in2: 'GB_COMBINED',
        mode: 'screen',
        result: 'RGB_COMBINED',
      }),
    );
    filter.appendChild(
      svgNode('feGaussianBlur', {
        in: 'RGB_COMBINED',
        stdDeviation: '0.3',
        result: 'ABERRATED_BLURRED',
      }),
    );
    filter.appendChild(
      svgNode('feComposite', {
        in: 'ABERRATED_BLURRED',
        in2: 'EDGE_MASK',
        operator: 'in',
        result: 'EDGE_ABERRATION',
      }),
    );
    const invert = svgNode('feComponentTransfer', { in: 'EDGE_MASK', result: 'INVERTED_MASK' });
    invert.appendChild(svgNode('feFuncA', { type: 'table', tableValues: '1 0' }));
    filter.appendChild(invert);
    filter.appendChild(
      svgNode('feComposite', {
        in: 'CENTER_ORIGINAL',
        in2: 'INVERTED_MASK',
        operator: 'in',
        result: 'CENTER_CLEAN',
      }),
    );
    filter.appendChild(
      svgNode('feBlend', { in: 'EDGE_ABERRATION', in2: 'CENTER_CLEAN', mode: 'normal' }),
    );
  }

  defs.appendChild(filter);
  host.appendChild(defs);
  document.body.appendChild(host);
  document.documentElement.classList.add('has-liquid-filter');
}

export interface GlassSurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'aside' | 'section' | 'header' | 'nav';
  variant?: 'window' | 'apple-thin' | 'apple-regular' | 'apple-thick' | 'drawer';
  chamfer?: 'xl' | 'lg' | 'none';
  refract?: boolean;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  error?: string;
  testId?: string;
}

const VARIANT_CLASS: Record<NonNullable<GlassSurfaceProps['variant']>, string | undefined> = {
  window: styles.window,
  drawer: styles.drawer,
  'apple-thin': styles.appleThin,
  'apple-regular': styles.appleRegular,
  'apple-thick': styles.appleThick,
};

const CHAMFER_CLASS: Record<'lg' | 'xl', string | undefined> = {
  lg: chamferStyles.chLg,
  xl: chamferStyles.chXl,
};

export function GlassSurface({
  as: Tag = 'div',
  variant = 'window',
  chamfer = variant === 'window' || variant === 'drawer' ? 'xl' : 'none',
  refract = false,
  loading = false,
  empty = false,
  emptyText = 'Nothing scheduled.',
  error,
  testId,
  className,
  children,
  ...rest
}: GlassSurfaceProps) {
  useEffect(() => {
    if (refract) {
      installSingletonGlassFilter();
    }
  }, [refract]);

  const classes = [
    styles.surface,
    VARIANT_CLASS[variant],
    chamfer !== 'none' ? `${chamferStyles.chamfer} ${CHAMFER_CLASS[chamfer]}` : '',
    refract ? styles.refract : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  let body = children;
  if (loading) {
    body = (
      <div className={styles.skeletonWrap} aria-busy="true">
        <span className={chamferStyles.skeleton} />
        <span className={chamferStyles.skeleton} style={{ width: '70%' }} />
      </div>
    );
  } else if (error) {
    body = <p className={chamferStyles.errorNote}>{error}</p>;
  } else if (empty) {
    body = <p className={chamferStyles.emptyNote}>{emptyText}</p>;
  }

  return (
    <Tag className={classes} data-testid={testId} {...rest}>
      {refract ? <span className={styles.glassWarp} aria-hidden="true" /> : null}
      {body}
    </Tag>
  );
}
