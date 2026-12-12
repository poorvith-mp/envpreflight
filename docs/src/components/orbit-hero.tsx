'use client';

import type { CSSProperties } from 'react';
import type { IconSvgElement } from '@hugeicons/react';
import {
  ContainerIcon,
  FileSearchIcon,
  MagicWand01Icon,
  PlugSocketIcon,
  ShieldKeyIcon,
  SquareLock02Icon,
  WifiDisconnected01Icon,
} from '@hugeicons/core-free-icons';
import { Icon } from './icon';

// Inspired by "Orbit Hero" (floo.design on 21st.dev, MIT): a slow 3D ring of glass cards around a centre piece,
// a rotating badge and a staggered blur-in. Rebuilt in CSS for this site: the centre is a laptop running the
// CLI and a phone where an AI agent uses the MCP tool; each card is one reason to use envpreflight.

type Tone = 'ok' | 'warn' | 'fail';
type Card = { icon: IconSvgElement; title: string; body: string; tone: Tone };

const CARDS: Card[] = [
  { icon: ContainerIcon, title: 'Docker crashed', body: 'Daemon down or a compose service exited', tone: 'fail' },
  { icon: MagicWand01Icon, title: 'Auto fix', body: 'Shown first, run with --fix, undo later', tone: 'ok' },
  { icon: PlugSocketIcon, title: 'Port 3000 taken', body: 'Names the process and its pid', tone: 'fail' },
  { icon: ShieldKeyIcon, title: 'Zero values read', body: 'Key names only, never secrets', tone: 'ok' },
  { icon: WifiDisconnected01Icon, title: 'Native sockets', body: 'No network calls, no telemetry', tone: 'ok' },
  { icon: SquareLock02Icon, title: '.env key drift', body: '2 keys missing from .env', tone: 'warn' },
  { icon: FileSearchIcon, title: 'Manifests found', body: '.nvmrc, pyproject, go.mod, compose', tone: 'ok' },
];

const TONE: Record<Tone, string> = { ok: 'text-accent-brand', warn: 'text-warn', fail: 'text-danger' };
const MARK: Record<Tone, string> = { ok: '✓', warn: '!', fail: '✗' };
// Terminal colours stay fixed: the screens are dark in both themes.
const TERM: Record<Tone, string> = { ok: 'text-[#22c55e]', warn: 'text-[#eab308]', fail: 'text-[#ef4444]' };

