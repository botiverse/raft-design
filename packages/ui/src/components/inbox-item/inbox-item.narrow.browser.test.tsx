import "./inbox-item.test.css";
import { afterAll, afterEach, beforeAll, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import {
  InboxItem,
  InboxItemBody,
  InboxItemContent,
  InboxItemHeading,
  InboxItemLeading,
  InboxItemLine,
  InboxItemMarks,
  InboxItemSender,
  InboxItemTimestamp,
  InboxItemTitle,
  InboxItemTrailing,
  InboxItemTrigger,
} from "./inbox-item";

// A list narrower than its default 380px (an iPad mini in portrait, about
// 320): the excerpt of a row with InboxItemLine takes up to two lines, the
// marks end the first and the second runs the full width; the leading visual
// is top-aligned on the title's line in every row (artin, Jasper, 2026-12-16,
// #proj-raft-ui:#371). On a phone, below md, it always takes up to two lines,
// whatever the width (artin, 2025-11-25, the phone Activity row, option A,
// #proj-mobile:#372). Measured in a real browser, at a phone's width unless a
// test says otherwise; from md up the type is a step larger, so a test there
// reads the excerpt's line height.

const it = test.skipIf(typeof window === "undefined");

const LONG =
  "预览消息在窄的列表里可以占两行，这样一行只显示十个字左右的问题就解决了，后面还有更多的字会被省略号截断，绝不会出现第三行";

beforeAll(async () => {
  if (typeof window === "undefined") return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(480, 800);
});

afterEach(async () => {
  cleanup();
  if (typeof window === "undefined") return;
  const { userEvent } = await import("vite-plus/test/browser/context");
  await userEvent.unhover(document.body);
});

afterAll(async () => {
  if (typeof window === "undefined") return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(414, 896);
});

function LineRow({ list, preview = LONG }: { list: number; preview?: string }) {
  return (
    <div style={{ width: list }}>
      <InboxItem density="compact" data-testid="row">
        <InboxItemTrigger aria-label="Open #launch-week" />
        <InboxItemLeading data-testid="leading">
          <span className="block size-9 rounded-full bg-ink-10" />
        </InboxItemLeading>
        <InboxItemContent data-testid="content">
          <InboxItemHeading data-testid="heading">
            <InboxItemTitle>launch-week</InboxItemTitle>
            <InboxItemTimestamp data-testid="time">2m</InboxItemTimestamp>
          </InboxItemHeading>
          <InboxItemLine data-testid="line">
            <InboxItemBody data-testid="body">
              <InboxItemSender>Mira: </InboxItemSender>
              {preview}
            </InboxItemBody>
            <InboxItemMarks data-testid="marks">
              <span className="inline-block w-5">@</span>
              <span className="inline-block w-6">12</span>
            </InboxItemMarks>
          </InboxItemLine>
        </InboxItemContent>
      </InboxItem>
    </div>
  );
}

// The marks' width reaches the excerpt's spacer from a ResizeObserver, which
// reports after the frame's layout and before it is painted; a callback of the
// next frame sees it.
const frame = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

const rect = (id: string) => screen.getByTestId(id).getBoundingClientRect();

/** The excerpt's text lines that show, 20px each: their index and how far right each runs. */
function shownLines(id: string) {
  const body = screen.getByTestId(id);
  const box = body.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(body);
  const lines = new Map<number, number>();
  for (const r of Array.from(range.getClientRects())) {
    if (r.width === 0 || r.top >= box.bottom - 1) continue;
    const top = Math.floor((r.top + r.height / 2 - box.top) / 20);
    lines.set(top, Math.max(lines.get(top) ?? 0, r.right));
  }
  return [...lines.entries()].sort(([a], [b]) => a - b);
}

function expectLeadingOnTitle() {
  // Its top on the title's line box, the heading's 20px line, not centred.
  expect(Math.abs(rect("leading").top - rect("heading").top)).toBeLessThanOrEqual(0.5);
}

function expectTimeAndMarksInPlace() {
  // The time on the title's line, at the end of the content.
  const time = rect("time");
  const heading = rect("heading");
  const timeMiddle = (time.top + time.bottom) / 2;
  expect(timeMiddle).toBeGreaterThan(heading.top);
  expect(timeMiddle).toBeLessThan(heading.bottom);
  expect(rect("content").right - time.right).toBeCloseTo(0, 1);
  // The marks on the excerpt's first line, at its end.
  expect(rect("marks").top).toBeCloseTo(rect("line").top, 1);
  expect(rect("marks").height).toBe(20);
  expect(rect("line").right - rect("marks").right).toBeCloseTo(0, 1);
}

it("lets a long excerpt take two lines, and no more, in a list narrower than 380px", async () => {
  render(<LineRow list={320} />);
  await frame();
  expect(rect("body").height).toBe(40);
  expect(rect("line").height).toBe(40);
  // 8 + the title's 20 + two 20px lines + 8.
  expect(rect("row").height).toBe(76);
  const lines = shownLines("body");
  expect(lines.map(([top]) => top)).toEqual([0, 1]);
  // The first line ends short of the marks; the second runs past where they
  // start, to the content's end.
  expect(lines[0][1]).toBeLessThanOrEqual(rect("marks").left);
  expect(lines[1][1]).toBeGreaterThan(rect("marks").left);
  expect(getComputedStyle(screen.getByTestId("body")).webkitLineClamp).toBe("2");
  expectLeadingOnTitle();
  expectTimeAndMarksInPlace();
});

/** Touch, as a tablet's: the call stays in this file (touch-emulation.gate.test.ts). */
async function setCoarsePointer(enabled: boolean) {
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Emulation.setEmulatedMedia", {
    features: [{ name: "pointer", value: enabled ? "coarse" : "" }],
  });
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled, maxTouchPoints: 1 });
}

