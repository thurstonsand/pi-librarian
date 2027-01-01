# DEV.md

## Commands

```bash
mise trust && mise bootstrap

# Full quality gate — run before committing
mise run check

# Individual steps
mise run lint
mise run format
mise run typecheck
mise run test

# Single test by name pattern
mise run test -- -t "accepts SSH repository URLs"

# Single test file
mise run test -- test/search-code.test.ts

# Release Unreleased as 1.2.3, once its entries are reviewed (see docs/release.md)
mise run release 1.2.3
```

`mise run build` compiles `src/core` and `src/pi` into `dist/` with `tsc`, and bundles the CLI and fetch worker into `dist/cli/` with tsdown, inlining `typebox` so `npx` needs no pi peer. `npm pack` and `npm publish` build first. Node refuses to strip types under `node_modules`, so the package ships only the compiled tree; pi still loads `src/pi/librarian.ts` directly during development.

## Code Style

- Use TypeBox to ensure runtime type safety
- Do not change production types to make tests easier; mock the real type instead.
- Never be afraid to break backwards compatibility if it serves to better solve the current goal
- Avoid `Pick`, `Omit`, `Partial`, `Exclude`, `ReturnType`, indexed-access type derivations like `Foo["bar"]`, other kinds of utility-type derivations unless they are clearly justified.
- use `.ts` extensions for repo-local imports

## Project structure

`src/core/` is shared by both bindings and must not import pi; biome fails an import of `@earendil-works/*` or `src/pi` from it.

- The local web fetcher runs in a separate worker process, one per user across every harness, so no host imports `playwright-core`.
- `plugin/agents/librarian.md` is the prompt for both the Claude subagent and the Codex role.
