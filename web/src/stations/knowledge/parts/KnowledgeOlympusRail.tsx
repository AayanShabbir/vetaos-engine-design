import { useLayoutEffect, useRef } from 'react';
import { useDomains } from '../../../data/domainsStore';
import {
  KNOWLEDGE_SNAPSHOT_CREATED,
  KNOWLEDGE_SNAPSHOT_DATE,
  olympusStageForDoc,
  type KnowledgeDoc,
  type KnowledgePaneId,
} from '../../../data/knowledge';
import { useStation } from '../../../shell/useStation';
import { KnowledgeGraph } from './KnowledgeGraph';
import styles from '../KnowledgeStation.module.css';

interface KnowledgeOlympusRailProps {
  activeDoc: KnowledgeDoc;
  filteredDocs: readonly KnowledgeDoc[];
}

const RAIL_TABS: readonly { id: KnowledgePaneId; label: string }[] = [
  { id: 'graph', label: 'Graph' },
  { id: 'outline', label: 'Outline' },
  { id: 'properties', label: 'Properties' },
];

export function KnowledgeOlympusRail({ activeDoc, filteredDocs }: KnowledgeOlympusRailProps) {
  const { activeSubTabs, selectSubTab } = useStation();
  const { openSavantDoc } = useDomains();

  const rawPane = (activeSubTabs.knowledge ?? '').toLowerCase();
  const pane: KnowledgePaneId =
    rawPane === 'outline' || rawPane === 'properties' ? rawPane : 'graph';

  const pillsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const update = () => {
      const track = pillsRef.current;
      const ind = indicatorRef.current;
      const btn = track?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      if (!track || !ind || !btn) return;
      ind.style.width = `${btn.offsetWidth}px`;
      ind.style.height = `${btn.offsetHeight}px`;
      ind.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [pane]);

  const stage = olympusStageForDoc(activeDoc.id);

  const outlineRows: Array<{ label: string; level: number }> = [
    { label: activeDoc.title, level: 0 },
  ];
  activeDoc.sections.forEach((sec) => {
    outlineRows.push({ label: sec.heading, level: 1 });
    if (sec.bullets && sec.bullets.length > 0) {
      outlineRows.push({ label: 'Snapshot checks', level: 2 });
      sec.bullets.forEach((item) => {
        outlineRows.push({ label: item, level: 2 });
      });
    }
  });

  const propRows: Array<[string, string]> = [
    ['type', activeDoc.type],
    ['tags', activeDoc.tags.join(' ')],
    ['created', KNOWLEDGE_SNAPSHOT_CREATED],
    ['updated', KNOWLEDGE_SNAPSHOT_DATE],
    ['source', activeDoc.authority || activeDoc.scope],
  ];

  return (
    <aside
      id="knowledge-olympus-window"
      className={`${styles.knRail} kn-rail`}
      aria-label="Savant Olympus Direct Console Window"
    >
      <svg
        className={`${styles.knPlate} kn-plate`}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        role="presentation"
      >
        <rect width="100" height="100" className={styles.knPlateSide} />
      </svg>

      <div
        ref={pillsRef}
        className={`${styles.knPills} kn-pills veta-station-tabs motion-segmented`}
        role="tablist"
        aria-label="Graph, outline, and properties"
      >
        <span
          ref={indicatorRef}
          className={`${styles.knPillsIndicator} motion-indicator`}
          aria-hidden="true"
        />
        {RAIL_TABS.map((tab) => {
          const selected = pane === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`${styles.knPillTab} veta-station-tab`}
              role="tab"
              data-knowledge-pane={tab.id}
              data-testid={`knowledge-tab-${tab.id}`}
              aria-selected={selected ? 'true' : 'false'}
              onClick={() => selectSubTab('knowledge', tab.id)}
            >
              <span
                data-testid={`menubar-word-${tab.id}`}
                aria-pressed={selected ? 'true' : 'false'}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      <p id="olympus-stage-title" className={`${styles.knStageTitle} kn-stage-title`}>
        <span>{stage.title}</span>
      </p>

      <div className={`${styles.knStage} kn-stage`}>
        <div className={`${styles.knPane} kn-pane`} data-kn-pane="graph" hidden={pane !== 'graph'}>
          <KnowledgeGraph activeDoc={activeDoc} filteredDocs={filteredDocs} />
        </div>

        <div
          className={`${styles.knPane} kn-pane`}
          data-kn-pane="outline"
          hidden={pane !== 'outline'}
        >
          <div id="knowledge-outline" className={`${styles.knOutline} kn-outline`}>
            {outlineRows.map((row, idx) => (
              <div
                key={`${row.level}-${idx}-${row.label}`}
                className={`${styles.knOutlineRow} kn-outline-row`}
                style={{ paddingLeft: `${row.level * 12}px` }}
              >
                <span>{row.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`${styles.knPane} kn-pane`}
          data-kn-pane="properties"
          hidden={pane !== 'properties'}
        >
          <dl id="knowledge-properties" className={`${styles.knProps} kn-props`}>
            {propRows.map(([key, value]) => (
              <div key={key} className={`${styles.knProp} kn-prop`}>
                <span className={`${styles.knPropKey} kn-prop-key`}>
                  <span>{key}</span>
                </span>
                <span className={`${styles.knPropVal} kn-prop-val`}>
                  <span>{value}</span>
                </span>
              </div>
            ))}
          </dl>
          <button
            type="button"
            className={`${styles.knAbilities} kn-abilities`}
            data-olympus-view="abilities"
            data-savant-doc="savant-abilities-completion"
            onClick={() => openSavantDoc('savant-abilities-completion')}
          >
            <span>Abilities :8092</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
