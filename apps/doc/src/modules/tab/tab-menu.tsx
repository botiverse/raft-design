import {
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSubmenu,
  ContextMenuSubmenuTrigger,
  ContextMenuContent,
} from "@botiverse/raft-ui";
import { useCallback } from "react";
import { ArrowLeftRight, Maximize2, Pin, RotateCcw, X } from "lucide-react";

/**
 * A tab's menu in the examples: what is done to the tab and its pane. An item
 * the tab can't do stays in its place, disabled. A page's own actions would
 * lead it, above a separator.
 */
export function TabMenuItems({
  value,
  onClose,
}: {
  value?: string;
  onClose?: (value: string) => void;
}) {
  const close = useCallback(() => {
    if (value) onClose?.(value);
  }, [value, onClose]);
  return (
    <>
      <ContextMenuItem>
        <Pin />
        Pin tab
      </ContextMenuItem>
      <ContextMenuSubmenu>
        <ContextMenuSubmenuTrigger>
          <ArrowLeftRight />
          Move to another pane
        </ContextMenuSubmenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Move to the left pane</ContextMenuItem>
          <ContextMenuItem disabled>Move to the right pane</ContextMenuItem>
          <ContextMenuItem>Split right</ContextMenuItem>
          <ContextMenuItem>Split down</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenuSubmenu>
      <ContextMenuSeparator />
      <ContextMenuItem>
        <Maximize2 />
        Maximize
        <ContextMenuShortcut>⌘↩</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem onClick={close}>
        <X />
        Close
        <ContextMenuShortcut>⌘W</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem>Close others</ContextMenuItem>
      <ContextMenuItem>Close pane</ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem>
        <RotateCcw />
        Reopen closed tab
        <ContextMenuShortcut>⌘⇧T</ContextMenuShortcut>
      </ContextMenuItem>
    </>
  );
}
