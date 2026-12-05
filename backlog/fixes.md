# Fixes and open questions

Found during the repo-standard pass on 2026-12-05.

## Paid pivot vs today's rules
The 2026-11-29 plan (closed source, Pro tier blocking staged API keys before `git push`, a Workers + D1 backend for subscriptions and CLI tokens) conflicts with commandment 2 (no network calls), the README privacy promise and the open licence. If it goes ahead, rewrite those in the same change.

## CI lockfile
CI runs `pnpm install --no-frozen-lockfile`, so lockfile drift passes silently. Switch to `--frozen-lockfile` once the lockfile is confirmed current.

## Unused fixture outputs
`fixtures/with-secrets/out.json` and `out.txt` aren't referenced by any test. Check what they are (likely saved run output) and delete them if unused.

## Version mismatch
The VS Code extension is 1.0.0 while core, cli and mcp are 1.1.0. Decide whether the extension follows the same version.
