'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import type { IconSvgElement } from '@hugeicons/react';
import {
  AiChat02Icon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  CommandLineIcon,
  ContainerIcon,
  FileSearchIcon,
  GithubIcon,
  MagicWand01Icon,
  PlugSocketIcon,
  ServerStack01Icon,
  ShieldKeyIcon,
  WifiDisconnected01Icon,
  CodeIcon,
} from '@hugeicons/core-free-icons';
import { siteRich, siteText } from '../site-text';
import { DemoLoop } from '@/components/demo-loop';
import { OrbitStage } from '@/components/orbit-hero';
import { Icon, IconTile } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CodeBlock, CopyCommand, ExitCode } from '@/components/code';
import { FaqSection } from '@/components/faq';
import { ACTION_REPO, REPO, RUN_CMD } from '@/lib/site';

const CHECKS: { n: number; icon: IconSvgElement; rich?: ReactNode }[] = [
  {
    n: 1,
    icon: CodeIcon,
    rich: (
      <>
        Node, Python, Go and Rust against <code>.nvmrc</code>, <code>package.json</code> engines, <code>pyproject.toml</code>, <code>go.mod</code>, <code>rust-toolchain</code>, <code>.tool-versions</code> and <code>mise.toml</code>.
      </>
    ),
  },
  {
    n: 2,
    icon: ShieldKeyIcon,
    rich: (
      <>
        Compares key names in <code>.env.example</code> and <code>.env</code>. Secret values are never read, logged, stored or sent.
      </>
    ),
  },
  { n: 3, icon: ServerStack01Icon },
  { n: 4, icon: ContainerIcon },
  { n: 5, icon: PlugSocketIcon },
  { n: 6, icon: FileSearchIcon },
];

const RULES = [
  { n: 1, icon: ShieldKeyIcon },
  { n: 2, icon: WifiDisconnected01Icon },
  { n: 3, icon: MagicWand01Icon },
  { n: 4, icon: CheckmarkCircle02Icon },
];

type Surface = 'cli' | 'mcp';
const SURFACES: { id: Surface; label: string; short: string; icon: IconSvgElement }[] = [
  { id: 'cli', label: 'CLI', short: 'CLI', icon: CommandLineIcon },
  { id: 'mcp', label: 'MCP server', short: 'MCP', icon: AiChat02Icon },
];

const MCP_CONFIG = `{
  "mcpServers": {
    "envpreflight": {
      "command": "npx",
      "args": ["-y", "@envpreflight/mcp"]
    }
  }
}`;

const PKG_SCRIPT = `{
  "scripts": {
    "preflight": "envpreflight"
  },
  "devDependencies": {
    "@envpreflight/cli": "^1.1.0"
  }
}`;

const ACTION_YAML = `- name: Preflight the runner
  uses: poorvith-mp/envpreflight-action@v1
  with:
    version: '1.1'
    skip: 'ports,docker'`;

