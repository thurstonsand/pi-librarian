# Downgrade pins

`main` plus pins for environments whose registry mirror lags npm. Install with `pi install git:github.com/thurstonsand/pi-librarian@downgrade`; everywhere else use `npm:@thurstonsand/pi-librarian` at latest.

| Package                 | Pinned   | `main` wants                         | Pinned on  | Recheck after |
| ----------------------- | -------- | ------------------------------------ | ---------- | ------------- |
| `hast-util-from-html`   | `2.0.3`  | `2.1.0`, via `rehype-parse`          | 2026-12-15 | 2027-02-15    |
| `hast-util-from-parse5` | `8.0.3`  | `8.0.4`, via `hast-util-from-html`   | 2026-12-15 | 2027-02-15    |
| `hast-util-to-mdast`    | `10.1.2` | `10.1.4`, via `rehype-remark`        | 2026-12-15 | 2027-02-15    |
| `hast-util-to-text`     | `4.0.3`  | `4.0.5`, via `hast-util-to-mdast`    | 2026-12-15 | 2027-02-15    |
| `vfile-location`        | `5.0.3`  | `5.0.4`, via `hast-util-from-parse5` | 2026-12-15 | 2027-02-15    |

Every pin is a transitive runtime dependency held by an `overrides` entry, at the newest version the mirror serves. The pins cover runtime dependencies only: Pi installs the branch without its dev dependencies, which the mirror may lag on freely, so verify with `npm ci --omit=dev`.
