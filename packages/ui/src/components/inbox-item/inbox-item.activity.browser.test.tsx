import "./inbox-item.test.css";
import { afterAll, afterEach, beforeAll, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { SidebarItemCount } from "../sidebar/sidebar-item";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip";
import {
  InboxItem,
  InboxItemActions,
  InboxItemBody,
  InboxItemContent,
  InboxItemHeading,
  InboxItemHoverTarget,
  InboxItemLeading,
  InboxItemLine,
  InboxItemListGroup,
  InboxItemListHeading,
  InboxItemLocation,
  InboxItemMarks,
  InboxItemMetadata,
  InboxItemSender,
  InboxItemStatus,
  InboxItemStatusPixel,
  InboxItemStatusWord,
  InboxItemTimestamp,
  InboxItemTitle,
  InboxItemTrailing,
  InboxItemTrigger,
} from "./inbox-item";
import { statusWordsNeed } from "./inbox-item-status-room";

// The Activity row parts the Raft web app's Activity list needs: hover-revealed actions
// (hidden at rest with a mouse, shown on hover / focus / active, at rest on a
// touch screen), a leading avatar with the divider after it, the compact
// one-line row, and badges that take the pointer for their tooltips. Measured
// in a real browser; jsdom has no media queries, hover or layout.

const it = test.skipIf(typeof window === "undefined");

const LONG =
  "Bugen handed off the release checklist for the launch week review and wants your OK before Friday";

// Touch is emulated through CDP. Turning touch emulation off again leaves
// Chromium with `pointer: none` / `hover: none` for the rest of the file, not
// the mouse it started with, so the touch test runs last.
let touch = false;
async function setCoarsePointer(enabled: boolean) {
  if (enabled === touch) return;
  touch = enabled;
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled, maxTouchPoints: 1 });
}

let noTransitions: HTMLStyleElement | undefined;

beforeAll(async () => {
  if (typeof window === "undefined") return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(480, 800);
  noTransitions = document.createElement("style");
  noTransitions.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.append(noTransitions);
});

afterEach(async () => {
  cleanup();
  if (typeof window === "undefined") return;
  const { userEvent } = await import("vite-plus/test/browser/context");
  await userEvent.unhover(document.body);
  await setCoarsePointer(false);
});

afterAll(async () => {
  if (typeof window === "undefined") return;
  noTransitions?.remove();
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(414, 896);
});

function RevealRow({ active, density }: { active?: boolean; density?: "compact" }) {
  return (
    <div className="w-[440px]">
      <InboxItem data-testid="row" active={active} density={density} data-unread>
        <InboxItemTrigger aria-label="Open Martin needs your OK" />
        <InboxItemContent>
          <InboxItemHeading>
            <InboxItemTitle>Martin needs your OK</InboxItemTitle>
          </InboxItemHeading>
          <InboxItemBody>Can you check the rollout plan?</InboxItemBody>
        </InboxItemContent>
        <InboxItemTrailing data-testid="trailing">
          <InboxItemTimestamp data-testid="time">2m</InboxItemTimestamp>
          <InboxItemActions reveal="hover" data-testid="actions">
            <Button variant="outline" size="icon-md" aria-label="Mark as done">
              D
            </Button>
          </InboxItemActions>
          {density ? (
            <InboxItemMarks data-testid="marks">
              <span>3</span>
            </InboxItemMarks>
          ) : null}
        </InboxItemTrailing>
      </InboxItem>
    </div>
  );
}

const opacity = (el: Element) => getComputedStyle(el).opacity;
const pointerEvents = (el: Element) => getComputedStyle(el).pointerEvents;

it("hides hover-revealed actions at rest with a mouse and keeps them reachable by keyboard", async () => {
  expect(matchMedia("(pointer: fine) and (hover: hover)").matches).toBe(true);
  render(<RevealRow />);
  const actions = screen.getByTestId("actions");
  expect(opacity(actions)).toBe("0");
  expect(pointerEvents(actions)).toBe("none");
  expect(opacity(screen.getByTestId("time"))).toBe("1");
  expect(getComputedStyle(screen.getByTestId("trailing"), "::after").opacity).toBe("1");
  const done = screen.getByRole("button", { name: "Mark as done" });
  done.focus();
  expect(document.activeElement).toBe(done);
  expect(opacity(actions)).toBe("1");
  expect(pointerEvents(actions)).toBe("auto");
  expect(opacity(screen.getByTestId("time"))).toBe("0");
});

it("shows hover-revealed actions on hover and the timestamp steps aside", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<RevealRow />);
  await userEvent.hover(screen.getByTestId("row"));
  const actions = screen.getByTestId("actions");
  expect(opacity(actions)).toBe("1");
  expect(pointerEvents(actions)).toBe("auto");
  expect(opacity(screen.getByTestId("time"))).toBe("0");
  // The attention dot steps aside with the timestamp.
  expect(getComputedStyle(screen.getByTestId("trailing"), "::after").opacity).toBe("0");
  // The actions take the timestamp's place instead of widening the column.
  const time = screen.getByTestId("time").getBoundingClientRect();
  const box = actions.getBoundingClientRect();
  expect(Math.round(box.right)).toBe(Math.round(time.right));
});

