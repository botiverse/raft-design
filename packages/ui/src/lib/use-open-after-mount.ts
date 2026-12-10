import { useCallback, useLayoutEffect, useState } from "react";

type OpenProps<Details extends { isCanceled: boolean }> = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails: Details) => void;
};

/**
 * The open props for a Base UI Dialog or Drawer root, so that one mounted
 * already open plays its enter. Base UI plays it only when `open` turns true
 * after the root mounted (its `animateInitialOpen` isn't exposed): a root that
 * mounts open shows at once, with no slide-in and no scrim fade, and a drawer
 * with snap points at Full until its snap point applies (#proj-frontend:#121).
 * So the root mounts closed and opens in a layout effect: one commit later,
 * before the first paint, as one opened after it mounted.
 */
export function useOpenAfterMount<Details extends { isCanceled: boolean }>({
  open,
  defaultOpen,
  onOpenChange,
}: OpenProps<Details>): OpenProps<Details> {
  const [held, setHeld] = useState(() => (open ?? defaultOpen) === true);
  // `defaultOpen` can't reach Base UI, which would open at mount, so a root
  // mounted with it keeps its open state here and passes it as `open`, until
  // the caller passes an `open` of its own.
  const [ownsOpen] = useState(() => open === undefined && defaultOpen === true);
  const [ownOpen, setOwnOpen] = useState(true);
  const handleOpenChange = useCallback(
    (nextOpen: boolean, eventDetails: Details) => {
      onOpenChange?.(nextOpen, eventDetails);
      if (!eventDetails.isCanceled) setOwnOpen(nextOpen);
    },
    [onOpenChange],
  );

  // oxlint-disable-next-line react/set-state-in-effect -- the second commit is the point: it turns `open` true after mount
  useLayoutEffect(() => setHeld(false), []);

  if (ownsOpen && open === undefined) {
    return { open: !held && ownOpen, defaultOpen: undefined, onOpenChange: handleOpenChange };
  }
  return { open: held ? false : open, defaultOpen, onOpenChange };
}
