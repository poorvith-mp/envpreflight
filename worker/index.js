// Site Worker for envpreflight.poorvithmp.com. Serves the static export (docs/out) through the shared site kit:
// security headers, site modes, country blocks, editable text and messages. worker/site-kit.js is a verbatim
// copy from the admin repo: never edit it here.
import { createSiteKit } from './site-kit.js';
import inlineScripts from './csp-hashes.js';

const kit = createSiteKit({
  siteId: 'envpreflight',
  siteName: 'ENV Preflight',
  csp: {
    // Next.js static export bootstrap scripts, allowed by hash (regenerated on every docs build).
    script: inlineScripts,
    // globals.css imports Inter and JetBrains Mono from Google Fonts.
    style: ['https://fonts.googleapis.com'],
    font: ['https://fonts.gstatic.com'],
  },
});

export default {
  fetch: (req, env, ctx) => kit.handle(req, env, ctx, () => env.ASSETS.fetch(req)),
};
