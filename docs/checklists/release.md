# Checklist: release a version

Release and publish only when Poorvith asks.

1. `main` is clean, matches `origin/main`, and CI is green on every OS and Node version.
2. Bump versions in `packages/core`, `cli`, `mcp` (and `vscode` if it changed) and the root `package.json`.
3. Add a dated `CHANGELOG.md` section.
4. `pnpm run build && pnpm test`.
5. Try the built CLI on two fixtures and a real project; check exit codes 0, 1, 2.
6. Publish the npm packages (core first), then the VS Code extension.
7. Deploy the site: `pnpm --filter docs build && pnpm run deploy:site`; check `envpreflight.poorvithmp.com`.
8. Tag (`git tag vX.Y.Z && git push --tags`) and update the version shown on poorvithmp.com.
