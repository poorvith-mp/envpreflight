// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Env = { ASSETS: { fetch: (req: Request) => Promise<Response> }; SITE_KV: { get: (key: string) => Promise<unknown> } };

function fakeEnv(siteConfig: unknown = null): Env {
  return {
    ASSETS: {
      fetch: async (req) => {
        const { pathname } = new URL(req.url);
        if (pathname === '/robots.txt') return new Response('User-agent: *\nAllow: /\n', { headers: { 'Content-Type': 'text/plain' } });
        return new Response('<!doctype html><html><head><title>t</title></head><body><h1>hi</h1></body></html>', {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      },
    },
    SITE_KV: { get: async (key) => (key === 'site:envpreflight' ? siteConfig : null) },
  };
}

// The kit caches settings per isolate, so each test loads a fresh copy of the Worker.
async function worker() {
  vi.resetModules();
  return (await import('../worker/index.js')).default as { fetch: (req: Request, env: Env, ctx: unknown) => Promise<Response> };
}

const ctx = { waitUntil: () => {} };
const get = (path: string) => new Request(`https://envpreflight.poorvithmp.com${path}`);

describe('site worker', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('serves pages with the security headers and a hash-based CSP', async () => {
    const res = await (await worker()).fetch(get('/'), fakeEnv(), ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=63072000');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(res.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
    const csp = res.headers.get('Content-Security-Policy') ?? '';
    expect(csp).toContain("frame-ancestors 'none'");
    // Fonts are self-hosted (next/font), so the CSP allows no font CDN.
    expect(csp).not.toContain('fonts.googleapis.com');
    expect(csp).not.toContain('fonts.gstatic.com');
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
  });

  it('shows the 503 page in maintenance mode', async () => {
    const res = await (await worker()).fetch(get('/'), fakeEnv({ mode: 'maintenance', blockedCountries: [], messages: [] }), ctx);
    expect(res.status).toBe(503);
    expect(res.headers.get('Retry-After')).toBeTruthy();
    expect(await res.text()).toContain('Under maintenance');
  });

  it('keeps robots.txt reachable in maintenance mode', async () => {
    const res = await (await worker()).fetch(get('/robots.txt'), fakeEnv({ mode: 'maintenance', blockedCountries: [], messages: [] }), ctx);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('User-agent');
  });
});

describe('editable content', () => {
  const schema = JSON.parse(readFileSync(new URL('../docs/public/_kit/content-schema.json', import.meta.url), 'utf8')) as {
    site: string;
    groups: { fields: { key: string; default: string }[] }[];
  };
  const defaults = new Map(schema.groups.flatMap((g) => g.fields.map((f) => [f.key, f.default] as const)));
  // Every page of the site, so keys on /about and /docs are checked too.
  const pages = ['page.tsx', 'about/page.tsx', 'docs/page.tsx', 'privacy/page.tsx'];
  const page = pages.map((p) => readFileSync(new URL(`../docs/src/app/${p}`, import.meta.url), 'utf8')).join('\n');

  it('declares every data-cms key the page uses', () => {
    expect(schema.site).toBe('envpreflight');
    const used = [...page.matchAll(/data-cms="([^"]+)"/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(0);
    for (const key of used) expect(defaults.has(key), key).toBe(true);
  });

  const built = new URL('../docs/out/index.html', import.meta.url);
  it.skipIf(!existsSync(built))('defaults match the text in the built page', () => {
    const html = readFileSync(built, 'utf8');
    const decode = (s: string) =>
      s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
    for (const [, key, inner] of html.matchAll(/data-cms="([^"]+)"[^>]*>([\s\S]*?)<\/(?:p|h1|h2|h3|span|a)>/g)) {
      expect(decode(inner), key).toBe(defaults.get(key));
    }
    expect(decode(html.match(/<title>([\s\S]*?)<\/title>/)![1])).toBe(defaults.get('page:/:title'));
    expect(decode(html.match(/<meta name="description" content="([^"]*)"/)![1])).toBe(defaults.get('page:/:description'));
  });
});
