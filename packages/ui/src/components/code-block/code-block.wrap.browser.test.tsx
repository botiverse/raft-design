import "../../head-edges.test.css";
/**
 * A code block without a header puts its actions over the code at the body's
 * top right (code-block.md, "Rules"): the code keeps the block's whole width
 * under them, wrapping or scrolling, as on GitHub (artin, #triage:#158,
 * 2026-12-10: a column kept for the buttons left a tall empty strip beside a
 * wrapped curl command; he chose the buttons over the code). With a mouse they
 * show while the pointer is on the block or focus is in it; a touch screen has
 * no hover, so there they stay. Measured in a real browser: jsdom has no
 * boxes, hover or media queries.
 *
 * Run: `pnpm exec vp test --run --browser.enabled --browser.headless src/components/code-block`
 */
import { afterAll, afterEach, beforeAll, expect, test } from "vite-plus/test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import {
  CodeBlock,
  CodeBlockAction,
  CodeBlockActions,
  CodeBlockBody,
  CodeBlockPre,
  CodeBlockWrapToggle,
} from "./code-block";

const it = test.skipIf(typeof window === "undefined");

// Touch is emulated through CDP. Turning it off again leaves Chromium with
// `pointer: none` for the rest of the file, so the touch test runs last.
let touch = false;
async function setCoarsePointer(enabled: boolean) {
  if (enabled === touch) return;
  touch = enabled;
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled, maxTouchPoints: 1 });
}

let viewport: [number, number] | undefined;
beforeAll(async () => {
  if (typeof window === "undefined") return;
  viewport = [innerWidth, innerHeight];
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(1024, 800);
});

afterEach(async () => {
  cleanup();
  if (typeof window === "undefined") return;
  const { userEvent } = await import("vite-plus/test/browser/context");
  await userEvent.unhover(document.body);
});

afterAll(async () => {
  if (typeof window === "undefined" || !viewport) return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(...viewport);
});

const ICON = <svg viewBox="0 0 24 24" />;
// artin's case: one long command, in a block about 640px wide.
const COMMAND = `curl -X POST https://api.raft.chat/v1/channels/launch-crew/messages -H "Authorization: Bearer $RAFT_TOKEN" -d '{"body":"Deploy finished","notify":["launch-crew","release-captains","on-call"],"thread":"deploys-2026-12-10"}'`;

function show(ui: ReactNode, width = 640) {
  return render(
    <ThemeProvider mode="light">
      <div style={{ width, padding: 10 }}>{ui}</div>
    </ThemeProvider>,
  );
}

function block(code: string, wrap: boolean, testId = "block") {
  return (
    <CodeBlock data-testid={testId} defaultWrap={wrap}>
      <CodeBlockBody data-testid={`${testId}-body`}>
        <CodeBlockActions data-testid={`${testId}-actions`}>
          <CodeBlockWrapToggle aria-label="Wrap Lines" data-testid={`${testId}-toggle`}>
            {ICON}
          </CodeBlockWrapToggle>
          <CodeBlockAction aria-label="Copy code" data-testid={`${testId}-copy`}>
            {ICON}
          </CodeBlockAction>
        </CodeBlockActions>
        <CodeBlockPre data-testid={`${testId}-pre`}>
          <code>{code}</code>
        </CodeBlockPre>
      </CodeBlockBody>
    </CodeBlock>
  );
}

/** The boxes of the code's text, one per line fragment. */
function lineBoxes(pre: Element) {
  const range = document.createRange();
  range.selectNodeContents(pre.querySelector("code")!);
  return [...range.getClientRects()].filter((r) => r.width > 0);
}

/** Where the body's content ends: its right edge less its right padding. */
function contentRight(body: Element) {
  return (
    body.getBoundingClientRect().right - Number.parseFloat(getComputedStyle(body).paddingRight)
  );
}

const opacity = (el: Element) => getComputedStyle(el).opacity;

