import type { Metadata } from 'next';
import { AUTHOR, NPM, REPO, RUN_CMD } from './site';

// One place for search, social and AI-facing facts. Keep these in step with README.md and llms.txt.
export const BASE = 'https://envpreflight.poorvithmp.com';
export const SITE_NAME = 'envpreflight';
export const X_HANDLE = '@poorvith_mp';
export const VERSION = '1.1.0';
export const FIRST_RELEASE = '2026-08-16';
export const DOCS_UPDATED = '2026-12-12';

// Social cards live in public/social/<platform>/<card>.png. og (1200x630) is read by LinkedIn, Facebook,
// WhatsApp, Slack, Discord and most previews; X reads its own 1200x600 card through twitter:image.
export type Card = 'home' | 'docs' | 'about' | 'privacy';

const CARD_ALT: Record<Card, string> = {
  home: 'Can your machine run this repo? envpreflight checks Node.js, PostgreSQL, Redis and .env keys.',
  docs: 'Run your first preflight check with npx @envpreflight/cli.',
  about: 'Who built envpreflight? Poorvith M P: CLI on npm, VS Code extension and a local MCP server.',
  privacy: 'What stays on your machine? .env key names only, no telemetry, no remote calls.',
};

export function pageMeta(opts: { path: string; title: string; description: string; card: Card; type?: 'website' | 'article' }): Metadata {
  const url = `${BASE}${opts.path === '/' ? '' : opts.path}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      type: opts.type ?? 'website',
      url,
      siteName: SITE_NAME,
      locale: 'en_US',
      title: opts.title,
      description: opts.description,
      images: [{ url: `/social/og/${opts.card}.png`, width: 1200, height: 630, alt: CARD_ALT[opts.card], type: 'image/png' }],
    },
    twitter: {
      card: 'summary_large_image',
      site: X_HANDLE,
      creator: X_HANDLE,
      title: opts.title,
      description: opts.description,
      images: [{ url: `/social/x/${opts.card}.png`, width: 1200, height: 600, alt: CARD_ALT[opts.card] }],
    },
  };
}

// schema.org entities. Every fact here is also visible on a page (About, Docs, README).
export const PERSON_ID = `${BASE}/about#person`;
export const SOFTWARE_ID = `${BASE}/#software`;
export const WEBSITE_ID = `${BASE}/#website`;

export const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: AUTHOR.name,
  url: AUTHOR.site,
  image: `${BASE}/poorvith_profile.jpg`,
  jobTitle: 'Student developer and open-source maintainer',
  description: 'Computer science student in Bengaluru, India, who builds small local-first developer tools. Creator and maintainer of envpreflight.',
  address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
  email: `mailto:${AUTHOR.email}`,
  sameAs: [AUTHOR.site, AUTHOR.github, AUTHOR.x, AUTHOR.linkedin],
  knowsAbout: ['Developer tools', 'Command-line interfaces', 'TypeScript', 'Node.js', 'Model Context Protocol', 'Developer experience'],
};

export const software = {
  '@type': 'SoftwareApplication',
  '@id': SOFTWARE_ID,
  name: SITE_NAME,
  alternateName: ['@envpreflight/cli', 'envpreflight CLI'],
  url: BASE,
  description:
    'Open-source command-line tool that checks a developer machine can run a repository: runtime versions, local services, Docker, ports and .env keys, read from the manifests already in the repo. Runs locally with no network calls.',
  applicationCategory: 'DeveloperApplication',
  applicationSubCategory: 'Development environment checker',
  operatingSystem: 'macOS, Linux, Windows',
  softwareVersion: VERSION,
  datePublished: FIRST_RELEASE,
  license: 'https://opensource.org/licenses/MIT',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  installUrl: NPM,
  downloadUrl: NPM,
  codeRepository: REPO,
  programmingLanguage: 'TypeScript',
  runtimePlatform: 'Node.js',
  image: `${BASE}/social/og/home.png`,
  screenshot: `${BASE}/social/og/home.png`,
  featureList: [
    'Runtime version checks for Node.js, Python, Go and Rust from .nvmrc, package.json engines, .tool-versions, mise.toml, pyproject.toml, go.mod and rust-toolchain',
    'Service checks for PostgreSQL, Redis, MySQL and MongoDB on their local ports',
    'Docker daemon and docker compose service checks',
    'Compares .env with .env.example by key name only, never reading values',
    'Finds the process holding a needed port',
    'Suggested fixes with --fix, confirmation before each one, and undo',
    'Exit codes 0, 1 and 2 for CI and git hooks; JSON and GitHub annotation output',
    'VS Code extension and MCP server for AI coding agents',
  ],
  author: { '@id': PERSON_ID },
  creator: { '@id': PERSON_ID },
  maintainer: { '@id': PERSON_ID },
  sameAs: [REPO, NPM, "https://www.npmjs.com/package/@envpreflight/mcp"],
  potentialAction: { '@type': 'Action', name: 'Run', description: RUN_CMD },
};

export const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  url: BASE,
  inLanguage: 'en',
  description: 'Docs, guides and privacy terms for envpreflight, a local check that your machine can run a repo.',
  publisher: { '@id': PERSON_ID },
  about: { '@id': SOFTWARE_ID },
};

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${BASE}${item.path === '/' ? '' : item.path}`,
    })),
  };
}

export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}
