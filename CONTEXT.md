# Words we use

**Check.** One test of the machine against the project, with an id, a status and an optional fix.
- Lives in: `packages/core/src/checks/`; result type `CheckResult` in `packages/core/src/types.ts`.

**Status.** pass, warn, fail or skip. Maps to exit codes 0 / 2 / 1.

**Detection.** Working out which checks apply by reading project files (manifests).
- Lives in: `packages/core/src/detect/`.

**Manifest.** A file that says what a project needs: `.tool-versions`, `mise.toml`, `.nvmrc`, `package.json` engines, `pyproject.toml`, `.python-version`, `go.mod`, `rust-toolchain(.toml)`, `docker-compose.yml`, `.env.example`.
- Lives in: `packages/core/src/manifests/`, `detect/`.

**Runtime check.** Installed Node, Python, Go or Rust version vs what the manifest asks for.
- Lives in: `checks/runtime.ts`.

**Service check.** Is Postgres, Redis, MySQL or MongoDB listening on its port.
- Lives in: `checks/services.ts`.

**Docker check.** Is the daemon up, and are compose services running.
- Lives in: `checks/docker.ts`.

**Env check (key drift).** Keys in `.env.example` missing from `.env`. Keys only, never values.
- Lives in: `checks/envvars.ts`.

**Port check.** Is a port the app needs already taken, and by which process.
- Lives in: `checks/ports.ts`.

**Workspace.** A package inside a monorepo, checked on its own.
- Lives in: `packages/core/src/workspaces.ts`.

**Config.** `.envpreflightrc.json`, made by `envpreflight init`: only/skip lists and settings.
- Lives in: `packages/core/src/config.ts`, `packages/cli/src/init.ts`.

**Fix / fix kind.** A suggested command or file change for a failed check. Kinds include env, kill, install. Reversible: yes, no or manual.
- Lives in: `packages/cli/src/fix.ts` (`classifyFix`).

**Undo.** Reverts the reversible changes from the last `--fix`, using the log in `.envpreflight/`.
- Lives in: `packages/cli/src/undo.ts`.

**Executor.** An injectable function that runs an outside command (Docker, version probes) with a timeout.

**Surface.** CLI, VS Code extension or MCP server.

**Interactive UI.** `envpreflight ui`: the full-screen, keyboard-driven view of a report inside the terminal, with one-at-a-time fixes.
- Lives in: `packages/cli/src/tui.ts`.
