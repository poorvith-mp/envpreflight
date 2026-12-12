import { describe, it, expect, vi } from 'vitest';
import type { Report } from '@envpreflight/core';
import { initialState, reduce, renderFrame, runTui, visibleChecks } from './tui.js';

const report: Report = {
  projectName: 'demo',
  exitCode: 1,
  durationMs: 800,
  results: [
    { id: 'runtime.node', label: 'Node.js', severity: 'pass', message: '20.11.0', category: 'Runtime' },
    { id: 'runtime.python', label: 'Python', severity: 'fail', message: '3.9.6', expected: '>=3.11', actual: '3.9.6', fix: 'pyenv install 3.11.7', category: 'Runtime' },
    { id: 'env.keys', label: '.env', severity: 'warn', message: '1 key missing: API_KEY', category: 'Environment' },
    { id: 'ports.3000', label: 'Port 3000', severity: 'fail', message: 'in use by node (pid 42)', fix: 'kill 42', category: 'Ports' },
  ],
};

const key = (name: string, extra: object = {}) => ({ name, ...extra });

describe('tui state', () => {
  it('lists failures first inside each category', () => {
    const ids = visibleChecks(initialState(report)).map((c) => c.id);
    expect(ids).toEqual(['runtime.python', 'runtime.node', 'env.keys', 'ports.3000']);
  });

  it('moves the cursor and stops at both ends', () => {
    let s = initialState(report);
    s = reduce(s, key('up')).state;
    expect(s.cursor).toBe(0);
    for (let i = 0; i < 10; i++) s = reduce(s, key('j')).state;
    expect(s.cursor).toBe(3);
  });

  it('filters to issues only', () => {
    const s = reduce(initialState(report), key('i')).state;
    expect(visibleChecks(s).map((c) => c.severity)).not.toContain('pass');
  });

  it('asks before running a fix and runs it only on y', () => {
    const s = initialState(report); // cursor on Python, which has a fix
    const asked = reduce(s, key('f'));
    expect(asked.effect).toBeNull();
    expect(asked.state.mode).toBe('confirm');

    const cancelled = reduce(asked.state, key('n'));
    expect(cancelled.effect).toBeNull();
    expect(cancelled.state.message).toContain('Nothing ran');

    const confirmed = reduce(asked.state, key('y'));
    expect(confirmed.effect).toMatchObject({ type: 'fix', fix: { command: 'pyenv install 3.11.7' } });
  });

  it('says so when the selected check has no fix', () => {
    let s = initialState(report);
    s = reduce(s, key('down')).state; // Node.js passes, no fix
    const r = reduce(s, key('f'));
    expect(r.effect).toBeNull();
    expect(r.state.mode).toBe('list');
    expect(r.state.message).toContain('no automatic fix');
  });

  it('quits on q, esc and ctrl+c, and re-runs on r', () => {
    const s = initialState(report);
    expect(reduce(s, key('q')).effect).toEqual({ type: 'quit' });
    expect(reduce(s, key('escape')).effect).toEqual({ type: 'quit' });
    expect(reduce(s, key('c', { ctrl: true })).effect).toEqual({ type: 'quit' });
    expect(reduce(s, key('r')).effect).toEqual({ type: 'rerun' });
  });

  it('keeps the cursor on the same check after a re-run', () => {
    let s = initialState(report);
    s = reduce(s, key('down')).state;
    s = reduce(s, key('down')).state; // env.keys
    const again = initialState(report, s);
    expect(visibleChecks(again)[again.cursor].id).toBe('env.keys');
  });
});

describe('tui drawing', () => {
  it('fits the terminal: never wider than the width, exactly the height', () => {
    for (const [width, height] of [[80, 24], [50, 14], [140, 40]]) {
      const frame = renderFrame(initialState(report), { width, height, color: false });
      const lines = frame.split('\n');
      expect(lines.length).toBe(height);
      for (const l of lines) expect(l.length).toBeLessThanOrEqual(width);
    }
  });

  it('shows counts, the selected check details and its fix', () => {
    const frame = renderFrame(initialState(report), { width: 100, height: 24, color: false });
    expect(frame).toContain('envpreflight · demo');
    expect(frame).toContain('2 failed');
    expect(frame).toContain('expected >=3.11');
    expect(frame).toContain('→ pyenv install 3.11.7');
  });

  it('warns louder before killing a process', () => {
    let s = initialState(report);
    s = reduce(reduce(reduce(s, key('down')).state, key('down')).state, key('down')).state; // ports.3000
    s = reduce(s, key('f')).state;
    expect(renderFrame(s, { width: 100, height: 24, color: false })).toContain('Kill a process?');
  });

  it('never prints a secret value: only what the core result holds', () => {
    const frame = renderFrame(initialState(report), { width: 120, height: 30, color: false });
    expect(frame).toContain('API_KEY');
    expect(frame).not.toMatch(/API_KEY=/);
  });
});

describe('runTui without a terminal', () => {
  it('prints the normal report and returns its exit code instead of waiting for keys', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const notTty = { isTTY: false } as unknown as NodeJS.ReadStream;
    const code = await runTui({ run: async () => report, cwd: '.', input: notTty, output: { isTTY: false } as unknown as NodeJS.WriteStream });
    expect(code).toBe(1);
    expect(log.mock.calls.flat().join('\n')).toContain('Python');
    expect(err.mock.calls.flat().join('\n')).toContain('needs an interactive terminal');
    log.mockRestore();
    err.mockRestore();
  });
});
