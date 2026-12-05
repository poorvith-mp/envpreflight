# Checklist: add or change a check

1. Logic goes in `packages/core/src/checks/<name>.ts`; detection of when it applies in `detect/` or `manifests/`. No stdout, no UI imports.
2. Outside commands go through an injectable executor with a timeout.
3. Return a `CheckResult` with a stable id, status, message and (if possible) a fix that works on both POSIX and Windows.
4. Never read or return a secret value. If the check touches `.env`, extend `security-privacy.test.ts`.
5. If the fix changes files, make `classifyFix` mark it reversible and record undo data; if it kills or installs, it must prompt.
6. Add a fixture under `fixtures/` and tests for pass, warn, fail, skip.
7. Check all three surfaces show it correctly (CLI terminal/json/github, VS Code panel, MCP).
8. Update the README "Core Checks" table and `CONTEXT.md`.
9. `pnpm run build && pnpm test`.
