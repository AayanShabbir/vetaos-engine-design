import {
  KNOWLEDGE_DOCS,
  knowledgeDocById,
  type KnowledgeDoc,
  type KnowledgeDocType,
  type KnowledgePaneId,
} from '../../data/knowledge';
import { type PinDetail } from '../../shell/PlanetAnchorLayer';
import { lifeAnchor, type LifeBand, type LifeLatLon } from '../../shell/planetAnchor';

/** Physical Saturn reference constants (NASA Saturn Fact Sheet; static label values). */
export const SATURN_FACTS = {
  orbitalDistance: '9.537 AU',
  equatorialRadius: '60,268 km',
  orbitalPeriod: '29.457 yr',
  cassiniDivision: '≈ 4,800 km',
} as const;

/** Pill text for each Knowledge inspector tab, keyed by tab anchor id. */
export const KNOWLEDGE_TAB_LABELS: Record<string, string> = {
  'knowledge-tab-graph': 'Graph',
  'knowledge-tab-outline': 'Outline',
  'knowledge-tab-properties': 'Properties',
};

const TYPE_BANDS: Record<KnowledgeDocType, LifeBand> = {
  specs: { lat0: 24, lat1: 50 },
  decisions: { lat0: 4, lat1: 22 },
  'design-systems': { lat0: -14, lat1: 3 },
  research: { lat0: -32, lat1: -15 },
  notes: { lat0: -50, lat1: -33 },
};

const TAB_ANCHORS: Record<string, LifeLatLon> = {
  'knowledge-tab-graph': { lat: 30, lon: 0 },
  'knowledge-tab-outline': { lat: 0, lon: 60 },
  'knowledge-tab-properties': { lat: -28, lon: 120 },
};

export function knowledgeTabId(pane: KnowledgePaneId): string {
  return `knowledge-tab-${pane}`;
}

export function knowledgeDocAnchorId(docId: string): string {
  return `knowledge-doc-${docId}`;
}

export function knowledgeAnchorForId(id: string): LifeLatLon {
  const tab = TAB_ANCHORS[id];
  if (tab) return tab;
  if (id.startsWith('knowledge-doc-')) {
    const docId = id.slice('knowledge-doc-'.length);
    const doc = knowledgeDocById(docId);
    const band = doc ? TYPE_BANDS[doc.type] : TYPE_BANDS['design-systems'];
    return lifeAnchor(id, band);
  }
  return lifeAnchor(id, TYPE_BANDS['design-systems']);
}

/** Human-readable label for any Knowledge anchor id. Never returns a raw id. */
export function knowledgeLabelForId(id: string): string {
  const tab = KNOWLEDGE_TAB_LABELS[id];
  if (tab) return tab;
  if (id.startsWith('knowledge-doc-')) {
    const docId = id.slice('knowledge-doc-'.length);
    const doc = knowledgeDocById(docId) ?? KNOWLEDGE_DOCS.find((d) => d.id === docId);
    if (doc) return doc.shortTitle || doc.title;
  }
  const clean = id.replace(/^knowledge-/, '').replace(/-/g, ' ').trim();
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Knowledge';
}

export function knowledgePinDetail(doc: KnowledgeDoc): PinDetail {
  return {
    badge: doc.typeLabel.slice(0, 3).toUpperCase(),
    value: `${doc.links.length} links`,
    delta: `${doc.tags.length} tags`,
    tone: 'neutral',
  };
}
