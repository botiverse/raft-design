import "./dialog.test.css";
import { afterAll, afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { Button } from "../button/index";
import { TextLink } from "../text-link/index";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogFooterNote,
  DialogHeader,
  DialogTitle,
} from "./dialog";
import { DialogCommit, DialogSheetContent } from "./dialog-sheet";
import { helperText } from "../../lib/helper-text";

// The dialog footer (dialog.md#the-footer): one row at the end, Cancel then
// the commit button, with a note or a link at the start, on a phone as on a
// desktop (stdrc, 2026-10-22). The start item goes above the buttons when
// both don't fit on the line. Only when the buttons themselves don't fit on
// one line do they stack full width, the commit button on top and Cancel
// under it; the note or the link stays first. The note is never cut: one line
// on a desktop, and on a phone it may wrap to 2 lines. The buttons never
// leave the footer's padding. Real layout only: jsdom has no boxes.

const it = test.skipIf(typeof window === "undefined");

async function context() {
  return import("vite-plus/test/browser/context");
}

async function viewport(width: number, touch = false) {
  const { cdp, page } = await context();
  await page.viewport(width, 800);
  // Turning touch emulation off leaves no fine pointer, so the touch case
  // runs last and afterAll resets it.
  if (touch) {
    await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
    await cdp().send("Emulation.setEmulatedMedia", {
      features: [{ name: "pointer", value: "coarse" }],
    });
    expect(matchMedia("(pointer: coarse)").matches).toBe(true);
  }
  await new Promise((resolve) => requestAnimationFrame(resolve));
}

afterEach(cleanup);
afterAll(async () => {
  const { cdp, page } = await context();
  await page.viewport(1280, 720);
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});

// A short note.
const NOTE = "Billed $8 per member monthly.";
// The longest note the rule allows, 40 characters: beside the buttons in a
// 640px (lg) dialog.
const NOTE_40 = "You'll be billed $8 for each new member.";
// One line on a phone.
const MEDIUM_NOTE = "You'll be billed $8 per member each month.";
// Too long to sit beside the buttons on a desktop; wraps to 2 lines on a phone.
const LONG_NOTE = "You'll be billed $8 per member each month, starting today.";
// Too long to sit beside the buttons in a desktop dialog with its 16px padding.
const DESKTOP_LONG_NOTE =
  "You'll be billed $8 per member each month, starting today, for every seat you add.";
// Too long to sit beside Cancel in a 358px dialog on a phone.
const LONG_COMMIT = "Add Members and Send Invites";
const FOOTNOTE_LINE = 18;
/** The dialog's inline padding: 20px, and the 16px page inset with a mouse on a desktop (stdrc, 2026-11-05). */
const margin = () => (matchMedia("(width >= 48rem) and (pointer: fine)").matches ? 16 : 20);

/** Whether Cancel draws a frame: an ink border and the card fill (Button, `in-data-stacked:`). */
function framed(button: HTMLElement) {
  // The footer stacks after its first layout, so the colours are mid-transition.
  for (const animation of button.getAnimations()) animation.finish();
  const style = getComputedStyle(button);
  return !/^(transparent|rgba\(0, 0, 0, 0\)|oklab\(0 0 0 \/ 0\))$/.test(style.borderTopColor);
}

function renderDialog(
  start: "note" | "link" | "none",
  {
    note = NOTE,
    size = "lg",
    label = "Add Members",
    wrapCommit = false,
    close = false,
  }: {
    note?: string;
    size?: "lg" | "wide";
    label?: string;
    wrapCommit?: boolean;
    close?: boolean;
  } = {},
) {
  const commit = (
    <Button variant="primary" size="lg">
      {label}
    </Button>
  );
  render(
    <ThemeProvider>
      <Dialog open>
        <DialogContent size={size}>
          <DialogHeader>
            <DialogTitle>Add 3 Members?</DialogTitle>
            {close ? <DialogClose /> : null}
          </DialogHeader>
          <DialogBody>
            <input aria-label="Before" />
          </DialogBody>
          <DialogFooter data-testid="footer">
            {start === "note" ? (
              <DialogFooterNote>
                {helperText(note, { why: "audience", about: "billing" })}
              </DialogFooterNote>
            ) : null}
            {start === "link" ? <TextLink>Learn About Pricing</TextLink> : null}
            <DialogClose render={<Button variant="ghost" size="lg" />}>Cancel</DialogClose>
            {wrapCommit ? <span>{commit}</span> : commit}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ThemeProvider>,
  );
  const box = (element: Element) => element.getBoundingClientRect();
  const footer = box(screen.getByTestId("footer"));
  return {
    box,
    inner: { left: footer.left + margin(), right: footer.right - margin() },
    cancel: box(screen.getByRole("button", { name: "Cancel" })),
    commit: box(screen.getByRole("button", { name: label })),
  };
}

