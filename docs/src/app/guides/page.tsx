import type { Metadata } from 'next';
import { ArrowRight01Icon, BookOpen01Icon } from '@hugeicons/core-free-icons';
import { PageHeader } from '@/components/page-parts';
import { Icon, IconTile } from '@/components/icon';
import { JsonLd } from '@/components/json-ld';
import { GUIDES } from '@/lib/guides';
import { BASE, breadcrumbs, graph, pageMeta } from '@/lib/seo';

export const metadata: Metadata = pageMeta({
  path: '/guides',
  card: 'docs',
  title: 'Dev environment setup guides | envpreflight',
  description:
    'Short how-to guides for the setup problems that stop a repo from running: missing .env keys, ports already in use, wrong Node.js versions, a stopped Docker daemon and checks in CI.',
});

export default function GuidesPage() {
  return (
    <>
      <PageHeader icon={BookOpen01Icon} eyebrow="Guides" title="Fix the setup, then write the code.">
        Short answers to the problems that stop a freshly cloned repo from running. Each guide shows the manual fix for macOS, Linux and Windows, then the one-command check.
      </PageHeader>

      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-6 sm:pt-14">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <a
                href={`/guides/${g.slug}`}
                className="group flex h-full flex-col rounded-3xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-xl sm:p-7"
              >
                <IconTile icon={g.icon} size="md" />
                <h2 className="t-h3 mt-5">{g.title}</h2>
                <p className="t-body mt-2 flex-1 text-muted-foreground">{g.description}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium">
                  Read the guide <Icon icon={ArrowRight01Icon} size={16} className="transition-transform group-hover:translate-x-1" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <JsonLd
        data={graph(
          {
            '@type': 'CollectionPage',
            '@id': `${BASE}/guides#page`,
            name: 'Dev environment setup guides',
            url: `${BASE}/guides`,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${BASE}/guides/${g.slug}`, name: g.title })),
            },
          },
          breadcrumbs([{ name: 'Guides', path: '/guides' }]),
        )}
      />
    </>
  );
}
