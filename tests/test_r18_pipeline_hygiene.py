"""Pipeline refinement keeps engine color and motion rules."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
CSS = ROOT / 'styles' / 'r18-engine-pipelines.css'


def test_pipeline_css_uses_token_colors_and_respects_motion():
    text = re.sub(r'/\*.*?\*/', '', CSS.read_text(), flags=re.S)
    assert not re.findall(r'#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(', text, flags=re.I)
    assert 'var(--hv-accent)' in text
    assert 'var(--hv-chamfer-' in text
    assert '@media (prefers-reduced-motion: reduce)' in text
    assert ':focus-visible' in text
    assert 'backdrop-filter' not in text