type Box = { left: number; right: number };

/** Both buttons on one line at the end, at their own width. */
function expectRow(cancel: DOMRect, commit: DOMRect, inner: Box) {
  expect(cancel.top).toBeCloseTo(commit.top, 0);
  expect(cancel.right).toBeLessThanOrEqual(commit.left);
  expect(commit.right).toBeCloseTo(inner.right, 0);
  expect(cancel.left).toBeGreaterThan(inner.left + 40);
}

/** The commit button on top, Cancel under it, both full width. */
function expectStack(cancel: DOMRect, commit: DOMRect, inner: Box) {
  expect(commit.bottom).toBeLessThanOrEqual(cancel.top);
  for (const button of [commit, cancel]) {
    expect(button.left).toBeCloseTo(inner.left, 0);
    expect(button.right).toBeCloseTo(inner.right, 0);
  }
}

function expectInside(boxes: Box[], inner: Box) {
  for (const box of boxes) {
    expect(box.left).toBeGreaterThanOrEqual(inner.left - 0.5);
    expect(box.right).toBeLessThanOrEqual(inner.right + 0.5);
  }
}

/** The note is one line, starts at the margin and is not cut. */
function expectWholeNote(note: HTMLElement, inner: Box, lines = 1) {
  const box = note.getBoundingClientRect();
  expect(box.height).toBeCloseTo(FOOTNOTE_LINE * lines, 0);
  expect(box.left).toBeCloseTo(inner.left, 0);
  expect(box.right).toBeLessThanOrEqual(inner.right + 0.5);
  expect(note.scrollWidth).toBeLessThanOrEqual(note.clientWidth);
  expect(getComputedStyle(note).textOverflow).not.toBe("ellipsis");
  expect(getComputedStyle(note).textAlign).toMatch(/^(start|left)$/);
}

function focusName() {
  const active = document.activeElement;
  return active?.getAttribute("aria-label") ?? active?.textContent ?? "";
}

/**
 * Focuses the body's field once the dialog has placed its initial focus. Base
 * UI places it a frame after the dialog opens, on the first control; a field
 * focused before that loses focus to it mid-test on a slow host.
 */
async function focusBefore() {
  await waitFor(() =>
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true),
  );
  screen.getByRole("textbox", { name: "Before" }).focus();
}

/**
 * One Tab (Shift+Tab going back). A Tab past the last control lands on Base
 * UI's focus guard, which moves focus to the first control a frame later:
 * wait for that, or a slow host reads the guard.
 */
async function tab(backward = false) {
  const { userEvent } = await context();
  await userEvent.tab({ shift: backward });
  await waitFor(() =>
    expect(
      document.activeElement?.hasAttribute("data-base-ui-focus-guard"),
      "focus stayed on a focus guard",
    ).toBe(false),
  );
}

/**
 * Tabs twice around the dialog's focus loop, forward or backward, from where
 * focus is, and checks that each control comes once a loop in markup order
 * (reversed going back) and that the trap wraps.
 */
async function expectFocusLoop(controls: string[], backward = false) {
  const order = backward ? [...controls].reverse() : controls;
  // One step first, so the loop starts from where the keyboard's focus is.
  await tab(backward);
  const from = order.indexOf(focusName());
  expect(from).toBeGreaterThanOrEqual(0);
  const seen: string[] = [];
  for (let i = 0; i < order.length * 2; i += 1) {
    await tab(backward);
    seen.push(focusName());
  }
  expect(seen).toEqual(seen.map((_, i) => order[(from + 1 + i) % order.length]));
}

