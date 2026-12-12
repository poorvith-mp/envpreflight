import type { Metadata } from 'next';
import { Home01Icon, BookOpen01Icon, Compass01Icon } from '@hugeicons/core-free-icons';
import { Icon, IconTile } from '@/components/icon';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Page not found: envpreflight', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-6 pb-10 pt-28 text-center">
      <IconTile icon={Compass01Icon} size="xl" />
      <div className="t-eyebrow mt-8">404</div>
      <h1 className="t-display mt-3">This page didn&apos;t pass preflight.</h1>
      <div className="mx-auto mt-8 w-full max-w-md rounded-2xl bg-[var(--term-bg)] p-5 text-left font-mono text-[13px] leading-relaxed text-[var(--term-fg)]">
        <div>
          <span className="text-[#ef4444]">✗</span> Page <span className="text-white/45">nothing listening at this path</span>
        </div>
        <div className="pl-4 text-[#22d3ee]">→ go back home or open the docs</div>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <a href="/">
            <Icon icon={Home01Icon} size={18} /> Home
          </a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href="/docs">
            <Icon icon={BookOpen01Icon} size={18} /> Docs
          </a>
        </Button>
      </div>
    </section>
  );
}
