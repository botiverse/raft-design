/* oxlint-disable react-perf/jsx-no-new-function-as-prop, react-perf/jsx-no-new-array-as-prop, react-perf/jsx-no-new-object-as-prop --
   each scene renders once, written inline as a caller would. */
import "../filter-chip/filter-chip.test.css";
import { afterAll, afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { CircleDot, UserRound } from "lucide-react";
import { useState } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { FilterMenu, FilterMenuButton, FilterMenuChips } from "./filter-menu";
import type { FilterField, FilterMenuMessages, FilterMenuValue } from "./filter-menu";

// FilterMenu's layout (filter-menu.md): a field's values open beside its row,
// level with it; the chips are as high as the Filter button, at most 320px,
// in one line that scrolls sideways with Clear all in view at its end; a
// chip's trigger fills 2px inside the chip. Real layout only: jsdom has none.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

afterAll(async () => {
  if (typeof window === "undefined") return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(414, 896);
});

const list = new Intl.ListFormat("en", { type: "unit" });
const MESSAGES: FilterMenuMessages = {
  button: "Filter",
  buttonApplied: (count) => `Filter, ${count} applied`,
  search: { label: "Search filters", placeholder: "Filter…" },
  noMatch: (query) => `No filter matches “${query}”`,
  match: (field, option) => `${field}: ${option}`,
  chosen: (count) => (count > 0 ? `${count} chosen, opens values` : "opens values"),
  chip: (field, options) => `${field}: ${list.format(options)}`,
  removeChip: (field) => `Clear ${field}`,
  clearAll: "Clear all",
  chips: "Applied filters",
  back: "Back",
  done: "Done",
};

const PEOPLE = ["Kirby", "Tenny", "Lagoon", "Scout", "Artea", "Jasper", "Noel", "Cindy"];
const FIELDS: FilterField[] = [
  {
    key: "status",
    label: "Status",
    icon: <CircleDot aria-hidden />,
    options: ["Todo", "In progress", "Done"].map((label) => ({ value: label, label })),
  },
  {
    key: "assignee",
    label: "Assignee",
    icon: <UserRound aria-hidden />,
    options: PEOPLE.map((label) => ({ value: label, label })),
    search: { label: "Search people", placeholder: "Search", emptyLabel: "No one found" },
  },
];

function Page({
  initial = {},
  width,
  fields = FIELDS,
}: {
  initial?: FilterMenuValue;
  width: number;
  fields?: FilterField[];
}) {
  const [value, setValue] = useState<FilterMenuValue>(initial);
  return (
    <ThemeProvider>
      <div style={{ width }} className="flex flex-col gap-2 p-4">
        <FilterMenu fields={fields} value={value} onValueChange={setValue} messages={MESSAGES}>
          <div className="flex items-center gap-2">
            <FilterMenuButton data-testid="button" />
          </div>
          <FilterMenuChips data-testid="chips" />
        </FilterMenu>
      </div>
    </ThemeProvider>
  );
}

const box = (el: Element) => el.getBoundingClientRect();

it("opens a field's values beside its row, level with it", async () => {
  const { page, userEvent } = await import("vite-plus/test/browser/context");
  await page.viewport(1280, 800);
  render(<Page width={600} />);
  await userEvent.click(screen.getByTestId("button"));
  const row = await screen.findByRole("option", { name: "Status opens values" });
  await userEvent.click(row);
  const values = await screen.findByRole("listbox", { name: "Status" });
  // 4px from the row, as a submenu is from its item: its edge meets the
  // first level's, whose rows are inset 4px (lib/list-popup.ts SUBMENU_POSITION).
  const first = row.closest('[data-slot="filter-menu-popup"]')!;
  const second = values.closest('[data-slot="filter-menu-values-popup"]')!;
  await waitFor(() => expect(Math.round(box(second).left - box(row).right)).toBe(4));
  expect(Math.round(box(second).left)).toBe(Math.round(box(first).right));
  // Its first value is level with the row, as a submenu's first item is.
  const firstValue = box(screen.getByRole("option", { name: "Todo" }));
  expect(Math.abs(firstValue.top - box(row).top)).toBeLessThanOrEqual(1);
});

it("scrolls a long list of values in a ScrollArea, inside the popup", async () => {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(1280, 600);
  const many: FilterField = {
    key: "channel",
    label: "Channel",
    options: Array.from({ length: 60 }, (_, index) => ({
      value: `c${index}`,
      label: `#channel-${index}`,
    })),
  };
  render(<Page width={600} fields={[...FIELDS, many]} />);
  screen.getByTestId("button").click();
  (await screen.findByRole("option", { name: "Channel opens values" })).click();
  const values = await screen.findByRole("listbox", { name: "Channel" });
  const popup = values.closest<HTMLElement>('[data-slot="filter-menu-values-popup"]')!;
  // The list scrolls within the popup, which stays in the window.
  await waitFor(() => expect(values.scrollHeight).toBeGreaterThan(values.clientHeight + 100));
  expect(box(popup).bottom).toBeLessThanOrEqual(600);
  expect(box(values).bottom).toBeLessThanOrEqual(box(popup).bottom);
  // With ScrollArea's own scrollbar (scroll-area.md#native-scrolling), not the platform's.
  const frame = values.closest('[data-slot="filter-menu-list-frame"]')!;
  expect(getComputedStyle(values).scrollbarWidth).toBe("none");
  values.scrollTop = 200;
  await waitFor(() =>
    expect(
      frame.querySelector('[data-slot="scroll-area-scrollbar"][data-orientation="vertical"]'),
    ).toBeTruthy(),
  );
});

it("puts the chips in one line as high as the Filter button, each at most 320px", async () => {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(1280, 800);
  render(
    <Page width={560} initial={{ status: ["Todo", "In progress", "Done"], assignee: PEOPLE }} />,
  );
  const button = box(screen.getByTestId("button"));
  const chips = [...document.querySelectorAll('[data-slot="filter-menu-chip"]')].map(box);
  expect(chips).toHaveLength(2);
  for (const chip of chips) {
    expect(chip.height).toBe(button.height);
    expect(chip.width).toBeLessThanOrEqual(320);
    expect(chip.top).toBe(chips[0]!.top);
  }
  // Each field's icon keeps a chip icon's 14px, beside words that are cut.
  const icons = document.querySelectorAll('[data-slot="filter-chip-trigger"] svg');
  expect(icons).toHaveLength(2);
  for (const icon of icons) expect(box(icon).width).toBe(14);
  // The Assignee chip's words are cut, not wrapped.
  const assignee = screen.getByRole("button", { name: `Assignee: ${list.format(PEOPLE)}` });
  const text = assignee.querySelector("span:not([aria-hidden])")!;
  expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
  // The line scrolls rather than wraps, and Clear all stays in view at its end.
  const row = screen.getByRole("group", { name: "Applied filters" });
  expect(box(row).height).toBe(button.height);
  const strip = row.querySelector('[data-slot="filter-chip-row-strip"]')!;
  expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth);
  expect(strip.getAttribute("data-overflow")).toBe("end");
  const clearAll = box(screen.getByRole("button", { name: "Clear all" }));
  expect(clearAll.right).toBeLessThanOrEqual(box(row).right);
  expect(clearAll.left).toBeGreaterThanOrEqual(box(strip).right);
});

it("fills a chip's trigger 2px inside the chip, from its start to the ×", async () => {
  const { page, userEvent } = await import("vite-plus/test/browser/context");
  await page.viewport(1280, 800);
  render(<Page width={600} initial={{ status: ["Done"] }} />);
  const chip = document.querySelector('[data-slot="filter-menu-chip"]')!;
  const trigger = screen.getByRole("button", { name: "Status: Done" });
  const remove = screen.getByRole("button", { name: "Clear Status" });
  expect(box(trigger).left).toBe(box(chip).left);
  expect(box(trigger).height).toBe(box(chip).height);
  expect(box(trigger).right).toBeLessThanOrEqual(box(remove).left);
  await userEvent.hover(trigger);
  const fill = getComputedStyle(trigger, "::before");
  expect(fill.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(fill.top).toBe("2px");
  expect(fill.left).toBe("2px");
  await userEvent.unhover(document.body);
});
