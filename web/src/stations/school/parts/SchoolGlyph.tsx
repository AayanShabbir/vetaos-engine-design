import { type SchoolGlyphKind } from '../../../data/school';

/** Column, empty-state and up-next glyphs. Legacy schoolGlyph() (domains.js:1717-1747). */
export function SchoolGlyph({ kind }: { kind: SchoolGlyphKind }) {
  const stroke = { stroke: 'currentColor', strokeWidth: 1.5 };
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      {kind === 'overdue' && (
        <>
          <circle cx={8} cy={8} r={6.25} {...stroke} />
          <path d="M8 4.5v4.2" {...stroke} strokeLinecap="round" />
          <circle cx={8} cy={11.2} r={0.8} fill="currentColor" />
        </>
      )}
      {(kind === 'week' || kind === 'calendar') && (
        <>
          <rect x={2.5} y={3.5} width={11} height={10} rx={2} {...stroke} />
          <path d="M2.5 6.5h11M5.5 2.5v2M10.5 2.5v2" {...stroke} strokeLinecap="round" />
        </>
      )}
      {kind === 'later' && (
        <>
          <circle cx={8} cy={8} r={6.25} {...stroke} />
          <path d="M8 5v3.2l2.2 1.4" {...stroke} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {kind === 'done' && (
        <>
          <circle cx={8} cy={8} r={6.25} {...stroke} />
          <path d="M5.2 8.1l1.8 1.8 3.8-4" {...stroke} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
