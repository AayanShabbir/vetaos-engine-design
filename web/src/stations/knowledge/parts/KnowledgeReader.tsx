import { Fragment } from 'react';
import { useDomains } from '../../../data/domainsStore';
import {
  KNOWLEDGE_SNAPSHOT_DATE,
  knowledgeDocById,
  type KnowledgeDoc,
} from '../../../data/knowledge';
import styles from '../KnowledgeStation.module.css';

interface KnowledgeReaderProps {
  doc: KnowledgeDoc;
}

export function KnowledgeReader({ doc }: KnowledgeReaderProps) {
  const { setKnowledgeType, setKnowledgeQuery, setKnowledgeDocId } = useDomains();

  const handleWikiClick = (targetId: string) => {
    setKnowledgeType('all');
    setKnowledgeQuery('');
    setKnowledgeDocId(targetId);
  };

  return (
    <article id="knowledge-reader" className={`${styles.knReader} kn-reader`} aria-label="Knowledge note">
      <svg
        className={`${styles.knPlate} kn-plate`}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        role="presentation"
      >
        <rect width="100" height="100" className={styles.knPlateReader} />
      </svg>
      <div className={`${styles.knMeasure} kn-measure`}>
        <p id="knowledge-breadcrumb" className={`${styles.knCrumb} kn-crumb`}>
          <span>{`Local Vault / Savant Knowledge Sector / ${doc.typeLabel} / ${doc.shortTitle || doc.title}`}</span>
        </p>
        <div id="knowledge-article-body" className={`${styles.knBody} kn-body`}>
          <h1 className={`${styles.knTitle} kn-title`}>{doc.title}</h1>
          <p className={`${styles.knMeta} kn-meta`}>
            <span>{`${doc.typeLabel} · ${doc.authority} · updated ${KNOWLEDGE_SNAPSHOT_DATE}`}</span>
          </p>

          {doc.sections.map((sec) => (
            <Fragment key={sec.heading}>
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
              {sec.bullets && sec.bullets.length > 0 && (
                <>
                  <h3>Snapshot checks</h3>
                  <ul>
                    {sec.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
            </Fragment>
          ))}

          {doc.links.length > 0 && (
            <p className={`${styles.knLinks} kn-links`}>
              <span>Linked notes</span>
              {doc.links.map((id) => {
                const target = knowledgeDocById(id);
                if (!target) return null;
                return (
                  <button
                    key={target.id}
                    type="button"
                    className={`${styles.knWiki} kn-wiki`}
                    data-target={target.id}
                    title={target.title}
                    onClick={() => handleWikiClick(target.id)}
                  >
                    <span>{target.shortTitle || target.title}</span>
                  </button>
                );
              })}
            </p>
          )}

          <div className={`${styles.knTags} kn-tags`}>
            {doc.tags.map((tag) => (
              <span key={tag} className={`${styles.knTag} kn-tag`}>
                <span>{tag}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
