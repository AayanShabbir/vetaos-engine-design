// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { analyzeSrcReachability } from './check-src-reachability.ts';

describe('check-src-reachability', () => {
  const tempDirs: string[] = [];

  function makeTempWeb(files: Record<string, string>): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'veta-src-reach-'));
    tempDirs.push(dir);
    for (const [rel, content] of Object.entries(files)) {
      const full = path.join(dir, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, content, 'utf8');
    }
    return dir;
  }

  afterEach(() => {
    while (tempDirs.length > 0) {
      const d = tempDirs.pop()!;
      fs.rmSync(d, { recursive: true, force: true });
    }
  });

  it('resolves barrel exports, CSS @import/url, @/ alias, and test-only helpers', () => {
    const dir = makeTempWeb({
      'src/main.tsx': "import { App } from '@/components'; import './styles/app.css'; const earth = '/js/earth.js'; void import(earth); console.log(App);",
      'src/components/index.ts': "export { App } from './App';",
      'src/components/App.tsx': 'export const App = () => null;',
      'src/styles/app.css': "@import './tokens.css'; body { background: url('/assets/bg.webp'); }",
      'src/styles/tokens.css': ':root { --c: 1; }',
      'src/test-setup.ts': "import './test-helper';",
      'src/test-helper.ts': 'export const helper = true;',
      'src/App.test.tsx': "import { helper } from './test-helper'; console.log(helper);",
    });

    const report = analyzeSrcReachability(dir);
    expect(report.ok).toBe(true);
    expect(report.unreachable).toEqual([]);
    expect(report.unresolvedEdges).toEqual([]);
    expect(report.nonLiteralImports).toEqual([]);
    expect(report.productionReachable).toContain('src/components/index.ts');
    expect(report.productionReachable).toContain('src/components/App.tsx');
    expect(report.productionReachable).toContain('src/styles/tokens.css');
    expect(report.testOnlyFiles).toContain('src/test-helper.ts');
  });

  it('fails on missing local import', () => {
    const dir = makeTempWeb({
      'src/main.tsx': "import './does-not-exist';",
    });

    const report = analyzeSrcReachability(dir);
    expect(report.ok).toBe(false);
    expect(report.unresolvedEdges).toEqual([{ from: 'src/main.tsx', specifier: './does-not-exist' }]);
  });

  it('fails on an unreachable orphan cycle', () => {
    const dir = makeTempWeb({
      'src/main.tsx': 'export const ok = 1;',
      'src/orphanA.ts': "import { b } from './orphanB'; export const a = b;",
      'src/orphanB.ts': "import { a } from './orphanA'; export const b = a;",
    });

    const report = analyzeSrcReachability(dir);
    expect(report.ok).toBe(false);
    expect(report.unreachable).toEqual(['src/orphanA.ts', 'src/orphanB.ts']);
  });
});
