// Site kit: runs in front of every public site Worker (poorvithmp.com, AI Scrubber, GradeForge, ENV Preflight).
// Source of truth: admin repo `site-kit/site-kit.js`. Each site keeps a verbatim copy at `worker/site-kit.js`;
// `npm run kit:check` in the admin fails when a copy drifts. Contract: docs/build-orders/09-sites-platform/contracts.md.
//
// It reads settings the admin publishes to the SITE_KV namespace and:
//   - serves a 503 page for Coming soon / Under development / Under maintenance (owner preview link bypasses),
//   - serves a 451 page to blocked countries,
//   - replaces [data-cms] text and page titles with published content, and injects content, messages and the tracker,
//   - adds security headers to every response,
//   - counts crawlers and AI agents per day (no IPs, no per-request rows).
// No dependencies. Plain text only: nothing from KV is ever inserted as HTML.

export const KIT_VERSION = '1';

const CONFIG_TTL_MS = 30_000;
const PREVIEW_COOKIE = '__site_preview';
const PREVIEW_MAX_AGE = 12 * 60 * 60;
const EDGE_ORIGIN = 'https://edge.poorvithmp.com';
const MODES = new Set(['live', 'coming_soon', 'development', 'maintenance']);

const MODE_DEFAULTS = {
  coming_soon: { title: 'Coming soon', message: 'This site is almost ready. Check back soon.' },
  development: { title: 'Under development', message: 'We are building something new here. Check back soon.' },
  maintenance: { title: 'Under maintenance', message: 'We are making some improvements and will be back shortly.' },
};

// Crawlers and AI agents counted separately from people. Order matters: first match wins.
const AGENTS = [
  ['GPTBot', 'ai'], ['ChatGPT-User', 'ai'], ['OAI-SearchBot', 'ai'], ['ClaudeBot', 'ai'], ['Claude-User', 'ai'], ['Claude-SearchBot', 'ai'], ['anthropic-ai', 'ai'],
  ['PerplexityBot', 'ai'], ['Perplexity-User', 'ai'], ['Google-Extended', 'ai'], ['Google-CloudVertexBot', 'ai'], ['CCBot', 'ai'], ['Bytespider', 'ai'],
  ['Applebot-Extended', 'ai'], ['meta-externalagent', 'ai'], ['Meta-ExternalFetcher', 'ai'], ['cohere-ai', 'ai'], ['Diffbot', 'ai'], ['YouBot', 'ai'],
  ['Amazonbot', 'ai'], ['DuckAssistBot', 'ai'], ['MistralAI-User', 'ai'],
  ['Googlebot', 'crawler'], ['bingbot', 'crawler'], ['Applebot', 'crawler'], ['DuckDuckBot', 'crawler'], ['YandexBot', 'crawler'], ['Baiduspider', 'crawler'],
  ['facebookexternalhit', 'crawler'], ['Twitterbot', 'crawler'], ['LinkedInBot', 'crawler'], ['Slackbot', 'crawler'], ['Discordbot', 'crawler'], ['WhatsApp', 'crawler'], ['TelegramBot', 'crawler'],
  ['AhrefsBot', 'crawler'], ['SemrushBot', 'crawler'], ['MJ12bot', 'crawler'], ['DotBot', 'crawler'],
];
const GENERIC_BOT = /bot|crawl|spider|slurp|scrape|curl|wget|python-requests|httpx|go-http-client|headless/i;

export function classifyAgent(ua) {
  if (!ua) return { agent: 'Unknown', category: 'other' };
  const lower = ua.toLowerCase();
  for (const [name, category] of AGENTS) if (lower.includes(name.toLowerCase())) return { agent: name, category };
  if (GENERIC_BOT.test(ua)) return { agent: 'Other bot', category: 'other' };
  return null;
}

