// Structured data for search and AI engines. type="application/ld+json" is data, not script, so the CSP
// hash step (docs/scripts/csp-hashes.mjs) skips it. Escape "<" so text can never close the tag.
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
