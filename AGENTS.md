# AGENTS.md

`pi-librarian` gives a pi session the ability to research open source code: deep dives into specific repos ("how does feature X work in repo Y") and discovery across the ecosystem ("compare the most popular SQL ORMs for TypeScript"). It exposes a `librarian` tool that spawns a nested research agent with purpose-built GitHub tools, and a `/librarian` command that attaches those tools directly to the main session. Claude Code and Codex reach the same tools as a `librarian` command, run by a subagent of their own.

## Project context

See @CONTEXT.md for project vocabulary.

## Ethos

Agents thrive on reading code for themselves, and projects ALWAYS involve external dependencies. Thus, it's natural to think that it should be easy to point an agent at source code for everything that is involved in a project, even if it's not readily available. Sure, you can always point an agent at a git repo and have it clone it down and start poking around, but that gets cumbersome to type out every time, and most of the time, this exploratory work arrives at a specific answer that doesn't need all of the fidelity of hundreds to thousands of lines of source code to back it up. So it seems natural to give agents a tool that lets them learn about any code external to its own repo that deliver the results without any of the interim.

And this doesn't even touch on the advantages of giving the agent an efficient tool for doing cross-repo comparisons, tracing, market research, etc.

## Core principles

- Build on pi-native concepts, types, and extension APIs where available; read pi source when helpful
- The librarian does not include write/edit tools; clones live only in the checkout cache
- Prioritize ergonomics of the exposed interaction surface over internal implementation

See @DEV.md for code style and development commands.

## One-time mirror pin recheck (Thurston's work machine)

Run this only from the `downgrade` checkout on Thurston's work machine, using its configured npm mirror. Start on or after 2026-12-04.

1. Fetch `origin/main` and `origin/downgrade`. Read the six rows in `PINS.md`. For each package, look up the exact unpinned version in `origin/main:package-lock.json` and run `npm view <package>@<unpinned-version> version --prefer-online` against the work machine's mirror. Record which exact versions it serves. Resolve authentication or network errors before treating a version as missing.
2. Follow `.agents/skills/downgrade-rebase/SKILL.md` to put the pin commit on current main. For each available unpinned version, drop that package's override or restore its direct dependency range from main, and remove its `PINS.md` row. Keep every unavailable pin, refresh its `main wants` value, and set its `Recheck after` date to two months after this check. Update pin-specific prose if its pin is gone.
3. Rebuild the lockfile from main with the retained pins, dedupe, and run `npm ci --prefer-online` against the mirror. Run `npm ls <package> --all` for each of the six packages: each retained pin must resolve only to its pinned version, and each dropped pin must resolve to the unpinned version you checked. Run `mise run check` before pushing.
4. Once the checks pass, delete this entire one-time section from `AGENTS.md`. Commit the pin changes, updated dates, and section removal together, push `downgrade` as the rebase skill describes, and verify the downgrade build publishes `dist/` on top. Leave `main` unchanged.
