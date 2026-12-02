import { useEffect } from 'react';
import { useDomains } from '../../data/domainsStore';
import {
  getFilteredKnowledgeDocs,
  KNOWLEDGE_DOCS,
  KNOWLEDGE_SNAPSHOT_DATE,
  knowledgeDocById,
  knowledgeEdgeCount,
} from '../../data/knowledge';
import { KnowledgeOlympusRail } from './parts/KnowledgeOlympusRail';
import { KnowledgeReader } from './parts/KnowledgeReader';
import { KnowledgeSidebar } from './parts/KnowledgeSidebar';
import styles from './KnowledgeStation.module.css';

export function KnowledgeStation() {
  const { knowledgeDocId, setKnowledgeDocId, knowledgeType, knowledgeTag, knowledgeQuery } =
    useDomains();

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

  const statusText = `${KNOWLEDGE_DOCS.length} notes · ${knowledgeEdgeCount()} links · synced snapshot ${KNOWLEDGE_SNAPSHOT_DATE}`;

  return (
    <>
      <div className={`${styles.knShell} kn-shell`}>
        <KnowledgeSidebar filteredDocs={filteredDocs} activeDocId={activeDoc.id} />
        <KnowledgeReader doc={activeDoc} />
        <KnowledgeOlympusRail activeDoc={activeDoc} filteredDocs={filteredDocs} />
      </div>
      <footer className={`${styles.knStatus} kn-status`}>
        <span id="knowledge-status-text">{statusText}</span>
      </footer>
    </>
  );
}
