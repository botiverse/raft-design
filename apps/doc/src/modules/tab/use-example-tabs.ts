import { useCallback, useState } from "react";

/**
 * The open tabs of an example (their values), the one in front, the tabs +
 * opened, and whether the pane is maximized. Closing a tab removes it, closing the front
 * tab brings the first one left to the front, and closing the last opens them
 * all again. The app keeps this state; the components only report what
 * happened.
 */
export function useExampleTabs(values: readonly string[], initialFront: string) {
  const [open, setOpen] = useState(() => [...values]);
  const [added, setAdded] = useState<string[]>([]);
  const [front, setFront] = useState(initialFront);
  const [maximized, setMaximized] = useState(false);
  const close = useCallback(
    (value: string) => {
      const rest = [...open, ...added].filter((item) => item !== value);
      if (!rest.length) {
        setOpen([...values]);
        setAdded([]);
        setFront(initialFront);
        return;
      }
      setOpen(open.filter((item) => item !== value));
      setAdded(added.filter((item) => item !== value));
      if (front === value) setFront(rest[0]!);
    },
    [values, initialFront, open, added, front],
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
  const isOpen = useCallback((value: string) => open.includes(value), [open]);
  return {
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
