import type { MetadataRoute } from 'next';
import { GUIDES } from '@/lib/guides';
import { BASE, DOCS_UPDATED } from '@/lib/seo';

export const dynamic = 'force-static';

// lastModified is the date the page's content last changed in a real way, not the build date.
const PAGES: { path: string; priority: number; updated: string }[] = [
  { path: '', priority: 1, updated: DOCS_UPDATED },
  { path: '/docs', priority: 0.9, updated: DOCS_UPDATED },
  { path: '/guides', priority: 0.8, updated: DOCS_UPDATED },
  { path: '/about', priority: 0.6, updated: DOCS_UPDATED },
  { path: '/press', priority: 0.4, updated: DOCS_UPDATED },
  { path: '/privacy', priority: 0.3, updated: DOCS_UPDATED },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((p) => ({ url: `${BASE}${p.path}`, lastModified: p.updated, changeFrequency: 'monthly' as const, priority: p.priority })),
    ...GUIDES.map((g) => ({ url: `${BASE}/guides/${g.slug}`, lastModified: g.published, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
