import "./panel-header.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { Button } from "../button/button";
import { TextLink } from "../text-link/text-link";
import { PanelNotice, PanelNoticeActions, PanelNoticeContent } from "./panel-notice";

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const REASON = "Claude Code turn failed: You've hit your weekly limit · resets 7am (UTC)";

function Notice({
  width,
  closeOnly = false,
  icon = true,
}: {
  width: number;
  closeOnly?: boolean;
  icon?: boolean;
}) {
  return (
    <ThemeProvider>
      <div style={{ width: `${width}px` }}>
        <PanelNotice data-testid="notice">
          {icon ? (
            <svg aria-hidden width="16" height="16" data-testid="icon">
              <rect width="16" height="16" />
            </svg>
          ) : null}
          <PanelNoticeContent data-testid="content">{REASON}</PanelNoticeContent>
          <PanelNoticeActions data-testid="actions">
            {closeOnly ? null : (
              <Button variant="ghost" size="icon-md" aria-label="Copy" data-testid="copy">
                <svg aria-hidden width="18" height="18" data-testid="copy-icon">
                  <rect width="18" height="18" />
                </svg>
              </Button>
            )}
            {closeOnly ? (
              <Button variant="ghost" size="icon-sm" aria-label="Close" data-testid="close">
                <svg aria-hidden width="16" height="16">
                  <rect width="16" height="16" />
                </svg>
              </Button>
            ) : (
              <TextLink data-testid="logs">View logs</TextLink>
            )}
          </PanelNoticeActions>
        </PanelNotice>
      </div>
    </ThemeProvider>
  );
}

const box = (id: string) => screen.getByTestId(id).getBoundingClientRect();

it("on a wide panel the actions sit at the end of the first line, beside the text", () => {
  render(<Notice width={720} />);
  const content = box("content");
  const actions = box("actions");
  expect(actions.left).toBeGreaterThanOrEqual(content.right);
  expect(actions.top).toBeLessThan(content.top + 20);
});

it("under 480px the actions take a line under the text, the copy icon box on the text's start", () => {
  render(<Notice width={390} />);
  const content = box("content");
  const actions = box("actions");
  expect(actions.top).toBeGreaterThanOrEqual(content.bottom - 6);
  expect(Math.abs(box("copy-icon").left - content.left)).toBeLessThanOrEqual(0.5);
  // The text takes the whole width past the icon: nothing is held for the actions.
  const notice = box("notice");
  const padding = parseFloat(getComputedStyle(screen.getByTestId("notice")).paddingRight);
  expect(Math.abs(content.right - (notice.right - padding))).toBeLessThanOrEqual(0.5);
});

it("under 480px with no lead icon the actions still start where the text does", () => {
  render(<Notice width={390} icon={false} />);
  expect(Math.abs(box("copy-icon").left - box("content").left)).toBeLessThanOrEqual(0.5);
});

it("under 480px a lone close button stays at the end of the first line", () => {
  render(<Notice width={390} closeOnly />);
  const content = box("content");
  const close = box("close");
  expect(close.left).toBeGreaterThanOrEqual(content.right);
  expect(close.top).toBeLessThan(content.top + 20);
});
