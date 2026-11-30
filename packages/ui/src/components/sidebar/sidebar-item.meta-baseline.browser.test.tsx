import "./sidebar-item.meta-baseline.test.css";
import { afterAll, afterEach, beforeAll, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { Hash } from "lucide-react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import {
  SidebarItem,
  SidebarItemAside,
  SidebarItemChannelIcon,
  SidebarItemContent,
  SidebarItemCount,
  SidebarItemMeta,
  SidebarItemCountSeparator,
  SidebarItemSubtitle,
  SidebarItemThreadCount,
  SidebarItemTitle,
} from "./sidebar-item";

// A row's meta (a count of messages, a time) is smaller Space Mono beside the
// name in Space Grotesk: one line of text of two sizes, so the two share the
// name's baseline (alignment.md#text-of-different-sizes-on-one-line). Centered
// in the row, the meta's letters stood a pixel above the name's on a phone.
// The icon, the count sticker and the row's height stay as they were.
// Measured in the design's own fonts, in a real browser; jsdom has no layout.

const it = test.skipIf(typeof window === "undefined");

beforeAll(async () => {
  if (typeof window === "undefined") return;
  const loaded = await Promise.all(
    ['500 16px "Space Grotesk"', '400 12px "Space Mono"'].map((font) => document.fonts.load(font)),
  );
  for (const faces of loaded) expect(faces.length).toBeGreaterThan(0);
});

afterEach(cleanup);

afterAll(async () => {
  if (typeof window === "undefined") return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(414, 896);
});

async function viewport(width: number) {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(width, 800);
}

// Where a text's baseline is: an empty inline box on the baseline at its end.
function baselineOf(el: HTMLElement) {
  const probe = document.createElement("span");
  probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
  el.append(probe);
  const y = probe.getBoundingClientRect().top;
  probe.remove();
  return y;
}

const middle = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.top + r.height / 2;
};

function renderRow(inAside: boolean, threads = false) {
  const meta = (
    <SidebarItemMeta data-testid="meta">
      12
      {threads ? (
        <>
          <SidebarItemCountSeparator />
          <SidebarItemThreadCount data-testid="threads">
            <Hash />2
          </SidebarItemThreadCount>
        </>
      ) : null}
    </SidebarItemMeta>
  );
  render(
    <ThemeProvider>
      <SidebarItem data-testid="row">
        <SidebarItemChannelIcon data-testid="icon">
          <Hash />
        </SidebarItemChannelIcon>
        <SidebarItemContent>
          <SidebarItemTitle data-testid="title">ops-alerts</SidebarItemTitle>
          <SidebarItemSubtitle>Pager rotation</SidebarItemSubtitle>
        </SidebarItemContent>
        {inAside ? (
          <SidebarItemAside>
            {meta}
            <SidebarItemCount data-testid="count">3</SidebarItemCount>
          </SidebarItemAside>
        ) : (
          meta
        )}
      </SidebarItem>
    </ThemeProvider>,
  );
  return {
    row: screen.getByTestId("row"),
    title: screen.getByTestId("title"),
    meta: screen.getByTestId("meta"),
    icon: screen.getByTestId("icon"),
  };
}

// On a phone the meta's offset is 1px and the letters land on the name's
// baseline. With a mouse it is 0.29px, (0.692 × 14px − 0.759 × 12px) / 2,
// and Chromium's rounding of each face's ascent and descent to whole pixels
// moves the letters by up to 0.5px more, which the rules leave as it is
// (alignment.md#a-control-and-its-label): there the offset itself is checked.
const metaOffset = (meta: HTMLElement) =>
  parseFloat(getComputedStyle(meta).translate.split(" ")[1] ?? "0");

it("on a phone the meta stands on the name's baseline", async () => {
  await viewport(390);
  const { title, meta } = renderRow(false);
  expect(Math.abs(baselineOf(meta) - baselineOf(title))).toBeLessThan(0.5);
});

it("on a phone a meta in the aside stands on the name's baseline", async () => {
  await viewport(390);
  const { title, meta } = renderRow(true);
  expect(Math.abs(baselineOf(meta) - baselineOf(title))).toBeLessThan(0.5);
});

it("with a mouse the meta moves down by the two faces' difference", async () => {
  await viewport(1280);
  const { meta } = renderRow(true);
  expect(metaOffset(meta)).toBeCloseTo((0.692 * 14 - 0.759 * 12) / 2, 2);
});

for (const [name, width, height] of [
  ["a phone", 390, 44],
  ["a desktop", 1280, 34],
] as const) {
  // A thread count in the meta ("12 · 2") keeps the meta one line tall and
  // its number on the meta's baseline: centered, it took its baseline from
  // its icon's bottom edge, which made the line 2px taller.
  it(`on ${name} a thread count keeps the meta one line and on its baseline`, async () => {
    await viewport(width);
    const { meta } = renderRow(false, true);
    const threads = screen.getByTestId("threads");
    expect(meta.getBoundingClientRect().height).toBe(parseFloat(getComputedStyle(meta).lineHeight));
    expect(Math.abs(baselineOf(threads) - baselineOf(meta))).toBeLessThan(0.5);
  });

  it(`CONTROL: on ${name} the row, the icon and the count sticker keep their places`, async () => {
    await viewport(width);
    const { row, icon } = renderRow(true);
    expect(row.getBoundingClientRect().height).toBe(height);
    expect(Math.abs(middle(icon) - middle(row))).toBeLessThan(0.5);
    expect(Math.abs(middle(screen.getByTestId("count")) - middle(row))).toBeLessThan(0.5);
  });
}