async function tabOrder(count: number) {
  await focusBefore();
  const names: string[] = [];
  for (let i = 0; i < count; i += 1) {
    await tab();
    names.push(document.activeElement?.textContent ?? "");
  }
  return names;
}

it("on a desktop: one row at the end, Cancel then commit, the note at the start on one line", async () => {
  await viewport(1280);
  const { box, inner, cancel, commit } = renderDialog("note");
  const note = screen.getByText(NOTE);

  expect(cancel.top).toBeCloseTo(commit.top, 0);
  expect(cancel.right).toBeLessThanOrEqual(commit.left);
  expect(commit.right).toBeCloseTo(inner.right, 0);
  expectWholeNote(note, inner);
  expect(box(note).top).toBeGreaterThanOrEqual(cancel.top);
  expect(box(note).right).toBeLessThanOrEqual(cancel.left);
});

it("on a desktop: a 40-character note sits beside the buttons, both inside the padding", async () => {
  await viewport(1280);
  const { inner, cancel, commit } = renderDialog("note", { note: NOTE_40 });

  const note = screen.getByText(NOTE_40);
  expectWholeNote(note, inner);
  expect(note.getBoundingClientRect().top).toBeGreaterThanOrEqual(cancel.top);
  expect(note.getBoundingClientRect().right).toBeLessThanOrEqual(cancel.left);
  expectInside([cancel, commit], inner);
  expect(cancel.top).toBeCloseTo(commit.top, 0);
  expect(commit.right).toBeCloseTo(inner.right, 0);
});

it("on a desktop: a note too long to sit beside the buttons goes above them, whole", async () => {
  await viewport(1280);
  const { box, inner, cancel, commit } = renderDialog("note", { note: DESKTOP_LONG_NOTE });
  const note = screen.getByText(DESKTOP_LONG_NOTE);

  expectWholeNote(note, inner);
  expect(box(note).bottom).toBeLessThanOrEqual(cancel.top);
  expectInside([cancel, commit], inner);
  expect(cancel.top).toBeCloseTo(commit.top, 0);
  expect(commit.right).toBeCloseTo(inner.right, 0);
});

it("on a desktop: a link sits at the start, the buttons stay at the end", async () => {
  await viewport(1280);
  const { box, inner, cancel, commit } = renderDialog("link");
  const link = box(screen.getByRole("button", { name: "Learn About Pricing" }));

  expect(link.left).toBeCloseTo(inner.left, 0);
  expect(link.right).toBeLessThan(cancel.left);
  expect(commit.right).toBeCloseTo(inner.right, 0);
  expect(await tabOrder(3)).toEqual(["Learn About Pricing", "Cancel", "Add Members"]);
});

it("on a phone: two short buttons stay one row at the end, as on a desktop", async () => {
  await viewport(390);
  const { inner, cancel, commit } = renderDialog("none");

  expect(screen.getByTestId("footer").hasAttribute("data-stacked")).toBe(false);
  expectRow(cancel, commit, inner);
});

it("on a phone: a commit label too long for the row stacks, the commit button on top", async () => {
  await viewport(390);
  const { inner, cancel, commit } = renderDialog("none", { label: LONG_COMMIT });

  expectStack(cancel, commit, inner);
  // The markup stays Cancel then commit, and so does Tab: in the stack focus
  // goes up from Cancel to the commit button. No `reading-flow`.
  const footer = screen.getByTestId("footer");
  expect([...footer.children].map((child) => child.textContent)).toEqual(["Cancel", LONG_COMMIT]);
  expect(getComputedStyle(footer).flexDirection).toBe("column-reverse");
  expect(getComputedStyle(footer).getPropertyValue("reading-flow") || "normal").toBe("normal");
  expect(await tabOrder(2)).toEqual(["Cancel", LONG_COMMIT]);
});