it("shows hover-revealed actions on row focus and on the active row", async () => {
  const { rerender } = render(<RevealRow />);
  screen.getByRole("button", { name: "Open Martin needs your OK" }).focus();
  expect(opacity(screen.getByTestId("actions"))).toBe("1");
  (document.activeElement as HTMLElement).blur();
  expect(opacity(screen.getByTestId("actions"))).toBe("0");
  rerender(<RevealRow active />);
  expect(opacity(screen.getByTestId("actions"))).toBe("1");
});

it("leaves actions without reveal visible at rest", async () => {
  render(
    <InboxItem>
      <InboxItemTrigger aria-label="Open" />
      <InboxItemContent>
        <InboxItemTitle>Title</InboxItemTitle>
      </InboxItemContent>
      <InboxItemTrailing>
        <InboxItemActions data-testid="actions">
          <Button variant="outline" size="icon-md" aria-label="Mark as done">
            D
          </Button>
        </InboxItemActions>
      </InboxItemTrailing>
    </InboxItem>,
  );
  expect(opacity(screen.getByTestId("actions"))).toBe("1");
  expect(getComputedStyle(screen.getByTestId("actions")).position).toBe("static");
});

function ListRow() {
  return (
    <div className="flex w-[440px] flex-col gap-0.5">
      {[1, 2].map((n) => (
        <InboxItem key={n} density="compact" data-testid={`row-${n}`}>
          <InboxItemTrigger aria-label={`Open ${n}`} />
          <InboxItemLeading data-testid={`leading-${n}`}>
            <span className="block size-9 rounded-full bg-ink-10" />
          </InboxItemLeading>
          <InboxItemContent data-testid={`content-${n}`}>
            <InboxItemHeading>
              <InboxItemTitle data-testid={`title-${n}`}>{LONG}</InboxItemTitle>
            </InboxItemHeading>
            <InboxItemBody data-testid={`body-${n}`}>{LONG}</InboxItemBody>
          </InboxItemContent>
          <InboxItemTrailing>
            <InboxItemTimestamp>2m</InboxItemTimestamp>
            <InboxItemMarks>3</InboxItemMarks>
          </InboxItemTrailing>
        </InboxItem>
      ))}
    </div>
  );
}

it("draws no divider; the leading visual and text keep their places inside the inset shape", async () => {
  render(<ListRow />);
  const row = screen.getByTestId("row-2");
  const rowLeft = row.getBoundingClientRect().left;
  const shape = getComputedStyle(row, "::before");
  expect(shape.borderTopWidth).toBe("0px");
  expect([shape.top, shape.right, shape.bottom, shape.left]).toEqual(["0px", "8px", "0px", "8px"]);
  // The list spaces the rows 2px apart; the shape is as tall as the row.
  expect(
    row.getBoundingClientRect().top - screen.getByTestId("row-1").getBoundingClientRect().bottom,
  ).toBe(2);
  const leading = screen.getByTestId("leading-2").getBoundingClientRect();
  // The content is padded from the shape: 8px inset + 12px inside it.
  expect(leading.left - rowLeft).toBe(20);
  // The leading slot is the avatar column (35px), then the 12px gap.
  expect(leading.width).toBe(35);
  expect(screen.getByTestId("content-2").getBoundingClientRect().left - rowLeft).toBe(67);
});

it("sets a compact row on one line each for the title and the excerpt", async () => {
  render(<ListRow />);
  const title = screen.getByTestId("title-1");
  expect(title.getBoundingClientRect().height).toBe(20);
  expect(getComputedStyle(title).paddingLeft).toBe("0px");
  expect(screen.getByTestId("body-1").getBoundingClientRect().height).toBe(20);
  // Two 20px lines and the list row's 8px inset above and below
  // (`list-row-inset`, the same with every pointer).
  expect(screen.getByTestId("row-1").getBoundingClientRect().height).toBe(56);
});

let opened = 0;
function handleOpen() {
  opened++;
}

it("lets a badge in the content take the pointer for its tooltip, and a click on it opens the item", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  opened = 0;
  render(
    <InboxItem>
      <InboxItemTrigger aria-label="Open" onClick={handleOpen} />
      <InboxItemContent>
        <InboxItemTitle>Title</InboxItemTitle>
        <InboxItemMetadata>
          <Tooltip>
            <TooltipTrigger
              render={<InboxItemHoverTarget render={<Badge variant="primary" />} />}
              data-testid="badge"
            >
              Mention
            </TooltipTrigger>
            <TooltipContent>Someone mentioned you</TooltipContent>
          </Tooltip>
          <Badge data-testid="plain">Plain</Badge>
        </InboxItemMetadata>
      </InboxItemContent>
    </InboxItem>,
  );
  const badge = screen.getByTestId("badge");
  const at = (el: Element) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  };
  expect(badge.contains(at(badge))).toBe(true);
  // A badge without it still lets the pointer through to the trigger.
  expect(at(screen.getByTestId("plain"))?.getAttribute("data-slot")).toBe("inbox-item-open");
  await userEvent.hover(badge);
  expect(await screen.findByText("Someone mentioned you")).toBeTruthy();
  await userEvent.click(badge);
  expect(opened).toBe(1);
});

