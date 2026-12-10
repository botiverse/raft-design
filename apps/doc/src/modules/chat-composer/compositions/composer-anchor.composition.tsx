import { Clock, Send, X } from "lucide-react";
import { useCallback, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Composer,
  ComposerActions,
  ComposerInput,
  ComposerMeta,
  ComposerRoot,
  ComposerSubmit,
  ComposerToolbar,
} from "@botiverse/raft-ui";
import { ComposerAnchor, ComposerAnchorRemove } from "@botiverse/raft-ui/wip";

export function ComposerAnchorComposition() {
  const [anchored, setAnchored] = useState(true);
  const [draft, setDraft] = useState("Focus drifts left here, about 2 px a frame");

  const handleSubmit = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDraft("");
    setAnchored(false);
  }, []);
  const handleDraftChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(event.currentTarget.value);
  }, []);
  const handleRemove = useCallback(() => setAnchored(false), []);

  return (
    <ComposerRoot onSubmit={handleSubmit} className="max-w-md">
      <Composer>
        {anchored ? (
          <ComposerAnchor>
            <Clock aria-hidden />
            at 0:42.567
            <ComposerAnchorRemove aria-label="Comment without a time" onClick={handleRemove}>
              <X />
            </ComposerAnchorRemove>
          </ComposerAnchor>
        ) : null}
        <ComposerInput
          aria-label="Comment"
          placeholder="Comment at the current time"
          value={draft}
          onChange={handleDraftChange}
        />
        <ComposerToolbar>
          <ComposerActions />
          <ComposerMeta>
            <ComposerSubmit size="icon-md" aria-label="Send" disabled={!draft.trim()}>
              <Send />
            </ComposerSubmit>
          </ComposerMeta>
        </ComposerToolbar>
      </Composer>
    </ComposerRoot>
  );
}
