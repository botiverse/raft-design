import { Text } from "@botiverse/raft-ui";
import { Quote } from "@botiverse/raft-ui/wip";

/**
 * An agent's own words in a request: the caption, in the page's voice, says
 * whose words they are; the quote holds only what the agent wrote.
 */
export function QuoteOnAPageContent() {
  return (
    <figure className="m-0 flex w-full max-w-md flex-col gap-1.5 text-sm/5">
      <Text.Sans size="small" variant="note" render={<figcaption />}>
        Atlas's reason
      </Text.Sans>
      <Quote>
        I need write access to deploy the docs site. Read access already covers the rest of the
        repository.
      </Quote>
    </figure>
  );
}