export function OrbitStage() {
  return (
    <div className="orbit-stage relative mx-auto h-[480px] w-full max-w-6xl sm:h-[620px]" aria-label="envpreflight checking a project on a laptop and a phone">
      <div className="blur-in absolute right-[5%] top-2 z-20 hidden size-28 lg:block" style={{ '--d': 8 } as CSSProperties}>
        <svg viewBox="0 0 100 100" className="spin-slow size-full text-muted-foreground" aria-hidden="true">
          <defs>
            <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
          </defs>
          <text className="fill-current font-mono text-[9.5px] uppercase tracking-[0.2em]">
            <textPath href="#badge-circle">local · offline · keys only · </textPath>
          </text>
        </svg>
        <img src="/logo-mark.svg" alt="" className="absolute inset-0 m-auto size-11 rounded-xl" />
      </div>

      <div className="orbit-scene" style={{ '--n': CARDS.length } as CSSProperties}>
        <div className="orbit-center absolute inset-0 flex items-center justify-center">
          <Devices />
        </div>
        {CARDS.map((c, i) => (
          <div key={c.title} className="orbit-card" style={{ '--i': i } as CSSProperties}>
            <div className="flex w-[200px] items-start gap-3 rounded-2xl border border-border bg-glass p-3.5 shadow-lg backdrop-blur-xl sm:w-[236px]">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-brand">
                <Icon icon={c.icon} size={24} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-medium">
                  <span className={`font-mono ${TONE[c.tone]}`}>{MARK[c.tone]}</span>
                  {c.title}
                </div>
                <div className="mt-0.5 text-xs leading-snug text-muted-foreground">{c.body}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const LINES: { tone: Tone; name: string; info: string; fix?: string }[] = [
  { tone: 'ok', name: 'Node.js', info: '20.11.0' },
  { tone: 'fail', name: 'Python', info: 'wants >=3.11', fix: 'pyenv install 3.11.7' },
  { tone: 'ok', name: 'PostgreSQL', info: 'on 5432' },
  { tone: 'fail', name: 'Redis', info: 'nothing on 6379', fix: 'docker compose up -d redis' },
  { tone: 'warn', name: '.env', info: '2 keys missing' },
  { tone: 'fail', name: 'Port 3000', info: 'node, pid 48213' },
];

function Devices() {
  return (
    <div className="blur-in relative" style={{ '--d': 4 } as CSSProperties}>
      <Laptop />
      <div className="absolute -bottom-5 -right-6 sm:-bottom-8 sm:-right-16">
        <Phone />
      </div>
    </div>
  );
}

function Laptop() {
  return (
    <div className="relative w-[300px] sm:w-[440px] lg:w-[540px]">
      {/* Lid */}
      <div className="relative rounded-[14px] bg-gradient-to-b from-[#3a3a3e] to-[#1d1d20] p-[7px] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] ring-1 ring-black/40 sm:rounded-[20px] sm:p-[10px]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[8px] bg-[#0b0b0c] sm:rounded-[11px]">
          {/* Notch with camera */}
          <div className="absolute left-1/2 top-0 z-10 flex h-2.5 w-14 -translate-x-1/2 items-center justify-center rounded-b-md bg-[#1d1d20] sm:h-3.5 sm:w-20">
            <span className="size-1 rounded-full bg-[#2c3b4a]" />
          </div>
          {/* Menu bar */}
          <div className="flex h-4 items-center justify-between bg-white/[0.04] px-3 font-sans text-[7px] text-white/50 sm:h-5 sm:text-[9px]">
            <span className="font-semibold text-white/70">Terminal</span>
            <span>9:41</span>
          </div>
          {/* Terminal window */}
          <div className="mx-2 mt-2 overflow-hidden rounded-md border border-white/10 bg-[#111113] sm:mx-4 sm:mt-3">
            <div className="flex items-center gap-1 border-b border-white/10 px-2 py-1 sm:gap-1.5 sm:px-3 sm:py-1.5">
              <span className="size-1.5 rounded-full bg-[#ff5f57] sm:size-2" />
              <span className="size-1.5 rounded-full bg-[#febc2e] sm:size-2" />
              <span className="size-1.5 rounded-full bg-[#28c840] sm:size-2" />
              <span className="ml-auto mr-auto font-mono text-[7px] text-white/40 sm:text-[9px]">~/fullstack-saas</span>
            </div>
            <div className="px-2 py-1.5 font-mono text-[7px] leading-[1.6] text-[#e5e5e5] sm:px-3 sm:py-2 sm:text-[9.5px] lg:text-[11px]">
              <div className="text-white/45">$ npx @envpreflight/cli</div>
              {LINES.map((l) => (
                <div key={l.name}>
                  <div className="flex gap-1.5 whitespace-nowrap sm:gap-2">
                    <span className={TERM[l.tone]}>{MARK[l.tone]}</span>
                    <span className="w-[52px] sm:w-[72px] lg:w-[84px]">{l.name}</span>
                    <span className="text-white/45">{l.info}</span>
                  </div>
                  {l.fix && <div className="hidden whitespace-nowrap pl-3.5 text-[#22d3ee] sm:block sm:pl-5">→ {l.fix}</div>}
                </div>
              ))}
              <div className="mt-1 whitespace-nowrap text-white/45">
                <span className="text-[#ef4444]">3 failed</span> · <span className="text-[#eab308]">1 warning</span> · <span className="text-[#22c55e]">2 passed</span> · 0.8s
              </div>
            </div>
          </div>
          {/* Glass glare */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-transparent" />
        </div>
      </div>
      {/* Hinge and base */}
      <div className="relative -mx-[7%] h-2.5 rounded-b-[12px] rounded-t-[2px] bg-gradient-to-b from-[#d9d9d5] via-[#c4c4bf] to-[#9d9d98] shadow-[0_14px_24px_-10px_rgb(0_0_0/0.5)] dark:from-[#48484c] dark:via-[#38383b] dark:to-[#222224] sm:h-3.5">
        <div className="absolute left-1/2 top-0 h-1 w-16 -translate-x-1/2 rounded-b-md bg-black/15 sm:h-1.5 sm:w-24 dark:bg-black/40" />
      </div>
    </div>
  );
}

function Phone() {
  return (
    <div className="relative w-[96px] rounded-[20px] bg-gradient-to-b from-[#3a3a3e] to-[#1d1d20] p-[4px] shadow-[0_30px_50px_-15px_rgb(0_0_0/0.6)] ring-1 ring-black/40 sm:w-[150px] sm:rounded-[30px] sm:p-[6px]">
      <div className="relative flex aspect-[9/19.5] flex-col overflow-hidden rounded-[16px] bg-[#0b0b0c] px-2 pb-2 text-[#e5e5e5] sm:rounded-[24px] sm:px-2.5">
        {/* Status bar + dynamic island */}
        <div className="relative flex h-5 items-center justify-between text-[5.5px] font-semibold sm:h-7 sm:text-[8px]">
          <span>9:41</span>
          <span className="absolute left-1/2 top-1 h-2.5 w-8 -translate-x-1/2 rounded-full bg-black sm:top-1.5 sm:h-3.5 sm:w-12" />
          <span className="flex items-center gap-0.5">
            <span className="h-1 w-2 rounded-[1px] border border-white/70 sm:h-1.5 sm:w-3" />
          </span>
        </div>
        <div className="flex items-center gap-1 border-b border-white/10 pb-1 text-[6px] text-white/60 sm:pb-1.5 sm:text-[8.5px]">
          <span className="size-1.5 rounded-full bg-[#22c55e]" /> Agent · MCP
        </div>
        <div className="mt-1.5 flex flex-1 flex-col gap-1 text-[6px] leading-snug sm:mt-2 sm:gap-1.5 sm:text-[8.5px]">
          <div className="ml-auto max-w-[85%] rounded-xl rounded-br-sm bg-[#2563eb] px-1.5 py-1 text-white sm:px-2 sm:py-1.5">Why won't the app start?</div>
          <div className="w-fit rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[5.5px] text-white/60 sm:text-[7.5px]">envpreflight_check</div>
          <div className="max-w-[92%] rounded-xl rounded-bl-sm bg-white/10 px-1.5 py-1 sm:px-2 sm:py-1.5">
            Redis is down and port 3000 is taken.
            <div className="mt-1 space-y-0.5 font-mono text-[5.5px] sm:text-[7.5px]">
              <div><span className="text-[#ef4444]">✗</span> Redis 6379</div>
              <div><span className="text-[#ef4444]">✗</span> Port 3000</div>
              <div><span className="text-[#22c55e]">✓</span> Node 20</div>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-1 h-[3px] w-8 rounded-full bg-white/50 sm:w-12" />
      </div>
    </div>
  );
}
