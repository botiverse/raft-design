import { Badge } from "@botiverse/raft-ui";
import { SiteDomain } from "@botiverse/raft-ui/wip";

/**
 * Heads over pages on other sites: the site's domain, with Not secure before
 * it on http. A domain that fits starts at the left; one too long for the head
 * loses its start, so its end, whose site it is, still shows.
 */
export function SiteDomainHeadContent() {
  return (
    <div className="flex w-80 max-w-full min-w-24 resize-x flex-col gap-3 overflow-hidden p-1">
      <div
        className="flex h-11 min-w-0 items-center gap-2 rounded-container border border-line-hairline bg-layer-canvas px-3"
        title="https://calendar.example.com/sign-in"
      >
        <SiteDomain
          host="calendar.example.com"
          className="text-callout font-bold text-foreground"
        />
      </div>
      <div
        className="flex h-11 min-w-0 items-center gap-2 rounded-container border border-line-hairline bg-layer-canvas px-3"
        title="http://accounts.google.com.sign-in.account-recovery.evil-example.net/challenge"
      >
        <Badge appearance="soft" variant="warning" className="shrink-0">
          Not secure
        </Badge>
        <SiteDomain
          host="accounts.google.com.sign-in.account-recovery.evil-example.net"
          className="text-callout font-bold text-foreground"
        />
      </div>
    </div>
  );
}
