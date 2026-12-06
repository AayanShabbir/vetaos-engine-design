import chamferStyles from '../../../components/chamfer.module.css';
import { useDomains } from '../../../data/domainsStore';
import {
  KNOWLEDGE_DOCS,
  KNOWLEDGE_SNAPSHOT_DATE,
  knowledgeEdgeCount,
  type KnowledgeDoc,
} from '../../../data/knowledge';
import { onPlanetListKey } from '../../../shell/planetListKey';
import planet from '../KnowledgePlanet.module.css';
import { knowledgeDocAnchorId } from '../knowledgeAnchor';

interface KnowledgeStripProps {
  activeDoc: KnowledgeDoc;
  filteredDocs: readonly KnowledgeDoc[];
}

export function KnowledgeStrip({ activeDoc, filteredDocs }: KnowledgeStripProps) {
  const { setKnowledgeDocId } = useDomains();

  const pool = filteredDocs.length > 0 ? filteredDocs : KNOWLEDGE_DOCS;
  const recentDocs: KnowledgeDoc[] = [
    activeDoc,
    ...pool.filter((d) => d.id !== activeDoc.id).slice(0, 2),
  ];

  const statusText = `${KNOWLEDGE_DOCS.length} notes · ${knowledgeEdgeCount()} links · synced snapshot ${KNOWLEDGE_SNAPSHOT_DATE}`;

  return (
    <>
      <div className={planet.knowledgeStripNotes}>
        <div className={planet.knowledgeStripHead}>
          <span>RECENTLY OPENED NOTES</span>
        </div>
        <div
          className={planet.knowledgeStripNoteList}
          role="listbox"
          aria-label="Recently opened notes"
          onKeyDown={(event) =>
            onPlanetListKey(event, 'data-knowledge-strip-doc', (id) => setKnowledgeDocId(id))
          }
        >
          {recentDocs.map((doc) => {
            const active = doc.id === activeDoc.id;
            return (
              <button
                key={doc.id}
                type="button"
                role="option"
                aria-selected={active}
                className={`${chamferStyles.chamfer} ${planet.knowledgeStripNoteBtn}${
                  active ? ` ${planet.isSelected}` : ''
                }`}
                style={{ '--cut': 'var(--hv-chamfer-sm)' } as React.CSSProperties}
                data-knowledge-id={knowledgeDocAnchorId(doc.id)}
                data-knowledge-label={doc.shortTitle || doc.title}
                data-knowledge-strip-doc={doc.id}
                onClick={() => setKnowledgeDocId(doc.id)}
              >
                <span className={planet.knowledgeStripDot} aria-hidden="true" />
                <span className={planet.knowledgeStripNoteTitle} title={doc.title}>
                  {doc.shortTitle || doc.title}
                </span>
                <span className={planet.knowledgeStripNoteMeta}>{`${doc.links.length} links`}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={planet.knowledgeStripTelemetry}>
        <div className={planet.knowledgeStripHead}>
          <span>VAULT SYNC</span>
          <span className={planet.knowledgeSyncedBadge}>SYNCED</span>
        </div>
        <div className={planet.knowledgeStripStatus}>
          <span id="knowledge-status-text" className={planet.knowledgeStatusText}>
            {statusText}
          </span>
        </div>
      </div>
    </>
  );
}