const enc = new TextEncoder();
async function sha256Hex(text) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text)));
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function readCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// JSON inside <script type="application/json">: escape anything that could close the tag or start a comment.
export const safeJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/** Normalises whatever is in KV into a safe config. Anything malformed means "live, nothing blocked". */
export function normaliseConfig(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : undefined);
  return {
    mode: MODES.has(c.mode) ? c.mode : 'live',
    modeTitle: str(c.modeTitle, 120),
    modeMessage: str(c.modeMessage, 1000),
    returnAt: typeof c.returnAt === 'string' && !Number.isNaN(Date.parse(c.returnAt)) ? c.returnAt : undefined,
    previewTokenHash: typeof c.previewTokenHash === 'string' && /^[a-f0-9]{64}$/.test(c.previewTokenHash) ? c.previewTokenHash : undefined,
    blockedCountries: Array.isArray(c.blockedCountries) ? c.blockedCountries.filter((x) => typeof x === 'string' && /^[A-Z]{2}$/.test(x)) : [],
    blockNotice: str(c.blockNotice, 2000),
    trackerKey: typeof c.trackerKey === 'string' && /^[a-z0-9]{12,40}$/.test(c.trackerKey) ? c.trackerKey : undefined,
    messages: Array.isArray(c.messages) ? c.messages.slice(0, 20) : [],
  };
}

function statusPage({ status, title, message, siteName, extraHeaders = {} }) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${escapeHtml(title)} · ${escapeHtml(siteName)}</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.6 system-ui,-apple-system,Segoe UI,sans-serif;background:#f6f6f4;color:#1c1d1f}
@media(prefers-color-scheme:dark){body{background:#161719;color:#e8e8e6}p{color:#a9aaad}}main{max-width:32rem;padding:2rem}h1{font-size:1.75rem;line-height:1.2;margin:0 0 .75rem}p{margin:0;color:#55575b}small{display:block;margin-top:2rem;opacity:.7}</style></head>
<body><main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p><small>${escapeHtml(siteName)}</small></main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders } });
}

// Cloudflare Web Analytics (beacon) is allowed everywhere: the admin's Cloudflare panel reads it.
const CF_BEACON = 'https://static.cloudflareinsights.com';
const CF_RUM = 'https://cloudflareinsights.com';

