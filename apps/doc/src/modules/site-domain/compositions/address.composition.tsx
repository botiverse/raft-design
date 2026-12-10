import { SiteDomain } from "@botiverse/raft-ui/wip";

const ADDRESS = "https://docs.example.com/guides/getting-started/install?platform=macos#homebrew";

/**
 * The row of a web page opened beside a conversation: the domain in full,
 * bold, and the path after it, muted. The path gives up its room first and is
 * cut at its end; the domain is cut, at its start, only once the path has gone.
 */
export function SiteDomainAddressContent() {
  const url = new URL(ADDRESS);
  const path = `${url.pathname === "/" ? "" : url.pathname}${url.search}${url.hash}`;
  return (
    <div
      className="flex h-8 w-full max-w-sm min-w-0 items-center rounded-control border border-line-hairline px-3 text-callout"
      title={ADDRESS}
    >
      <SiteDomain host={url.host} className="font-bold text-foreground" />
      <span className="min-w-0 shrink-9999 truncate text-foreground-muted">{path}</span>
    </div>
  );
}
