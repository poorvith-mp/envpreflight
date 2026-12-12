import * as readline from 'node:readline';
import pc from 'picocolors';
import type { CheckResult, Report, Severity } from '@envpreflight/core';
import { planFixes, runOneFix, type FixOptions, type PlannedFix } from './fix.js';
import { renderReport } from './render.js';

// `envpreflight ui`: a full-screen, keyboard-driven view of the report, inside the terminal.
// No dependencies beyond picocolors: Node's readline gives keypresses, ANSI codes do the drawing.
// The state (reduce) and the drawing (renderFrame) are pure, so tests drive them without a terminal.
// Rules kept from the CLI: every fix is shown and confirmed before it runs, a process kill gets an extra
// warning, fixes are logged for `undo`, and quitting returns the usual exit code (0 / 1 / 2).

export type Mode = 'list' | 'confirm' | 'help';

export interface TuiState {
  report: Report;
  plan: PlannedFix[];
  cursor: number;
  open: boolean;
  issuesOnly: boolean;
  mode: Mode;
  message: string;
}

export type Key = { name?: string; sequence?: string; ctrl?: boolean };
export type Effect = { type: 'quit' } | { type: 'rerun' } | { type: 'fix'; fix: PlannedFix } | null;

const SYMBOL: Record<Severity, string> = { pass: '✓', warn: '!', fail: '✗', skipped: '-' };
const ORDER: Record<Severity, number> = { fail: 0, warn: 1, pass: 2, skipped: 3 };

export function initialState(report: Report, previous?: Partial<TuiState>): TuiState {
  const state: TuiState = {
    report,
    plan: planFixes(report.results),
    cursor: 0,
    open: true,
    issuesOnly: previous?.issuesOnly ?? false,
    mode: 'list',
    message: previous?.message ?? '',
  };
  // Keep the cursor on the same check after a re-run when it still exists.
  const prevId = previous?.report && visibleChecks(previous as TuiState)[previous.cursor ?? 0]?.id;
  const at = prevId ? visibleChecks(state).findIndex((c) => c.id === prevId) : -1;
  state.cursor = at >= 0 ? at : 0;
  return state;
}

/** Checks in display order: grouped by category, failures first inside each group. */
export function visibleChecks(state: Pick<TuiState, 'report' | 'issuesOnly'>): CheckResult[] {
  const rows = state.report.results.filter((r) => !state.issuesOnly || r.severity === 'fail' || r.severity === 'warn');
  const cats = [...new Set(rows.map((r) => r.category || 'General'))];
  return cats.flatMap((c) =>
    rows.filter((r) => (r.category || 'General') === c).sort((a, b) => ORDER[a.severity] - ORDER[b.severity]),
  );
}

export function fixFor(state: TuiState, check?: CheckResult): PlannedFix | undefined {
  return check ? state.plan.find((p) => p.checkId === check.id) : undefined;
}

export function reduce(state: TuiState, key: Key): { state: TuiState; effect: Effect } {
  const k = key.name ?? key.sequence ?? '';
  const rows = visibleChecks(state);
  const current = rows[state.cursor];
  const next = (patch: Partial<TuiState>, effect: Effect = null) => ({ state: { ...state, ...patch }, effect });

  if (key.ctrl && k === 'c') return next({}, { type: 'quit' });

  if (state.mode === 'confirm') {
    if (k === 'y') {
      const fix = fixFor(state, current);
      return fix ? next({ mode: 'list', message: '' }, { type: 'fix', fix }) : next({ mode: 'list' });
    }
    return next({ mode: 'list', message: 'Fix cancelled. Nothing ran.' });
  }

  if (state.mode === 'help') return next({ mode: 'list' });

  switch (k) {
    case 'q':
    case 'escape':
      return next({}, { type: 'quit' });
    case 'up':
    case 'k':
      return next({ cursor: Math.max(0, state.cursor - 1), message: '' });
    case 'down':
    case 'j':
      return next({ cursor: Math.min(Math.max(rows.length - 1, 0), state.cursor + 1), message: '' });
    case 'home':
    case 'g':
      return next({ cursor: 0 });
    case 'end':
    case 'G':
      return next({ cursor: Math.max(rows.length - 1, 0) });
    case 'return':
    case 'enter':
    case 'space':
      return next({ open: !state.open });
    case 'i':
      return next({ issuesOnly: !state.issuesOnly, cursor: 0, message: state.issuesOnly ? 'Showing every check.' : 'Showing failures and warnings only.' });
    case 'r':
      return next({ message: 'Re-running checks...' }, { type: 'rerun' });
    case '?':
    case 'h':
      return next({ mode: 'help' });
    case 'f':
      if (!fixFor(state, current)) return next({ message: current ? 'This check has no automatic fix.' : '' });
      return next({ mode: 'confirm', message: '' });
    default:
      return next({});
  }
}

