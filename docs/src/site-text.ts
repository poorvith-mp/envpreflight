import type { ReactNode } from 'react';
import schema from '../public/_kit/content-schema.json';

// Editable text from the admin. The site Worker (worker/site-kit.js) swaps [data-cms] text in the HTML and
// puts the published entries in <script id="__site_content">. Reading the same entries here keeps React's
// hydration in step with the rewritten HTML. Defaults come from the content schema, which is today's text.

const defaults: Record<string, string> = Object.fromEntries(
  schema.groups.flatMap((g) => g.fields.map((f) => [f.key, f.default])),
);

let published: Record<string, string> | null = null;

function entries(): Record<string, string> {
  if (published) return published;
  if (typeof document === 'undefined') return {}; // static build: defaults only
  try {
    published = JSON.parse(document.getElementById('__site_content')?.textContent || '{}');
  } catch {
    published = {};
  }
  return published!;
}

/** Published text for `key`, or the schema default (today's text). */
export function siteText(key: string): string {
  const value = entries()[key];
  return typeof value === 'string' ? value : (defaults[key] ?? '');
}

/** The published entry for `key`, if any. */
export function publishedText(key: string): string | undefined {
  const value = entries()[key];
  return typeof value === 'string' ? value : undefined;
}

/** For text with markup today (e.g. <code>): the markup until someone publishes plain text for `key`. */
export function siteRich(key: string, markup: ReactNode): ReactNode {
  return typeof entries()[key] === 'string' ? siteText(key) : markup;
}
