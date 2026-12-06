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
| `@envpreflight/cli` | tsup, commander | `packages/cli/src/bin.ts` → `dist/bin.js` (`envpreflight`) |
| `@envpreflight/mcp` | tsup | `packages/mcp/src/index.ts` |
| `envpreflight-vscode` | tsup | `packages/vscode/src/extension.ts`, `panel.ts` |

## Site
`docs/` is a Next.js app with `output: 'export'`; `docs/out` is served by the Cloudflare Worker `envpreflight` (`wrangler.jsonc`, custom domain `envpreflight.poorvithmp.com`).

```
request ──► worker/index.js ──► site kit (worker/site-kit.js) ──► env.ASSETS (docs/out)
             modes (503), country blocks (451), security headers + CSP, [data-cms] text, messages, bot counts
```

- **Site kit:** `worker/site-kit.js` is a byte-for-byte copy of `site-kit/site-kit.js` in the admin repo. It reads `site:envpreflight` and `content:envpreflight` from the `SITE_KV` namespace (read only) and counts crawlers into `ANALYTICS_DB.bot_daily`.
- **Only HTML runs the Worker:** `run_worker_first: ["/*", "!/_next/*"]`; hashed Next.js assets are served directly.
- **CSP:** no `'unsafe-inline'` for scripts. `docs/scripts/csp-hashes.mjs` runs after `next build` and writes the SHA-256 of every inline Next.js script to `worker/csp-hashes.js`. Google Fonts are the only outside origins (`fonts.googleapis.com`, `fonts.gstatic.com`).
- **Editable text:** `docs/public/_kit/content-schema.json` (served at `/_kit/content-schema.json`) lists what the admin may edit; each `default` is today's text. Elements carry `data-cms="<key>"` and the kit rewrites them at the edge. The page is a hydrated React client component, so it reads the same entries with `siteText(key)` / `siteRich(key, markup)` (`docs/src/site-text.ts`, reading `#__site_content`), and hydration matches the rewritten HTML.

## CI
`.github/workflows/ci.yml` on pushes and PRs to `main`: Node 20 and 22 across operating systems → `pnpm install`, `pnpm run build`, `pnpm test`.