it("wrapping: every line uses the whole width, the ones under the actions too", async () => {
  show(block(COMMAND, true));
  const toggle = await waitFor(() => screen.getByTestId("block-toggle"));
  await waitFor(() => expect(toggle.getAttribute("aria-pressed")).toBe("true"));
  const actions = screen.getByTestId("block-actions").getBoundingClientRect();
  const pre = screen.getByTestId("block-pre");
  const right = contentRight(screen.getByTestId("block-body"));
  expect(Math.abs(pre.getBoundingClientRect().right - right)).toBeLessThanOrEqual(0.5);
  const lines = lineBoxes(pre);
  const under = lines.filter((r) => r.top < actions.bottom);
  const below = lines.filter((r) => r.top >= actions.bottom);
  expect(under.length).toBeGreaterThan(0);
  expect(below.length).toBeGreaterThan(0);
  // The first line runs on under the actions, and the lines below reach to
  // within a character or two of the right padding: nothing keeps room.
  expect(under[0]!.right).toBeGreaterThan(actions.left);
  expect(right - Math.max(...below.map((r) => r.right))).toBeLessThan(24);
  expect(pre.textContent).toBe(COMMAND);
  expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth);
  // The actions sit on the code's own surface, so the text under them doesn't show through.
  expect(getComputedStyle(screen.getByTestId("block-actions")).backgroundColor).toBe(
    getComputedStyle(screen.getByTestId("block")).backgroundColor,
  );
});

it("wrapping: a run with no space fills the first line to the right padding, under the actions", async () => {
  const token = "x".repeat(400);
  show(block(token, true));
  await waitFor(() => screen.getByTestId("block-toggle"));
  const pre = screen.getByTestId("block-pre");
  const first = lineBoxes(pre)[0]!;
  const one = document.createRange();
  one.setStart(pre.querySelector("code")!.firstChild!, 0);
  one.setEnd(pre.querySelector("code")!.firstChild!, 1);
  const charWidth = one.getBoundingClientRect().width;
  const right = contentRight(screen.getByTestId("block-body"));
  // The first line runs under the actions, and ends less than a character
  // short of the right padding.
  expect(first.right).toBeGreaterThan(
    screen.getByTestId("block-actions").getBoundingClientRect().left,
  );
  expect(right - first.right).toBeLessThan(charWidth);
});

it("scrolling: the code takes the whole width, and the actions stay put while it scrolls", async () => {
  show(block(COMMAND, false));
  const toggle = await waitFor(() => screen.getByTestId("block-toggle"));
  expect(toggle.getAttribute("aria-pressed")).toBe("false");
  const pre = screen.getByTestId("block-pre");
  expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);
  const right = contentRight(screen.getByTestId("block-body"));
  expect(Math.abs(pre.getBoundingClientRect().right - right)).toBeLessThanOrEqual(0.5);
  const at = screen.getByTestId("block-actions").getBoundingClientRect();
  expect(pre.getBoundingClientRect().right).toBeGreaterThan(at.left);
  pre.scrollLeft = pre.scrollWidth;
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(pre.scrollLeft).toBeGreaterThan(0);
  const after = screen.getByTestId("block-actions").getBoundingClientRect();
  expect(after.left).toBe(at.left);
  expect(after.top).toBe(at.top);
});

it("a one-line block with only Copy keeps 6px under it", async () => {
  show(block("pnpm install", true, "short"));
  const copy = screen.getByTestId("short-copy").getBoundingClientRect();
  const frame = screen.getByTestId("short").getBoundingClientRect();
  expect(screen.queryByTestId("short-toggle")).toBeNull();
  expect(lineBoxes(screen.getByTestId("short-pre"))).toHaveLength(1);
  expect(Math.abs(frame.bottom - copy.bottom - 6)).toBeLessThanOrEqual(0.25);
  expect(Math.abs(frame.right - copy.right - 6)).toBeLessThanOrEqual(0.25);
  expect(Math.abs(copy.top - frame.top - 6)).toBeLessThanOrEqual(0.25);
});