export default function HomePage() {
  const [surface, setSurface] = useState<Surface>('cli');

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="relative mx-auto max-w-5xl px-6 pt-20 text-center sm:pt-28">
          <div className="blur-in inline-flex items-center gap-2 rounded-full border border-border bg-glass px-4 py-1.5 text-sm text-muted-foreground backdrop-blur" style={{ '--d': 0 } as CSSProperties}>
            <span className="size-2 rounded-full bg-accent-brand" />
            <span data-cms="hero.badge">{siteText('hero.badge')}</span>
          </div>
          <h1 className="blur-in t-display mt-7" style={{ '--d': 1 } as CSSProperties} data-cms="hero.title">
            {siteRich('hero.title', <>Catch the <em className="text-accent-brand">broken setup</em> before it eats your afternoon.</>)}
          </h1>
          <p className="blur-in t-lede mx-auto mt-6 max-w-2xl" style={{ '--d': 2 } as CSSProperties} data-cms="hero.intro">
            {siteText('hero.intro')}
          </p>
          <div className="blur-in mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ '--d': 3 } as CSSProperties}>
            <CopyCommand cmd={RUN_CMD} />
            <Button asChild variant="outline" size="lg">
              <a href="#surfaces">
                <span data-cms="hero.cta">{siteText('hero.cta')}</span>
                <Icon icon={ArrowRight01Icon} size={18} />
              </a>
            </Button>
          </div>
        </div>
        <div className="relative mt-6">
          <OrbitStage />
        </div>
      </section>

      {/* Checks */}
      <Section id="checks" titleKey="features.title" introKey="features.intro">
        <DemoLoop demo="02-environment-checks" className="mb-6 rounded-3xl border border-border sm:mb-8"
          alt="The checks identify the Node version, a missing key and a busy port, with fixes for each." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
          {CHECKS.map((c) => (
            <article key={c.n} className="group flex gap-4 rounded-3xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-xl sm:block sm:p-7">
              <IconTile icon={c.icon} />
              <div className="min-w-0">
                <h3 className="t-h3 sm:mt-6" data-cms={`features.${c.n}.title`}>
                  {siteText(`features.${c.n}.title`)}
                </h3>
                <p className="t-body mt-1.5 sm:mt-2" data-cms={`features.${c.n}.body`}>
                  {c.rich ? siteRich(`features.${c.n}.body`, c.rich) : siteText(`features.${c.n}.body`)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* Why */}
      <Section id="why" titleKey="rules.title" introKey="rules.intro">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0">
          {RULES.map((r) => (
            <article key={r.n} className="flex gap-4 rounded-3xl border border-border bg-card p-5 sm:block sm:p-7">
              <IconTile icon={r.icon} />
              <div className="min-w-0">
                <h3 className="t-h3 sm:mt-6" data-cms={`rules.${r.n}.title`}>
                  {siteText(`rules.${r.n}.title`)}
                </h3>
                <p className="t-body mt-1.5 sm:mt-2" data-cms={`rules.${r.n}.body`}>
                  {siteText(`rules.${r.n}.body`)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* Surfaces */}
      <Section id="surfaces" titleKey="surfaces.title" introKey="surfaces.intro">
        <div className="mx-auto max-w-4xl">
          <DemoLoop demo="03-cli-mcp" className="mb-8 rounded-3xl border border-border"
            alt="The same Node.js and Redis checks pass in the CLI and through the MCP server." />
          <div role="tablist" aria-label="Surfaces" className="mx-auto mb-6 grid max-w-sm grid-cols-2 gap-1 rounded-full border border-border bg-muted/60 p-1">
            {SURFACES.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={surface === s.id}
                onClick={() => setSurface(s.id)}
                className={cn(
                  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-2 py-2.5 text-sm font-medium text-muted-foreground transition-all sm:px-3',
                  surface === s.id && 'bg-background text-foreground shadow-sm',
                )}
              >
                <Icon icon={s.icon} size={18} /> <span className="sm:hidden">{s.short}</span><span className="hidden sm:inline">{s.label}</span>
              </button>
            ))}
          </div>
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-10">
            {surface === 'cli' && (
              <SurfacePanel icon={CommandLineIcon} title="CLI">
                <p className="text-muted-foreground" data-cms="install.cli.intro">
                  {siteText('install.cli.intro')}
                </p>
                <CodeBlock code={`${RUN_CMD}\n\n# or once, then run \`envpreflight\` anywhere\nnpm install -g @envpreflight/cli`} />
                <p className="text-sm text-muted-foreground">
                  <span className="mr-2 inline-flex rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-brand">Next release</span>
                  <code>envpreflight ui</code> opens an interactive view in your terminal to browse checks and run fixes one at a time.
                </p>
                <p className="text-sm text-muted-foreground">
                  Flags include <code>--json</code>, <code>--format github</code>, <code>--fix</code>, <code>--dry-run</code>, <code>--only</code>, <code>--skip</code> and <code>--quiet</code>. See the <a className="underline underline-offset-4" href="/docs">docs</a>.
                </p>
              </SurfacePanel>
            )}
            {surface === 'mcp' && (
              <SurfacePanel icon={AiChat02Icon} title="MCP server for AI agents">
                <p className="text-muted-foreground" data-cms="install.mcp.intro">
                  {siteRich('install.mcp.intro', <>Gives Claude Code, Cursor and Windsurf the <code>envpreflight_check</code> tool, so your agent reads the real state of your machine instead of guessing.</>)}
                </p>
                <CodeBlock code={MCP_CONFIG} />
              </SurfacePanel>
            )}
          </div>
        </div>
      </Section>

      {/* CI */}
      <Section id="ci" titleKey="ci.title" introKey="ci.intro">
        <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <DemoLoop demo="04-ci-integration" mobileWhen="(max-width: 639px), (min-width: 1024px)" className="self-start rounded-3xl border border-border"
            alt="The preflight step blocks tests on the wrong Node version. Using Node 20 lets the workflow pass." />
          <div className="flex flex-col gap-4 [&>*]:min-w-0">
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium">
              <Icon icon={CodeIcon} size={18} /> package.json
            </div>
            <CodeBlock code={PKG_SCRIPT} />
          </div>
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
              <span className="flex items-center gap-2">
                <Icon icon={GithubIcon} size={18} /> GitHub Actions
              </span>
              <a href={ACTION_REPO} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center text-muted-foreground underline-offset-4 hover:underline">
                envpreflight-action ↗
              </a>
            </div>
            <CodeBlock code={ACTION_YAML} />
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <ExitCode code="0" label="pass" tone="text-accent-brand" />
              <ExitCode code="1" label="blocking failure" tone="text-danger" />
              <ExitCode code="2" label="warnings only" tone="text-warn" />
            </div>
          </div>
          </div>
        </div>
      </Section>

      <FaqSection />


      {/* Closing CTA */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-foreground px-5 py-12 sm:px-8 sm:py-16 text-center text-background sm:px-16">
          <div className="pointer-events-none absolute inset-0 opacity-30 [background:radial-gradient(circle_at_50%_0%,var(--accent-brand),transparent_60%)]" />
          <div className="relative">
            <h2 className="t-h2" data-cms="cta.title">
              {siteText('cta.title')}
            </h2>
            <p className="t-lede mx-auto mt-4 max-w-md text-background/70" data-cms="cta.body">
              {siteText('cta.body')}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <CopyCommand cmd={RUN_CMD} inverted />
              <Button asChild size="lg" variant="ghost" className="text-background hover:bg-background/10">
                <a href={REPO} target="_blank" rel="noreferrer">
                  <Icon icon={GithubIcon} size={18} /> Star on GitHub
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Section({ id, titleKey, introKey, children }: { id: string; titleKey: string; introKey: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20 sm:px-6 sm:pt-28">
      <div className="mx-auto mb-8 max-w-2xl text-balance text-center sm:mb-12">
        <h2 className="t-h2" data-cms={titleKey}>
          {siteText(titleKey)}
        </h2>
        <p className="t-lede mt-4" data-cms={introKey}>
          {siteText(introKey)}
        </p>
      </div>
      {children}
    </section>
  );
}

function SurfacePanel({ icon, title, children }: { icon: IconSvgElement; title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <IconTile icon={icon} size="xl" />
      <div className="min-w-0 flex-1 space-y-4">
        <h3 className="t-h3 text-2xl">{title}</h3>
        {children}
      </div>
    </div>
  );
}
