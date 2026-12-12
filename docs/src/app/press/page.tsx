import type { Metadata } from 'next';
import { Download01Icon, Megaphone01Icon } from '@hugeicons/core-free-icons';
import { DocSection, DocTable, PageHeader, Toc } from '@/components/page-parts';
import { Icon } from '@/components/icon';
import { JsonLd } from '@/components/json-ld';
import { ACTION_REPO, AUTHOR, NPM, REPO, RUN_CMD } from '@/lib/site';
import { BASE, FIRST_RELEASE, PERSON_ID, SOFTWARE_ID, VERSION, breadcrumbs, graph, pageMeta } from '@/lib/seo';

export const metadata: Metadata = pageMeta({
  path: '/press',
  card: 'home',
  title: 'Press kit and share cards | envpreflight',
  description:
    'Facts, a short description, logos and share cards for envpreflight, sized for X, LinkedIn, Open Graph, Instagram, square posts and stories. Free to use when you write about it.',
});

const TOC = [
  { id: 'boilerplate', label: 'Description' },
  { id: 'facts', label: 'Facts' },
  { id: 'cards', label: 'Share cards' },
  { id: 'logos', label: 'Logos' },
  { id: 'contact', label: 'Contact' },
];

const PLATFORMS = [
  { dir: 'og', label: 'Open Graph', use: 'Link previews: LinkedIn, Facebook, WhatsApp, Slack, Discord', size: '1200 × 630' },
  { dir: 'x', label: 'X', use: 'Posts and link cards on X', size: '1200 × 600' },
  { dir: 'linkedin', label: 'LinkedIn', use: 'Image posts on LinkedIn', size: '1200 × 627' },
  { dir: 'square', label: 'Square', use: 'Square posts and thumbnails', size: '1080 × 1080' },
  { dir: 'instagram', label: 'Instagram feed', use: 'Portrait feed posts', size: '1080 × 1350' },
  { dir: 'story', label: 'Stories and status', use: 'Instagram and WhatsApp stories', size: '1080 × 1920' },
];

const CARDS = [
  { key: 'home', label: 'Home' },
  { key: 'docs', label: 'Docs' },
  { key: 'about', label: 'About' },
  { key: 'privacy', label: 'Privacy' },
];

const c = (s: string) => <code>{s}</code>;

export default function PressPage() {
  return (
    <>
      <PageHeader icon={Megaphone01Icon} eyebrow="Press kit" title="Writing about envpreflight?">
        Everything here is free to use in articles, posts, newsletters and talks. A link back to envpreflight.poorvithmp.com is appreciated.
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 pt-8 sm:px-6 sm:pt-14 lg:grid-cols-[200px_1fr] lg:gap-12">
        <Toc items={TOC} />
        <div className="min-w-0">
          <DocSection id="boilerplate" title="Description">
            <p>
              <strong>One line:</strong> envpreflight checks your machine can run a repo before you waste a day finding out it can&apos;t.
            </p>
            <p>
              <strong>Short:</strong> envpreflight is a free, open-source command-line tool by Poorvith M P. Run {c(RUN_CMD)} in a project and it reads the manifests already in the repo, then checks
              runtime versions, local databases, Docker, ports and {c('.env')} keys in a few seconds. It runs fully on your machine, makes no network calls and never reads secret values. It also ships as an
              MCP server for AI coding agents and a GitHub Action.
            </p>
          </DocSection>

          <DocSection id="facts" title="Facts">
            <DocTable
              head={['Fact', 'Value']}
              rows={[
                ['Name', 'envpreflight (always lowercase)'],
                ['What it is', 'Open-source CLI that checks a dev machine can run a repository'],
                ['Built by', <a key="a" href="/about">{AUTHOR.name}</a>],
                ['First release', FIRST_RELEASE],
                ['Current version', VERSION],
                ['License', 'MIT, free'],
                ['Runs on', 'macOS, Linux, Windows (Node.js required)'],
                ['Install', c(RUN_CMD)],
                ['Surfaces', 'CLI, MCP server, GitHub Action, VS Code extension (in the repo)'],
                ['Network calls', 'None. No telemetry, no analytics in the tool'],
                ['Source', <a key="r" href={REPO}>github.com/poorvith-mp/envpreflight</a>],
                ['npm', <a key="n" href={NPM}>@envpreflight/cli</a>],
                ['GitHub Action', <a key="g" href={ACTION_REPO}>poorvith-mp/envpreflight-action</a>],
              ]}
            />
          </DocSection>

          <DocSection id="cards" title="Share cards">
            <p>Each card comes in six sizes. Click one to open the full-size PNG.</p>
            <div className="space-y-10 pt-2">
              {PLATFORMS.map((p) => (
                <div key={p.dir}>
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="t-h3">{p.label}</h3>
                    <span className="text-sm text-muted-foreground">
                      {p.size} · {p.use}
                    </span>
                  </div>
                  <div className={`grid gap-3 ${p.dir === 'story' ? 'grid-cols-4' : p.dir === 'instagram' || p.dir === 'square' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2'}`}>
                    {CARDS.map((card) => (
                      <a
                        key={card.key}
                        href={`/social/${p.dir}/${card.key}.png`}
                        download={`envpreflight-${p.dir}-${card.key}.png`}
                        className="group relative block overflow-hidden rounded-2xl border border-border bg-muted"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/social/${p.dir}/${card.key}.png`} alt={`envpreflight ${card.label} card, ${p.label} size`} loading="lazy" decoding="async" className="block h-auto w-full" />
                        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
                          <Icon icon={Download01Icon} size={14} /> {card.label}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              ))}
              <div>
                <h3 className="t-h3 mb-3">Repository cover</h3>
                <a href="/social/repository-cover.png" download="envpreflight-repository-cover.png" className="block overflow-hidden rounded-2xl border border-border sm:w-1/2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/social/repository-cover.png" alt="envpreflight repository cover" loading="lazy" decoding="async" className="block h-auto w-full" />
                </a>
              </div>
            </div>
          </DocSection>

          <DocSection id="logos" title="Logos">
            <p>
              The mark: <a href="/logo-mark.svg">logo-mark.svg</a> (SVG), <a href="/apple-touch-icon.png">apple-touch-icon.png</a> (PNG). Please don&apos;t recolor or stretch it.
            </p>
          </DocSection>

          <DocSection id="contact" title="Contact">
            <p>
              Questions, interviews or corrections: <a href={`mailto:${AUTHOR.email}`}>{AUTHOR.email}</a>, or <a href={AUTHOR.x}>@poorvith_mp</a> on X.
            </p>
          </DocSection>
        </div>
      </div>

      <JsonLd
        data={graph(
          {
            '@type': 'WebPage',
            '@id': `${BASE}/press#page`,
            name: 'envpreflight press kit',
            url: `${BASE}/press`,
            about: { '@id': SOFTWARE_ID },
            author: { '@id': PERSON_ID },
            primaryImageOfPage: `${BASE}/social/og/home.png`,
          },
          breadcrumbs([{ name: 'Press kit', path: '/press' }]),
        )}
      />
    </>
  );
}