it("on a phone: a ghost Cancel takes a frame in the stack and stays frameless in the row", async () => {
  // Stacked full width, a frameless button reads as a line of text: each
  // button in a stack needs its own box (stdrc, 2026-10-22).
  await viewport(390);
  renderDialog("none", { label: LONG_COMMIT });
  expect(screen.getByTestId("footer").hasAttribute("data-stacked")).toBe(true);
  expect(framed(screen.getByRole("button", { name: "Cancel" }))).toBe(true);
  cleanup();

  renderDialog("none");
  expect(screen.getByTestId("footer").hasAttribute("data-stacked")).toBe(false);
  expect(framed(screen.getByRole("button", { name: "Cancel" }))).toBe(false);
});

it("on a phone: a stacked Cancel is framed in the first frame, with no fade from ghost", async () => {
  // The footer measures after its buttons were styled as a row. Buttons have
  // no transition (hover and press change at once, motion.md), so the first
  // frame is the stack and nothing fades in as the dialog opens.
  await viewport(390);
  renderDialog("none", { label: LONG_COMMIT });
  const cancel = screen.getByRole("button", { name: "Cancel" });
  expect(screen.getByTestId("footer").hasAttribute("data-stacked")).toBe(true);
  expect(cancel.getAnimations()).toEqual([]);
  expect(framed(cancel)).toBe(true);
  const durations = getComputedStyle(cancel).transitionDuration.split(",");
  expect(durations.every((duration) => Number.parseFloat(duration) === 0)).toBe(true);
});

it("stacked, with an ×: Tab and Shift+Tab reach every control once a loop, and wrap", async () => {
  await viewport(390);
  renderDialog("none", { label: LONG_COMMIT, close: true });
  expect(screen.getByTestId("footer").hasAttribute("data-stacked")).toBe(true);
  const controls = ["Close", "Before", "Cancel", LONG_COMMIT];

  await focusBefore();
  await expectFocusLoop(controls);
  await focusBefore();
  await expectFocusLoop(controls, true);
});

it("a footer that lays itself out with className keeps its row while it fits", async () => {
  // The server setup step's footer: two links at the start, Next at the end.
  await viewport(320);
  render(
    <ThemeProvider>
      <Dialog open>
        <DialogContent className="max-w-[720px]">
          <DialogHeader>
            <DialogTitle>Start your computer</DialogTitle>
          </DialogHeader>
          <DialogFooter data-testid="footer" className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-footnote">
              <TextLink>Switch Server</TextLink>
              <TextLink>Server Settings</TextLink>
            </div>
            <Button variant="accent" size="lg">
              Next
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ThemeProvider>,
  );
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(screen.getByTestId("footer").hasAttribute("data-stacked")).toBe(false);
  const next = screen.getByRole("button", { name: "Next" }).getBoundingClientRect();
  const link = screen.getByRole("button", { name: "Server Settings" }).getBoundingClientRect();
  expect(link.top).toBeLessThan(next.bottom);
  expect(next.left).toBeGreaterThan(link.right);
});

it("a label that may truncate shrinks before anything stacks", async () => {
  await viewport(320);
  render(
    <ThemeProvider>
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Welcome</DialogTitle>
          </DialogHeader>
          <DialogFooter
            data-testid="footer"
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center"
          >
            <span className="min-w-0 truncate">
              Don&apos;t remind me again, ever, on any device
            </span>
            <Button variant="primary" size="lg">
              Get Started
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ThemeProvider>,
  );
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const footer = screen.getByTestId("footer");
  expect(footer.hasAttribute("data-stacked")).toBe(false);
  expect(getComputedStyle(footer).alignItems).toBe("center");
});

it("on a phone: the stack goes back to one row when the footer is wide enough again", async () => {
  await viewport(390);
  renderDialog("none", { label: LONG_COMMIT });
  expect(screen.getByTestId("footer").hasAttribute("data-stacked")).toBe(true);

  await viewport(1280);
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const footer = screen.getByTestId("footer");
  const box = footer.getBoundingClientRect();
  const inner = { left: box.left + margin(), right: box.right - margin() };
  expect(footer.hasAttribute("data-stacked")).toBe(false);
  expectRow(
    screen.getByRole("button", { name: "Cancel" }).getBoundingClientRect(),
    screen.getByRole("button", { name: LONG_COMMIT }).getBoundingClientRect(),
    inner,
  );
});

