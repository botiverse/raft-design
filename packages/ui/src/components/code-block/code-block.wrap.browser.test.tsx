import "../../head-edges.test.css";
/**
 * A code block without a header puts its actions in the body's top right
 * corner (code-block.md, "Rules"). While the block wraps, only the lines
 * beside the actions make room for them; the lines below use the block's
 * whole width (artin, #triage:#158, 2026-12-10: a wrapped curl command left a
 * tall empty column under the buttons). While it scrolls, the actions keep a
 * column of their own, so no line runs under them. Measured in a real
 * browser: jsdom has no boxes.
 *
 * Run: `pnpm exec vp test --run --browser.enabled --browser.headless src/components/code-block`
 */
import { afterEach, expect, test } from "vite-plus/test";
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

afterEach(cleanup);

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
      <CodeBlockBody>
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

it("wrapping: lines beside the actions end before them, lines below use the whole width", async () => {
  show(block(COMMAND, true));
  const toggle = await waitFor(() => screen.getByTestId("block-toggle"));
  await waitFor(() => expect(toggle.getAttribute("aria-pressed")).toBe("true"));
  const actions = screen.getByTestId("block-actions").getBoundingClientRect();
  const pre = screen.getByTestId("block-pre");
  const lines = lineBoxes(pre);
  const beside = lines.filter((r) => r.top < actions.bottom);
  const below = lines.filter((r) => r.top >= actions.bottom);
  expect(beside.length).toBeGreaterThan(0);
  expect(below.length).toBeGreaterThan(0);
  // No line runs under the actions.
  for (const r of beside) expect(r.right).toBeLessThanOrEqual(actions.left);
  // A wrapped line below them reaches past where they start, to within a
  // character or two of the block's right padding.
  const widest = Math.max(...below.map((r) => r.right));
  const content = pre.getBoundingClientRect().right;
  expect(widest).toBeGreaterThan(actions.left);
  expect(content - widest).toBeLessThan(24);
  // The room for the actions holds no text: Copy and a selection read the code as it is.
  expect(pre.textContent).toBe(COMMAND);
  expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth);
});

it("scrolling: the actions keep a column of their own, so no line runs under them", async () => {
  show(block(COMMAND, false));
  const toggle = await waitFor(() => screen.getByTestId("block-toggle"));
  expect(toggle.getAttribute("aria-pressed")).toBe("false");
  const pre = screen.getByTestId("block-pre");
  expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);
  // The first line stays on the first line: nothing pushes it down.
  const actions = screen.getByTestId("block-actions").getBoundingClientRect();
  expect(lineBoxes(pre)[0]!.top).toBeLessThan(actions.bottom);
  expect(pre.getBoundingClientRect().right).toBeLessThanOrEqual(
    toggle.getBoundingClientRect().left,
  );
});

it("wrapping: a one-line block with only Copy keeps its line beside Copy, and 6px under it", async () => {
  show(block("pnpm install", true, "short"));
  const pre = screen.getByTestId("short-pre");
  const copy = screen.getByTestId("short-copy").getBoundingClientRect();
  const frame = screen.getByTestId("short").getBoundingClientRect();
  expect(screen.queryByTestId("short-toggle")).toBeNull();
  const lines = lineBoxes(pre);
  expect(lines).toHaveLength(1);
  expect(lines[0]!.top).toBeLessThan(copy.bottom);
  expect(lines[0]!.right).toBeLessThanOrEqual(copy.left);
  expect(Math.abs(frame.bottom - copy.bottom - 6)).toBeLessThanOrEqual(0.25);
});

it("wrapping in a phone-wide block: the lines below the actions still use the whole width", async () => {
  show(block(COMMAND, true), 360);
  const toggle = await waitFor(() => screen.getByTestId("block-toggle"));
  await waitFor(() => expect(toggle.getAttribute("aria-pressed")).toBe("true"));
  const actions = screen.getByTestId("block-actions").getBoundingClientRect();
  const pre = screen.getByTestId("block-pre");
  const lines = lineBoxes(pre);
  for (const r of lines.filter((l) => l.top < actions.bottom))
    expect(r.right).toBeLessThanOrEqual(actions.left);
  const widest = Math.max(...lines.filter((r) => r.top >= actions.bottom).map((r) => r.right));
  expect(widest).toBeGreaterThan(actions.left);
});

it("wrapping: a line wider than the scrolling block but narrower than the wrapping one keeps the toggle", async () => {
  // Measure the scrolling block: its pre's width, the actions' column, a character.
  const probe = show(block("x".repeat(40), false, "probe"));
  const probePre = screen.getByTestId("probe-pre");
  const charWidth = lineBoxes(probePre)[0]!.width / 40;
  const scrolling = probePre.clientWidth;
  const column =
    screen.getByTestId("probe-copy").getBoundingClientRect().right -
    probePre.getBoundingClientRect().right;
  probe.unmount();
  // A line half a column wider than the scrolling pre: it overflows while
  // scrolling, and would fit the wrapping pre's whole width.
  const line = "y".repeat(Math.round((scrolling + column / 2) / charWidth));
  show(block(line, false));
  const toggle = await waitFor(() => screen.getByTestId("block-toggle"));
  toggle.click();
  await waitFor(() =>
    expect(screen.getByTestId("block-toggle").getAttribute("aria-pressed")).toBe("true"),
  );
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const pressed = screen.queryByTestId("block-toggle");
  expect(pressed).not.toBeNull();
  expect(pressed!.getAttribute("aria-pressed")).toBe("true");
  pressed!.click();
  await waitFor(() =>
    expect(screen.getByTestId("block-toggle").getAttribute("aria-pressed")).toBe("false"),
  );
});
