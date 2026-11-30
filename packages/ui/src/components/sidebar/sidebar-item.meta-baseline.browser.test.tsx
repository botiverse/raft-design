import "./sidebar-item.test.css";
import { afterEach, expect, test } from "vite-plus/test";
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
  SidebarItemSubtitle,
  SidebarItemTitle,
} from "./sidebar-item";

// A row's meta (a count of messages, a time) is smaller Space Mono beside the
// name in Space Grotesk: one line of text of two sizes, so the two share the
// name's baseline (alignment.md#text-of-different-sizes-on-one-line). Centered
// in the row, the meta's letters stood a pixel above the name's on a phone.
// The icon, the count sticker and the row's height stay as they were.
// Measured in a real browser; jsdom has no layout.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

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

function renderRow(inAside: boolean) {
  const meta = <SidebarItemMeta data-testid="meta">12</SidebarItemMeta>;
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

for (const [name, width, height] of [
  ["a phone", 390, 44],
  ["a desktop", 1280, 34],
] as const) {
  it(`on ${name} the meta stands on the name's baseline`, async () => {
    await viewport(width);
    const { title, meta } = renderRow(false);
    expect(Math.abs(baselineOf(meta) - baselineOf(title))).toBeLessThan(0.5);
  });

  it(`on ${name} a meta in the aside stands on the name's baseline`, async () => {
    await viewport(width);
    const { title, meta } = renderRow(true);
    expect(Math.abs(baselineOf(meta) - baselineOf(title))).toBeLessThan(0.5);
  });

  it(`CONTROL: on ${name} the row, the icon and the count sticker keep their places`, async () => {
    await viewport(width);
    const { row, icon } = renderRow(true);
    expect(row.getBoundingClientRect().height).toBe(height);
    expect(Math.abs(middle(icon) - middle(row))).toBeLessThan(0.5);
    expect(Math.abs(middle(screen.getByTestId("count")) - middle(row))).toBeLessThan(0.5);
  });
}
