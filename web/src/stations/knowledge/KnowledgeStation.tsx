import { useEffect, useMemo, type CSSProperties } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { useDomains } from '../../data/domainsStore';
import {
  getFilteredKnowledgeDocs,
  KNOWLEDGE_DOCS,
  knowledgeDocById,
} from '../../data/knowledge';
import { PlanetAnchorLayer, planetStripGlass } from '../../shell/PlanetAnchorLayer';
import planet from './KnowledgePlanet.module.css';
import styles from './KnowledgeStation.module.css';
import {
  KNOWLEDGE_TAB_LABELS,
  SATURN_FACTS,
  knowledgeDocAnchorId,
  knowledgeLabelForId,
  knowledgePinDetail,
} from './knowledgeAnchor';
import {
  clearKnowledgeAnchor,
  focusKnowledgeAnchor,
  selectKnowledge,
  useKnowledgeSelection,
} from './knowledgeSelection';
import { KnowledgeOlympusRail } from './parts/KnowledgeOlympusRail';
import { KnowledgeSidebar } from './parts/KnowledgeSidebar';
import { KnowledgeStrip } from './parts/KnowledgeStrip';

export interface KnowledgeStationProps {
  /** True only for the 160 ms outgoing copy rendered by StationSwitcher. */
  isExiting?: boolean;
}

const CUT_MD = { '--cut': 'var(--hv-chamfer-md)' } as CSSProperties;
const CUT_SM = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

/** Knowledge on Saturn in the Engine Map composition. */
export function KnowledgeStation({ isExiting = false }: KnowledgeStationProps) {
  const { knowledgeDocId, setKnowledgeDocId, knowledgeType, knowledgeTag, knowledgeQuery } =
    useDomains();
  const { selectedId } = useKnowledgeSelection();

  const filteredDocs = getFilteredKnowledgeDocs(knowledgeQuery, knowledgeType, knowledgeTag);

  useEffect(() => {
    const first = filteredDocs[0];
    if (first && !filteredDocs.some((doc) => doc.id === knowledgeDocId)) {
      setKnowledgeDocId(first.id);
    }
  }, [filteredDocs, knowledgeDocId, setKnowledgeDocId]);

  const activeDoc =
    (filteredDocs.length > 0 && filteredDocs.find((d) => d.id === knowledgeDocId)) ||
    knowledgeDocById(knowledgeDocId) ||
    filteredDocs[0] ||
    KNOWLEDGE_DOCS[0]!;

  useEffect(() => {
    if (isExiting) return;
    const anchorId = knowledgeDocAnchorId(activeDoc.id);
    selectKnowledge(anchorId);
    focusKnowledgeAnchor(anchorId);
  }, [isExiting, activeDoc.id]);

  useEffect(() => () => clearKnowledgeAnchor(), []);

  const pinDetail = useMemo(() => knowledgePinDetail(activeDoc), [activeDoc]);

  return (
    <>
      <div className={`${styles.knShell} kn-shell`}>
        <KnowledgeSidebar filteredDocs={filteredDocs} activeDocId={activeDoc.id} />
        <KnowledgeOlympusRail activeDoc={activeDoc} filteredDocs={filteredDocs} />
      </div>

      <div
        id="knowledge-strip"
        className={`${chamferStyles.chamfer} ${planetStripGlass} ${planet.knowledgeStrip}`}
        style={CUT_MD}
      >
        <KnowledgeStrip activeDoc={activeDoc} filteredDocs={filteredDocs} />
      </div>

      <div id="knowledge-saturn-caption" className={planet.saturnCaption} aria-hidden="true">
        <span className={`${chamferStyles.chamfer} ${planet.saturnBadge}`} style={CUT_SM}>
          SATURN
        </span>
        <span className={planet.saturnFacts}>
          {`♄ · ${SATURN_FACTS.orbitalDistance} · REQ ${SATURN_FACTS.equatorialRadius} · P ${SATURN_FACTS.orbitalPeriod} · CASSINI DIV ${SATURN_FACTS.cassiniDivision}`}
        </span>
      </div>

      <div className={planet.knowledgeAnchorScope}>
        <PlanetAnchorLayer
          prefix="knowledge"
          selectedId={selectedId}
          tabLabels={KNOWLEDGE_TAB_LABELS}
          resolveLabel={knowledgeLabelForId}
          pinDetail={pinDetail}
          compactGapDiameter
        />
      </div>
    </>
  );
}