// The compact row without a trailing column: the time in the heading, the marks
// on the excerpt's line, a ghost Done centred on the row.
function FullWidthRow({ older, active }: { older?: boolean; active?: boolean }) {
  return (
    <div className="w-[440px]">
      <InboxItem density="compact" data-testid="row" active={active}>
        <InboxItemTrigger aria-label="Open" onClick={handleOpen} />
        <InboxItemLeading>
          <span className="block size-9 rounded-full bg-ink-10" />
        </InboxItemLeading>
        <InboxItemContent data-testid="content">
          <InboxItemHeading data-testid="heading">
            <InboxItemTitle data-testid="title">{LONG}</InboxItemTitle>
            <Tooltip>
              <TooltipTrigger
                render={
                  <InboxItemTimestamp reveal={older ? "hover" : undefined} data-testid="time" />
                }
              >
                2m
              </TooltipTrigger>
              <TooltipContent>The whole time</TooltipContent>
            </Tooltip>
          </InboxItemHeading>
          <InboxItemLine data-testid="line">
            <InboxItemBody data-testid="body">{LONG}</InboxItemBody>
            <InboxItemMarks data-testid="marks">
              <span>3</span>
            </InboxItemMarks>
          </InboxItemLine>
          <InboxItemActions reveal="hover" data-testid="actions">
            <Button variant="ghost" size="icon-md" aria-label="Mark as done" data-testid="done">
              D
            </Button>
          </InboxItemActions>
        </InboxItemContent>
      </InboxItem>
    </div>
  );
}

const rect = (id: string) => screen.getByTestId(id).getBoundingClientRect();
const display = (id: string) => getComputedStyle(screen.getByTestId(id)).display;

it("runs both lines of a compact row with no trailing column to the row's inner padding", async () => {
  render(<FullWidthRow />);
  const rowRight = rect("row").right;
  // 8px to the shape + 12px inside it; no empty column or its gap in between.
  expect(rowRight - rect("content").right).toBe(20);
  expect(rowRight - rect("time").right).toBeCloseTo(20, 1);
  expect(rowRight - rect("marks").right).toBeCloseTo(20, 1);
  // On the title's baseline, with the line held at its height. How far the time's
  // box then sits from the line's top depends on the two fonts' metrics, so its
  // place can't be exact: its middle is held to the line instead.
  expect(getComputedStyle(screen.getByTestId("heading")).alignItems).toBe("baseline");
  expect(rect("heading").height).toBe(20);
  const timeMiddle = (rect("time").top + rect("time").bottom) / 2;
  expect(timeMiddle).toBeGreaterThan(rect("heading").top);
  expect(timeMiddle).toBeLessThan(rect("heading").bottom);
  expect(rect("marks").top).toBeGreaterThanOrEqual(rect("line").top);
  expect(rect("marks").bottom).toBeLessThanOrEqual(rect("line").bottom);
  expect(rect("heading").bottom).toBeLessThanOrEqual(rect("line").top);
  expect(rect("title").right).toBeLessThanOrEqual(rect("time").left);
  // The excerpt's first line ends short of the marks. On a phone it takes up
  // to two lines (inbox-item.narrow.browser.test.tsx), its second running the
  // full width, so its first line is read, not its box, once the line has
  // measured its marks (a ResizeObserver, before the first paint).
  await frames();
  expect(firstLineRight("body")).toBeLessThanOrEqual(rect("marks").left);
});

/** How far right the letters of an element's first line run (a space a line wraps at hangs past it). */
function firstLineRight(id: string) {
  const walker = document.createTreeWalker(screen.getByTestId(id), NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const letters: DOMRect[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i += 1) {
      if (/\s/.test(text[i]!)) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width > 0) letters.push(r);
    }
  }
  const top = Math.min(...letters.map((r) => r.top));
  return Math.max(...letters.filter((r) => r.top < top + 10).map((r) => r.right));
}

it("lets an empty InboxItemMarks give the excerpt the whole line", async () => {
  render(
    <div className="w-[440px]">
      <InboxItem density="compact">
        <InboxItemContent>
          <InboxItemLine data-testid="line">
            <InboxItemBody data-testid="body">{LONG}</InboxItemBody>
            <InboxItemMarks data-testid="marks" />
          </InboxItemLine>
        </InboxItemContent>
      </InboxItem>
    </div>,
  );
  expect(display("marks")).toBe("none");
  expect(rect("body").right).toBe(rect("line").right);
});

// A thread's place before its excerpt, "#launch-week ·", in the excerpt's line.
// A product may draw an unread row's message in foreground: the row here does
// it with a class, and the place keeps its own hint. On a phone the excerpt
// takes up to two 20px lines (inbox-item.narrow.browser.test.tsx): LONG takes
// both.
function LocationRow({ unread, channel = "launch-week" }: { unread?: boolean; channel?: string }) {
  return (
    <div className="w-[440px]">
      <InboxItem density="compact" data-unread={unread || undefined}>
        <InboxItemContent>
          <InboxItemLine data-testid="line">
            <InboxItemBody data-testid="body" className={unread ? "text-foreground" : undefined}>
              <InboxItemLocation data-testid="location">
                #{channel} ·<span data-testid="location-baseline" className="inline-block" />
              </InboxItemLocation>
              <InboxItemSender>Mira: </InboxItemSender>
              <span data-testid="text-baseline" className="inline-block" />
              {LONG}
            </InboxItemBody>
            <InboxItemMarks>
              <span>3</span>
            </InboxItemMarks>
          </InboxItemLine>
        </InboxItemContent>
      </InboxItem>
      <span data-testid="hint" className="text-foreground-hint" />
      <span data-testid="foreground" className="text-foreground" />
    </div>
  );
}

