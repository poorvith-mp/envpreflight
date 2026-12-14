import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

describe('envpreflight product identity', () => {
  it('uses the approved scan-layer mark in the docs shell and metadata', async () => {
    const [header, layout, seo] = await Promise.all([
      readFile(new URL('../docs/src/components/site-header.tsx', import.meta.url), 'utf8'),
      readFile(new URL('../docs/src/app/layout.tsx', import.meta.url), 'utf8'),
      readFile(new URL('../docs/src/lib/seo.ts', import.meta.url), 'utf8'),
    ]);

    expect(header).toContain('src="/logo-mark.svg"');
    expect(layout).toContain("icon: '/favicon.svg'");
    expect(seo).toContain('url: `/social/og/${opts.card}.png`');
    expect(seo).toContain('url: `/social/x/${opts.card}.png`');
  });

  it('ships the approved preflight identity at required sizes', async () => {
    const [logo, favicon, apple, og] = await Promise.all([
      readFile(new URL('../docs/public/logo-mark.svg', import.meta.url), 'utf8'),
      readFile(new URL('../docs/public/favicon.png', import.meta.url)),
      readFile(new URL('../docs/public/apple-touch-icon.png', import.meta.url)),
      readFile(new URL('../docs/public/og.png', import.meta.url)),
    ]);
    const pngSize = (source: Buffer) => ({ width: source.readUInt32BE(16), height: source.readUInt32BE(20) });
    expect(logo).toMatch(/<title[^>]*>envpreflight logo<\/title>/);
    expect(pngSize(favicon)).toEqual({ width: 32, height: 32 });
    expect(pngSize(apple)).toEqual({ width: 180, height: 180 });
    expect(pngSize(og)).toEqual({ width: 1200, height: 630 });
  });

  it('serves a real /favicon.ico for scrapers that skip SVG icons', async () => {
    const ico = await readFile(new URL('../docs/public/favicon.ico', import.meta.url));
    expect(ico.readUInt16LE(2)).toBe(1);
    expect([0, 1, 2].map((i) => ico[6 + 16 * i])).toEqual([16, 32, 48]);
  });

  it('ships every share card at the size its platform expects', async () => {
    const sizes: Record<string, [number, number]> = {
      og: [1200, 630],
      x: [1200, 600],
      linkedin: [1200, 627],
      square: [1080, 1080],
      instagram: [1080, 1350],
      story: [1080, 1920],
    };
    for (const [platform, [width, height]] of Object.entries(sizes)) {
      for (const card of ['home', 'docs', 'about', 'privacy']) {
        const png = await readFile(new URL(`../docs/public/social/${platform}/${card}.png`, import.meta.url));
        expect({ card: `${platform}/${card}`, width: png.readUInt32BE(16), height: png.readUInt32BE(20) }).toEqual({ card: `${platform}/${card}`, width, height });
      }
    }
  });
});
