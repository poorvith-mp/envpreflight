import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight01Icon, BookOpen01Icon } from '@hugeicons/core-free-icons';
import { DocSection, PageHeader, Toc } from '@/components/page-parts';
import { CopyCommand } from '@/components/code';
import { Icon, IconTile } from '@/components/icon';
import { JsonLd } from '@/components/json-ld';
import { Button } from '@/components/ui/button';
import { GUIDES, guideBySlug } from '@/lib/guides';
import { AUTHOR, RUN_CMD } from '@/lib/site';
import { BASE, PERSON_ID, SOFTWARE_ID, breadcrumbs, graph, pageMeta } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = guideBySlug((await params).slug);
  if (!guide) return {};
  const meta = pageMeta({ path: `/guides/${guide.slug}`, card: 'docs', type: 'article', title: guide.title.length > 48 ? guide.title : `${guide.title} | envpreflight`, description: guide.description });
  return {
    ...meta,
    authors: [{ name: AUTHOR.name, url: AUTHOR.site }],
    openGraph: { ...meta.openGraph, type: 'article', publishedTime: guide.published, authors: [AUTHOR.site] },
  };
}

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export default async function GuidePage({ params }: Props) {
  const guide = guideBySlug((await params).slug);
  if (!guide) notFound();
  const url = `${BASE}/guides/${guide.slug}`;
  const related = guide.related.map(guideBySlug).filter((g) => g !== undefined);

  return (
    <>
      <PageHeader icon={guide.icon} eyebrow="Guide" title={guide.title}>
        <p>{guide.answer}</p>
        <p className="mt-5 text-sm text-muted-foreground">
          By{' '}
          <a href="/about" className="text-foreground underline underline-offset-4">
            {AUTHOR.name}
          </a>{' '}
          · <time dateTime={guide.published}>{dateLabel(guide.published)}</time>
        </p>
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 pt-8 sm:px-6 sm:pt-14 lg:grid-cols-[200px_1fr] lg:gap-12">
        <Toc items={guide.sections.map((s) => ({ id: s.id, label: s.title }))} />
        <article className="min-w-0">
          {guide.sections.map((s) => (
            <DocSection key={s.id} id={s.id} title={s.title}>
              {s.body}
            </DocSection>
          ))}

          <div className="mt-4 flex flex-col items-start gap-4 rounded-3xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="t-h3">Check every item at once</p>
              <p className="t-body mt-1 text-muted-foreground">Runs locally in seconds. No install, no config, no network calls.</p>
            </div>
            <CopyCommand cmd={RUN_CMD} />
          </div>

          {related.length > 0 && (
            <nav aria-label="Related guides" className="mt-14">
              <h2 className="t-eyebrow mb-4">Related guides</h2>
              <div className="grid gap-3 sm:grid-cols-3 [&>*]:min-w-0">
                {related.map((g) => (
                  <a key={g.slug} href={`/guides/${g.slug}`} className="group flex gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-foreground/30 sm:block">
                    <IconTile icon={g.icon} size="md" />
                    <span className="mt-0 block text-sm font-medium sm:mt-4">{g.title}</span>
                  </a>
                ))}
              </div>
            </nav>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <a href="/guides">
                <Icon icon={BookOpen01Icon} size={18} /> All guides
              </a>
            </Button>
            <Button asChild variant="ghost">
              <a href="/docs">
                Read the docs <Icon icon={ArrowRight01Icon} size={18} />
              </a>
            </Button>
          </div>
        </article>
      </div>

      <JsonLd
        data={graph(
          {
            '@type': 'TechArticle',
            '@id': `${url}#article`,
            headline: guide.title,
            description: guide.description,
            abstract: guide.answer,
            url,
            mainEntityOfPage: url,
            image: `${BASE}/social/og/docs.png`,
            datePublished: guide.published,
            dateModified: guide.published,
            inLanguage: 'en',
            author: { '@id': PERSON_ID, '@type': 'Person', name: AUTHOR.name, url: AUTHOR.site },
            publisher: { '@id': PERSON_ID },
            about: { '@id': SOFTWARE_ID },
          },
          breadcrumbs([
            { name: 'Guides', path: '/guides' },
            { name: guide.title, path: `/guides/${guide.slug}` },
          ]),
        )}
      />
    </>
  );
}
