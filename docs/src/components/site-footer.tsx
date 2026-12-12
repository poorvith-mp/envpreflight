'use client';

import { GithubIcon, Linkedin01Icon, Mail01Icon, NewTwitterIcon, WifiDisconnected01Icon } from '@hugeicons/core-free-icons';
import { Icon } from './icon';
import { ThemeToggle } from './theme-toggle';
import { siteText } from '../site-text';
import { ACTION_REPO, AUTHOR, NPM, REPO } from '@/lib/site';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '/#checks', label: 'Checks' },
      { href: '/docs#how', label: 'How it works' },
      { href: '/#surfaces', label: 'CLI, VS Code, MCP' },
      { href: '/#ci', label: 'Use it in CI' },
      { href: '/#faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: '/docs', label: 'Docs' },
      { href: '/guides', label: 'Guides' },
      { href: NPM, label: 'npm package', external: true },
      { href: ACTION_REPO, label: 'GitHub Action', external: true },
      { href: `${REPO}/blob/main/CHANGELOG.md`, label: 'Changelog', external: true },
    ],
  },
  {
    title: 'Project',
    links: [
      { href: '/about', label: 'About' },
      { href: '/press', label: 'Press kit' },
      { href: '/llms.txt', label: 'llms.txt' },
      { href: '/privacy', label: 'Privacy and legal' },
      { href: `${REPO}/blob/main/SECURITY.md`, label: 'Security', external: true },
      { href: `${REPO}/issues/new`, label: 'Report an issue', external: true },
    ],
  },
];

const SOCIAL = [
  { href: REPO, label: 'GitHub', icon: GithubIcon },
  { href: AUTHOR.x, label: 'X', icon: NewTwitterIcon },
  { href: AUTHOR.linkedin, label: 'LinkedIn', icon: Linkedin01Icon },
  { href: `mailto:${AUTHOR.email}`, label: 'Email', icon: Mail01Icon },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-border">
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-6 sm:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-12">
          <div className="col-span-2 max-w-sm md:col-span-1">
            <a href="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight">
              <img src="/logo-mark.svg" alt="" className="size-10 rounded-xl" />
              envpreflight
            </a>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Checks your machine can run the repo before you start. Runtimes, services, Docker, ports and .env keys, in one command.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground">
              <Icon icon={WifiDisconnected01Icon} size={14} className="text-accent-brand" />
              Zero network calls. Zero telemetry.
            </div>
            <div className="mt-6 flex gap-2">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-foreground hover:text-background"
                >
                  <Icon icon={s.icon} size={18} />
                </a>
              ))}
            </div>
          </div>
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h3 className="text-sm font-medium">{c.title}</h3>
              <ul className="mt-3 space-y-1.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      {...('external' in l ? { target: '_blank', rel: 'noreferrer' } : {})}
                      className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-border py-6 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <p data-cms="footer.text">{siteText('footer.text')}</p>
          <div className="flex w-full flex-wrap items-center justify-between gap-4 sm:w-auto sm:justify-start">
            <span>
              Built by{' '}
              <a href={AUTHOR.site} target="_blank" rel="noreferrer" className="text-foreground underline-offset-4 hover:underline">
                {AUTHOR.name}
              </a>
            </span>
            <ThemeToggle />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="pointer-events-none select-none px-4 text-center font-serif text-[22vw] leading-[0.8] tracking-tight text-foreground/[0.06]">
        envpreflight
      </div>
    </footer>
  );
}
