# Changelog

All notable changes to `envpreflight` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Site: product demos on the home page (hero, checks, CLI and MCP, CI), light and dark, desktop and mobile. Loops play on fast connections and can be paused; slow connections and reduced motion get the still.
- **Interactive terminal UI**: `envpreflight ui` (or `envpreflight --interactive`) opens a full-screen, keyboard-driven view of the report: checks grouped by category, failures first, a detail panel with expected vs found and the fix, and key hints. `f` runs the selected fix after a y/n confirmation (process kills get an extra warning) and logs it for `undo`; `r` re-runs; `i` shows issues only. No new dependencies. Without a terminal (CI, pipes, hooks) it prints the normal report instead of waiting for keys, and it always exits with the usual 0 / 1 / 2.
- The plain report ends with a tip pointing to `envpreflight ui` when run in a terminal with something to fix.

- **Site search and AI discovery**: per-page canonical URLs, titles and descriptions; platform share cards (Open Graph for LinkedIn, Facebook, WhatsApp and Slack, a separate X card, plus LinkedIn, square, Instagram and story sizes on the new `/press` page); schema.org data (SoftwareApplication, Person, WebSite, FAQPage, TechArticle, ProfilePage, breadcrumbs); a home page FAQ; six how-to guides under `/guides`; `/llms.txt` and a generated `/llms-full.txt`; a fuller sitemap. Package manifests now point to the site.

### Removed
- **VS Code extension**: `envpreflight-vscode` was never published to the Marketplace, so it is removed from the repo and the site. Use the CLI or the MCP server.

### Fixed
- `init`, `undo` and `ui` now honour their own `--cwd`; before, the root command took the option and they ran in the current folder.

## [1.1.0] - 2026-09-12

### Added
- **Unified Tool Version Manifest Support**: Native parsing for `.tool-versions` and `mise.toml` (`[tools]` table) covering Node.js, Python, Go, Rust, Java, Bun, Deno, and Ruby with zero external runtime dependencies.
- **Monorepo Workspace Discovery & Deduplication**: Automatic workspace package resolution for `pnpm-workspace.yaml` and `package.json` workspaces (glob matching up to depth 4, 50-package cap). Cross-workspace failure deduplication collapses identical mismatches across 3 or more packages.
- **Safe Interactive Fix & Undo Engine**:
  - `envpreflight --fix`: Categorized fix execution plan (`install`, `kill`, `env`, `other`) with reversibility markers. Requires interactive TTY confirmation for dangerous process terminations (`kill`).
  - `envpreflight undo`: Reverses non-destructive fixes (such as `.env` placeholder additions) logged to `.envpreflight/last-fix.jsonl`.
- **GitHub Actions Formatting**: Added `--format github` emitting inline workflow annotations (`::error`, `::warning`) and Markdown step summaries for CI runs.
- **Composite GitHub Action**: Standalone reusable action in `own/envpreflight-action`.
- **Windows Port Probing**: Native Node `net.createServer` probe with `exclusive: true` binding to `127.0.0.1` and `0.0.0.0`, paired with PowerShell PID resolution for accurate port conflict detection without `netstat`.
- **Configuration Walk-Up & Init**:
  - Upward configuration file discovery finding nearest `.envpreflightrc.json` up to git repository root.
  - `envpreflight init` command generating commented template configurations with detected ports and options.

### Changed
- Improved error messages and suggested commands for version management tools (`mise install`, `nvm use`, `pyenv local`).
- Enhanced port conflict diagnostics to report owning process ID and appropriate termination command per operating system (`kill <pid>` on POSIX, `Stop-Process -Id <pid>` on Windows).

## [1.0.1] - 2026-03-01

### Fixed
- Fixed CLI binary execution permissions in published distribution tarball.

## [1.0.0] - 2026-02-15

### Added
- Initial stable release of `@envpreflight/core` and `@envpreflight/cli`.
- Manifest detection for Node.js (`.nvmrc`, `package.json`), Python (`pyproject.toml`, `.python-version`), Go (`go.mod`), and Rust (`rust-toolchain.toml`).
- Service availability checks for PostgreSQL, Redis, MySQL, and MongoDB.
- Docker daemon and container status checks.
- Environment variable parity checks between `.env.example` and `.env`.
- Port binding collision detection.
