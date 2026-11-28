import { useCallback, useMemo, useState } from "react";
import type { TabBarItem } from "@botiverse/raft-ui/wip";

/**
 * The open tabs of an example and the one in front: closing a tab removes
 * it, closing the front tab brings the first one left to the front, and
 * closing the last opens them all again. The app keeps this state; the
 * components only report what happened.
 */
export function useExampleTabs(items: readonly TabBarItem[], initialFront: string) {
  const [open, setOpen] = useState(() => items.map((item) => item.value));
  const [front, setFront] = useState(initialFront);
  const close = useCallback(
    (value: string) => {
      const rest = open.filter((item) => item !== value);
      if (!rest.length) {
        setOpen(items.map((item) => item.value));
        return;
      }
      setOpen(rest);
      if (front === value) setFront(rest[0]!);
    },
    [items, open, front],
  );
  const allTabs = useMemo(() => items.filter((item) => open.includes(item.value)), [items, open]);
  const isOpen = useCallback((value: string) => open.includes(value), [open]);
  return { allTabs, front, setFront, close, isOpen };
}
