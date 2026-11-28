import { useCallback, useMemo, useState } from "react";
import type { TabBarItem } from "@botiverse/raft-ui/wip";

/**
 * The open tabs of an example, the one in front, the tabs + opened, and
 * whether the pane is maximized. Closing a tab removes it, closing the front
 * tab brings the first one left to the front, and closing the last opens them
 * all again. The app keeps this state; the components only report what
 * happened.
 */
export function useExampleTabs(items: readonly TabBarItem[], initialFront: string) {
  const [open, setOpen] = useState(() => items.map((item) => item.value));
  const [added, setAdded] = useState<string[]>([]);
  const [front, setFront] = useState(initialFront);
  const [maximized, setMaximized] = useState(false);
  const close = useCallback(
    (value: string) => {
      const rest = [...open, ...added].filter((item) => item !== value);
      if (!rest.length) {
        setOpen(items.map((item) => item.value));
        setAdded([]);
        setFront(initialFront);
        return;
      }
      setOpen(open.filter((item) => item !== value));
      setAdded(added.filter((item) => item !== value));
      if (front === value) setFront(rest[0]!);
    },
    [items, initialFront, open, added, front],
  );
  const closeOthers = useCallback(
    (value: string) => {
      setOpen(open.filter((item) => item === value));
      setAdded(added.filter((item) => item === value));
      setFront(value);
    },
    [open, added],
  );
  const newTab = useCallback(() => {
    const value = `new-${open.length + added.length + 1}`;
    setAdded([...added, value]);
    setFront(value);
  }, [open, added]);
  const toggleMaximized = useCallback(() => setMaximized((current) => !current), []);
  const allTabs = useMemo(
    () => [
      ...items.filter((item) => open.includes(item.value)),
      ...added.map((value) => ({ value, label: "New tab", icon: null })),
    ],
    [items, open, added],
  );
  const isOpen = useCallback((value: string) => open.includes(value), [open]);
  return {
    allTabs,
    added,
    front,
    setFront,
    close,
    closeOthers,
    newTab,
    isOpen,
    maximized,
    toggleMaximized,
  };
}
