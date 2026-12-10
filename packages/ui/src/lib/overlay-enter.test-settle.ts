// For browser tests of overlays that slide in (Drawer, a Dialog's phone sheet). One mounted open
// plays its enter like one opened after mount (lib/use-open-after-mount), so a test that measures
// or drags it right after mounting waits for the enter to end, not for a fixed time: on a slow or
// busy host the slide can outlast it.

const POPUPS = '[data-slot="drawer-popup"], [data-slot="dialog-content"]';

/**
 * Waits `ms`, then until no overlay popup is still moving: none has `data-starting-style` and
 * none has a transition running (an enter or an exit). It polls with timers, not animation
 * frames, and throws when that hasn't happened within `timeout`: a page whose animation frames
 * don't run never starts the enter.
 */
export async function settleOverlay(ms: number, timeout = 3000) {
  await new Promise((resolve) => setTimeout(resolve, ms));
  const end = performance.now() + timeout;
  for (;;) {
    const moving = [...document.querySelectorAll<HTMLElement>(POPUPS)].some(
      (popup) =>
        popup.hasAttribute("data-starting-style") ||
        popup.getAnimations().some((animation) => animation.playState === "running"),
    );
    if (!moving) return;
    if (performance.now() > end) {
      throw new Error(`an overlay was still moving ${timeout}ms after the wait`);
    }
    await new Promise((resolve) => setTimeout(resolve, 16));
  }
}
