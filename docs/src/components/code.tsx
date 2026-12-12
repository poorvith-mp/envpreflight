'use client';

import { useState } from 'react';
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { Icon } from './icon';
import { cn } from '@/lib/utils';
import { RUN_CMD } from '@/lib/site';

// Code and terminal pieces shared by the landing page and the docs.

export function CopyCommand({ cmd, inverted = false }: { cmd: string; inverted?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button
      onClick={copy}
      aria-label={`Copy ${cmd}`}
      className={cn(
        'group inline-flex h-12 max-w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-full pl-4 pr-2 font-mono text-[13px] shadow-sm transition-all sm:gap-3 sm:pl-5 sm:text-[15px]',
        inverted ? 'bg-background text-foreground' : 'bg-foreground text-background hover:shadow-lg',
      )}
    >
      <span className="text-accent-brand">$</span>
      {cmd}
      <span className={cn('inline-flex size-8 items-center justify-center rounded-full', inverted ? 'bg-muted' : 'bg-background/15')}>
        <Icon icon={copied ? Tick02Icon : Copy01Icon} size={16} />
      </span>
    </button>
  );
}

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-2xl bg-[var(--term-bg)] p-4 pr-12 font-mono text-[12px] sm:p-5 sm:pr-14 sm:text-[13px] leading-relaxed text-[var(--term-fg)] [scrollbar-width:none]">{code}</pre>
      <button
        aria-label="Copy"
        onClick={() => {
          navigator.clipboard?.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="absolute right-3 top-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-[var(--term-fg)] hover:bg-white/20"
      >
        <Icon icon={copied ? Tick02Icon : Copy01Icon} size={15} />
      </button>
    </div>
  );
}

export function ExitCode({ code, label, tone }: { code: string; label: string; tone: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1">
      <code className={cn('font-semibold', tone)}>{code}</code>
      <span className="text-muted-foreground">{label}</span>
    </span>
  );
}

const REPORT: { group: string; rows: { m: '✓' | '✗' | '!'; name: string; info: string; fix?: string }[] }[] = [
  {
    group: 'Runtime',
    rows: [
      { m: '✓', name: 'Node.js', info: '20.11.0 (.nvmrc wants 20)' },
      { m: '✗', name: 'Python', info: '3.9.6 (pyproject.toml wants >=3.11)', fix: 'pyenv install 3.11.7 && pyenv local 3.11.7' },
    ],
  },
  {
    group: 'Services',
    rows: [
      { m: '✓', name: 'PostgreSQL', info: 'reachable on 5432' },
      { m: '✗', name: 'Redis', info: 'nothing listening on 6379', fix: 'docker compose up -d redis' },
    ],
  },
  { group: 'Environment', rows: [{ m: '!', name: '.env', info: '2 keys missing: STRIPE_SECRET_KEY, RESEND_API_KEY' }] },
  { group: 'Ports', rows: [{ m: '✗', name: 'Port 3000', info: 'in use by node (pid 48213)', fix: 'kill 48213' }] },
];

export function TerminalReport() {
  const color = { '✓': 'text-[#22c55e]', '✗': 'text-[#ef4444]', '!': 'text-[#eab308]' };
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-[var(--term-bg)] shadow-2xl">
      <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3.5">
        <span className="size-3 rounded-full bg-[#ef4444]/80" />
        <span className="size-3 rounded-full bg-[#eab308]/80" />
        <span className="size-3 rounded-full bg-[#22c55e]/80" />
        <span className="ml-3 font-mono text-xs text-[var(--term-dim)]">envpreflight · fullstack-saas</span>
      </div>
      <div className="overflow-x-auto p-4 font-mono text-[11.5px] leading-[1.8] sm:p-6 sm:text-[13px] text-[var(--term-fg)] [scrollbar-width:none]">
        <div className="text-[var(--term-dim)]">$ {RUN_CMD}</div>
        {REPORT.map((g) => (
          <div key={g.group} className="mt-3">
            <div className="font-semibold">{g.group}</div>
            {g.rows.map((r) => (
              <div key={r.name}>
                <div className="flex gap-3 whitespace-nowrap pl-2">
                  <span className={color[r.m]}>{r.m}</span>
                  <span className="w-24 shrink-0">{r.name}</span>
                  <span className="text-[var(--term-dim)]">{r.info}</span>
                </div>
                {r.fix && <div className="whitespace-nowrap pl-8 text-[#22d3ee]">→ {r.fix}</div>}
              </div>
            ))}
          </div>
        ))}
        <div className="mt-4 border-t border-white/10 pt-3 text-[var(--term-dim)]">
          <span className="text-[#ef4444]">3 failed</span> · <span className="text-[#eab308]">1 warning</span> · <span className="text-[#22c55e]">2 passed</span> · 0.8s
        </div>
      </div>
    </div>
  );
}

