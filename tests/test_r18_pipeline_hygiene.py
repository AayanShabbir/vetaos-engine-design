"""Pipeline refinement keeps engine color, motion, and scoped no-blur rules."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
CSS = ROOT / 'web' / 'src' / 'stations' / 'engine' / 'pipelines' / 'EnginePipelinesView.module.css'


def _extract_blocks(css_text: str) -> list[tuple[str, str]]:
    blocks: list[tuple[str, str]] = []
    i = 0
    n = len(css_text)
    while i < n:
        brace = css_text.find('{', i)
        if brace == -1:
            break
        sel = css_text[i:brace].strip()
        depth = 1
        j = brace + 1
        while j < n and depth > 0:
            if css_text[j] == '{':
                depth += 1
            elif css_text[j] == '}':
                depth -= 1
            j += 1
        body = css_text[brace + 1 : j - 1]
        if sel.startswith('@media') or sel.startswith('@supports'):
            blocks.extend(_extract_blocks(body))
        else:
            blocks.append((sel, body))
        i = j
    return blocks


def test_pipeline_css_uses_token_colors_and_respects_motion():
    raw = CSS.read_text(encoding='utf-8')
    text = re.sub(r'/\*.*?\*/', '', raw, flags=re.S)
    assert text.strip(), 'EnginePipelinesView.module.css must not be empty'
    assert not re.findall(r'#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(', text, flags=re.I)
    assert 'var(--hv-accent)' in text
    assert 'var(--hv-chamfer-' in text
    assert '@media (prefers-reduced-motion: reduce)' in text
    assert ':focus-visible' in text

    blocks = _extract_blocks(text)
    node_rules = [(sel, body) for sel, body in blocks if '.pipelineNode' in sel]
    edge_rules = [(sel, body) for sel, body in blocks if '.pipelineEdge' in sel]
    task_row_rules = [
        (sel, body)
        for sel, body in blocks
        if any(tok in sel for tok in ('.pipelineWsBtn', '.pipelineRecentRuns', '.pipelineTimelineRow'))
    ]
    assert node_rules, 'Expected pipeline node rules (.pipelineNode*) to exist'
    assert edge_rules, 'Expected pipeline edge rules (.pipelineEdge*) to exist'
    assert task_row_rules, (
        'Expected pipeline task-row rules (.pipelineWsBtn/.pipelineRecentRuns/.pipelineTimelineRow) to exist'
    )
    for sel, body in node_rules + edge_rules + task_row_rules:
        assert 'backdrop-filter' not in body, f'Forbidden backdrop-filter on {sel}'