function buildCsp(csp = {}, nonce) {
  const list = (k, base) => {
    const all = [...base, ...(csp[k] || [])];
    return (all.length > 1 ? all.filter((v) => v !== "'none'") : all).join(' ');
  };
  return [
    "default-src 'self'",
    // The per-page nonce lets Cloudflare's own injected scripts (bot detection) run; Cloudflare copies it from this header.
    `script-src ${list('script', ["'self'", EDGE_ORIGIN, CF_BEACON, ...(nonce ? [`'nonce-${nonce}'`] : [])])}`,
    `style-src ${list('style', ["'self'", "'unsafe-inline'"])}`,
    `img-src ${list('img', ["'self'", 'data:', 'blob:'])}`,
    `font-src ${list('font', ["'self'", 'data:'])}`,
    `connect-src ${list('connect', ["'self'", EDGE_ORIGIN, CF_RUM])}`,
    `frame-src ${list('frame', ["'none'"])}`,
    `worker-src ${list('worker', ["'self'", 'blob:'])}`,
    "object-src 'none'",
    "base-uri 'self'",
    `form-action ${list('form', ["'self'"])}`,
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

/** Security headers for every response; CSP only on HTML. Existing headers set by the site win. */
export function withSecurityHeaders(response, { csp, permissions, html }) {
  const res = new Response(response.body, response);
  const set = (k, v) => { if (!res.headers.has(k)) res.headers.set(k, v); };
  set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  set('X-Content-Type-Options', 'nosniff');
  set('X-Frame-Options', 'DENY');
  set('Referrer-Policy', 'strict-origin-when-cross-origin');
  set('Permissions-Policy', permissions || 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()');
  set('Cross-Origin-Opener-Policy', 'same-origin');
  if (html && csp !== false) {
    // A nonce makes browsers ignore 'unsafe-inline', so sites that still need it (poorvithmp, for Clerk) get none.
    const inline = (csp?.script || []).includes("'unsafe-inline'");
    const nonce = inline ? undefined : btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
    set('Content-Security-Policy', buildCsp(csp, nonce));
  }
  return res;
}

// Message runtime served at /_kit/messages.js. Renders banners, pop-ups, toasts and corner cards from
// #__site_messages with textContent only, inside a shadow root so site styles can't break it.
export const MESSAGES_JS = `(()=>{try{
var el=document.getElementById('__site_messages');if(!el)return;var all=JSON.parse(el.textContent||'[]');if(!all.length)return;
var now=Date.now(),path=location.pathname,LS=window.localStorage,SS=window.sessionStorage;
function get(k,s){try{return(s||LS).getItem(k)}catch(e){return null}}function put(k,v,s){try{(s||LS).setItem(k,v)}catch(e){}}
var returning=!!get('__site_seen');put('__site_seen','1');
var signedIn=/(?:^|; )(?:__session|__client_uat)=(?!0)/.test(document.cookie);
function seenOk(m){var k='__msg_'+m.id,v=get(k);if(m.frequency==='always')return true;if(m.frequency==='session')return!get(k,SS);if(!v)return true;if(m.frequency==='daily')return now-Number(v)>864e5;return false}
function mark(m){put('__msg_'+m.id,String(now));if(m.frequency==='session')put('__msg_'+m.id,'1',SS)}
function fits(m){if(m.kind==='inbox')return false;if(m.startsAt&&Date.parse(m.startsAt)>now)return false;if(m.endsAt&&Date.parse(m.endsAt)<now)return false;
if(m.paths&&m.paths.length&&!m.paths.some(function(p){return path===p||path.indexOf(p.replace(/\\/$/,'')+'/')===0}))return false;
var a=m.audience;if(a==='new'&&returning)return false;if(a==='returning'&&!returning)return false;if(a==='signed_in'&&!signedIn)return false;if(a==='signed_out'&&signedIn)return false;
if(get('__msg_x_'+m.id))return false;return seenOk(m)}
function track(n,m){try{window.pmTrack&&window.pmTrack(n,{message:m.id})}catch(e){}}
var shown={};var host=document.createElement('div');host.setAttribute('data-site-messages','');document.body.appendChild(host);var root=host.attachShadow({mode:'closed'});
var css=document.createElement('style');css.textContent=':host{all:initial}*{box-sizing:border-box;font:14px/1.5 system-ui,-apple-system,Segoe UI,sans-serif}'
+'.m{color:#1c1d1f;background:#fff;border:1px solid rgba(0,0,0,.12);box-shadow:0 8px 30px rgba(0,0,0,.12)}'
+'@media(prefers-color-scheme:dark){.m{color:#ececea;background:#202124;border-color:rgba(255,255,255,.12)}}'
+'.info{border-top:3px solid #257de0}.success{border-top:3px solid #1f9d55}.warning{border-top:3px solid #d28e05}'
+'.banner{position:fixed;left:0;right:0;top:0;z-index:2147483000;display:flex;gap:12px;align-items:center;justify-content:center;padding:10px 44px 10px 16px;border-width:0 0 1px;border-radius:0;box-shadow:none}'
+'.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2147483000;max-width:min(92vw,420px);padding:12px 40px 12px 14px;border-radius:10px}'
+'.corner{position:fixed;right:20px;bottom:20px;z-index:2147483000;width:min(92vw,320px);padding:16px 40px 16px 16px;border-radius:12px}'
+'.back{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:16px}.modal{position:relative;width:min(100%,440px);padding:24px;border-radius:14px}'
+'h2{margin:0 0 4px;font-size:16px;font-weight:600}p{margin:0;opacity:.85}.cta{display:inline-block;margin-top:12px;padding:7px 14px;border-radius:8px;background:#1c1d1f;color:#fff;text-decoration:none;font-weight:500}'
+'@media(prefers-color-scheme:dark){.cta{background:#ececea;color:#1c1d1f}}.banner .cta{margin:0}.banner h2{display:inline;margin-right:6px;font-size:14px}.banner p{display:inline}'
+'.x{position:absolute;top:8px;right:8px;width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:inherit;cursor:pointer;font-size:18px;line-height:1}.x:hover{background:rgba(127,127,127,.15)}'
+'@media(prefers-reduced-motion:no-preference){.m{animation:in .18s ease-out}@keyframes in{from{opacity:0;transform:translateY(6px)}}.toast{animation:none}}';
root.appendChild(css);
function safeHref(h){if(typeof h!=='string')return null;if(h.charAt(0)==='/'&&h.charAt(1)!=='/')return h;try{var u=new URL(h);return u.protocol==='https:'?u.href:null}catch(e){return null}}
function render(m){if(shown[m.kind])return;shown[m.kind]=1;var box=document.createElement('div');box.className='m '+m.kind+' '+(m.tone||'');box.setAttribute('role',m.kind==='modal'?'dialog':'status');
var wrap=box;if(m.kind==='modal'){wrap=document.createElement('div');wrap.className='back';box.setAttribute('aria-modal','true');wrap.appendChild(box)}
var h=document.createElement('h2');h.textContent=m.title||'';box.appendChild(h);var p=document.createElement('p');p.textContent=m.body||'';box.appendChild(p);
var href=m.cta&&safeHref(m.cta.href);if(href){var a=document.createElement('a');a.className='cta';a.href=href;a.textContent=String(m.cta.label||'Open').slice(0,40);if(href.charAt(0)!=='/'){a.target='_blank';a.rel='noopener noreferrer'}a.addEventListener('click',function(){track('message_click',m);put('__msg_x_'+m.id,'1')});box.appendChild(a)}
function close(){wrap.remove();if(m.kind==='banner')document.documentElement.style.removeProperty('--site-banner-h')}
if(m.dismissible!==false||m.kind==='modal'){var x=document.createElement('button');x.className='x';x.setAttribute('aria-label','Dismiss');x.textContent='\\u00d7';x.addEventListener('click',function(){put('__msg_x_'+m.id,'1');track('message_dismiss',m);close()});box.appendChild(x)}
if(m.kind==='modal'){wrap.addEventListener('click',function(e){if(e.target===wrap)close()});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()},{once:true})}
root.appendChild(wrap);if(m.kind==='banner')document.documentElement.style.setProperty('--site-banner-h',box.offsetHeight+'px');
if(m.kind==='toast')setTimeout(close,8000);mark(m);track('message_view',m)}
all.filter(fits).forEach(function(m){if(m.kind==='modal')setTimeout(function(){render(m)},1200);else render(m)});
}catch(e){}})();`;

/**
 * createSiteKit({ siteId, siteName, csp, permissions, isHtmlRoute })
 *   siteId      products.id: portfolio | aiscrubber | gradeforge | envpreflight
 *   csp         extra CSP sources per directive: { script, style, img, font, connect, frame, worker, form } or false to skip CSP
 *   permissions Permissions-Policy override (string)
 *   alwaysOpen  path prefixes that site modes and country blocking never stop (payment webhooks, sign-in proxy)
 */
export function createSiteKit({ siteId, siteName = siteId, csp = {}, permissions, alwaysOpen = [] } = {}) {
  if (!siteId) throw new Error('siteId is required');
  let cached = null; // { at, config, content }
  const bots = new Map(); // `${day}|${agent}|${category}` → hits
  let botsFlushedAt = Date.now();

  async function load(env, now) {
    if (cached && now - cached.at < CONFIG_TTL_MS) return cached;
    let config = normaliseConfig(null);
    let content = {};
    try {
      if (env.SITE_KV) {
        const [rawConfig, rawContent] = await Promise.all([env.SITE_KV.get(`site:${siteId}`, 'json'), env.SITE_KV.get(`content:${siteId}`, 'json')]);
        config = normaliseConfig(rawConfig);
        if (rawContent && typeof rawContent.entries === 'object' && rawContent.entries) {
          for (const [k, v] of Object.entries(rawContent.entries)) if (typeof v === 'string' && k.length <= 200) content[k] = v.slice(0, 20_000);
        }
      }
    } catch {
      // KV down: serve the site as normal rather than blocking visitors.
    }
    cached = { at: now, config, content };
    return cached;
  }

  function countBot(env, ctx, ua, now) {
    const hit = classifyAgent(ua);
    if (!hit || !env.ANALYTICS_DB) return;
    const day = new Date(now).toISOString().slice(0, 10);
    const key = `${day}|${hit.agent}|${hit.category}`;
    bots.set(key, (bots.get(key) || 0) + 1);
    let total = 0;
    for (const v of bots.values()) total += v;
    if (total < 25 && now - botsFlushedAt < 60_000) return;
    const rows = [...bots.entries()];
    bots.clear();
    botsFlushedAt = now;
    const stmt = 'INSERT INTO bot_daily (site_id, day, agent, category, hits) VALUES (?, ?, ?, ?, ?) ON CONFLICT (site_id, day, agent) DO UPDATE SET hits = hits + excluded.hits';
    const write = env.ANALYTICS_DB.batch(rows.map(([k, n]) => { const [d, a, c] = k.split('|'); return env.ANALYTICS_DB.prepare(stmt).bind(siteId, d, a, c, n); })).catch(() => {});
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(write);
  }

  async function shareLink(env, ctx, code, request, url, now) {
    if (!/^[a-z0-9-]{1,40}$/.test(code) || !env.SITE_KV) return null;
    let link = null;
    try { link = await env.SITE_KV.get(`link:${siteId}:${code}`, 'json'); } catch { return null; }
    if (!link || typeof link.target !== 'string' || !link.target.startsWith('/') || link.target.startsWith('//')) return null;
    const to = new URL(link.target, url.origin);
    if (to.origin !== url.origin) return null;
    const tag = (k, v) => { if (v && !to.searchParams.has(k)) to.searchParams.set(k, String(v).slice(0, 100)); };
    tag('utm_source', link.source);
    tag('utm_medium', link.medium);
    tag('utm_campaign', code);
    // Link previews (WhatsApp, LinkedIn, X unfurlers) and crawlers follow the link but aren't clicks.
    if (!classifyAgent(request.headers.get('User-Agent')) && env.ANALYTICS_DB) {
      const day = new Date(now).toISOString().slice(0, 10);
      const write = env.ANALYTICS_DB.prepare('INSERT INTO link_clicks (site_id, code, day, clicks) VALUES (?, ?, ?, 1) ON CONFLICT (site_id, code, day) DO UPDATE SET clicks = clicks + 1')
        .bind(siteId, code, day).run().catch(() => {});
      if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(write);
    }
    return withSecurityHeaders(new Response(null, { status: 302, headers: { Location: to.pathname + to.search + to.hash, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer-when-downgrade' } }), { csp, permissions, html: false });
  }

  function rewrite(response, state, pathname) {
    if (typeof HTMLRewriter === 'undefined') return response;
    const { config, content } = state;
    const pageTitle = content[`page:${pathname}:title`];
    const pageDescription = content[`page:${pathname}:description`];
    const publicMessages = config.messages.filter((m) => m && m.kind !== 'inbox');
    let rw = new HTMLRewriter().on('[data-cms]', {
      element(el) {
        const key = el.getAttribute('data-cms');
        if (key && typeof content[key] === 'string') el.setInnerContent(content[key]); // text, never HTML
      },
    });
    if (pageTitle) rw = rw.on('title', { element(el) { el.setInnerContent(pageTitle); } });
    if (pageDescription) rw = rw.on('meta[name="description"]', { element(el) { el.setAttribute('content', pageDescription); } });
    rw = rw.on('head', {
      element(el) {
        let inject = `<script type="application/json" id="__site_content">${safeJson(content)}</script>`;
        if (publicMessages.length) inject += `<script type="application/json" id="__site_messages">${safeJson(publicMessages)}</script><script defer src="/_kit/messages.js"></script>`;
        if (config.trackerKey) inject += `<script defer src="${EDGE_ORIGIN}/t.js" data-site="${config.trackerKey}"></script>`;
        el.append(inject, { html: true });
      },
    });
    return rw.transform(response);
  }

  async function handle(request, env, ctx, next, { now = Date.now() } = {}) {
    const url = new URL(request.url);
    const { pathname } = url;
    const headerOpts = (html) => ({ csp, permissions, html });

    // The admin link and kit assets are never blocked.
    if (pathname.startsWith('/internal/')) return next();
    if (alwaysOpen.some((p) => pathname === p || pathname.startsWith(p.endsWith('/') ? p : `${p}/`))) {
      return withSecurityHeaders(await next(), headerOpts(false));
    }
    if (pathname === '/_kit/messages.js') {
      return withSecurityHeaders(new Response(MESSAGES_JS, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=300' } }), headerOpts(false));
    }
    if (pathname.startsWith('/_media/')) {
      const id = pathname.slice('/_media/'.length);
      if (!/^[a-z0-9-]{8,64}$/.test(id) || !env.SITE_KV) return new Response('Not found', { status: 404 });
      const found = await env.SITE_KV.getWithMetadata(`media:${siteId}:${id}`, 'stream');
      if (!found || !found.value) return new Response('Not found', { status: 404 });
      const type = found.metadata && /^image\/(png|jpeg|webp|gif|avif)$/.test(found.metadata.contentType) ? found.metadata.contentType : 'application/octet-stream';
      return withSecurityHeaders(new Response(found.value, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'Content-Disposition': 'inline' } }), headerOpts(false));
    }

    // Share links: /go/<code> → the link's page with UTM tags, so the visit is credited to it.
    if (pathname.startsWith('/go/')) {
      const hit = await shareLink(env, ctx, pathname.slice(4), request, url, now);
      if (hit) return hit;
    }

    const state = await load(env, now);
    const { config } = state;

    // Owner preview link: /__preview?t=<token>
    if (pathname === '/__preview') {
      const token = url.searchParams.get('t') || '';
      const ok = config.previewTokenHash && token.length >= 32 && token.length <= 128 && timingSafeEqualHex(await sha256Hex(token), config.previewTokenHash);
      if (!ok) return withSecurityHeaders(statusPage({ status: 403, title: 'Preview link expired', message: 'Ask for a new preview link from the admin.', siteName }), headerOpts(true));
      return new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': `${PREVIEW_COOKIE}=${encodeURIComponent(token)}; Max-Age=${PREVIEW_MAX_AGE}; Path=/; HttpOnly; Secure; SameSite=Lax`, 'Cache-Control': 'no-store' } });
    }
    let preview = false;
    const cookie = readCookie(request, PREVIEW_COOKIE);
    if (cookie && config.previewTokenHash) preview = timingSafeEqualHex(await sha256Hex(cookie), config.previewTokenHash);

    const country = (request.cf && request.cf.country) || request.headers.get('CF-IPCountry') || '';
    if (!preview && country && config.blockedCountries.includes(country) && pathname !== '/robots.txt') {
      return withSecurityHeaders(statusPage({
        status: 451, title: 'Not available in your region', siteName,
        message: config.blockNotice || 'This site is not available in your country or region.',
      }), headerOpts(true));
    }

    if (!preview && config.mode !== 'live' && pathname !== '/robots.txt') {
      const defaults = MODE_DEFAULTS[config.mode];
      const retry = config.returnAt ? Math.max(60, Math.round((Date.parse(config.returnAt) - now) / 1000)) : 3600;
      countBot(env, ctx, request.headers.get('User-Agent'), now);
      return withSecurityHeaders(statusPage({
        status: 503, title: config.modeTitle || defaults.title, message: config.modeMessage || defaults.message, siteName,
        extraHeaders: { 'Retry-After': String(retry) },
      }), headerOpts(true));
    }

    countBot(env, ctx, request.headers.get('User-Agent'), now);
    const response = await next();
    const type = response.headers.get('Content-Type') || '';
    const html = type.includes('text/html');
    // The owner's preview shows unpublished drafts (written by the admin's Preview button).
    let view = state;
    if (preview && html && env.SITE_KV) {
      try {
        const draft = await env.SITE_KV.get(`content-draft:${siteId}`, 'json');
        if (draft && typeof draft.entries === 'object' && draft.entries) {
          const merged = { ...state.content };
          for (const [k, v] of Object.entries(draft.entries)) if (typeof v === 'string' && k.length <= 200) merged[k] = v.slice(0, 20_000);
          view = { ...state, content: merged };
        }
      } catch {
        // No drafts: show the published content.
      }
    }
    const out = withSecurityHeaders(html ? rewrite(response, view, pathname) : response, headerOpts(html));
    if (html) {
      // The page is rewritten per request, so the file's validators no longer describe it: without them the
      // browser can't get a 304 and keep text from before a publish.
      out.headers.delete('ETag');
      out.headers.delete('Last-Modified');
    }
    if (preview && html) out.headers.set('Cache-Control', 'private, no-store');
    return out;
  }

  return { handle, siteId, _reset: () => { cached = null; bots.clear(); } };
}
