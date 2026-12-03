/* oxlint-disable react-perf/jsx-no-new-function-as-prop, react-perf/jsx-no-new-array-as-prop -- each scene renders once, written inline as a caller would. */
import "./tab-bar.test.css";
import { afterEach, beforeAll, expect, test } from "vite-plus/test";
import { cleanup, render } from "@testing-library/react";
import { Tab } from "../tab/index";
import { TabBar } from "./tab-bar";

// A maximized pane's own tabs are fitted first, as in a bar with nothing squeezed, and the other panes' dimmed
// tabs get only the room left (tab-bar.md, "Merged and squeezed tabs"). Measured in a browser; jsdom has no layout.
// Before: the squeezed tabs were measured whole and taken off the room first, so a pane with one tab beside 13
// squeezed ones got a 56px stub while the dimmed tabs kept 99-146px each.

const it = test.skipIf(typeof window === "undefined");

beforeAll(async () => {
  if (typeof window === "undefined") return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(1280, 800);
});

afterEach(cleanup);

const ICON = <svg viewBox="0 0 16 16" />;
const SITES = Array.from({ length: 13 }, (_, i) => `en.wikipedia-${i + 1}.org`);

function scene(withSqueezed: boolean) {
  return (
    <div style={{ width: 1000 }}>
      <TabBar
        label="Tabs"
        value="own"
        onValueChange={() => {}}
        maximized={withSqueezed}
        onToggleMaximize={() => {}}
        squeezed={
          withSqueezed
            ? SITES.map((site) => (
                <Tab key={site} value={site} source="site" icon={ICON} title={site} squeezed />
              ))
            : undefined
        }
      >
        <Tab
          value="own"
          source="object"
          icon={ICON}
          prefix="#10"
          title="QA tabs task unread-fresh"
        />
      </TabBar>
    </div>
  );
}

const slotWidth = (value: string) =>
  document
    .querySelector<HTMLElement>(`[data-slot=tab][data-tab-value="${value}"]`)!
    .getBoundingClientRect().width;

it("a maximized pane's own tab keeps the width it has with nothing squeezed; the squeezed tabs give way", async () => {
  const { rerender } = render(scene(false));
  await document.fonts.ready;
  const alone = slotWidth("own");
  expect(alone).toBeGreaterThan(120);

  rerender(scene(true));
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(Math.abs(slotWidth("own") - alone)).toBeLessThanOrEqual(1);
  const shown = SITES.filter(
    (site) =>
      document.querySelector<HTMLElement>(`[data-slot=tab][data-tab-value="${site}"]`)!.style
        .display !== "none",
  );
  // Some fit in the room left, the rest are in All tabs (the last ones go first).
  expect(shown.length).toBeGreaterThan(0);
  expect(shown.length).toBeLessThan(SITES.length);
  expect(shown).toEqual(SITES.slice(0, shown.length));
  expect(document.querySelector("[data-tab-overflow]")).not.toBeNull();
  // The dimmed tabs shrink first: none is wider than the pane's own, none is under the floor.
  for (const site of shown) {
    expect(slotWidth(site)).toBeLessThanOrEqual(slotWidth("own"));
    expect(slotWidth(site)).toBeGreaterThanOrEqual(55.5);
  }
});
