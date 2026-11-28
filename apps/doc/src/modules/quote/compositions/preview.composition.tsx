import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@botiverse/raft-ui";
import { Quote } from "@botiverse/raft-ui/wip";

/**
 * What an agent was given under a message: the panel's own terms, Raft's
 * values as plain text, and what someone else wrote behind the quote bar.
 */
export function QuotePreviewContent() {
  return (
    <DescriptionList direction="horizontal" className="w-full max-w-lg">
      <DescriptionItem>
        <DescriptionTerm>Task edit</DescriptionTerm>
        <DescriptionDetails>#eng:#7 · revision 3 · edited by @amy</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Current title</DescriptionTerm>
        <DescriptionDetails>
          <Quote>Move the nightly export to the new storage bucket</Quote>
        </DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Worker note</DescriptionTerm>
        <DescriptionDetails>
          <Quote>
            {
              "Export moved; the old bucket stays read-only until Friday.\nCheck https://storage.example.com/exports/nightly-2026-11-27/manifest.json before deleting it."
            }
          </Quote>
        </DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  );
}