it("on a phone: a note that doesn't fit beside the buttons goes above them; they stay one row", async () => {
  await viewport(390);
  const { box, inner, cancel, commit } = renderDialog("note", { note: MEDIUM_NOTE });
  const note = screen.getByText(MEDIUM_NOTE);

  expectWholeNote(note, inner);
  expect(box(note).bottom).toBeLessThanOrEqual(cancel.top);
  expectRow(cancel, commit, inner);
});

it("on a phone: a note, then a long commit label stacked on top of Cancel", async () => {
  await viewport(390);
  const { box, inner, cancel, commit } = renderDialog("note", {
    note: MEDIUM_NOTE,
    label: LONG_COMMIT,
  });
  const note = screen.getByText(MEDIUM_NOTE);

  expectWholeNote(note, inner);
  expect(box(note).bottom).toBeLessThanOrEqual(commit.top);
  expectStack(cancel, commit, inner);
});

it("on a phone: a stacked button inside a wrapper (a tooltip trigger) still fills the width", async () => {
  await viewport(390);
  const { inner, cancel, commit } = renderDialog("link", { label: LONG_COMMIT, wrapCommit: true });

  expectStack(cancel, commit, inner);
});

it("on a phone: the link stays first and left-aligned above the row, and Tab follows what is seen", async () => {
  await viewport(390);
  const { box, inner, cancel, commit } = renderDialog("link");
  const link = box(screen.getByRole("button", { name: "Learn About Pricing" }));

  // At 390px the link and the buttons don't fit on one line: the link goes
  // above them, and the buttons stay one row at the end.
  expect(link.left).toBeCloseTo(inner.left, 0);
  expect(link.bottom).toBeLessThanOrEqual(cancel.top);
  expectRow(cancel, commit, inner);
  expect(await tabOrder(3)).toEqual(["Learn About Pricing", "Cancel", "Add Members"]);
});

it("on a phone: a longer note wraps to 2 lines, start-aligned and not cut", async () => {
  await viewport(390);
  const { box, inner, cancel, commit } = renderDialog("note", { note: LONG_NOTE });
  const note = screen.getByText(LONG_NOTE);

  expectWholeNote(note, inner, 2);
  expect(box(note).bottom).toBeLessThanOrEqual(cancel.top);
  expectRow(cancel, commit, inner);
});

function renderSheet(start: "note" | "link" | "anchor") {
  render(
    <ThemeProvider>
      <Dialog open>
        <DialogSheetContent size="lg">
          <DialogHeader>
            <DialogClose />
            <DialogTitle>Add 3 Members</DialogTitle>
          </DialogHeader>
          <DialogBody data-testid="body">
            <input aria-label="Before" />
          </DialogBody>
          <DialogFooter data-testid="footer">
            {start === "note" ? (
              <DialogFooterNote>
                {helperText(NOTE_40, { why: "recovery", about: "billing" })}
              </DialogFooterNote>
            ) : null}
            {start === "link" ? <TextLink>Learn About Pricing</TextLink> : null}
            {start === "anchor" ? (
              <TextLink render={<a href="#pricing" />}>Learn About Pricing</TextLink>
            ) : null}
            <DialogClose render={<Button variant="ghost" size="lg" />}>Cancel</DialogClose>
            <DialogCommit variant="primary">Add Members</DialogCommit>
          </DialogFooter>
        </DialogSheetContent>
      </Dialog>
    </ThemeProvider>,
  );
}

/** In a sheet the footer is hidden; the start item ends the body, from its start edge. */
function expectAtBodyEnd(item: HTMLElement) {
  const body = screen.getByTestId("body");
  const footer = screen.getByTestId("footer");
  expect(footer.hidden).toBe(true);
  expect(footer.getBoundingClientRect().height).toBe(0);
  expect(footer.hasAttribute("data-stacked")).toBe(false);
  expect(footer.querySelector("[data-stacked]")).toBeNull();
  expect(body.contains(item)).toBe(true);
  const input = screen.getByRole("textbox", { name: "Before" }).getBoundingClientRect();
  const box = item.getBoundingClientRect();
  expect(box.top).toBeGreaterThanOrEqual(input.bottom);
  const bodyBox = body.getBoundingClientRect();
  expect(box.left).toBeCloseTo(bodyBox.left + 16, 0);
  expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
}

