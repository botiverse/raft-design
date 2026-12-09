import { useCallback, useMemo, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

/**
 * For a menu opened from the bar (speed, the time's menu): when it was opened with the mouse or a
 * tap, closing it gives focus back to where it was before (the composer, with its caret), not to
 * the menu's trigger, which never had it. Opened from the keyboard, focus returns to the trigger
 * as usual. When an item has moved focus itself (Comment at 0:42.567 focuses the composer), it
 * stays there. Spread `triggerProps` on the `DropdownMenuTrigger`, pass `finalFocus` to its
 * `DropdownMenuContent`.
 */
export function useVideoControlsMenuFocus() {
  const previous = useRef<HTMLElement | null>(null);
  const ownerDocument = useRef<Document | null>(null);

  const onPointerDown = useCallback((event: PointerEvent<HTMLElement>) => {
    const document = event.currentTarget.ownerDocument;
    const active = document.activeElement as HTMLElement | null;
    ownerDocument.current = document;
    previous.current = active && active !== document.body ? active : null;
  }, []);

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    ownerDocument.current = event.currentTarget.ownerDocument;
    previous.current = null;
  }, []);

  const finalFocus = useCallback(() => {
    const element = previous.current;
    previous.current = null;
    const active = ownerDocument.current?.activeElement;
    const movedByItem =
      active && active !== ownerDocument.current?.body && !active.closest("[role='menu']");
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
