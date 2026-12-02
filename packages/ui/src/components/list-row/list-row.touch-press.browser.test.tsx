import "./list-row.test.css";
import { afterEach, beforeEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "../context-menu";
import { ListRow, ListRowBody, ListRowGroup, ListRowTitle } from "./list-row";

// A finger's press shows on touch-down (design/patterns/lists.md#rules): the
// browser's own :active comes only once it knows the touch isn't a scroll
// (headless Chromium under CDP touch never sets it while the finger is down),
// so before this a tap on a row showed no press at all. Real touch input
// through CDP, in a scroller as in a sheet or a list. Touch emulation runs
// this file in a browser of its own (vite.config.ts).

const it = test.skipIf(typeof window === "undefined");

async function cdp() {
  const { cdp } = await import("vite-plus/test/browser/context");
  return cdp();
}

beforeEach(async () => {
  if (typeof window === "undefined") return;
  await (
    await cdp()
  ).send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
});

afterEach(async () => {
  cleanup();
  if (typeof window === "undefined") return;
  await (await cdp()).send("Emulation.setTouchEmulationEnabled", { enabled: false });
});

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function touch(type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) {
  // CDP's coordinates are the top page's; the test runs in an iframe of it.
  const offset = window.frameElement?.getBoundingClientRect() ?? { left: 0, top: 0 };
  await (
    await cdp()
  ).send("Input.dispatchTouchEvent", {
    type,
    touchPoints: type === "touchEnd" ? [] : [{ x: offset.left + x, y: offset.top + y, id: 1 }],
  });
}

const TRANSPARENT = "rgba(0, 0, 0, 0)";

/** The fill on a cell's shape (its ::before). */
const shapeFill = (row: Element) => getComputedStyle(row, "::before").backgroundColor;

/** Tailwind rules are injected on demand: poll until the value settles. */
async function settled(read: () => string): Promise<string> {
  let prev = "";
  let next = read();
  for (let i = 0; i < 50 && next !== prev; i += 1) {
    prev = next;
    await wait(50);
    next = read();
  }
  return next;
}

function renderRows(props: { pressed?: boolean } = {}) {
  render(
    <ThemeProvider>
      <div style={{ width: 360, height: 300, overflowY: "auto" }}>
        <div className="flex flex-col gap-0.5 py-2">
          <ListRow variant="entry" action cell data-testid="copy" {...props}>
            <ListRowBody>
              <ListRowTitle>Copy link</ListRowTitle>
            </ListRowBody>
          </ListRow>
          <ListRow variant="entry" action cell data-testid="other">
            <ListRowBody>
              <ListRowTitle>Forward</ListRowTitle>
            </ListRowBody>
          </ListRow>
          <ListRowGroup>
            <ListRow variant="plain" data-testid="setting">
              <ListRowBody>
                <ListRowTitle>Notifications</ListRowTitle>
              </ListRowBody>
            </ListRow>
          </ListRowGroup>
          <div style={{ height: 2000 }} />
        </div>
      </div>
    </ThemeProvider>,
  );
  const row = (id: string) => screen.getByTestId(id);
  const center = (id: string) => {
    const box = row(id).getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };
  return { row, center };
}

it("a cell shows its press fill the frame the finger lands, and drops it when the finger lifts", async () => {
  const { row, center } = renderRows();
  await settled(() => getComputedStyle(row("copy")).paddingLeft);
  expect(shapeFill(row("copy"))).toBe(TRANSPARENT);
  const { x, y } = center("copy");
  await touch("touchStart", x, y);
  await frame();
  expect(row("copy").hasAttribute("data-pressing")).toBe(true);
  expect(shapeFill(row("copy"))).not.toBe(TRANSPARENT);
  expect(row("other").hasAttribute("data-pressing")).toBe(false);
  await touch("touchEnd", x, y);
  // It lets go a frame after the lift, so the click can take it over.
  await frame();
  await frame();
  expect(row("copy").hasAttribute("data-pressing")).toBe(false);
});

it("a finger that moves past 10px is a scroll: the press clears while it is still down", async () => {
  const { row, center } = renderRows();
  await settled(() => getComputedStyle(row("copy")).paddingLeft);
  const { x, y } = center("copy");
  await touch("touchStart", x, y);
  await frame();
  await touch("touchMove", x, y - 6);
  await frame();
  expect(row("copy").hasAttribute("data-pressing"), "6px is still a tap").toBe(true);
  await touch("touchMove", x, y - 16);
  await frame();
  expect(row("copy").hasAttribute("data-pressing"), "16px is a scroll").toBe(false);
  expect(shapeFill(row("copy"))).toBe(TRANSPARENT);
  await touch("touchEnd", x, y - 16);
});

it("a settings row (no cell) presses at touch-down too, with the medium overlay", async () => {
  const { row, center } = renderRows();
  await settled(() => getComputedStyle(row("setting")).paddingLeft);
  const rest = getComputedStyle(row("setting")).backgroundImage;
  const { x, y } = center("setting");
  await touch("touchStart", x, y);
  await frame();
  expect(row("setting").hasAttribute("data-pressing")).toBe(true);
  expect(getComputedStyle(row("setting")).backgroundImage).not.toBe(rest);
  await touch("touchEnd", x, y);
});

it("`pressed` holds the press fill with no finger on the row", async () => {
  const { row } = renderRows({ pressed: true });
  const fill = await settled(() => shapeFill(row("copy")));
  expect(row("copy").hasAttribute("data-pressing")).toBe(true);
  expect(fill).not.toBe(TRANSPARENT);
});

it("a long press that opens the row's menu shows the hover fill while the menu is open, not the press", async () => {
  render(
    <ThemeProvider>
      <div style={{ width: 360 }}>
        <div className="flex flex-col gap-0.5 py-2">
          <ContextMenu>
            <ContextMenuTrigger
              render={
                <ListRow variant="entry" action cell data-testid="menu-row">
                  <ListRowBody>
                    <ListRowTitle>#launch-week</ListRowTitle>
                  </ListRowBody>
                </ListRow>
              }
            />
            <ContextMenuContent>
              <ContextMenuItem>Mark as read</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
          {/* The fills to compare with: a row with its menu open, and a pressed one. */}
          <ListRow variant="entry" action cell data-popup-open="" data-testid="hover-ref">
            <ListRowBody>
              <ListRowTitle>Reference: menu open</ListRowTitle>
            </ListRowBody>
          </ListRow>
          <ListRow variant="entry" action cell pressed data-testid="press-ref">
            <ListRowBody>
              <ListRowTitle>Reference: pressed</ListRowTitle>
            </ListRowBody>
          </ListRow>
        </div>
      </div>
    </ThemeProvider>,
  );
  const row = screen.getByTestId("menu-row");
  const hover = await settled(() => shapeFill(screen.getByTestId("hover-ref")));
  const press = await settled(() => shapeFill(screen.getByTestId("press-ref")));
  expect(hover).not.toBe(press);
  const box = row.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  await touch("touchStart", x, y);
  await frame();
  expect(shapeFill(row), "pressed on touch-down").toBe(press);
  // Base UI opens a context menu after a 500ms long press.
  await wait(650);
  expect(await screen.findByText("Mark as read")).toBeTruthy();
  expect(row.hasAttribute("data-popup-open")).toBe(true);
  expect(shapeFill(row), "the finger is still down, the menu is open").toBe(hover);
  await touch("touchEnd", x, y);
});
