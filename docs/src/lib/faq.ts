import faq from './faq.json';

// Home page questions. The same text feeds the visible FAQ, its FAQPage structured data and /llms-full.txt
// (docs/scripts/llms-full.mjs), so they never drift. Keep every answer true to README.md and short enough to quote alone.
export const FAQ: { q: string; a: string }[] = faq;
