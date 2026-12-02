// A drawer slides in however it was mounted (drawer.md, Behavior). Base UI plays a drawer's enter
// only when `open` turns true after its root mounted, so one mounted already open (a lazy or
// conditional mount, a fresh `key`, a literal `<Drawer open>`) showed at once: no slide-in, no
// scrim fade, and with snap points a first frame at Full before it dropped to its snap point
// (#proj-frontend:#121). The root now mounts closed and opens one commit later, before the first
// paint.
//
// Revert to fail: drawer.tsx, `useOpenAfterMount` (pass `open`, `defaultOpen` and `onOpenChange`
// straight to the root). The first commit then has no `data-starting-style` and the popup is on
// screen, and with snap points it is at Full: the slide-in, snap point and reduced motion tests
// fail, and so does the parent that closes it at once (the popup renders). The `defaultOpen`
// close tests guard what the hook does instead of Base UI, and pass either way.
import "../dialog/dialog.test.css";
import { afterAll, afterEach, expect, test, vi } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { useLayoutEffect, useState } from "react";
import type { ComponentProps } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "./index";
import { settleOverlay } from "../../lib/overlay-enter.test-settle";

const it = test.skipIf(typeof window === "undefined");

async function setViewport(width: number, height: number) {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(width, height);
}

async function emulateReducedMotion(on: boolean) {
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Emulation.setEmulatedMedia", {
    features: on ? [{ name: "prefers-reduced-motion", value: "reduce" }] : [],
  });
}

// The drawer slides in over 240ms.
const settle = (ms = 500) => settleOverlay(ms);

afterEach(cleanup);
afterAll(async () => {
  if (typeof window === "undefined") return;
  await emulateReducedMotion(false);
  await setViewport(414, 896);
});

const popup = () => document.querySelector<HTMLElement>('[data-slot="drawer-popup"]');
const overlay = () => document.querySelector<HTMLElement>('[data-slot="drawer-overlay"]');

/** The popup's top edge in every animation frame for `ms`, from the next frame on. */
async function framesFor(ms: number) {
  const tops: number[] = [];
  const end = performance.now() + ms;
  await new Promise<void>((resolve) => {
    const sample = () => {
      const element = popup();
      if (element) tops.push(element.getBoundingClientRect().top);
      if (performance.now() < end) requestAnimationFrame(sample);
      else resolve();
    };
    requestAnimationFrame(sample);
  });
  return tops;
}

function Sheet({ rows = 4, ...props }: ComponentProps<typeof Drawer> & { rows?: number }) {
  return (
    <ThemeProvider>
      <Drawer {...props}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Message</DrawerTitle>
            <DrawerClose />
          </DrawerHeader>
          <DrawerBody>
            {Array.from({ length: rows }, (_, index) => (
              <div key={index} className="flex h-13 shrink-0 items-center">
                Action {index + 1}
              </div>
            ))}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </ThemeProvider>
  );
}

const MOUNTED_OPEN = [
  ["open", { open: true }],
  ["defaultOpen", { defaultOpen: true }],
] as const;

it.each(MOUNTED_OPEN)(
  "a drawer mounted with %s starts under the window's edge and slides up to rest",
  async (_name, props) => {
    await setViewport(390, 844);
    render(<Sheet {...props} />);
    // What React committed before the first frame is what the first painted frame shows.
    const first = popup();
    expect(first, "the popup is rendered on mount").not.toBeNull();
    expect(first!.hasAttribute("data-starting-style"), "first commit: starting style").toBe(true);
    expect(overlay()!.hasAttribute("data-starting-style"), "the scrim fades in").toBe(true);
    expect(
      first!.getBoundingClientRect().top,
      "first frame: under the window's edge",
    ).toBeGreaterThanOrEqual(window.innerHeight);

    await settle();
    const rest = popup()!;
    expect(rest.hasAttribute("data-starting-style")).toBe(false);
    expect(rest.getBoundingClientRect().bottom).toBeCloseTo(window.innerHeight, 0);
    expect(rest.getBoundingClientRect().top).toBeLessThan(window.innerHeight - 200);
  },
);

const SNAP_POINTS = [0.4, 1];

async function expectSlidesToSnapPoint() {
  await setViewport(390, 844);
  render(<Sheet open snapPoints={SNAP_POINTS} rows={24} />);
  const first = popup()!.getBoundingClientRect().top;
  const tops = await framesFor(600);
  // Where it rests, once the slide has ended.
  await settle(0);
  const element = popup()!;
  const finalTop = element.getBoundingClientRect().top;
  const fullTop = window.innerHeight - element.offsetHeight;
  // The sheet is taller than its lower snap point, so Full and the snap point are apart.
  expect(finalTop - fullTop).toBeGreaterThan(200);
  expect(finalTop).toBeCloseTo(window.innerHeight * (1 - SNAP_POINTS[0]!), -1);
  expect(first, "first frame: under the window's edge").toBeGreaterThanOrEqual(window.innerHeight);
  // Never above the snap point it rests at: no frame at Full on the way.
  expect(Math.min(first, ...tops)).toBeGreaterThanOrEqual(finalTop - 1);
  return { tops, finalTop };
}

it("with snap points, a drawer mounted open never shows at Full: it slides up to its snap point", async () => {
  await expectSlidesToSnapPoint();
});

it("with reduced motion, it doesn't animate and still has no frame at Full", async () => {
  await emulateReducedMotion(true);
  try {
    const { tops, finalTop } = await expectSlidesToSnapPoint();
    // At rest within two frames: the slide takes 240ms with motion.
    expect(tops[2]).toBeCloseTo(finalTop, 0);
  } finally {
    await emulateReducedMotion(false);
  }
});

it("a parent that closes it in its first commit keeps it closed: it never opens", async () => {
  const onOpenChange = vi.fn();
  const onOpenChangeComplete = vi.fn();
  function ClosesAtOnce() {
    const [open, setOpen] = useState(true);
    // oxlint-disable-next-line react/set-state-in-effect -- a parent that closes it in the same commit
    useLayoutEffect(() => setOpen(false), []);
    return (
      <Sheet open={open} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />
    );
  }
  render(<ClosesAtOnce />);
  expect(popup()).toBeNull();
  await settle();
  expect(popup()).toBeNull();
  expect(onOpenChange).not.toHaveBeenCalled();
  expect(onOpenChangeComplete).not.toHaveBeenCalled();
});

it("mounted with defaultOpen, it still closes by itself, and a canceled close keeps it open", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  let cancel = true;
  const onOpenChange = vi.fn((_open: boolean, details: { cancel: () => void }) => {
    if (cancel) details.cancel();
  });
  render(<Sheet defaultOpen onOpenChange={onOpenChange} />);
  await settle();

  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  await settle();
  expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
  expect(popup(), "a canceled close").not.toBeNull();

  cancel = false;
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  await settle();
  expect(onOpenChange).toHaveBeenCalledTimes(2);
  expect(popup(), "closed").toBeNull();
});

it("mounted with defaultOpen, it follows an `open` passed later", async () => {
  const { rerender } = render(<Sheet defaultOpen />);
  await settle();
  expect(popup()).not.toBeNull();
  rerender(<Sheet defaultOpen open={false} />);
  await settle();
  expect(popup()).toBeNull();
});