const color = (id: string) => getComputedStyle(screen.getByTestId(id)).color;

it("draws a thread's place in hint on the excerpt's baseline, and keeps it hint in an unread row", async () => {
  render(<LocationRow />);
  expect(color("location")).toBe(color("hint"));
  expect(color("body")).not.toBe(color("hint"));
  // An empty inline-block sits on its line's baseline: the place's text and
  // the message's share one, and the line keeps its two 20px lines.
  expect(rect("location-baseline").top).toBe(rect("text-baseline").top);
  expect(rect("body").height).toBe(40);
  expect(rect("line").height).toBe(40);
  cleanup();

  render(<LocationRow unread />);
  expect(color("body")).toBe(color("foreground"));
  expect(color("location")).toBe(color("hint"));
});

it("keeps the place whole: it doesn't cut on its own, the message follows it, and the line's one ellipsis ends the row", async () => {
  render(<LocationRow />);
  const location = getComputedStyle(screen.getByTestId("location"));
  expect(location.display).toBe("inline");
  expect(location.textOverflow).toBe("clip");
  // "#launch-week ·" then 4px, then the sender: a narrow row with marks no
  // longer cuts a short name and leaves the message only an ellipsis.
  expect(rect("text-baseline").left).toBeGreaterThan(rect("location").right);
  expect(rect("line").height).toBe(40);
  cleanup();

  // However long the place, the excerpt keeps to its two lines.
  render(<LocationRow channel={"very-long-channel-name-".repeat(6)} />);
  expect(rect("body").height).toBe(40);
  expect(rect("line").height).toBe(40);
});

it("centres a hover-revealed Done on the row; the time and marks stay and move over by its width", async () => {
  const { page } = await import("vite-plus/test/browser/context");
  render(<FullWidthRow />);
  const restRight = rect("time").right;
  await page.getByTestId("row").hover();
  await expect.poll(() => opacity(screen.getByTestId("actions"))).toBe("1");
  const row = rect("row");
  const done = rect("done");
  expect((done.top + done.bottom) / 2).toBe((row.top + row.bottom) / 2);
  expect(row.right - done.right).toBe(20);
  // 32px button + 8px.
  expect(restRight - rect("time").right).toBeCloseTo(40, 1);
  expect(done.left - rect("time").right).toBeCloseTo(8, 1);
  expect(done.left - rect("marks").right).toBeCloseTo(8, 1);
  expect(opacity(screen.getByTestId("time"))).toBe("1");
  expect(opacity(screen.getByTestId("marks"))).toBe("1");
});

it("hides an older row's time at rest; it shows on hover and on keyboard focus, on the row or a control in it", async () => {
  const { page, userEvent } = await import("vite-plus/test/browser/context");
  render(<FullWidthRow older />);
  expect(display("time")).toBe("none");
  const restTitleRight = rect("title").right;
  expect(rect("row").right - restTitleRight).toBe(20);

  await page.getByTestId("row").hover();
  await expect.poll(() => display("time")).not.toBe("none");
  await userEvent.unhover(document.body);
  await expect.poll(() => display("time")).toBe("none");

  await userEvent.tab();
  expect(document.activeElement?.getAttribute("data-slot")).toBe("inbox-item-open");
  await expect.poll(() => display("time")).not.toBe("none");
  await userEvent.tab();
  expect(document.activeElement).toBe(screen.getByTestId("done"));
  expect(display("time")).not.toBe("none");
});

it("keeps an older row's time hidden on the active row until the pointer or the keyboard reaches it", async () => {
  render(<FullWidthRow older active />);
  expect(display("time")).toBe("none");
  expect(opacity(screen.getByTestId("actions"))).toBe("1");
});

for (const [width, narrow] of [
  [359, true],
  [360, false],
] as const) {
  it(`shows a status ${narrow ? "by its pixel" : "with its word"} in a row ${width}px wide, whatever the window`, async () => {
    render(
      <div style={{ width }}>
        <InboxItem density="compact" data-testid="row">
          <InboxItemTrigger aria-labelledby="status" />
          <InboxItemContent>
            <InboxItemLine>
              <InboxItemBody>{LONG}</InboxItemBody>
              <InboxItemMarks>
                <InboxItemStatus id="status" status="in-progress" data-testid="word">
                  In progress
                </InboxItemStatus>
              </InboxItemMarks>
            </InboxItemLine>
          </InboxItemContent>
        </InboxItem>
      </div>,
    );
    const pixel = screen
      .getByTestId("row")
      .querySelector("[data-slot=inbox-item-status-pixel]") as HTMLElement;
    expect(rect("row").width).toBe(width);
    expect(display("word") === "none").toBe(narrow);
    expect(getComputedStyle(pixel).display === "none").toBe(!narrow);
    // The word still names the trigger when it isn't on screen.
    expect(screen.getByRole("button", { name: "In progress" })).toBeTruthy();
  });
}

