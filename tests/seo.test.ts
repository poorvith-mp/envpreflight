import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

describe('search and AI discovery', () => {
  it('lists every guide in llms.txt, and the sitemap builds from the same list', async () => {
    const [guides, llms, sitemap] = await Promise.all([read('docs/src/lib/guides.tsx'), read('docs/public/llms.txt'), read('docs/src/app/sitemap.ts')]);
    const slugs = [...guides.matchAll(/slug: '([a-z0-9-]+)'/g)].map((m) => m[1]);
    expect(slugs.length).toBeGreaterThan(0);
    for (const slug of slugs) expect(llms).toContain(`https://envpreflight.poorvithmp.com/guides/${slug}`);
    expect(sitemap).toContain('GUIDES.map');
  });

  it('keeps FAQ answers short enough to quote and free of em dashes', async () => {
    const faq: { q: string; a: string }[] = JSON.parse(await read('docs/src/lib/faq.json'));
    for (const { q, a } of faq) {
      expect(q.endsWith('?'), q).toBe(true);
      expect(a.split(/\s+/).length, q).toBeLessThanOrEqual(75);
      expect(`${q} ${a}`, q).not.toMatch(/—/);
    }
  });

  it('allows every crawler and points to the sitemap', async () => {
    const robots = await read('docs/public/robots.txt');
    expect(robots).toMatch(/User-agent: \*\r?\nAllow: \//);
    expect(robots).not.toMatch(/Disallow: \/\s*$/m);
    expect(robots).toContain('Sitemap: https://envpreflight.poorvithmp.com/sitemap.xml');
  });
});
