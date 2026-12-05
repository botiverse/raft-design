import "./panel-header.test.css";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { Button } from "../button/button";
import { TextLink } from "../text-link/text-link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu/dropdown-menu";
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

it("under 480px a frameless text button's label starts where the text does", () => {
  render(
    <ThemeProvider>
      <div style={{ width: "390px" }}>
        <PanelNotice>
          <svg aria-hidden width="16" height="16">
            <rect width="16" height="16" />
          </svg>
          <PanelNoticeContent data-testid="content">The version didn't load.</PanelNoticeContent>
          <PanelNoticeActions>
            <Button variant="ghost" size="md" data-testid="retry">
              Retry
            </Button>
          </PanelNoticeActions>
        </PanelNotice>
      </div>
    </ThemeProvider>,
  );
  const retry = screen.getByTestId("retry");
  const range = document.createRange();
  range.selectNodeContents(retry);
  const label = [...range.getClientRects()].reduce((min, r) => Math.min(min, r.left), Infinity);
  const text = document.createRange();
  text.selectNodeContents(screen.getByTestId("content"));
  expect(Math.abs(label - text.getClientRects()[0]!.left)).toBeLessThanOrEqual(1);
});

// Kirby (raft-design#1628): Base UI puts focus guards beside a menu's trigger
// while it is open; they are not a labelled action, so a ⋯ and a × don't drop
// under the text when the menu opens.
it("under 480px a ⋯ menu and a × stay on the first line while the menu is open", async () => {
  render(
    <ThemeProvider>
      <div style={{ width: "390px" }}>
        <PanelNotice>
          <PanelNoticeContent data-testid="content">{REASON}</PanelNoticeContent>
          <PanelNoticeActions data-testid="actions">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon-md" aria-label="More" />}
                data-testid="more"
              >
                <svg aria-hidden width="18" height="18">
                  <rect width="18" height="18" />
                </svg>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Snooze</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon-sm" aria-label="Close">
              <svg aria-hidden width="16" height="16">
                <rect width="16" height="16" />
              </svg>
            </Button>
          </PanelNoticeActions>
        </PanelNotice>
      </div>
    </ThemeProvider>,
  );
  const before = box("more");
  expect(before.left).toBeGreaterThanOrEqual(box("content").right);
  const { userEvent } = await import("vite-plus/test/browser/context");
  await userEvent.click(screen.getByTestId("more"));
  await screen.findByRole("menu");
  const actions = screen.getByTestId("actions");
  await vi.waitFor(() =>
    expect(actions.querySelector("[data-base-ui-focus-guard]")).not.toBeNull(),
  );
  const after = box("more");
  expect(after.left).toBe(before.left);
  expect(after.top).toBe(before.top);
});