// A phone's task row: its place and its sender, then a status and a count.
function StatusRow({
  width,
  word = "Waiting on you",
  status = "in-review",
  channel = "launch-week",
  sender = "Mira",
  message = "Header bar is in, goldens recorded.",
  actions,
  dir,
  count = "2",
  statusParts,
}: {
  width: number;
  word?: string;
  status?: "in-review" | "in-progress";
  channel?: string;
  sender?: string;
  message?: string;
  actions?: boolean;
  dir?: "rtl";
  count?: string;
  /** In place of `InboxItemStatus`. */
  statusParts?: ReactNode;
}) {
  return (
    <div data-testid="frame" dir={dir} style={{ width }}>
      <InboxItem density="compact" data-testid="row">
        <InboxItemTrigger aria-labelledby="status" />
        <InboxItemLeading>
          <span className="block size-9 rounded-full bg-ink-10" />
        </InboxItemLeading>
        <InboxItemContent>
          <InboxItemLine data-testid="line">
            <InboxItemBody data-testid="body">
              <InboxItemLocation data-testid="location">#{channel} ·</InboxItemLocation>
              <InboxItemSender data-testid="sender">{sender}: </InboxItemSender>
              {message}
            </InboxItemBody>
            <InboxItemMarks data-testid="marks">
              {statusParts ?? (
                <InboxItemStatus id="status" status={status} data-testid="word">
                  {word}
                </InboxItemStatus>
              )}
              <SidebarItemCount>{count}</SidebarItemCount>
            </InboxItemMarks>
          </InboxItemLine>
          {actions ? (
            <InboxItemActions reveal="hover" data-testid="actions">
              <Button variant="ghost" size="icon-md" aria-label="Mark as Done">
                D
              </Button>
            </InboxItemActions>
          ) : null}
        </InboxItemContent>
      </InboxItem>
    </div>
  );
}

const statusPixel = () =>
  screen.getByTestId("row").querySelector("[data-slot=inbox-item-status-pixel]") as HTMLElement;
const showsPixel = () => {
  const pixel = getComputedStyle(statusPixel()).display !== "none";
  expect(display("word") === "none").toBe(pixel);
  return pixel;
};
// A row just rendered decides at the end of the task that rendered it,
// before its first frame is painted.
const beforePaint = () => new Promise<void>((resolve) => queueMicrotask(resolve));
const frames = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
// Read with the message on one line: a line cut after the sender draws its
// ellipsis in the sender's box.
function oneLine<T>(read: () => T): T {
  const body = screen.getByTestId("body");
  body.style.whiteSpace = "nowrap";
  const value = read();
  body.style.whiteSpace = "";
  return value;
}
const fontSize = (id: string) => parseFloat(getComputedStyle(screen.getByTestId(id)).fontSize);
// The message's room after its sender.
const afterSender = () => oneLine(() => rect("body").right - rect("sender").right);
// The place and the sender, from the place's start to the sender's end: its
// right edge to the sender's left in a right-to-left row.
const prefixWidth = () =>
  oneLine(() =>
    getComputedStyle(screen.getByTestId("body")).direction === "rtl"
      ? rect("location").right - rect("sender").left
      : rect("sender").right - rect("location").left,
  );
// The room the message keeps beside a status's word: its place, its sender and 4em.
const senderRoom = () => 4 * fontSize("body");

// The row width from which the word fits, from the row's own measures with the
// word shown (a wide row): the row beside its line, the line's gap, the marks,
// and the message's room (its place and sender and 4em, at least 10rem). Read
// in the face the test runs in, so the threshold is the row's, not a guess.
function wordFitsFrom(props: Partial<Parameters<typeof StatusRow>[0]> = {}) {
  const { unmount } = render(<StatusRow width={900} {...props} />);
  expect(showsPixel()).toBe(false);
  const gap = parseFloat(getComputedStyle(screen.getByTestId("line")).columnGap);
  const prefix = prefixWidth();
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const room = Math.max(prefix + senderRoom(), 10 * rem);
  const from = rect("row").width - rect("line").width + gap + rect("marks").width + room;
  unmount();
  return from;
}

it("shows a status by its pixel where its word would leave the message only its place and sender", async () => {
  const from = wordFitsFrom();
  // A phone's row: "Waiting on you" and a count leave "#launch-week · Mira:…".
  expect(from).toBeGreaterThan(385);
  render(<StatusRow width={Math.floor(from) - 1} />);
  await beforePaint();
  expect(showsPixel()).toBe(true);
  expect(afterSender()).toBeGreaterThanOrEqual(senderRoom());
  // The word still names the trigger when it isn't on screen.
  expect(screen.getByRole("button", { name: "Waiting on you" })).toBeTruthy();
  cleanup();

  render(<StatusRow width={Math.ceil(from) + 1} />);
  await beforePaint();
  expect(showsPixel()).toBe(false);
  expect(afterSender()).toBeGreaterThanOrEqual(senderRoom());
  cleanup();

  // A shorter word leaves the message its room in the same row: it stays.
  const shorter = { status: "in-progress", word: "In progress" } as const;
  expect(wordFitsFrom(shorter)).toBeLessThan(Math.floor(from) - 1);
  render(<StatusRow width={Math.floor(from) - 1} {...shorter} />);
  await beforePaint();
  expect(showsPixel()).toBe(false);
  expect(afterSender()).toBeGreaterThanOrEqual(senderRoom());
  cleanup();

  // Right to left, the place and the sender are measured from the right.
  const hebrew = {
    dir: "rtl",
    channel: "השקה",
    sender: "מירה",
    message: "סרגל הכותרת מוכן, צילומי ההשוואה נרשמו.",
  } as const;
  const fromRtl = wordFitsFrom(hebrew);
  render(<StatusRow width={Math.floor(fromRtl) - 1} {...hebrew} />);
  await beforePaint();
  expect(showsPixel()).toBe(true);
  cleanup();
  render(<StatusRow width={Math.ceil(fromRtl) + 1} {...hebrew} />);
  await beforePaint();
  expect(showsPixel()).toBe(false);
});

