import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE = 'https://envpreflight.poorvithmp.com';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/docs', '/about', '/privacy'].map((path) => ({ url: `${BASE}${path}`, changeFrequency: 'monthly', priority: path ? 0.7 : 1 }));
}
