import { describe, it, expect, beforeAll } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';
import { execFileSync } from 'child_process';

const ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
const requireEntry: string = pkg.exports['.'].require;
const importEntry: string = pkg.exports['.'].import;

jest.setTimeout(120000);

describe('package entry points', () => {
  beforeAll(() => {
    execFileSync('npm', ['run', 'build'], {
      cwd: ROOT,
      stdio: 'pipe',
    });
  });

  it('points main and the require condition at a CommonJS file', () => {
    // The package is "type": "module", so a .js file is ESM and require() refuses it.
    expect(requireEntry).toMatch(/\.cjs$/);
    expect(pkg.main.replace(/^\.\//, '')).toBe(requireEntry.replace(/^\.\//, ''));
    expect(fs.existsSync(path.join(ROOT, requireEntry))).toBe(true);
  });

  it('loads the built package with require()', () => {
    const file = path.join(ROOT, requireEntry);
    const out = execFileSync(process.execPath, [
      '-e',
      `const m = require(${JSON.stringify(file)});
       console.log(typeof m.ISO20022, Object.keys(m).length);`,
    ], { cwd: ROOT, encoding: 'utf-8' }).trim();

    expect(out.split(' ')[0]).toBe('function');
    expect(Number(out.split(' ')[1])).toBeGreaterThan(0);
  });

  it('loads the built package with import()', () => {
    const file = path.join(ROOT, importEntry);
    const out = execFileSync(process.execPath, [
      '--input-type=module',
      '-e',
      `const m = await import(${JSON.stringify(file)});
       console.log(typeof m.ISO20022, Object.keys(m).length);`,
    ], { cwd: ROOT, encoding: 'utf-8' }).trim();

    expect(out.split(' ')[0]).toBe('function');
    expect(Number(out.split(' ')[1])).toBeGreaterThan(0);
  });
});