it("switches a status once, at one width, however slowly the row is resized across it", async () => {
  const from = wordFitsFrom();
  const errors: string[] = [];
  const onError = (event: ErrorEvent) => errors.push(event.message);
  window.addEventListener("error", onError);
  // 1px at a time, from 25px below where the word fits to 25px past it.
  const widths = Array.from({ length: 51 }, (_, i) => Math.round(from) - 25 + i);
  render(<StatusRow width={widths[0]!} />);
  await beforePaint();
  const frame = screen.getByTestId("frame");
  const line = screen.getByTestId("line");
  let switches = 0;
  const observer = new MutationObserver(() => {
    switches += 1;
  });
  observer.observe(line, { attributes: true, attributeFilter: ["data-status-pixel"] });
  const pass = async (order: number[]) => {
    const pixel = new Map<number, boolean>();
    for (const width of order) {
      frame.style.width = `${width}px`;
      await frames();
      const now = showsPixel();
      // Each width has one answer, and it stays.
      await frames();
      expect(showsPixel()).toBe(now);
      pixel.set(width, now);
    }
    return pixel;
  };
  const growing = await pass(widths);
  const shrinking = await pass([...widths].reverse());
  observer.disconnect();
  window.removeEventListener("error", onError);
  expect([...shrinking.entries()].sort(([a], [b]) => a - b)).toEqual([...growing.entries()]);
  // Below one width the pixel, from it the word: the answer never alternates.
  const first = widths.find((width) => !growing.get(width));
  expect(first).toBeDefined();
  for (const width of widths) expect(growing.get(width)).toBe(width < first!);
  // It is the width where the message gets its room beside the word.
  expect(Math.abs(first! - Math.ceil(from))).toBeLessThanOrEqual(1);
  frame.style.width = `${first}px`;
  await frames();
  expect(showsPixel()).toBe(false);
  expect(afterSender()).toBeGreaterThanOrEqual(senderRoom() - 0.01);
  expect(afterSender()).toBeLessThan(senderRoom() + 2);
  // The line switched it once each way, and no observer looped.
  expect(switches).toBe(2);
  expect(errors).toEqual([]);
}, 30_000);

it("decides again when the line's content changes at the same width", async () => {
  const width = Math.ceil(wordFitsFrom()) + 15;
  const { rerender } = render(<StatusRow width={width} />);
  await beforePaint();
  expect(showsPixel()).toBe(false);
  rerender(<StatusRow width={width} channel="launch-week-retrospective" />);
  await expect.poll(showsPixel).toBe(true);
  rerender(<StatusRow width={width} />);
  await expect.poll(showsPixel).toBe(false);
});

it("gives the same answer at a width whatever the status shows, when the line is cut right after the sender", async () => {
  // A first word too long for the room after the sender: the line ends on the
  // sender, which then draws the ellipsis in its own box.
  const long = { message: "Internationalization-and-localization-review is done." } as const;
  const from = wordFitsFrom(long);
  const { rerender } = render(<StatusRow width={Math.ceil(from) + 2} {...long} />);
  await beforePaint();
  expect(showsPixel()).toBe(false);
  expect(afterSender()).toBeGreaterThanOrEqual(senderRoom());
  // A change in the line measures it again, here with the word shown.
  rerender(<StatusRow width={Math.ceil(from) + 2} {...long} count="3" />);
  await frames();
  expect(showsPixel()).toBe(false);
  const frame = screen.getByTestId("frame");
  frame.style.width = `${Math.floor(from) - 2}px`;
  await frames();
  expect(showsPixel()).toBe(true);
  rerender(<StatusRow width={Math.floor(from) - 2} {...long} count="4" />);
  await frames();
  expect(showsPixel()).toBe(true);
  // Back, and measured again with the pixel shown: the word again.
  rerender(<StatusRow width={Math.ceil(from) + 2} {...long} count="5" />);
  await frames();
  expect(showsPixel()).toBe(false);
  cleanup();

  // Rows mounted at different widths share the threshold.
  render(<StatusRow width={Math.floor(from) - 40} {...long} />);
  await beforePaint();
  expect(showsPixel()).toBe(true);
  screen.getByTestId("frame").style.width = `${Math.ceil(from) + 2}px`;
  await frames();
  expect(showsPixel()).toBe(false);
});

it("keeps a status as it is while the row's hover actions take their room", async () => {
  const { page } = await import("vite-plus/test/browser/context");
  // The word fits at rest, but not beside the 40px a hovered row's Done takes.
  const width = Math.ceil(wordFitsFrom()) + 10;
  render(<StatusRow width={width} actions />);
  await beforePaint();
  expect(showsPixel()).toBe(false);
  const rest = rect("line").width;
  await page.getByTestId("row").hover();
  await expect.poll(() => opacity(screen.getByTestId("actions"))).toBe("1");
  await frames();
  expect(rest - rect("line").width).toBeCloseTo(40, 0);
  expect(showsPixel()).toBe(false);
});

