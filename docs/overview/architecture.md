# Architecture

```
Project files ──► core: detect ──► checks (runtime, services, docker, envvars, ports) ──► CheckResult[]
                                                                                           │
                         ┌─────────────────────────────┬───────────────────────────────────┤
                    CLI renderer                  VS Code panel                       MCP tool
            (terminal / json / github)        (status bar + report)           envpreflight_check
                         │
                    --fix / undo (writes .env, runs commands, logs to .envpreflight/)
```

## Packages
| Package | Built with | Entry |
|---|---|---|
| `@envpreflight/core` | tsup | `packages/core/src/index.ts` |
| `@envpreflight/cli` | tsup, commander | `packages/cli/src/bin.ts` → `dist/bin.js` (`envpreflight`); `ui` lives in `src/tui.ts` |
| `@envpreflight/mcp` | tsup | `packages/mcp/src/index.ts` |
| `envpreflight-vscode` | tsup | `packages/vscode/src/extension.ts`, `panel.ts` |

**Interactive UI (`envpreflight ui`).** `packages/cli/src/tui.ts` keeps state and drawing pure (`reduce`, `renderFrame`) and has one terminal loop (`runTui`: raw-mode keypresses, ANSI alternate screen). Fixes go through `runOneFix` in `fix.ts`, the same path as `--fix`, so they are confirmed first and logged for `undo`. Without a TTY it prints the normal report.

## Site
`docs/` is a Next.js app with `output: 'export'` (pages: `/`, `/docs`, `/guides` and `/guides/<slug>`, `/press`, `/privacy`, `/about`, plus `not-found`, `sitemap.xml`, `robots.txt`, `llms.txt`; `llms-full.txt` is written into `docs/out` by `docs/scripts/llms-full.mjs` after the build), styled with Tailwind v4, shadcn/ui primitives in `src/components/ui` and Hugeicons; fonts are self-hosted with `next/font`; `docs/out` is served by the Cloudflare Worker `envpreflight` (`wrangler.jsonc`, custom domain `envpreflight.poorvithmp.com`).

```
request ──► worker/index.js ──► site kit (worker/site-kit.js) ──► env.ASSETS (docs/out)
             modes (503), country blocks (451), security headers + CSP, [data-cms] text, messages, bot counts
```

- **Site kit:** `worker/site-kit.js` is a byte-for-byte copy of `site-kit/site-kit.js` in the admin repo. It reads `site:envpreflight` and `content:envpreflight` from the `SITE_KV` namespace (read only) and counts crawlers into `ANALYTICS_DB.bot_daily`.
- **Only HTML runs the Worker:** `run_worker_first: ["/*", "!/_next/*"]`; hashed Next.js assets are served directly.
- **CSP:** no `'unsafe-inline'` for scripts. `docs/scripts/csp-hashes.mjs` runs after `next build` and writes the SHA-256 of every inline Next.js script to `worker/csp-hashes.js`. Google Fonts are the only outside origins (`fonts.googleapis.com`, `fonts.gstatic.com`).
- **Search and AI discovery:** `docs/src/lib/seo.ts` holds the facts search engines and AI assistants read: `pageMeta()` (canonical, Open Graph card from `public/social/og/`, X card from `public/social/x/`) and the schema.org entities (SoftwareApplication, Person, WebSite) the layout prints as JSON-LD. Page-level JSON-LD comes from `components/json-ld.tsx`. The FAQ lives in `docs/src/lib/faq.json` and feeds the visible FAQ, its FAQPage data and `llms-full.txt`; guides live in `docs/src/lib/guides.tsx`. `tests/seo.test.ts` keeps llms.txt, the sitemap and robots.txt in step.
- **Editable text:** `docs/public/_kit/content-schema.json` (served at `/_kit/content-schema.json`) lists what the admin may edit; each `default` is today's text. Elements carry `data-cms="<key>"` and the kit rewrites them at the edge. The page is a hydrated React client component, so it reads the same entries with `siteText(key)` / `siteRich(key, markup)` (`docs/src/site-text.ts`, reading `#__site_content`), and hydration matches the rewritten HTML.

## CI
`.github/workflows/ci.yml` on pushes and PRs to `main`: Node 20 and 22 across operating systems → `pnpm install`, `pnpm run build`, `pnpm test`.
