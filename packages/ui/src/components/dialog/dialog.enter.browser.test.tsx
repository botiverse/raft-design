// A dialog's phone sheet slides up however it was mounted (dialog.md, "The sheet"). Base UI plays
// a dialog's enter only when `open` turns true after its root mounted, so a Dialog mounted already
// open (a lazy or conditional mount, a fresh `key`, a literal `<Dialog open>`) showed its sheet at
// once, with no slide-up and no scrim fade. The root now mounts closed and opens one commit later,
// before the first paint, as Drawer does (drawer.enter.browser.test.tsx).
//
// Revert to fail: dialog.tsx, `useOpenAfterMount` (pass `open`, `defaultOpen` and `onOpenChange`
// straight to the root). The first commit then has no `data-starting-style` and the sheet is on
// screen: the slide-up tests fail. A centered dialog has no enter of its own (dialog.md, Behavior).
//
// Every modal root (Drawer, Dialog, AlertDialog, Lightbox) waits the same one commit, so surfaces
// mounted open together still open in their order (lib/overlay-depth). Revert it in
// alert-dialog.tsx alone and the confirm test fails: the drawer opens after the confirm and covers
// it.
import "./dialog.test.css";
import { afterAll, afterEach, expect, test } from "vite-plus/test";
import { cleanup, render } from "@testing-library/react";
import type { ComponentProps } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { AlertDialog, AlertDialogContent, AlertDialogTitle } from "../alert-dialog/alert-dialog";
import { Drawer, DrawerContent, DrawerTitle } from "../drawer/drawer";
import { Dialog, DialogBody, DialogClose, DialogHeader, DialogTitle } from "./dialog";
import { DialogSheetContent } from "./dialog-sheet";
import { settleOverlay } from "../../lib/overlay-enter.test-settle";

const it = test.skipIf(typeof window === "undefined");

async function setViewport(width: number, height: number) {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(width, height);
}

// The sheet slides up over 240ms.
const settle = (ms = 500) => settleOverlay(ms);

afterEach(cleanup);
afterAll(async () => {
  if (typeof window === "undefined") return;
  await setViewport(414, 896);
});

const sheet = () => document.querySelector<HTMLElement>("[data-slot=dialog-content]");
const scrim = () => document.querySelector<HTMLElement>("[data-slot=dialog-overlay]");

function CreateChannel(props: ComponentProps<typeof Dialog>) {
  return (
    <ThemeProvider>
      <Dialog {...props}>
        <DialogSheetContent>
          <DialogHeader>
            <DialogClose />
            <DialogTitle>Create channel</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <input aria-label="Name" />
            <input aria-label="Topic" />
          </DialogBody>
        </DialogSheetContent>
      </Dialog>
    </ThemeProvider>
  );
}

const MOUNTED_OPEN = [
  ["open", { open: true }],
  ["defaultOpen", { defaultOpen: true }],
] as const;

it.each(MOUNTED_OPEN)(
  "on a phone, a dialog mounted with %s starts under the window's edge and slides up",
  async (_name, props) => {
    await setViewport(390, 844);
    render(<CreateChannel {...props} />);
    // What React committed before the first frame is what the first painted frame shows.
    const first = sheet();
    expect(first, "the sheet is rendered on mount").not.toBeNull();
    expect(first!.hasAttribute("data-starting-style"), "first commit: starting style").toBe(true);
    expect(scrim()!.hasAttribute("data-starting-style"), "the scrim fades in").toBe(true);
    expect(
      first!.getBoundingClientRect().top,
      "first frame: under the window's edge",
    ).toBeGreaterThanOrEqual(window.innerHeight - 1);

    await settle();
    const rest = sheet()!;
    expect(rest.hasAttribute("data-starting-style")).toBe(false);
    expect(rest.getBoundingClientRect().bottom).toBeCloseTo(window.innerHeight, 0);
    expect(rest.getBoundingClientRect().top).toBeLessThan(window.innerHeight - 100);
  },
);

it("a confirm mounted open after a drawer, in the same commit, still opens over it", async () => {
  render(
    <ThemeProvider>
      <Drawer open swipeDirection="right">
        <DrawerContent>
          <DrawerTitle>Upgrade</DrawerTitle>
        </DrawerContent>
      </Drawer>
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Delete task?</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    </ThemeProvider>,
  );
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const confirmScrim = document.querySelector("[data-slot=alert-dialog-overlay]")!;
  const sheetScrim = document.querySelector("[data-slot=drawer-overlay]")!;
  const sheet = document.querySelector("[data-slot=drawer-popup]")!;
  expect(confirmScrim.hasAttribute("data-nested"), "the confirm's scrim is the nested one").toBe(
    true,
  );
  expect(sheetScrim.hasAttribute("data-nested"), "the drawer's scrim is the full one").toBe(false);
  // Portaled after the sheet, so drawn over it.
  expect(
    sheet.compareDocumentPosition(confirmScrim) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});
