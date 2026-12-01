import "./message-item.avatar-align.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { MessageItem } from "./message-item-root";
import { MessageItemBody, MessageItemContent } from "./message-item-content";
import { MessageItemToolbar, MessageItemToolbarButton } from "./message-item-toolbar";

const it = test.skipIf(typeof window === "undefined");
afterEach(cleanup);

// A continuation row has no header for the toolbar to cover, so the toolbar
// sits wholly above it, bottom edge on the row's top edge, and never covers
// its text (message-item.md, "The hover toolbar"; huxijin, 2026-12-01: a link
// at the end of the first line sat under it). At the top of the scroll area
// there is no room above, so it rides the edge like a full row's.

async function setup(width: number) {
  const { page, userEvent } = await import("vite-plus/test/browser/context");
  await page.viewport(width, 800);
  await userEvent.unhover(document.body);
  return userEvent;
}

function Row({ compact, onLink }: { compact?: boolean; onLink?: () => void }) {
  return (
    <MessageItem compact={compact} data-testid={compact ? "continuation" : "full"}>
      <MessageItemContent>
        <MessageItemBody>
          <p style={{ margin: 0, textAlign: "right" }}>
            {compact ? (
              <a
                href="#link"
                data-testid="link"
                onClick={(event) => {
                  event.preventDefault();
                  onLink?.();
                }}
              >
                the link at the end of the first line
              </a>
            ) : (
              "A message before it"
            )}
          </p>
        </MessageItemBody>
      </MessageItemContent>
      <MessageItemToolbar data-testid={compact ? "toolbar" : "full-toolbar"}>
        <MessageItemToolbarButton aria-label="Reply in Thread">R</MessageItemToolbarButton>
        <MessageItemToolbarButton aria-label="Save">S</MessageItemToolbarButton>
        <MessageItemToolbarButton aria-label="Forward">F</MessageItemToolbarButton>
      </MessageItemToolbar>
    </MessageItem>
  );
}

function renderList({ room, onLink }: { room: boolean; onLink?: () => void }) {
  render(
    <ThemeProvider>
      <div style={{ height: 400, overflowY: "auto", paddingTop: room ? 60 : 0 }}>
        {room ? <Row /> : null}
        <Row compact onLink={onLink} />
        <div style={{ height: 600 }} />
      </div>
    </ThemeProvider>,
  );
}

for (const width of [600, 1280]) {
  it(`a continuation row's toolbar sits wholly above the row, touching it (${width}px)`, async () => {
    const userEvent = await setup(width);
    renderList({ room: true });
    const row = screen.getByTestId("continuation");
    await userEvent.hover(row);
    const toolbar = screen.getByTestId("toolbar");
    expect(toolbar.hasAttribute("data-straddle")).toBe(false);
    expect(toolbar.getBoundingClientRect().bottom).toBeCloseTo(row.getBoundingClientRect().top, 0);
  });

  it(`a full row's toolbar still rides its top edge, half above (${width}px)`, async () => {
    const userEvent = await setup(width);
    renderList({ room: true });
    await userEvent.hover(screen.getByTestId("full"));
    const toolbar = screen.getByTestId("full-toolbar");
    const height = toolbar.getBoundingClientRect().height;
    expect(getComputedStyle(toolbar).top).toBe(`-${height / 2}px`);
  });

  it(`with no room above, a continuation row's toolbar rides the edge instead (${width}px)`, async () => {
    const userEvent = await setup(width);
    renderList({ room: false });
    await userEvent.hover(screen.getByTestId("continuation"));
    const toolbar = screen.getByTestId("toolbar");
    const height = toolbar.getBoundingClientRect().height;
    expect(toolbar.hasAttribute("data-straddle")).toBe(true);
    expect(getComputedStyle(toolbar).top).toBe(`-${height / 2}px`);
  });
}

it("a link at the end of a continuation row's first line can be clicked while the row is hovered", async () => {
  const userEvent = await setup(1280);
  let clicks = 0;
  renderList({ room: true, onLink: () => (clicks += 1) });
  await userEvent.hover(screen.getByTestId("continuation"));
  expect(getComputedStyle(screen.getByTestId("toolbar")).opacity).toBe("1");
  // Playwright clicks only an element nothing covers at its centre, so a
  // toolbar over the link fails this click.
  await userEvent.click(screen.getByTestId("link"), { timeout: 2000 });
  expect(clicks).toBe(1);
});
