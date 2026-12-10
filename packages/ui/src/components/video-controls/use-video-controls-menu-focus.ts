import { useCallback, useMemo, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

/**
 * For a menu opened from the bar (speed, the time's menu): when it was opened with the mouse or a
 * tap, closing it gives focus back to where it was before (the composer, with its caret), not to
 * the menu's trigger, which never had it. Opened from the keyboard, focus returns to the trigger
 * as usual. When an item has moved focus itself (Comment at 0:42.567 focuses the composer), it
 * stays there. A second click on the trigger that closes the menu is a mouse close like any other:
 * focus goes back to where it was before the menu opened. Spread `triggerProps` on the `DropdownMenuTrigger`, pass `finalFocus` to its
 * `DropdownMenuContent`.
 */
export function useVideoControlsMenuFocus() {
  const previous = useRef<HTMLElement | null>(null);
  const ownerDocument = useRef<Document | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const onPointerDown = useCallback((event: PointerEvent<HTMLElement>) => {
    trigger.current = event.currentTarget;
    // This press closes the open menu: keep where focus was before it opened, not the menu that
    // has it now.
    if (event.currentTarget.getAttribute("aria-expanded") === "true") return;
    const document = event.currentTarget.ownerDocument;
    const active = document.activeElement as HTMLElement | null;
    ownerDocument.current = document;
    previous.current = active && active !== document.body ? active : null;
  }, []);

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    trigger.current = event.currentTarget;
    ownerDocument.current = event.currentTarget.ownerDocument;
    previous.current = null;
  }, []);

  const finalFocus = useCallback(() => {
    const element = previous.current;
    previous.current = null;
    const active = ownerDocument.current?.activeElement;
    const movedByItem =
      active &&
      active !== ownerDocument.current?.body &&
      active !== trigger.current &&
      !active.closest("[role='menu']");
    if (movedByItem) return false;
    if (element?.isConnected) {
      element.focus({ preventScroll: true });
      return false;
    }
    return true;
  }, []);

  return useMemo(
    () => ({ triggerProps: { onPointerDown, onKeyDown }, finalFocus }),
    [onPointerDown, onKeyDown, finalFocus],
  );
}
