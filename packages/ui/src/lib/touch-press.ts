import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { TAP_SLOP_PX } from "./tap-activation";

/**
 * Touch press: a row shows its press the moment a finger lands on it
 * (design/patterns/lists.md#rules), not when the browser gets round to
 * `:active`.
 *
 * Why: on a touch screen the browser sets `:active` only once it is sure the
 * touch is not a scroll. Chrome waits for its show-press gesture (about 100ms
 * on Android) or for the tap itself, and a quick tap lifts before then, so
 * the press fill flashes for a frame or never shows: a tap on a row in a sheet
 * reads as nothing happening until the sheet closes. A mouse is not delayed.
 *
 * So a row marks its own press: `pointerdown` from a finger or a pen sets it
 * at once, and it clears when
 *
 * - the finger moves more than `TOUCH_PRESS_SLOP_PX` (10px, the tap's slop,
 *   `tap-activation.ts`) from where it landed: that is a scroll or a drag
 *   (a sheet's swipe), not a tap, so the row must not stay lit;
 * - the finger lifts, a frame later: the click that lift makes comes as a
 *   task of its own, and a row that holds its press past the tap (`pressed`,
 *   set in that click) takes it over without a blink in between;
 * - the browser cancels the touch (it took the scroll).
 *
 * It listens on the document while a press lasts, so a sheet or a list that
 * captures the pointer to drag doesn't leave the row stuck pressed. A mouse is
 * left to `:active`, which it sets at once. Whether the press becomes a click
 * stays the browser's: this only draws it.
 */
export const TOUCH_PRESS_SLOP_PX = TAP_SLOP_PX;

const DISABLED = ':disabled, [aria-disabled="true"], [data-disabled]';

// Runs `run` on the next frame; returns its cancel. A test DOM without frames
// (jsdom) runs it on the next task.
function nextFrame(run: () => void): () => void {
  if (typeof requestAnimationFrame === "function") {
    const id = requestAnimationFrame(run);
    return () => cancelAnimationFrame(id);
  }
  const id = setTimeout(run, 0);
  return () => clearTimeout(id);
}

export function useTouchPress(enabled: boolean) {
  const [pressed, setPressed] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const cancelLiftRef = useRef<(() => void) | null>(null);

  const stopListening = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
  }, []);

  const release = useCallback(() => {
    cancelLiftRef.current?.();
    stopListening();
    setPressed(false);
  }, [stopListening]);

  // A row that unmounts mid-press (its sheet closed) stops listening.
  useEffect(
    () => () => {
      cancelLiftRef.current?.();
      stopRef.current?.();
    },
    [],
  );

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled || event.pointerType === "mouse" || !event.isPrimary) return;
      if (event.currentTarget.matches(DISABLED)) return;
      cancelLiftRef.current?.();
      stopListening();
      const { pointerId, clientX, clientY } = event;
      const doc = event.currentTarget.ownerDocument;
      const onMove = (move: PointerEvent) => {
        if (move.pointerId !== pointerId) return;
        if (Math.hypot(move.clientX - clientX, move.clientY - clientY) > TOUCH_PRESS_SLOP_PX) {
          release();
        }
      };
      const onLift = (up: PointerEvent) => {
        if (up.pointerId !== pointerId) return;
        stopListening();
        cancelLiftRef.current = nextFrame(() => setPressed(false));
      };
      const onCancel = (cancel: PointerEvent) => {
        if (cancel.pointerId === pointerId) release();
      };
      doc.addEventListener("pointermove", onMove, true);
      doc.addEventListener("pointerup", onLift, true);
      doc.addEventListener("pointercancel", onCancel, true);
      stopRef.current = () => {
        doc.removeEventListener("pointermove", onMove, true);
        doc.removeEventListener("pointerup", onLift, true);
        doc.removeEventListener("pointercancel", onCancel, true);
      };
      setPressed(true);
    },
    [enabled, release, stopListening],
  );

  return { pressed: enabled && pressed, onPointerDown };
}
