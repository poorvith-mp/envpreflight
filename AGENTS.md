# envpreflight

Pre-flight checks for a developer's machine: right runtime versions, services running, Docker up, `.env` keys present, ports free. One core library with three surfaces: a CLI (`envpreflight`), a VS Code extension and an MCP server (`envpreflight_check`). Runs fully local. Site: `envpreflight.poorvithmp.com`.

This file is the single source of repo rules for every agent (Antigravity, Gemini, Codex, Claude). `CLAUDE.md` and `GEMINI.md` only point here. Before a non-trivial task, read `docs/overview/architecture.md` and `CONTEXT.md`. Contributor rules: `CONTRIBUTING.md`. Workspace rules (engineer mode, explain before merge) still apply: `../../engineering-system/README.md`.

## The repo

pnpm monorepo (`pnpm-workspace.yaml`).

| Folder | What it is |
|---|---|
| `packages/core/` | `@envpreflight/core`: detection and checks (`checks/runtime`, `services`, `docker`, `envvars`, `ports`), manifests, workspaces, config. Pure logic |
| `packages/cli/` | `@envpreflight/cli`: commander CLI, terminal/JSON/GitHub renderer, `init`, `--fix`, `undo` |
| `packages/mcp/` | `@envpreflight/mcp`: MCP server with the `envpreflight_check` tool |
| `packages/vscode/` | `envpreflight-vscode`: status bar item and report panel |
| `docs/` | Two things: the Next.js static site (`docs/src/app`, exported to `docs/out`) and the repo docs (`docs/overview/`, `docs/checklists/`, `docs/TESTING.md`) |
| `worker/` | The site Worker: `index.js` serves `docs/out` through the shared site kit (`site-kit.js`, copied from the admin repo) |
| `fixtures/` | Sample projects the tests run against (mise, tool-versions, npm and pnpm monorepos, fake secrets) |
| `tests/` | Root-level tests (brand assets); package tests live in each package |
| `backlog/` | Work not done |

## Commandments (breaking one blocks the review)

1. **Never read out a secret value.** `.env` and `.env.example` are parsed for key names only. No value is stored, printed, logged, returned by MCP or written to a report (`packages/core/tests/security-privacy.test.ts`). The one exception: `--fix` may write a value the fix itself proposes (from `.env.example`) into `.env`.
2. **No network calls.** No telemetry, analytics or registry lookups. Checks only touch the local machine (local ports, local Docker).
3. **Core stays pure.** `packages/core` has no UI dependencies and never writes to stdout; surfaces render its results. All three surfaces use the same core result, so a check behaves the same everywhere.
4. **Fixes are shown before they run.** `--fix` prompts; `--dry-run` only prints; `--yes` auto-confirms every fix except killing a process, which still asks (and is skipped without a terminal). Reversible changes are logged under `.envpreflight/` so `undo` can revert them.
5. **Exit codes are a contract:** `0` pass, `1` blocking failure, `2` warnings only. CI and hooks depend on them.
6. **External commands go through injectable executors** (Docker, runtime version probes) with timeouts, so tests never need the real tools.

## Workflow rules
- Tests come with the code, in the same change. See `docs/TESTING.md`.
- A new check: `docs/checklists/add-check.md`. A release: `docs/checklists/release.md`. Security: `docs/checklists/security.md`.
- A change that makes a doc wrong fixes the doc in the same change (`README.md`, the site, `docs/overview/`). New word → `CONTEXT.md`. New decision → `docs/overview/decisions.md`.
- Work on `main`. Plain, short words in every document.

## Easy to get wrong
- **`fixtures/with-secrets/.env` is a fake test file,** committed on purpose. Don't "clean it up", and never put a real secret in a fixture. `.gitleaks.toml` allowlists build folders only.
- **Windows matters:** port checks and fix commands differ (`Stop-Process` vs `kill`; see `ports.win.test.ts`). Test both paths.
- **Monorepos:** workspace discovery is on by default; `--no-workspaces` scans the root only. Fixtures cover npm and pnpm workspaces.
- **Package versions:** core, cli and mcp are 1.1.0; the VS Code extension is 1.0.0. Bump them together when the core changes.
- **`worker/site-kit.js` is a verbatim copy** of `site-kit/site-kit.js` in the admin repo. Don't edit it here; change it in the admin and copy it over (`npm run kit:check` there compares).
- **Editable site text:** `data-cms` keys in any page under `docs/src/app/` must be in `docs/public/_kit/content-schema.json`, and each `default` must be exactly the text on the page today (`tests/site-worker.test.ts`). Read text with `siteText(key)` from `docs/src/site-text.ts` so hydration matches what the Worker wrote.
- **`envpreflight ui` must never block automation.** It opens only when stdin and stdout are TTYs; otherwise it prints the normal report. Keep its state and drawing pure so `tui.test.ts` covers them.
- **Site type and fonts:** use the type classes in `docs/src/app/globals.css` (`t-display`, `t-h2`, `t-h3`, `t-lede`, `t-body`) instead of one-off heading sizes; fonts come from `next/font`, so the CSP allows no font CDN.
- **Search and AI facts live in `docs/src/lib/seo.ts`, `faq.json`, `guides.tsx` and `docs/public/llms.txt`.** When a version, check, flag or surface changes, update them with the README. Structured data must match what a page shows.
- **Site CSP uses script hashes,** regenerated into `worker/csp-hashes.js` by the docs build. Never add `'unsafe-inline'`; see `docs/checklists/security.md`.
- **CI installs with `--no-frozen-lockfile`,** so a stale `pnpm-lock.yaml` won't fail CI. Commit lockfile changes yourself.

## Where to look

| Question | Look in |
|---|---|
| What a word means | `CONTEXT.md` |
| How the pieces fit | `docs/overview/architecture.md` |
| What was decided | `docs/overview/decisions.md` |
| How to test | `docs/TESTING.md` |
| Checks, flags, exit codes (public) | `README.md` |
| Contributor rules | `CONTRIBUTING.md`, `SECURITY.md` |
| Release history | `CHANGELOG.md` |
| Work not done | `backlog/` |

## Everyday commands
- `pnpm install`, then `pnpm run build` (all packages) and `pnpm test` (Vitest).
- `node packages/cli/dist/bin.js --cwd fixtures/monorepo-pnpm`: run the built CLI on a fixture.
- `pnpm --filter docs dev`: the site locally.
- `pnpm run deploy:site`: deploy the site (Wrangler). npm and VS Code Marketplace publishing: only when Poorvith asks.