// ---------- drawing ----------

export interface FrameOptions {
  width: number;
  height: number;
  color?: boolean;
}

const ANSI = /\x1b\[[0-9;]*m/g;
const visible = (s: string) => s.replace(ANSI, '').length;
function fit(s: string, width: number): string {
  const plain = s.replace(ANSI, '');
  if (plain.length <= width) return s + ' '.repeat(width - plain.length);
  return plain.slice(0, Math.max(0, width - 1)) + '…';
}

export function renderFrame(state: TuiState, opts: FrameOptions): string {
  const c = opts.color === false ? pc.createColors(false) : pc;
  const W = Math.max(20, opts.width);
  const H = Math.max(12, opts.height);
  const rows = visibleChecks(state);
  const current = rows[state.cursor];
  const tone = (s: Severity, t: string) => (s === 'fail' ? c.red(t) : s === 'warn' ? c.yellow(t) : s === 'pass' ? c.green(t) : c.dim(t));
  const n = (s: Severity) => state.report.results.filter((r) => r.severity === s).length;

  // Header
  const title = ` envpreflight · ${state.report.projectName || 'project'} `;
  const counts = [
    n('fail') ? tone('fail', `${n('fail')} failed`) : '',
    n('warn') ? tone('warn', `${n('warn')} warn`) : '',
    tone('pass', `${n('pass')} passed`),
    c.dim(`${(state.report.durationMs / 1000).toFixed(1)}s`),
  ].filter(Boolean).join(c.dim(' · '));
  const header = [fit(c.bold(c.inverse(title)) + ' ' + counts, W), c.dim('─'.repeat(W))];

  // Detail panel for the selected check
  const detail: string[] = [];
  if (state.open && current) {
    const fix = fixFor(state, current);
    detail.push(c.dim('─'.repeat(W)));
    detail.push(fit(` ${tone(current.severity, SYMBOL[current.severity])} ${c.bold(current.label)}  ${c.dim(current.id)}`, W));
    detail.push(fit(`   ${current.message}`, W));
    if (current.expected || current.actual) {
      detail.push(fit(`   ${c.dim('expected')} ${current.expected ?? '-'}   ${c.dim('found')} ${current.actual ?? '-'}`, W));
    }
    if (current.skipReason) detail.push(fit(`   ${c.dim('skipped:')} ${current.skipReason}`, W));
    if (fix) {
      const rev = fix.reversible === 'yes' ? c.green('undo can revert it') : fix.reversible === 'manual' ? c.yellow('revert by hand') : c.red('not reversible');
      detail.push(fit(`   ${c.cyan('→ ' + fix.command)}`, W));
      detail.push(fit(`   ${c.dim('press')} f ${c.dim('to run it ·')} ${rev}`, W));
    }
  }

  // Footer: confirm prompt, message or key hints
  let footer: string;
  const fix = fixFor(state, current);
  if (state.mode === 'confirm' && fix) {
    footer =
      fix.kind === 'kill'
        ? c.bold(c.red(` Kill a process? `)) + ` ${fix.command}  ${c.bold('y')} to run · any other key cancels`
        : c.bold(c.yellow(' Run fix? ')) + ` ${fix.command}  ${c.bold('y')} to run · any other key cancels`;
  } else if (state.message) {
    footer = ' ' + state.message;
  } else {
    footer = c.dim(' ↑↓ move · enter details · f fix · i issues only · r re-run · ? help · q quit');
  }

  // List, scrolled to keep the cursor visible
  const listHeight = H - header.length - detail.length - 2;
  if (state.mode === 'help') {
    const help = [
      '',
      c.bold('  Keys'),
      '',
      '  ↑ ↓  or  k j     move between checks',
      '  enter / space    show or hide details',
      '  f                run the fix for this check (you confirm first)',
      '  i                show only failures and warnings',
      '  r                run every check again',
      '  g / G            first / last check',
      '  q / esc          quit (exit code 0 pass, 1 fail, 2 warnings)',
      '',
      c.dim('  Fixes are logged under .envpreflight/; `envpreflight undo` reverts the reversible ones.'),
      c.dim('  Press any key to go back.'),
    ];
    const body = help.slice(0, H - header.length - 2).map((l) => fit(l, W));
    while (body.length < H - header.length - 2) body.push(' '.repeat(W));
    return [...header, ...body, c.dim('─'.repeat(W)), fit(footer, W)].join('\n');
  }

  const lines: { text: string; index: number }[] = [];
  let lastCat = '';
  rows.forEach((r, i) => {
    const cat = r.category || 'General';
    if (cat !== lastCat) {
      lines.push({ text: c.bold(` ${cat}`), index: -1 });
      lastCat = cat;
    }
    const selected = i === state.cursor;
    const marker = selected ? c.cyan('›') : ' ';
    const hasFix = fixFor(state, r) ? c.cyan(' ⚑') : '';
    const labelW = Math.min(22, Math.max(12, Math.floor(W * 0.28)));
    const label = r.label.length > labelW ? r.label.slice(0, labelW - 1) + '…' : r.label.padEnd(labelW);
    const row = ` ${marker} ${tone(r.severity, SYMBOL[r.severity])} ${selected ? c.bold(label) : label} ${c.dim(r.message)}`;
    lines.push({ text: fit(row, W - 2) + hasFix, index: i });
  });
  if (rows.length === 0) lines.push({ text: c.green('  Nothing to show. Press i to show every check.'), index: -1 });

  const cursorLine = Math.max(0, lines.findIndex((l) => l.index === state.cursor));
  const start = Math.min(Math.max(0, cursorLine - Math.floor(listHeight / 2)), Math.max(0, lines.length - listHeight));
  const body = lines.slice(start, start + listHeight).map((l) => (visible(l.text) > W ? fit(l.text, W) : l.text));
  while (body.length < listHeight) body.push('');

  return [...header, ...body, ...detail, c.dim('─'.repeat(W)), fit(footer, W)].join('\n');
}

// ---------- terminal loop ----------

export interface TuiOptions {
  run: () => Promise<Report>;
  cwd: string;
  executor?: FixOptions['executor'];
  input?: NodeJS.ReadStream;
  output?: NodeJS.WriteStream;
}

const ENTER_ALT = '\x1b[?1049h\x1b[?25l';
const LEAVE_ALT = '\x1b[?25h\x1b[?1049l';

/** Opens the full-screen UI. Returns the exit code of the last report (0 / 1 / 2). */
export async function runTui(options: TuiOptions): Promise<number> {
  const input = options.input ?? process.stdin;
  const out = options.output ?? process.stdout;

  // Not a real terminal (CI, pipes, hooks): print the normal report instead of hanging on keys.
  if (!input.isTTY || !out.isTTY) {
    const report = await options.run();
    console.log(renderReport(report));
    console.error(pc.dim('envpreflight ui needs an interactive terminal; printed the report instead.'));
    return report.exitCode;
  }

  out.write(ENTER_ALT);
  const draw = () => {
    out.write('\x1b[H\x1b[2J' + renderFrame(state, { width: out.columns || 80, height: out.rows || 24 }));
  };
  out.write('\x1b[H\x1b[2J' + pc.dim('  envpreflight · checking your machine...'));
  let state = initialState(await options.run());

  readline.emitKeypressEvents(input);
  const raw = (on: boolean) => input.setRawMode?.(on);
  raw(true);
  input.resume();
  draw();

  return new Promise<number>((resolve) => {
    let busy = false;
    const finish = () => {
      input.off('keypress', onKey);
      out.off('resize', draw);
      raw(false);
      input.pause();
      out.write(LEAVE_ALT);
      console.log(renderReport(state.report, { quiet: true }));
      resolve(state.report.exitCode);
    };

    const rerun = async (message = '') => {
      draw();
      state = initialState(await options.run(), { ...state, message });
      draw();
    };

    const onKey = async (_: string, key: Key) => {
      if (busy) return;
      const { state: nextState, effect } = reduce(state, key ?? {});
      state = nextState;
      if (!effect) return draw();
      if (effect.type === 'quit') return finish();
      busy = true;
      try {
        if (effect.type === 'rerun') await rerun();
        if (effect.type === 'fix') {
          // Step out of the UI so the fix's own output and prompts are visible, then come back.
          raw(false);
          out.write(LEAVE_ALT);
          console.log(pc.dim(`\nRunning: ${effect.fix.command}\n`));
          const result = await runOneFix(effect.fix, { cwd: options.cwd, executor: options.executor });
          const ok = result.exitCode === 0;
          console.log(ok ? pc.green(`\n✓ Fix finished: ${effect.fix.label}`) : pc.red(`\n✗ Fix failed (exit ${result.exitCode}): ${effect.fix.label}`));
          console.log(pc.dim('Press any key to go back to envpreflight.'));
          raw(true);
          input.resume();
          await new Promise<void>((done) => input.once('keypress', () => done()));
          out.write(ENTER_ALT);
          state = { ...state, message: 'Re-running checks...' };
          await rerun(ok ? `Fixed: ${effect.fix.label}. Logged for envpreflight undo.` : `Fix failed (exit ${result.exitCode}). Nothing else ran.`);
        }
      } finally {
        busy = false;
      }
    };

    input.on('keypress', onKey);
    out.on('resize', draw);
  });
}