const lineHeight = () => Number.parseFloat(getComputedStyle(screen.getByTestId("body")).lineHeight);

it("switches at the list's default width on a tablet by touch: two lines at 379px, one at 380px", async () => {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(1024, 800);
  try {
    await setCoarsePointer(true);
    // A touch screen's 12px padding: 379 - 2 * (8 + 12) = 339px inside it.
    render(<LineRow list={379} />);
    await frame();
    expect(rect("leading").left - rect("row").left).toBe(20);
    expect(rect("body").height).toBe(2 * lineHeight());
    cleanup();

    render(<LineRow list={380} />);
    await frame();
    expect(rect("body").height).toBe(lineHeight());
    expect(rect("line").height).toBe(lineHeight());
    expect(rect("body").right).toBeLessThanOrEqual(rect("marks").left);
    expectLeadingOnTitle();
  } finally {
    await page.viewport(480, 800);
    await setCoarsePointer(false);
  }
});

it("keeps a short excerpt on one line in a narrow list", async () => {
  render(<LineRow list={320} preview="Ship it." />);
  expect(rect("body").height).toBe(20);
  expect(rect("row").height).toBe(56);
  expectLeadingOnTitle();
  expectTimeAndMarksInPlace();
});

it("gives the excerpt's first line the whole width when the marks are empty", async () => {
  render(
    <div style={{ width: 320 }}>
      <InboxItem density="compact">
        <InboxItemContent>
          <InboxItemLine data-testid="line">
            <InboxItemBody data-testid="body">{LONG}</InboxItemBody>
            <InboxItemMarks />
          </InboxItemLine>
        </InboxItemContent>
      </InboxItem>
    </div>,
  );
  await frame();
  const lines = shownLines("body");
  expect(lines).toHaveLength(2);
  expect(rect("line").right - lines[0][1]).toBeLessThan(16);
});

