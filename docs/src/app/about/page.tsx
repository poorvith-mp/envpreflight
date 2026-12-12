import type { Metadata } from 'next';
import type { IconSvgElement } from '@hugeicons/react';
import { ArrowUpRight01Icon, Bug01Icon, EyeIcon, GithubIcon, Idea01Icon, LaptopIcon, Linkedin01Icon, NewTwitterIcon } from '@hugeicons/core-free-icons';
import { Icon, IconTile } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { siteText } from '../../site-text';
import { AUTHOR, REPO } from '@/lib/site';
import { BASE, PERSON_ID, SOFTWARE_ID, breadcrumbs, graph, pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

export const metadata: Metadata = pageMeta({
  path: '/about',
  card: 'about',
  title: 'About Poorvith M P, the builder of envpreflight',
  description:
    'Poorvith M P is a computer science student in Bengaluru who builds and maintains envpreflight, an open-source check that your machine can run a repo. Why it exists and the rules it follows.',
});

const RULES: { n: number; icon: IconSvgElement }[] = [
  { n: 1, icon: Idea01Icon },
  { n: 2, icon: LaptopIcon },
  { n: 3, icon: EyeIcon },
];

const OTHER = [
  { name: 'AIScrubber', href: 'https://aiscrubber.poorvithmp.com', body: 'Scrub secrets out of text and images before you share them.', logo: '/aiscrubber-logo.svg' },
  { name: 'GradeForge', href: 'https://gradeforge.poorvithmp.com', body: 'Change a grade and see what it does to your CGPA.', logo: '/gradeforge-logo.svg' },
];

const LINKS = [
  { href: AUTHOR.github, label: 'GitHub', icon: GithubIcon },
  { href: AUTHOR.x, label: '@poorvith_mp', icon: NewTwitterIcon },
  { href: AUTHOR.linkedin, label: 'LinkedIn', icon: Linkedin01Icon },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-6">
      {/* Intro */}
      <section className="grid items-center gap-8 pt-14 sm:gap-10 sm:pt-24 md:grid-cols-[280px_1fr]">
        <div className="blur-in relative mx-auto w-[200px] sm:w-[240px] md:w-full">
          <img src="/poorvith_profile.jpg" alt="Poorvith M P" width={280} height={280} className="aspect-square w-full rounded-[2rem] object-cover shadow-xl" />
          <img src="/pm-mark.svg" alt="" className="absolute -bottom-4 -right-4 size-16 rounded-2xl shadow-lg ring-4 ring-background" />
        </div>
        <div>
          <div className="blur-in flex flex-wrap gap-2" style={{ ['--d' as string]: 1 }}>
            <span className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground" data-cms="about.badge">
              {siteText('about.badge')}
            </span>
            <span className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground" data-cms="about.location">
              {siteText('about.location')}
            </span>
          </div>
          <h1 className="blur-in t-display mt-5" style={{ ['--d' as string]: 2 }}>
            {AUTHOR.name}
          </h1>
          <p className="blur-in t-lede mt-5 max-w-xl" style={{ ['--d' as string]: 3 }} data-cms="about.bio">
            {siteText('about.bio')}
          </p>
          <div className="blur-in mt-7 flex flex-wrap gap-2" style={{ ['--d' as string]: 4 }}>
            <Button asChild>
              <a href={AUTHOR.site} target="_blank" rel="noreferrer">
                <img src="/pm-mark.svg" alt="" className="size-5 rounded-md" /> poorvithmp.com
              </a>
            </Button>
            {LINKS.map((l) => (
              <Button key={l.label} asChild variant="outline">
                <a href={l.href} target="_blank" rel="noreferrer">
                  <Icon icon={l.icon} size={16} /> {l.label}
                </a>
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="mt-16 sm:mt-24 grid gap-10 border-t border-border pt-16 md:grid-cols-[280px_1fr]">
        <h2 className="t-h2" data-cms="about.story.title">
          {siteText('about.story.title')}
        </h2>
        <div className="t-lede max-w-2xl space-y-5">
          <p data-cms="about.story.p1">{siteText('about.story.p1')}</p>
          <p data-cms="about.story.p2">{siteText('about.story.p2')}</p>
          <p data-cms="about.story.p3">{siteText('about.story.p3')}</p>
        </div>
      </section>

      {/* Rules */}
      <section className="mt-16 sm:mt-24">
        <h2 className="t-h2 mb-10" data-cms="about.rules.title">
          {siteText('about.rules.title')}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {RULES.map((r) => (
            <article key={r.n} className="flex gap-4 rounded-3xl border border-border bg-card p-5 sm:block sm:p-7">
              <IconTile icon={r.icon} />
              <div className="min-w-0">
                <h3 className="t-h3 sm:mt-6" data-cms={`about.rule${r.n}.title`}>
                  {siteText(`about.rule${r.n}.title`)}
                </h3>
                <p className="t-body mt-1.5 sm:mt-2" data-cms={`about.rule${r.n}.body`}>
                  {siteText(`about.rule${r.n}.body`)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Other tools */}
      <section className="mt-16 sm:mt-24">
        <h2 className="t-h2 mb-10">Other things I&apos;ve built</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {OTHER.map((o) => (
            <a key={o.name} href={o.href} target="_blank" rel="noreferrer" className="group flex items-center gap-4 rounded-3xl border border-border bg-card p-5 sm:gap-5 sm:p-6 transition-all hover:-translate-y-1 hover:shadow-xl">
              <img src={o.logo} alt="" className="size-14 rounded-2xl sm:size-[72px]" />
              <div className="min-w-0 flex-1">
                <div className="t-h3">{o.name}</div>
                <div className="t-body">{o.body}</div>
              </div>
              <Icon icon={ArrowUpRight01Icon} size={22} className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-20 flex flex-wrap items-center gap-6 rounded-[2rem] border border-border bg-card p-6 sm:mt-24 sm:p-10">
        <IconTile icon={Bug01Icon} size="xl" />
        <div className="min-w-[240px] flex-1">
          <h2 className="t-h2 text-[2.25rem]" data-cms="about.cta.title">
            {siteText('about.cta.title')}
          </h2>
          <p className="t-body mt-2" data-cms="about.cta.body">
            {siteText('about.cta.body')}
          </p>
        </div>
        <Button asChild size="lg">
          <a href={`${REPO}/issues/new`} target="_blank" rel="noreferrer">
            Open an issue
          </a>
        </Button>
      </section>
      <JsonLd
        data={graph(
          {
            '@type': 'ProfilePage',
            '@id': `${BASE}/about#page`,
            name: 'About Poorvith M P, the builder of envpreflight',
            url: `${BASE}/about`,
            mainEntity: { '@id': PERSON_ID },
            about: { '@id': SOFTWARE_ID },
          },
          breadcrumbs([{ name: 'About', path: '/about' }]),
        )}
      />
    </div>
  );
}
