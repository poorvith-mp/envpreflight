import type { ReactNode } from 'react';
import type { IconSvgElement } from '@hugeicons/react';
import { IconTile } from './icon';

/** Top of an inner page: big icon tile, eyebrow, serif title, intro. */
export function PageHeader({ icon, eyebrow, title, children }: { icon: IconSvgElement; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden border-b border-border">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
      <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-14 sm:px-6 sm:pb-14 sm:pt-24">
        <IconTile icon={icon} size="xl" className="blur-in" />
        <div className="blur-in t-eyebrow mt-6 sm:mt-8" style={{ ['--d' as string]: 1 }}>
          {eyebrow}
        </div>
        <h1 className="blur-in t-display mt-3 max-w-3xl" style={{ ['--d' as string]: 2 }}>
          {title}
        </h1>
        {children && (
          <div className="blur-in t-lede mt-5 max-w-2xl" style={{ ['--d' as string]: 3 }}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

/** A sticky "On this page" list beside long pages. */
export function Toc({ items }: { items: { id: string; label: string }[] }) {
  return (
    <>
      <nav aria-label="On this page" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:hidden">
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-border px-4 text-sm text-muted-foreground">
            {i.label}
          </a>
        ))}
      </nav>
      <DesktopToc items={items} />
    </>
  );
}

function DesktopToc({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="sticky top-24 hidden self-start lg:block">
      <div className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">On this page</div>
      <ul className="space-y-1 border-l border-border">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition-colors hover:border-foreground hover:text-foreground">
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** A titled block of long-form content with a large icon. */
export function DocSection({ id, icon, title, children }: { id: string; icon?: IconSvgElement; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-border py-10 first:pt-0 last:border-0 sm:py-12">
      <div className="mb-5 flex items-center gap-3 sm:mb-6 sm:gap-4">
        {icon && <IconTile icon={icon} size="md" />}
        <h2 className="t-h2">{title}</h2>
      </div>
      <div className="prose-doc t-body space-y-4">{children}</div>
    </section>
  );
}

/** A simple bordered table. */
export function DocTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <>
      <div className="divide-y divide-border rounded-2xl border border-border sm:hidden">
        {rows.map((r, i) => (
          <div key={i} className="space-y-1.5 p-4 text-sm">
            <div className="font-medium text-foreground">{r[0]}</div>
            {r.slice(1).map((c, j) => (
              <div key={j}>
                {head.length > 2 && <span className="mb-0.5 block text-[11px] uppercase tracking-wide text-muted-foreground/70">{head[j + 1]}</span>}
                {c}
              </div>
            ))}
          </div>
        ))}
      </div>
      <DesktopTable head={head} rows={rows} />
    </>
  );
}

function DesktopTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-border [scrollbar-width:none] sm:block">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border align-top">
              {r.map((c, j) => (
                <td key={j} className={j === 0 ? 'px-4 py-3 text-foreground' : 'px-4 py-3'}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