it("in a phone sheet: the note moves to the end of the body and no footer shows", async () => {
  await viewport(375);
  renderSheet("note");
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const note = screen.getByText(NOTE_40);
  expectAtBodyEnd(note);
  // Still the note: muted footnote text, at most 2 lines.
  expect(note.getBoundingClientRect().height).toBeLessThanOrEqual(FOOTNOTE_LINE * 2 + 0.5);
  expect(getComputedStyle(note).fontSize).toBe("13px");
  // The commit button is in the head.
  expect(
    screen.getByRole("button", { name: "Add Members" }).closest("[data-slot=dialog-header]"),
  ).not.toBeNull();
});

// dialog.md, "The sheet": at the end of the body the link is the only thing a finger must hit, so
// it is a Button there, not a TextLink (text-link.md, Behavior).
// Revert to fail: dialog.tsx, `createPortal(sheetBodyEndItem(start), …)` back to `createPortal(start, …)`.
it("in a phone sheet: a leading link becomes a full-width outline button at the end of the body", async () => {
  await viewport(375);
  renderSheet("link");
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const link = screen.getByRole("button", { name: "Learn About Pricing" });
  expectAtBodyEnd(link);
  expect(link.getAttribute("data-slot")).toBe("button");
  // Full width, on the body's 16px margins.
  const body = screen.getByTestId("body").getBoundingClientRect();
  const box = link.getBoundingClientRect();
  expect(box.width).toBeCloseTo(body.width - 32, 0);
  // 32px to the eye, a 44px hit area (the overhanging ::after), as the head's commit button.
  expect(box.height).toBe(32);
  const hit = getComputedStyle(link, "::after");
  expect(box.height - 3 - parseFloat(hit.top) - parseFloat(hit.bottom)).toBe(44);
  // Outline: the ink border of `default`, the card fill, the foreground's bold label.
  const style = getComputedStyle(link);
  expect(parseFloat(style.borderTopWidth)).toBeGreaterThanOrEqual(1);
  expect(style.borderTopStyle).toBe("solid");
  expect(style.fontWeight).toBe("700");
  expect(style.textDecorationLine).toBe("none");
});

it("in a phone sheet: a link rendered as an anchor stays a link, drawn as the button", async () => {
  await viewport(375);
  renderSheet("anchor");
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const link = screen.getByText("Learn About Pricing").closest("a") as HTMLAnchorElement;
  expect(link.getAttribute("href")).toBe("#pricing");
  expect(link.getAttribute("data-slot")).toBe("button");
  expect(link.getBoundingClientRect().height).toBe(32);
  expectAtBodyEnd(link);
});

it("on a desktop the same link stays a TextLink in the footer", async () => {
  await viewport(1280);
  renderSheet("link");
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const link = screen.getByRole("button", { name: "Learn About Pricing" });
  expect(link.getAttribute("data-slot")).toBe("text-link");
  expect(screen.getByTestId("footer").contains(link)).toBe(true);
});

it("the same sheet on a desktop: the note stays in the footer beside the buttons", async () => {
  await viewport(1280);
  renderSheet("note");
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const note = screen.getByText(NOTE_40);
  const footer = screen.getByTestId("footer");
  expect(footer.hidden).toBe(false);
  expect(footer.contains(note)).toBe(true);
  const cancel = screen.getByRole("button", { name: "Cancel" }).getBoundingClientRect();
  expect(note.getBoundingClientRect().right).toBeLessThanOrEqual(cancel.left);
});

// Last: it turns on touch emulation, which afterAll turns off.
it("on a touch tablet: a 40-character note sits beside the buttons, both inside the padding", async () => {
  await viewport(820, true);
  const { inner, cancel, commit } = renderDialog("note", { note: NOTE_40 });

  const note = screen.getByText(NOTE_40);
  expectWholeNote(note, inner);
  expect(note.getBoundingClientRect().top).toBeGreaterThanOrEqual(cancel.top);
  expect(note.getBoundingClientRect().right).toBeLessThanOrEqual(cancel.left);
  expectInside([cancel, commit], inner);
  expect(cancel.top).toBeCloseTo(commit.top, 0);
  expect(commit.right).toBeCloseTo(inner.right, 0);
});