it("wrapping: a line just wider than the block keeps the toggle after it's pressed", async () => {
  const probe = show(block("x".repeat(40), false, "probe"));
  const probePre = screen.getByTestId("probe-pre");
  const charWidth = lineBoxes(probePre)[0]!.width / 40;
  const width = probePre.clientWidth;
  probe.unmount();
  const line = "y".repeat(Math.ceil(width / charWidth) + 2);
  show(block(line, false));
  const toggle = await waitFor(() => screen.getByTestId("block-toggle"));
  toggle.click();
  await waitFor(() =>
    expect(screen.getByTestId("block-toggle").getAttribute("aria-pressed")).toBe("true"),
  );
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const pressed = screen.queryByTestId("block-toggle");
  expect(pressed).not.toBeNull();
  pressed!.click();
  await waitFor(() =>
    expect(screen.getByTestId("block-toggle").getAttribute("aria-pressed")).toBe("false"),
  );
});

it("with a mouse: hidden at rest, shown on hover and while focus is in the block, at once", async () => {
  expect(matchMedia("(pointer: fine)").matches).toBe(true);
  const { userEvent } = await import("vite-plus/test/browser/context");
  show(block(COMMAND, false));
  await waitFor(() => screen.getByTestId("block-toggle"));
  const actions = screen.getByTestId("block-actions");
  expect(opacity(actions)).toBe("0");
  // No fade: shown on the frame the pointer arrives.
  expect(getComputedStyle(actions).transitionDuration).toBe("0s");
  await userEvent.hover(screen.getByTestId("block-pre"));
  expect(opacity(actions)).toBe("1");
  await userEvent.unhover(document.body);
  expect(opacity(actions)).toBe("0");
  // The keyboard reaches them: focus in the block (the scrolling code, or a
  // button itself) shows them.
  screen.getByTestId("block-pre").focus();
  expect(document.activeElement).toBe(screen.getByTestId("block-pre"));
  expect(opacity(actions)).toBe("1");
  screen.getByTestId("block-copy").focus();
  expect(opacity(actions)).toBe("1");
  (document.activeElement as HTMLElement).blur();
  expect(opacity(actions)).toBe("0");
});

it("anything else in the body takes a row of its own under the code", async () => {
  show(
    <>
      <CodeBlock>
        <CodeBlockBody>
          <CodeBlockActions>
            <CodeBlockAction aria-label="Copy code" data-testid="with-copy">
              {ICON}
            </CodeBlockAction>
          </CodeBlockActions>
          <CodeBlockPre data-testid="with-pre">
            <code>{"line one\nline two\nline three"}</code>
          </CodeBlockPre>
          <button type="button" data-testid="with-more">
            Show all
          </button>
        </CodeBlockBody>
      </CodeBlock>
      <CodeBlock>
        <CodeBlockBody>
          <CodeBlockPre data-testid="bare-pre">
            <code>{"line one\nline two\nline three"}</code>
          </CodeBlockPre>
          <button type="button" data-testid="bare-more">
            Show all
          </button>
        </CodeBlockBody>
      </CodeBlock>
    </>,
  );
  const withPre = screen.getByTestId("with-pre").getBoundingClientRect();
  // The code and the actions share the first row.
  expect(screen.getByTestId("with-copy").getBoundingClientRect().top).toBeLessThan(withPre.bottom);
  expect(screen.getByTestId("with-more").getBoundingClientRect().top).toBeGreaterThanOrEqual(
    withPre.bottom - 0.5,
  );
  const barePre = screen.getByTestId("bare-pre").getBoundingClientRect();
  expect(screen.getByTestId("bare-more").getBoundingClientRect().top).toBeGreaterThanOrEqual(
    barePre.bottom - 0.5,
  );
});

// Last: see setCoarsePointer.
it("on a touch screen: shown at rest, since nothing hovers there", async () => {
  await setCoarsePointer(true);
  expect(matchMedia("(pointer: coarse)").matches).toBe(true);
  show(block(COMMAND, true), 360);
  await waitFor(() => screen.getByTestId("block-toggle"));
  expect(opacity(screen.getByTestId("block-actions"))).toBe("1");
  expect(opacity(screen.getByTestId("block-copy"))).toBe("1");
});
