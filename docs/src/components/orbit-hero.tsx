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
import { DemoLoop } from './demo-loop';
import { Icon } from './icon';

// Inspired by "Orbit Hero" (floo.design on 21st.dev, MIT): a slow 3D ring of glass cards around a centre piece,
// a rotating badge and a staggered blur-in. Rebuilt in CSS for this site: the centre plays the CLI demo
// (DemoLoop); each card is one reason to use envpreflight.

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

export function OrbitStage() {
  return (
    <div className="orbit-stage relative mx-auto h-[480px] w-full max-w-6xl sm:h-[620px]">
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
          <div className="blur-in w-[300px] sm:w-[440px] lg:w-[560px]" style={{ '--d': 4 } as CSSProperties}>
            <DemoLoop demo="01-hero" mobileWhen={null} className="rounded-2xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)] ring-1 ring-border"
              alt="The preflight report flags Redis and two missing environment keys." />
          </div>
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
