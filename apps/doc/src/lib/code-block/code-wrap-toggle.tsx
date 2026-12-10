"use client";

import type { ReactNode } from "react";
import { WrapText } from "lucide-react";
import { CodeBlock } from "@botiverse/raft-ui";
import { CodeBlockWrapToggle } from "@botiverse/raft-ui/wip";
import { createLocalStorageState } from "foxact/create-local-storage-state";

import { useMessages } from "#/lib/i18n/use-locale.ts";

/**
 * Whether the code blocks in messages wrap their long lines: one choice for
 * every block, kept on the device (code-block.md, "Behavior"). Blocks scroll
 * until people press a wrap toggle.
 */
const [useCodeWrapState] = createLocalStorageState<boolean>("raft-doc:code-wrap", false);

/** A message's code block, wrapping or scrolling as people last chose with a wrap toggle. */
export function MessageCodeBlock({ children }: { children: ReactNode }) {
  const [wrap, setWrap] = useCodeWrapState();

  return (
    <CodeBlock wrap={wrap} onWrapChange={setWrap}>
      {children}
    </CodeBlock>
  );
}

/**
 * The wrap toggle of a message's code block, before its Copy: pressed, the
 * block wraps its long lines. raft-ui owns the toggle; the words, the icon and
 * the remembered choice (`MessageCodeBlock`) are the caller's.
 */
export function CodeWrapToggle() {
  const messages = useMessages();

  return (
    <CodeBlockWrapToggle title={messages.wrapLines} aria-label={messages.wrapLines}>
      <WrapText className="size-3.5" aria-hidden />
    </CodeBlockWrapToggle>
  );
}
