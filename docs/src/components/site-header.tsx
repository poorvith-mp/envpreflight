'use client';

import { useState } from 'react';
import { Cancel01Icon, GithubIcon, Menu01Icon } from '@hugeicons/core-free-icons';
import { Icon } from './icon';
import { ThemeButton } from './theme-toggle';
import { Button } from './ui/button';
import { REPO } from '@/lib/site';

const LINKS = [
  { href: '/#checks', label: 'Checks' },
  { href: '/#surfaces', label: 'Surfaces' },
  { href: '/docs', label: 'Docs' },
  { href: '/guides', label: 'Guides' },
  { href: '/about', label: 'About' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 px-4 pt-3">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full border border-border bg-glass pl-3 pr-2 shadow-sm backdrop-blur-xl">
        <a href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <img src="/logo-mark.svg" alt="" className="size-8 rounded-lg" />
          envpreflight
        </a>
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <ThemeButton />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <a href={REPO} target="_blank" rel="noreferrer">
              <Icon icon={GithubIcon} size={16} /> GitHub
            </a>
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon icon={open ? Cancel01Icon : Menu01Icon} size={22} />
          </Button>
        </div>
      </nav>
      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-border bg-popover p-3 shadow-xl md:hidden">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-base hover:bg-muted">
              {l.label}
            </a>
          ))}
          <div className="mt-2 flex items-center justify-end border-t border-border px-2 pt-3">
            <Button asChild size="sm">
              <a href={REPO} target="_blank" rel="noreferrer">
                <Icon icon={GithubIcon} size={16} /> GitHub
              </a>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
