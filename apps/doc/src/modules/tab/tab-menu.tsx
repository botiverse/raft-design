import { useCallback } from "react";
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSubmenu,
  ContextMenuSubmenuTrigger,
} from "@botiverse/raft-ui";
import { ArrowLeftRight, Maximize2, Minimize2, Pin, PinOff, RotateCcw, X } from "lucide-react";

/**
 * A tab's menu in the examples: what is done to the tab and its pane. What
 * the example's pane can't do (move, pin, reopen) stays in its place,
 * disabled, as an item the tab can't do does in the app. A page's own
 * actions would lead it, above a separator.
 */
export function TabMenuItems({
  value,
  pinned = false,
  maximized = false,
  onClose,
  onCloseOthers,
  onToggleMaximize,
}: {
  value?: string;
  pinned?: boolean;
  maximized?: boolean;
  onClose?: (value: string) => void;
  onCloseOthers?: (value: string) => void;
  onToggleMaximize?: () => void;
}) {
  const close = useCallback(() => {
    if (value) onClose?.(value);
  }, [value, onClose]);
  const closeOthers = useCallback(() => {
    if (value) onCloseOthers?.(value);
  }, [value, onCloseOthers]);
  return (
    <>
      <ContextMenuItem disabled>
        {pinned ? <PinOff /> : <Pin />}
        {pinned ? "Unpin tab" : "Pin tab"}
      </ContextMenuItem>
      <ContextMenuSubmenu>
        <ContextMenuSubmenuTrigger disabled>
          <ArrowLeftRight />
          Move to another pane
        </ContextMenuSubmenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem disabled>Move to the left pane</ContextMenuItem>
          <ContextMenuItem disabled>Move to the right pane</ContextMenuItem>
          <ContextMenuItem disabled>Split right</ContextMenuItem>
          <ContextMenuItem disabled>Split down</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenuSubmenu>
      <ContextMenuSeparator />
      <ContextMenuItem disabled={!onToggleMaximize} onClick={onToggleMaximize}>
        {maximized ? <Minimize2 /> : <Maximize2 />}
        {maximized ? "Restore" : "Maximize"}
        <ContextMenuShortcut>⌘↩</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuSeparator />
      {pinned ? null : (
        <ContextMenuItem disabled={!onClose} onClick={close}>
          <X />
          Close
          <ContextMenuShortcut>⌘W</ContextMenuShortcut>
        </ContextMenuItem>
      )}
      <ContextMenuItem disabled={!onCloseOthers} onClick={closeOthers}>
        Close others
      </ContextMenuItem>
      <ContextMenuItem disabled>Close pane</ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem disabled>
        <RotateCcw />
        Reopen closed tab
        <ContextMenuShortcut>⌘⇧T</ContextMenuShortcut>
      </ContextMenuItem>
    </>
  );
}
