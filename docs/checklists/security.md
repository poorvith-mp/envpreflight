# Checklist: security

Run before a release, after a dependency bump, and when the site Worker or the site kit changes.

## Secrets
1. No real secret in the repo or its history. `fixtures/with-secrets/` holds fake values on purpose; never put a real one there.
2. Scan with gitleaks (`gitleaks detect`; `.gitleaks.toml` allowlists build folders only) or a regex sweep over `git grep` and `git log -p`.
3. `.env*`, `.dev.vars*` and `.wrangler/` stay ignored. The site Worker needs no secrets: `SITE_KV` is read only and holds nothing private.

## Dependencies
1. `pnpm audit`. Fix what an in-range update or a same-major `overrides` entry in `pnpm-workspace.yaml` can fix.
2. Major bumps (vitest, zod, an MCP SDK change) are their own change, with the full test run.
3. Commit `pnpm-lock.yaml` with the change (CI installs with `--no-frozen-lockfile` and won't catch a stale one).

## Site Worker
1. `worker/site-kit.js` is byte-identical to the admin's `site-kit/site-kit.js` (`npm run kit:check` in the admin). Never edit the copy; change the kit in the admin and copy it.
2. The CSP never gets `'unsafe-inline'` or `'unsafe-eval'` for scripts. Inline Next.js scripts are allowed by hash: `pnpm --filter @envpreflight/docs build` regenerates `worker/csp-hashes.js`. Deploy only from a fresh build.
3. A new outside origin (font, image, script, API) goes into the `csp` option in `worker/index.js`, one directive at a time.
4. Load the site with `npx wrangler dev` and check the browser console: no CSP violations, no hydration errors.
5. `pnpm test` covers the headers, maintenance mode (503) and `robots.txt` (`tests/site-worker.test.ts`).

## Editable text
1. Every `data-cms` key in `docs/src/app/page.tsx` is in `docs/public/_kit/content-schema.json`, and each `default` is the text on the page today (tested).
2. Published text is plain text only: the kit sets it as text and React renders it as text. Never use `dangerouslySetInnerHTML` with it.
