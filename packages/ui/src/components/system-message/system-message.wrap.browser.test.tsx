import "./system-message.test.css";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { SystemMessage, SystemMessageContent, SystemMessageTime } from "./system-message";

// An event line that doesn't fit wraps rather than hiding its end
// (system-message.md, Behavior): a reminder notice in a 340px thread pane read
// "rem-agent set a reminder · every 3…", so nobody could see when it fires
// (slock reminder notice, 2026-12-18). Its content shrinks first, every word stays visible, the lines
// are centered, and each hairline keeps its 12px minimum.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const LONG = "rem-agent set a reminder · every 30 minutes · first Dec 18, 13:02";

function Line({ width }: { width: number }) {
  return (
    <ThemeProvider>
      <div className="bg-layer-canvas" style={{ width }} data-testid="pane">
        <SystemMessage data-testid="line">
          <SystemMessageTime>12:32 PM</SystemMessageTime>
          <SystemMessageContent data-testid="content">{LONG}</SystemMessageContent>
        </SystemMessage>
      </div>
    </ThemeProvider>
  );
}

function lineHeight(element: HTMLElement) {
  return Number.parseFloat(getComputedStyle(element).lineHeight);
}

it("a line too long for a narrow pane wraps, centered, with every word visible", () => {
  render(<Line width={340} />);
  const content = screen.getByTestId("content");
  const line = screen.getByTestId("line");
  expect(content.textContent).toBe(LONG);
  // Nothing is clipped: the text is as wide as its box and runs onto more lines.
  expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth);
  expect(content.getBoundingClientRect().height).toBeGreaterThanOrEqual(
    2 * lineHeight(content) - 1,
  );
  expect(getComputedStyle(content).textAlign).toBe("center");
  // Both hairlines are still drawn, at least 12px each.
  for (const side of ["::before", "::after"] as const) {
    expect(Number.parseFloat(getComputedStyle(line, side).width)).toBeGreaterThanOrEqual(12);
  }
});

it("a line that fits stays one line", () => {
  render(<Line width={900} />);
  const content = screen.getByTestId("content");
  expect(content.getBoundingClientRect().height).toBeLessThan(2 * lineHeight(content) - 1);
});
