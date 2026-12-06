import type { CSSProperties, KeyboardEvent } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { useDomains } from '../../../data/domainsStore';
import {
  KNOWLEDGE_DOCS,
  KNOWLEDGE_FOLDERS,
  SAVANT_STRIP_IDS,
  type KnowledgeDoc,
  type KnowledgeDocType,
} from '../../../data/knowledge';
import { planetGlass } from '../../../shell/PlanetAnchorLayer';
import planet from '../KnowledgePlanet.module.css';
import styles from '../KnowledgeStation.module.css';

const CUT_MD = { '--cut': 'var(--hv-chamfer-md)' } as CSSProperties;

interface KnowledgeSidebarProps {
  filteredDocs: readonly KnowledgeDoc[];
  activeDocId: string;
}

function ChevronIcon() {
  return (
    <span className={`${styles.knChevron} kn-chevron`} aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 12 12">
        <path
          d="M4 2.5L8 6L4 9.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function FileIcon() {
  return (
    <span className={`${styles.knFileIcon} kn-file-icon`}>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path
          d="M3.5 1.5h5L11.5 4.5V12.5h-8z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    </span>
  );
}

export function KnowledgeSidebar({ filteredDocs, activeDocId }: KnowledgeSidebarProps) {
  const { knowledgeType, setKnowledgeType, knowledgeQuery, setKnowledgeQuery, setKnowledgeDocId } =
    useDomains();

  const savantIdSet = new Set(SAVANT_STRIP_IDS);

  const byType: Record<KnowledgeDocType, KnowledgeDoc[]> = {
    specs: [],
    decisions: [],
    'design-systems': [],
    research: [],
    notes: [],
  };

  filteredDocs.forEach((doc) => {
    if (savantIdSet.has(doc.id)) return;
    byType[doc.type].push(doc);
  });

  const savantDocs = SAVANT_STRIP_IDS.map((id) =>
    filteredDocs.find((doc) => doc.id === id),
  ).filter((doc): doc is KnowledgeDoc => Boolean(doc));

  const savantHidden = knowledgeType !== 'all' && savantDocs.length === 0;
  const savantOpen = knowledgeType === 'all' || savantDocs.length > 0;

  const folderTotals: Record<KnowledgeDocType, number> = {
    specs: KNOWLEDGE_DOCS.filter((d) => d.type === 'specs' && !savantIdSet.has(d.id)).length,
    decisions: KNOWLEDGE_DOCS.filter((d) => d.type === 'decisions' && !savantIdSet.has(d.id)).length,
    'design-systems': KNOWLEDGE_DOCS.filter(
      (d) => d.type === 'design-systems' && !savantIdSet.has(d.id),
    ).length,
    research: KNOWLEDGE_DOCS.filter((d) => d.type === 'research' && !savantIdSet.has(d.id)).length,
    notes: KNOWLEDGE_DOCS.filter((d) => d.type === 'notes' && !savantIdSet.has(d.id)).length,
  };

  const renderFileRow = (doc: KnowledgeDoc, isSavant: boolean) => {
    const selected = doc.id === activeDocId;
    return (
      <button
        key={doc.id}
        type="button"
        className={`${styles.knFile} kn-file knowledge-row${
          selected ? ` ${styles.isSelected} is-selected is-active` : ''
        }${isSavant ? ` ${styles.knSavantRow} veta-savant-card` : ''}`}
        data-knowledge-doc={doc.id}
        data-savant-doc={isSavant ? doc.id : undefined}
        aria-pressed={selected ? 'true' : 'false'}
        title={doc.title}
        onClick={() => setKnowledgeDocId(doc.id)}
      >
        <FileIcon />
        <span className={`${styles.knName} kn-name`}>
          <span>{doc.title}</span>
        </span>
        <span className={`${styles.knCount} kn-count`}>
          <span>{doc.links.length}</span>
        </span>
      </button>
    );
  };

  return (
    <aside
      id="knowledge-sidebar"
      className={`${chamferStyles.chamfer} ${planetGlass} ${planet.knowledgeSidebar} ${styles.knSide} kn-side`}
      style={CUT_MD}
      aria-label="Local Vault"
    >
      <header className={planet.knowledgeHeader}>
        <div className={planet.knowledgeHeaderTop}>
          <span className={planet.knowledgeWord}>Knowledge</span>
        </div>
        <span className={planet.knowledgeMeta}>VETAVAULT · NOTES · GRAPH · DISCOVER</span>
      </header>
      <p className={`${styles.knSector} kn-sector`}>
        <span>Savant Knowledge Sector</span>
      </p>
      <div className={styles.knSearchWrap}>
        <svg
          className={styles.knSearchIcon}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="7" cy="7" r="4.25" />
          <path d="M10.2 10.2L13 13" strokeLinecap="round" />
        </svg>
        <input
          id="knowledge-search-input"
          className={`${styles.knSearch} kn-search`}
          type="search"
          placeholder="Search"
          autoComplete="off"
          aria-label="Filter knowledge notes"
          value={knowledgeQuery}
          onChange={(e) => setKnowledgeQuery(e.target.value)}
        />
      </div>
      <div
        id="knowledge-list"
        className={`${styles.knTree} kn-tree`}
        role="tree"
        aria-label="Vault Knowledge"
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (
            e.key !== 'ArrowDown' &&
            e.key !== 'ArrowUp' &&
            e.key !== 'Home' &&
            e.key !== 'End'
          ) {
            return;
          }
          const items = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>('[data-knowledge-doc]'),
          ).filter((el) => !el.closest('[hidden]'));
          if (items.length === 0) return;
          e.preventDefault();
          const idx = items.findIndex(
            (item) => item === document.activeElement || item.contains(document.activeElement),
          );
          let next = 0;
          if (e.key === 'ArrowDown') {
            next = idx < 0 ? 0 : (idx + 1) % items.length;
          } else if (e.key === 'ArrowUp') {
            next = idx <= 0 ? items.length - 1 : idx - 1;
          } else if (e.key === 'End') {
            next = items.length - 1;
          }
          const target = items[next];
          const id = target?.getAttribute('data-knowledge-doc');
          target?.focus();
          if (id) setKnowledgeDocId(id);
        }}
      >
        <button
          type="button"
          className={`${styles.knFolder} kn-folder${knowledgeType === 'all' ? ' is-active' : ''}`}
          data-knowledge-type="all"
          aria-pressed={knowledgeType === 'all' ? 'true' : 'false'}
          aria-expanded="true"
          onClick={() => setKnowledgeType('all')}
        >
          <ChevronIcon />
          <span className={`${styles.knName} kn-name`}>
            <span>Local Vault</span>
          </span>
          <span className={`${styles.knCount} kn-count`}>
            <span data-kn-count="all">{KNOWLEDGE_DOCS.length}</span>
          </span>
        </button>

        {KNOWLEDGE_FOLDERS.map(({ type, label }) => {
          const isActive = knowledgeType === type;
          const open = knowledgeType === 'all' || isActive;
          return (
            <div key={type} className="kn-branch">
              <button
                type="button"
                className={`${styles.knFolder} kn-folder${isActive ? ' is-active' : ''}`}
                data-knowledge-type={type}
                aria-pressed={isActive ? 'true' : 'false'}
                aria-expanded={open ? 'true' : 'false'}
                onClick={() => setKnowledgeType(type)}
              >
                <ChevronIcon />
                <span className={`${styles.knName} kn-name`}>
                  <span>{label}</span>
                </span>
                <span className={`${styles.knCount} kn-count`}>
                  <span data-kn-count={type}>{folderTotals[type]}</span>
                </span>
              </button>
              <div
                className={`${styles.knFiles} kn-files`}
                data-kn-files={type}
                hidden={!open}
              >
                {byType[type].map((doc) => renderFileRow(doc, false))}
              </div>
            </div>
          );
        })}

        <div className="kn-branch">
          <button
            type="button"
            id="knowledge-savant-toggle"
            className={`${styles.knFolder} kn-folder`}
            aria-expanded={savantOpen && !savantHidden ? 'true' : 'false'}
          >
            <ChevronIcon />
            <span className={`${styles.knName} kn-name`}>
              <span>Savant</span>
            </span>
            <span className={`${styles.knCount} kn-count`}>
              <span data-kn-count="savant">{SAVANT_STRIP_IDS.length}</span>
            </span>
          </button>
          <div
            id="knowledge-savant-strip"
            className={`${styles.knFiles} kn-files`}
            data-kn-files="savant"
            hidden={savantHidden}
          >
            {savantDocs.map((doc) => renderFileRow(doc, true))}
          </div>
        </div>
      </div>
    </aside>
  );
}
