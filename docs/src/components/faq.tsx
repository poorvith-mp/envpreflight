import { Add01Icon } from '@hugeicons/core-free-icons';
import { Icon } from '@/components/icon';
import { JsonLd } from '@/components/json-ld';
import { FAQ } from '@/lib/faq';

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 pt-20 sm:px-6 sm:pt-28" aria-labelledby="faq-title">
      <div className="mb-8 text-center sm:mb-12">
        <p className="t-eyebrow">FAQ</p>
        <h2 id="faq-title" className="t-h2 mt-3">
          Questions people ask
        </h2>
      </div>
      <div className="divide-y divide-border rounded-3xl border border-border bg-card">
        {FAQ.map((item, i) => (
          <details key={item.q} className="group px-5 sm:px-7" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
              <h3 className="text-base font-medium sm:text-lg">{item.q}</h3>
              <Icon icon={Add01Icon} size={20} className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45 group-open:text-accent-brand" />
            </summary>
            <p className="t-body pb-6 text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
        }}
      />
    </section>
  );
}
