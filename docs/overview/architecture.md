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
`docs/` is a Next.js app with `output: 'export'`; `docs/out` is served by Cloudflare Workers static assets (`wrangler.jsonc`, worker `envpreflight`, custom domain `envpreflight.poorvithmp.com`).

## CI
`.github/workflows/ci.yml` on pushes and PRs to `main`: Node 20 and 22 across operating systems → `pnpm install`, `pnpm run build`, `pnpm test`.
