import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDomains } from '../../../data/domainsStore';
import {
  backlinkSnippet,
  KNOWLEDGE_DOCS,
  knowledgeBacklinks,
  knowledgeNeighbors,
  type KnowledgeDoc,
} from '../../../data/knowledge';
import styles from '../KnowledgeStation.module.css';

interface KnowledgeGraphProps {
  activeDoc: KnowledgeDoc;
  filteredDocs: readonly KnowledgeDoc[];
}

interface LabelBox {
  id: string;
  title: string;
  fullTitle: string;
  width: number;
  left: number;
  top: number;
}

interface HoverState {
  text: string;
  left: number;
  top: number;
}

export function KnowledgeGraph({ activeDoc, filteredDocs }: KnowledgeGraphProps) {
  const { setKnowledgeDocId } = useDomains();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 320,
    height: 220,
  });
  const [hover, setHover] = useState<HoverState | null>(null);

  useLayoutEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w >= 2 && h >= 2) {
      setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    }
  }, []);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el || typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth < 2 || el.clientHeight < 2) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const universe = filteredDocs.length ? filteredDocs : KNOWLEDGE_DOCS;
  const active = universe.find((doc) => doc.id === activeDoc.id) ?? universe[0] ?? activeDoc;
  const width = Math.max(1, size.width);
  const height = Math.max(1, size.height);

  const nodes = knowledgeNeighbors(active, universe);
  const cx = width / 2;
  const cy = height / 2;
  const ring = Math.max(56, Math.min((width - 116) / 2, (height - 112) / 2));

  const pos = new Map<string, { x: number; y: number }>();
  nodes.forEach((doc, index) => {
    if (index === 0) {
      pos.set(doc.id, { x: cx, y: cy });
      return;
    }
    const angle = -Math.PI / 2 + ((index - 0.5) / Math.max(1, nodes.length - 1)) * Math.PI * 2;
    pos.set(doc.id, {
      x: cx + ring * Math.cos(angle),
      y: cy + ring * Math.sin(angle),
    });
  });

  const edges: Array<{ key: string; x1: string; y1: string; x2: string; y2: string }> = [];
  const seenEdges = new Set<string>();
  nodes.forEach((doc) => {
    const src = pos.get(doc.id);
    if (!src) return;
    doc.links.forEach((id) => {
      const dst = pos.get(id);
      if (!dst) return;
      const edgeKey = [doc.id, id].sort().join('--');
      if (seenEdges.has(edgeKey)) return;
      seenEdges.add(edgeKey);
      edges.push({
        key: edgeKey,
        x1: src.x.toFixed(1),
        y1: src.y.toFixed(1),
        x2: dst.x.toFixed(1),
        y2: dst.y.toFixed(1),
      });
    });
  });

  const labeledCandidateIds = [
    active.id,
    ...nodes
      .slice(1)
      .sort((a, b) => b.links.length - a.links.length)
      .slice(0, 5)
      .map((doc) => doc.id),
  ];
  const labeledSet = new Set<string>(labeledCandidateIds);

  const occupied: Array<{ left: number; top: number; right: number; bottom: number }> = [];
  const nodeBoxes = nodes.map((doc) => {
    const p = pos.get(doc.id)!;
    const r = doc.id === active.id ? 26 : 10 + Math.min(8, doc.links.length);
    return { left: p.x - r, top: p.y - r, right: p.x + r, bottom: p.y + r };
  });

  const isClear = (box: { left: number; top: number; right: number; bottom: number }) =>
    box.left >= 2 &&
    box.top >= 2 &&
    box.right <= width - 2 &&
    box.bottom <= height - 2 &&
    !nodeBoxes
      .concat(occupied)
      .some(
        (other) =>
          box.left < other.right + 3 &&
          box.right + 3 > other.left &&
          box.top < other.bottom + 3 &&
          box.bottom + 3 > other.top,
      );

  const labels: LabelBox[] = [];
  labeledCandidateIds.forEach((id) => {
    const doc = nodes.find((item) => item.id === id);
    const point = pos.get(id);
    if (!doc || !point) return;
    const isActive = id === active.id;
    const title = isActive ? doc.title : doc.shortTitle || doc.title;
    const labelWidth = Math.min(
      width - 8,
      isActive ? 220 : 128,
      Math.max(55, title.length * 6.6 + 18),
    );
    const h = 18;
    const r = isActive ? 26 : 10 + Math.min(8, doc.links.length);
    const below: [number, number] = [point.x - labelWidth / 2, point.y + r + 4];
    const above: [number, number] = [point.x - labelWidth / 2, point.y - r - 4 - h];
    const right: [number, number] = [point.x + r + 6, point.y - h / 2];
    const left: [number, number] = [point.x - r - 6 - labelWidth, point.y - h / 2];
    const dyc = point.y - cy;
    const dxc = point.x - cx;

    let candidates: Array<[number, number]>;
    if (isActive) {
      candidates = [below, above, right, left];
    } else if (Math.abs(dyc) < ring * 0.3) {
      candidates = dxc > 0 ? [right, below, above, left] : [left, below, above, right];
    } else {
      const outX = dxc > 0 ? point.x - 20 : point.x + 20 - labelWidth;
      const vertical = dyc < 0 ? above : below;
      const opposite = dyc < 0 ? below : above;
      candidates = [
        vertical,
        [outX, vertical[1]],
        dxc > 0 ? right : left,
        opposite,
        [outX, opposite[1]],
      ];
    }

    let chosen: { left: number; top: number; right: number; bottom: number } | null = null;
    for (const [rawX, y] of candidates) {
      const x = Math.max(2, Math.min(width - 2 - labelWidth, rawX));
      const box = { left: x, top: y, right: x + labelWidth, bottom: y + h };
      if (isClear(box)) {
        chosen = box;
        break;
      }
    }
    if (!chosen) {
      for (let y = 4; y + h < height && !chosen; y += 4) {
        for (let x = 4; x + labelWidth < width; x += 4) {
          const box = { left: x, top: y, right: x + labelWidth, bottom: y + h };
          if (isClear(box)) {
            chosen = box;
            break;
          }
        }
      }
    }
    if (!chosen) {
      labeledSet.delete(id);
      return;
    }
    occupied.push(chosen);
    labels.push({
      id,
      title,
      fullTitle: doc.title,
      width: labelWidth,
      left: chosen.left,
      top: chosen.top,
    });
  });

  const backlinks = knowledgeBacklinks(active);

  return (
    <>
      <div
        ref={canvasRef}
        id="knowledge-graph-canvas"
        className={`${styles.knGraph} kn-graph`}
        role="region"
        aria-label="Savant Knowledge Graph"
      >
        <svg
          className={`${styles.knGraphSvg} knowledge-graph-svg kn-graph-svg`}
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label="Savant Knowledge Graph"
        >
          {edges.map((edge) => (
            <line
              key={edge.key}
              className={`${styles.kgEdge} kg-edge`}
              x1={edge.x1}
              y1={edge.y1}
              x2={edge.x2}
              y2={edge.y2}
            />
          ))}

          {nodes.map((doc) => {
            const point = pos.get(doc.id)!;
            const degree = doc.links.length;
            const isSelected = doc.id === active.id;
            const radius = isSelected ? 18 : 7 + Math.min(8, degree);
            return (
              <g
                key={doc.id}
                className={`${styles.kgNode} kg-node${
                  isSelected ? ` ${styles.kgNodeSelected} is-selected` : ''
                }`}
                transform={`translate(${point.x.toFixed(1)},${point.y.toFixed(1)})`}
                data-knowledge-node={doc.id}
                data-knowledge-title={doc.title}
                tabIndex={0}
                role="button"
                aria-label={doc.title}
                onClick={() => setKnowledgeDocId(doc.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setKnowledgeDocId(doc.id);
                  }
                }}
                onMouseEnter={() => {
                  if (labeledSet.has(doc.id)) return;
                  setHover({
                    text: doc.shortTitle || doc.title,
                    left: Math.max(4, Math.min(width - 76, point.x - 36)),
                    top: Math.max(4, Math.min(height - 18, point.y + 18)),
                  });
                }}
                onMouseLeave={() => setHover(null)}
              >
                {isSelected && (
                  <circle r={radius + 6} className={`${styles.kgNodeRing} kg-node-ring`} />
                )}
                <circle r={radius} className={`${styles.kgNodeCircle} kg-node-circle`} />
              </g>
            );
          })}
        </svg>

        {labels.map((label) => (
          <div
            key={label.id}
            className={`${styles.knGraphLabel} kn-graph-label`}
            title={label.fullTitle}
            aria-label={label.fullTitle}
            style={{
              width: `${label.width}px`,
              left: `${label.left}px`,
              top: `${label.top}px`,
            }}
          >
            <span>{label.title}</span>
          </div>
        ))}

        <div
          className={`${styles.knGraphLabel} kn-graph-label is-hover`}
          hidden={!hover}
          style={hover ? { left: `${hover.left}px`, top: `${hover.top}px` } : undefined}
        >
          <span>{hover?.text ?? ''}</span>
        </div>
      </div>

      <div className={`${styles.knBacklinksWrap} kn-backlinks-wrap`}>
        <p className={`${styles.knBackLabel} kn-back-label`}>
          <span>Backlinks</span>
        </p>
        <div id="knowledge-backlinks" className={`${styles.knBacklinks} kn-backlinks`}>
          {backlinks.length === 0 ? (
            <p className="kn-back-empty">
              <span>No backlinks in this snapshot</span>
            </p>
          ) : (
            backlinks.map((item) => {
              const snippet = backlinkSnippet(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.knBack} kn-back`}
                  onClick={() => setKnowledgeDocId(item.id)}
                >
                  <span className={`${styles.knBackTitle} kn-back-title`}>
                    <span>{item.title}</span>
                  </span>
                  {snippet ? (
                    <span className={`${styles.knBackSnip} kn-back-snip`}>
                      <span>{snippet}</span>
                    </span>
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
