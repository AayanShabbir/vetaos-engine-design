import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateTokensCss, MODE_SELECTOR_MAP } from './gen-tokens';

const TOKENS_CSS_PATH = path.resolve(__dirname, '../src/tokens/tokens.css');

describe('gen-tokens', () => {
  const generated = generateTokensCss();

  it('is deterministic across repeated invocations', () => {
    expect(generateTokensCss()).toBe(generated);
  });

  it('matches web/src/tokens/tokens.css on disk byte-for-byte (--check)', () => {
    const onDisk = fs.readFileSync(TOKENS_CSS_PATH, 'utf8');
    expect(onDisk).toBe(generated);
  });

  it('contains all 324 :root custom properties and all 19 mode selectors', () => {
    const rootBlock = generated.slice(generated.indexOf(':root {'), generated.indexOf('\n@media'));
    const varMatches = rootBlock.match(/^\s*--[a-z0-9-]+:/gm) ?? [];
    expect(varMatches).toHaveLength(324);

    for (const selector of Object.values(MODE_SELECTOR_MAP)) {
      expect(generated).toContain(`${selector} {`);
    }
  });

  it('enforces Stylelint & forbidden-patterns invariants', () => {
    expect(generated).not.toContain('!important');
    expect(generated).not.toMatch(/#[a-zA-Z_-]+\s*[,{]/);
    expect(generated).toContain("url('/assets/hubble-backdrop.jpg')");
    expect(generated).toContain("[data-space='engine'] {");
  });
});