/** A still picture of `envpreflight ui`, laid out like the real frame (packages/cli/src/tui.ts). */
export function TuiPreview() {
  const rows: { cat?: string; m?: '✓' | '✗' | '!'; name?: string; info?: string; fix?: boolean; on?: boolean }[] = [
    { cat: 'Runtime' },
    { m: '✗', name: 'Python', info: '3.9.6', fix: true, on: true },
    { m: '✓', name: 'Node.js', info: '20.11.0' },
    { cat: 'Services' },
    { m: '✗', name: 'Redis', info: 'nothing listening on 6379', fix: true },
    { m: '✓', name: 'PostgreSQL', info: 'reachable on 5432' },
    { cat: 'Ports' },
    { m: '✗', name: 'Port 3000', info: 'in use by node (pid 48213)', fix: true },
  ];
  const tone = { '✓': 'text-[#22c55e]', '✗': 'text-[#ef4444]', '!': 'text-[#eab308]' };
  const line = 'border-white/10';
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[var(--term-bg)] font-mono text-[11px] leading-[1.7] text-[var(--term-fg)] shadow-xl sm:text-[13px]">
      <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 border-b ${line} px-3 py-2 sm:px-4`}>
        <span className="bg-[var(--term-fg)] px-1.5 font-semibold text-[var(--term-bg)]">envpreflight · fullstack-saas</span>
        <span>
          <span className="text-[#ef4444]">3 failed</span> <span className="text-white/40">·</span> <span className="text-[#22c55e]">2 passed</span> <span className="text-white/40">· 0.8s</span>
        </span>
      </div>
      <div className="px-3 py-2 sm:px-4">
        {rows.map((r, i) =>
          r.cat ? (
            <div key={i} className="mt-1 font-semibold first:mt-0">{r.cat}</div>
          ) : (
            <div key={i} className={cn('flex gap-2 whitespace-nowrap', r.on && 'bg-white/[0.06]')}>
              <span className="w-2 text-[#22d3ee]">{r.on ? '›' : ''}</span>
              <span className={tone[r.m!]}>{r.m}</span>
              <span className={cn('w-20 shrink-0 sm:w-24', r.on && 'font-semibold')}>{r.name}</span>
              <span className="min-w-0 truncate text-white/45">{r.info}</span>
              {r.fix && <span className="ml-auto pl-2 text-[#22d3ee]">⚑</span>}
            </div>
          ),
        )}
      </div>
      <div className={`border-t ${line} px-3 py-2 sm:px-4`}>
        <div>
          <span className="text-[#ef4444]">✗</span> <span className="font-semibold">Python</span> <span className="text-white/40">runtime.python</span>
        </div>
        <div className="pl-3 text-white/60">expected &gt;=3.11 · found 3.9.6</div>
        <div className="truncate pl-3 text-[#22d3ee]">→ pyenv install 3.11.7 &amp;&amp; pyenv local 3.11.7</div>
        <div className="pl-3 text-white/40">
          press <span className="text-[var(--term-fg)]">f</span> to run it · revert by hand
        </div>
      </div>
      <div className={`border-t ${line} px-3 py-2 text-white/40 sm:px-4`}>
        <span className="text-[#eab308]">Run fix?</span> pyenv install 3.11.7 <span className="text-[var(--term-fg)]">y</span> to run · any other key cancels
      </div>
    </div>
  );
}
