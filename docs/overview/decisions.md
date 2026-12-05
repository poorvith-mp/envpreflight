# Decisions

One line each, newest first.

- **2026-12-05** · Repo adopts the workspace repo standard: `AGENTS.md` is the single source of rules; `CLAUDE.md` and `GEMINI.md` point to it.
- **2026-11-29** · Planned (not built): a closed-source "pre-push secret firewall" with a free tier and a Pro subscription. Today's code is local-only with no accounts; see `backlog/`.
- **Standing** · Keys only: secret values are never read out.
- **Standing** · Zero network calls and zero telemetry.
- **Standing** · One pure core, three surfaces (CLI, VS Code, MCP).
- **Standing** · Fixes are previewed and confirmed; killing a process always needs a human yes; reversible ones can be undone.