it("measures a hundred rows without writing a style once their widths are known", async () => {
  const from = wordFitsFrom();
  expect(from).toBeGreaterThan(385);
  expect(from).toBeLessThan(520);
  render(
    <div>
      {Array.from({ length: 100 }, (_, i) => (
        <StatusRow key={i} width={i % 2 ? 385 : 520} />
      ))}
    </div>,
  );
  await beforePaint();
  await frames();
  const lines = screen.getAllByTestId("line");
  // Half show their pixels, their words hidden.
  expect(lines.filter((line) => line.hasAttribute("data-status-pixel"))).toHaveLength(50);
  const styles = () =>
    Array.from(document.body.querySelectorAll("*"), (el) => el.getAttribute("style"));
  const before = styles();
  const writes = new MutationObserver(() => {});
  writes.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["style"] });
  for (const line of lines) expect(statusWordsNeed(line)).toBeGreaterThan(0);
  const records = writes.takeRecords();
  writes.disconnect();
  expect(records).toHaveLength(0);
  expect(styles()).toEqual(before);
});

// An app's status from the two parts: a tooltip of its own on the word, whose
// visible word is read by a longer name, and that name on the pixel.
function AppStatus({ word, pixel }: { word?: ReactElement; pixel?: ReactElement }) {
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          openOnLongPress
          render={
            <InboxItemStatusWord
              id="status"
              status="in-review"
              data-testid="word"
              render={word ?? <InboxItemHoverTarget />}
            >
              <span aria-hidden>Waiting on you</span>
              <span className="sr-only">Waiting on you to review</span>
            </InboxItemStatusWord>
          }
        />
        <TooltipContent>Mira asked you to review the header bar</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          openOnLongPress
          render={
            <InboxItemStatusPixel
              status="in-review"
              aria-label="Waiting on you to review"
              render={pixel}
            />
          }
        />
        <TooltipContent>Mira asked you to review the pixel</TooltipContent>
      </Tooltip>
    </>
  );
}

it("shows a status composed from InboxItemStatusWord and InboxItemStatusPixel by its pixel where its word has no room", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  // The same row and word as InboxItemStatus's: its pixel shows at 385px.
  expect(wordFitsFrom()).toBeGreaterThan(385);
  render(<StatusRow width={385} statusParts={<AppStatus />} />);
  await beforePaint();
  expect(showsPixel()).toBe(true);
  expect(afterSender()).toBeGreaterThanOrEqual(senderRoom());
  expect(screen.getByRole("img", { name: "Waiting on you to review" })).toBe(statusPixel());
  // The hidden word still names the trigger, by its longer name.
  expect(screen.getByRole("button", { name: "Waiting on you to review" })).toBeTruthy();
  // The pixel is its tooltip's trigger.
  await userEvent.hover(statusPixel());
  expect(await screen.findByText("Mira asked you to review the pixel")).toBeTruthy();
  cleanup();

  render(<StatusRow width={520} statusParts={<AppStatus />} />);
  await beforePaint();
  expect(showsPixel()).toBe(false);
  await userEvent.hover(screen.getByTestId("word"));
  expect(await screen.findByText("Mira asked you to review the header bar")).toBeTruthy();
});

function Plain(props: ComponentProps<"span">) {
  return <span {...props} />;
}

it("keeps the parts' own attributes and classes, and measures the line, when both render other elements", async () => {
  // Elements that say otherwise: a class that would show the pixel or let the
  // word shrink, attributes of their own. The parts' win, the rest stays.
  const word = (
    <span data-probe="word" data-inbox-item-status-word={undefined} className="shrink" />
  );
  const pixel = (
    <Plain data-probe="pixel" data-slot="plain" role="presentation" className="inline-flex" />
  );
  render(<StatusRow width={385} statusParts={<AppStatus word={word} pixel={pixel} />} />);
  await beforePaint();
  const shown = screen.getByTestId("word");
  expect(shown.getAttribute("data-probe")).toBe("word");
  expect(shown.getAttribute("data-inbox-item-status-word")).toBe("");
  expect(getComputedStyle(shown).flexShrink).toBe("0");
  expect(statusPixel().getAttribute("data-probe")).toBe("pixel");
  expect(statusPixel().getAttribute("role")).toBe("img");
  expect(statusPixel().getAttribute("data-slot")).toBe("inbox-item-status-pixel");
  expect(showsPixel()).toBe(true);
  cleanup();

  render(<StatusRow width={520} statusParts={<AppStatus word={word} pixel={pixel} />} />);
  await beforePaint();
  expect(showsPixel()).toBe(false);
});

it("keeps a status as its word in a row with a trailing column, however narrow, even in another container", async () => {
  render(
    <div className="@container" style={{ width: 300 }}>
      <InboxItem density="compact" data-testid="row">
        <InboxItemTrigger aria-label="Open" />
        <InboxItemContent>
          <InboxItemBody>{LONG}</InboxItemBody>
        </InboxItemContent>
        <InboxItemTrailing>
          <InboxItemMarks>
            <InboxItemStatus status="in-progress" data-testid="word">
              In progress
            </InboxItemStatus>
          </InboxItemMarks>
        </InboxItemTrailing>
      </InboxItem>
    </div>,
  );
  const pixel = screen
    .getByTestId("row")
    .querySelector("[data-slot=inbox-item-status-pixel]") as HTMLElement;
  expect(display("word")).not.toBe("none");
  expect(getComputedStyle(pixel).display).toBe("none");
});