it("top-aligns the leading visual in a compact row with a trailing column, which stays one line", async () => {
  render(
    <div style={{ width: 320 }}>
      <InboxItem density="compact" data-testid="row">
        <InboxItemLeading data-testid="leading">
          <span className="block size-9 rounded-full bg-ink-10" />
        </InboxItemLeading>
        <InboxItemContent>
          <InboxItemHeading data-testid="heading">
            <InboxItemTitle>launch-week</InboxItemTitle>
          </InboxItemHeading>
          <InboxItemBody data-testid="body">{LONG}</InboxItemBody>
        </InboxItemContent>
        <InboxItemTrailing>
          <InboxItemTimestamp>2m</InboxItemTimestamp>
          <InboxItemMarks>3</InboxItemMarks>
        </InboxItemTrailing>
      </InboxItem>
    </div>,
  );
  expect(rect("body").height).toBe(20);
  expectLeadingOnTitle();
});

it("top-aligns the leading visual in a default row", async () => {
  render(
    <div style={{ width: 320 }}>
      <InboxItem data-testid="row">
        <InboxItemLeading data-testid="leading">
          <span className="block size-9 rounded-full bg-ink-10" />
        </InboxItemLeading>
        <InboxItemContent>
          <InboxItemHeading data-testid="heading">
            <InboxItemTitle>Martin needs your OK</InboxItemTitle>
          </InboxItemHeading>
          <InboxItemBody>{LONG}</InboxItemBody>
        </InboxItemContent>
      </InboxItem>
    </div>,
  );
  expectLeadingOnTitle();
});

it("switches at 380px with a mouse on a desktop too, where the row's padding is 8px less", async () => {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(1024, 800);
  try {
    render(<LineRow list={379} />);
    await frame();
    // 379 - 2 * (8 + 8) = 347px inside the padding: narrow.
    expect(rect("leading").left - rect("row").left).toBe(16);
    expect(rect("body").height).toBe(2 * lineHeight());
    cleanup();

    render(<LineRow list={380} />);
    await frame();
    expect(rect("body").height).toBe(lineHeight());
    expect(rect("body").right).toBeLessThanOrEqual(rect("marks").left);
    expectLeadingOnTitle();
  } finally {
    await page.viewport(480, 800);
  }
});

it("on a phone lets a long excerpt take two lines at any width, and keeps a short one on one", async () => {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(430, 932);
  try {
    // 430 - 2 * (8 + 12) = 390px inside the padding: wider than the list rule's 340.
    render(<LineRow list={430} />);
    await frame();
    expect(rect("body").height).toBe(40);
    expect(rect("row").height).toBe(76);
    const lines = shownLines("body");
    expect(lines.map(([top]) => top)).toEqual([0, 1]);
    expect(lines[0][1]).toBeLessThanOrEqual(rect("marks").left);
    expect(lines[1][1]).toBeGreaterThan(rect("marks").left);
    expectLeadingOnTitle();
    expectTimeAndMarksInPlace();
    cleanup();

    render(<LineRow list={430} preview="Ship it." />);
    await frame();
    expect(rect("body").height).toBe(20);
    expect(rect("row").height).toBe(56);
    expectTimeAndMarksInPlace();
    cleanup();

    // A compact row with a trailing column keeps its excerpt on one line.
    render(
      <div style={{ width: 430 }}>
        <InboxItem density="compact">
          <InboxItemContent>
            <InboxItemHeading>
              <InboxItemTitle>launch-week</InboxItemTitle>
            </InboxItemHeading>
            <InboxItemBody data-testid="body">{LONG}</InboxItemBody>
          </InboxItemContent>
          <InboxItemTrailing>
            <InboxItemTimestamp>2m</InboxItemTimestamp>
            <InboxItemMarks>3</InboxItemMarks>
          </InboxItemTrailing>
        </InboxItem>
      </div>,
    );
    expect(rect("body").height).toBe(20);
  } finally {
    await page.viewport(480, 800);
  }
});
