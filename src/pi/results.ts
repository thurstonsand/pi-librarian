import { parseRepoReference } from "../core/checkout.ts";
import type { LibrarianSource } from "../core/settings.ts";
import { fileWebUrl } from "../core/web-urls.ts";
import type { Findings, RepositoryLocation } from "./provide-results.ts";

function declaredSource(
  location: RepositoryLocation,
  sources: LibrarianSource[],
): LibrarianSource | undefined {
  return (
    sources.find((source) => source.name === location.source) ??
    sources.find((source) => new URL(source.url).host === location.source.toLowerCase())
  );
}

// The same identity checkout_repo records, so a cited file links to the commit that was read.
function locationIdentity(
  location: RepositoryLocation,
  sources: LibrarianSource[],
): string | undefined {
  try {
    const source = sources.find((candidate) => candidate.name === location.source);
    return source?.roles.includes("clone")
      ? parseRepoReference(location.repo, sources, source.name).key
      : parseRepoReference(`https://${location.source}/${location.repo}`, sources).key;
  } catch {
    return undefined;
  }
}

function locationUrl(
  location: RepositoryLocation,
  checkouts: Record<string, string>,
  sources: LibrarianSource[],
): string | undefined {
  const source = declaredSource(location, sources);
  if (!source) {
    return undefined;
  }
  const identity = locationIdentity(location, sources);
  const sha = identity ? checkouts[identity] : undefined;
  return fileWebUrl(source, location.repo, sha?.slice(0, 12), location.file, location.lines);
}

export function renderLocationsMarkdown(
  findings: Findings,
  checkouts: Record<string, string>,
  sources: LibrarianSource[],
): string {
  return findings.locations
    .map((location) => {
      if ("path" in location) {
        const line = location.line === undefined ? "" : `:${location.line}`;
        return `- \`${location.path}${line}\` — ${location.note}`;
      }
      const lines = location.lines ? `:${location.lines}` : "";
      const citation = `- \`${location.source}:${location.repo}/${location.file}${lines}\` — ${location.note}`;
      const url = locationUrl(location, checkouts, sources);
      return url ? `${citation}\n  ${url}` : citation;
    })
    .join("\n");
}

export function renderFindingsMarkdown(
  findings: Findings,
  checkouts: Record<string, string>,
  sources: LibrarianSource[],
): string {
  const sections = [findings.summary];

  if (findings.locations.length > 0) {
    sections.push(`## Locations\n\n${renderLocationsMarkdown(findings, checkouts, sources)}`);
  }

  if (findings.description) {
    sections.push(findings.description);
  }

  return sections.join("\n\n");
}