function ListGroupRow({ id, title }: { id: string; title: string }) {
  return (
    <InboxItem density="compact" data-testid={id}>
      <InboxItemContent data-testid={`${id}-content`}>
        <InboxItemHeading>
          <InboxItemTitle>{title}</InboxItemTitle>
        </InboxItemHeading>
      </InboxItemContent>
    </InboxItem>
  );
}

it("starts a list heading on the rows' content line, 8px over its group's first row and further from the row above", async () => {
  render(
    <div className="flex w-[440px] flex-col gap-0.5 py-2">
      <InboxItemListGroup data-testid="first-group">
        <InboxItemListHeading>Today</InboxItemListHeading>
        <ListGroupRow id="row-a" title="A" />
      </InboxItemListGroup>
      <InboxItemListGroup data-testid="next-group">
        <InboxItemListHeading data-testid="next">Yesterday</InboxItemListHeading>
        <ListGroupRow id="row-b" title="B" />
      </InboxItemListGroup>
    </div>,
  );
  const next = screen.getByTestId("next");
  expect(next.tagName).toBe("H3");
  const style = getComputedStyle(next);
  expect(style.paddingLeft).toBe("20px");
  expect(style.fontWeight).toBe("700");
  expect(rect("row-a-content").left - rect("row-a").left).toBe(20);
  // 4px under the words, its 2px margin, the group's 2px gap.
  expect(rect("row-b").top - rect("next").bottom).toBe(4);
  expect(rect("row-b").top - (rect("next").bottom - Number.parseFloat(style.paddingBottom))).toBe(
    8,
  );
  // The list's 2px gap and the group's 6px margin, then 4px above the words.
  expect(rect("next").top - rect("row-a").bottom).toBe(8);
  expect(getComputedStyle(screen.getByTestId("first-group")).marginTop).toBe("0px");
  expect(getComputedStyle(screen.getByTestId("next-group")).marginTop).toBe("6px");
});

it("lets the next group's sticky heading push the last one out of the scroller", async () => {
  const sticky = "sticky top-0 z-20 bg-layer-canvas";
  render(
    <div data-testid="scroller" className="h-40 w-[440px] overflow-y-auto">
      <InboxItemListGroup>
        <InboxItemListHeading className={sticky} data-testid="today">
          Today
        </InboxItemListHeading>
        <ListGroupRow id="row-a" title="A" />
        <ListGroupRow id="row-b" title="B" />
        <ListGroupRow id="row-c" title="C" />
      </InboxItemListGroup>
      <InboxItemListGroup>
        <InboxItemListHeading className={sticky} data-testid="yesterday">
          Yesterday
        </InboxItemListHeading>
        <ListGroupRow id="row-d" title="D" />
        <ListGroupRow id="row-e" title="E" />
        <ListGroupRow id="row-f" title="F" />
      </InboxItemListGroup>
      <div className="h-96" />
    </div>,
  );
  const scroller = screen.getByTestId("scroller");
  const top = scroller.getBoundingClientRect().top;
  scroller.scrollTop = rect("row-b").top - top;
  await expect.poll(() => rect("today").top).toBe(top);
  // Scrolled until the next heading reaches the top: it has taken the top alone.
  scroller.scrollTop += rect("yesterday").top - top;
  await expect.poll(() => rect("yesterday").top).toBe(top);
  expect(rect("today").bottom).toBeLessThanOrEqual(top);
});

it("lets the time take the pointer for its tooltip, and a click on it opens the item", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  opened = 0;
  render(<FullWidthRow />);
  const time = screen.getByTestId("time");
  expect(pointerEvents(time)).toBe("auto");
  const box = time.getBoundingClientRect();
  expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)).toBe(time);
  // The row first, as a pointer arrives: hovering it moves the time over, so a
  // pointer aimed at where the time rests would end up on Done.
  await userEvent.hover(screen.getByTestId("row"));
  await userEvent.hover(time);
  await expect.poll(() => screen.queryByText("The whole time"), { timeout: 3000 }).not.toBeNull();
  await userEvent.click(time);
  expect(opened).toBe(1);
});

it("shows hover-revealed actions at rest on a touch screen, with room made for them", async () => {
  await setCoarsePointer(true);
  expect(matchMedia("(pointer: coarse)").matches).toBe(true);
  const { unmount } = render(<RevealRow />);
  const dot = getComputedStyle(screen.getByTestId("trailing"), "::after");
  expect(dot.display).toBe("block");
  expect(dot.marginRight).toBe("44px");
  unmount();
  render(<RevealRow density="compact" />);
  const actions = screen.getByTestId("actions");
  expect(opacity(actions)).toBe("1");
  expect(pointerEvents(actions)).toBe("auto");
  for (const id of ["time", "marks"]) {
    const el = screen.getByTestId(id);
    expect(opacity(el)).toBe("1");
    expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(
      actions.getBoundingClientRect().left,
    );
  }
  cleanup();

  // In the same test: a row with no trailing column makes room too, and an older
  // time shows at rest, since nothing hovers to reveal it (lists.md, "Times in
  // list rows"). Touch stays on, as turning it off and on again is untried.
  render(<FullWidthRow older />);
  expect(opacity(screen.getByTestId("actions"))).toBe("1");
  expect(getComputedStyle(screen.getByTestId("content")).paddingRight).toBe("44px");
  expect(rect("done").left - rect("marks").right).toBeCloseTo(12, 1);
  expect(display("time")).not.toBe("none");
  expect(rect("done").left - rect("time").right).toBeCloseTo(12, 1);
});
