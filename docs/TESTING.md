# Testing

`pnpm run build`, then `pnpm test` (Vitest, `vitest.config.ts` at the root picks up every package).

State on 2026-12-05: 21 files, 94 tests, all pass.

| Where | Covers |
|---|---|
| `packages/core/tests/` | detect, runtime, services, docker, envvars, ports, security-privacy |
| `packages/core/src/*.test.ts` | config, workspaces, tool-versions, Windows ports |
| `packages/cli/` | CLI runs, renderers (terminal, GitHub), init, fix, undo |
| `packages/mcp/tests/` | MCP tool |
| `packages/vscode/tests/` | Extension activation and panel |
| `tests/` | Brand assets |

## Rules
- New check: tests for pass, warn, fail and skip, using a fixture and a fake executor (never the real tool).
- Anything touching `.env`: extend the security-privacy test so no value can appear in any output.
- Fix changes: test the dry run, the prompt, `--yes` (kills still prompt or skip) and undo.
- Run port and fix tests for both Windows and POSIX paths.
