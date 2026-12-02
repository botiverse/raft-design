import "../fit-toolbar/fit-toolbar.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { CircleDot, User } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { FitToolbar, FitToolbarGroup } from "../fit-toolbar/fit-toolbar";
import { ComboboxTagFilter } from "./tag-filter";

// TagFilter in a FitToolbar (tag-filter.md, fit-toolbar.md): it doesn't
// measure its parent's room there, the toolbar does. Narrowed, its tags fold
// to the first one and +N first (`tags`), then its name gives way to its icon
// (`label`), the trigger's name and tooltip keeping the name and every value.
// Two filters in one group fold together. The clear ×'s seam is as far from
// a tag as from +N, and as far from either as from the × glyph. A group the
// search empties hides with its heading and separator. Real layout only.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const el = (id: string) => screen.getByTestId(id);
const width = (id: string) => el(id).getBoundingClientRect().width;
const tagsShown = (id: string) =>
  [...el(id).querySelectorAll('[data-slot="tag-filter-tag"]')].filter(
    (tag) => tag.getClientRects().length > 0,
  ).length;
const moreShown = (id: string) =>
  [...el(id).querySelectorAll('[data-slot="tag-filter-more"]')]
    .filter((more) => more.getClientRects().length > 0)
    .map((more) => more.textContent);

// Short enough that all three fit the 320px cap.
const PEOPLE = ["Ann", "Bo", "Cy"] as const;
const STATUSES = ["P0", "P1", "P2"] as const;
const same = (v: string) => v;
const removeLabel = (label: string) => `Remove ${label}`;
const assigneeLabel = (labels: readonly string[]) => `Assignee: ${labels.join(", ")}`;
const statusLabel = (labels: readonly string[]) => `Status: ${labels.join(", ")}`;

function Assignee({ tagsOrder, labelOrder }: { tagsOrder?: number; labelOrder?: number }) {
  const [value, setValue] = useState<string[]>([...PEOPLE]);
  return (
    <ComboboxTagFilter
      name="Assignee"
      icon={<User aria-hidden data-icon="inline-start" />}
      items={PEOPLE}
      value={value}
      onValueChange={setValue}
      labelOf={same}
      valueLabel={assigneeLabel}
      clearFilterLabel="Clear Assignee"
      clearLabel="Clear"
      removeLabel={removeLabel}
      tagsOrder={tagsOrder}
      labelOrder={labelOrder}
      testId="assignee"
    />
  );
}

function Status({ tagsOrder }: { tagsOrder?: number }) {
  const [value, setValue] = useState<string[]>([...STATUSES]);
  return (
    <ComboboxTagFilter
      name="Status"
      icon={<CircleDot aria-hidden data-icon="inline-start" />}
      items={STATUSES}
      value={value}
      onValueChange={setValue}
      labelOf={same}
      valueLabel={statusLabel}
      clearFilterLabel="Clear Status"
      clearLabel="Clear"
      removeLabel={removeLabel}
      tagsOrder={tagsOrder}
      testId="status"
    />
  );
}

function inRegion(region: number, ui: ReactNode) {
  return render(
    <ThemeProvider mode="light">
      <div style={{ width: region }} data-testid="region">
        <FitToolbar aria-label="Tasks" className="gap-2" data-testid="bar">
          {ui}
        </FitToolbar>
      </div>
    </ThemeProvider>,
  );
}

async function resize(region: number) {
  el("region").style.width = `${region}px`;
  await frame();
  await frame();
}

async function wide() {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(1280, 800);
}

it("narrowed, folds its tags into +N first, then its name gives way to its icon", async () => {
  await wide();
  inRegion(
    900,
    <FitToolbarGroup className="gap-2">
      <Assignee tagsOrder={10} labelOrder={20} />
    </FitToolbarGroup>,
  );
  await frame();
  const filter = el("assignee");
  // In a FitToolbar it shows every tag the 320px cap holds: here all three.
  expect(filter.hasAttribute("data-fit-tags")).toBe(false);
  expect(tagsShown("assignee")).toBe(3);
  expect(moreShown("assignee")).toEqual([]);
  const full = width("assignee");
  expect(full).toBeLessThanOrEqual(320);

  // A little less room than the whole filter: the tags fold, the name stays.
  await resize(full - 4);
  await waitFor(() => expect(filter.hasAttribute("data-fit-tags")).toBe(true));
  expect(filter.hasAttribute("data-fit-label")).toBe(false);
  expect(tagsShown("assignee")).toBe(1);
  expect(moreShown("assignee")).toEqual(["+2"]);
  const name = el("assignee-trigger").querySelector("span.truncate")!;
  expect(name.getClientRects().length).toBe(1);
  const folded = width("assignee");
  expect(folded).toBeLessThan(full - 4);
  // Items in a FitToolbar don't shrink: it is its own width, not the room's.
  expect(el("bar").getBoundingClientRect().right).toBeLessThanOrEqual(
    el("region").getBoundingClientRect().right,
  );

  // Less room still: the name gives way, its icon stays.
  await resize(folded - 4);
  await waitFor(() => expect(filter.hasAttribute("data-fit-label")).toBe(true));
  expect(filter.hasAttribute("data-fit-tags")).toBe(true);
  expect(name.getClientRects().length).toBe(0);
  expect(el("assignee-trigger").querySelector("svg")!.getClientRects().length).toBe(1);
  expect(width("assignee")).toBeLessThan(folded);
  // Its name and tooltip keep the filter's name and every value.
  const trigger = screen.getByRole("combobox", { name: "Assignee: Ann, Bo, Cy" });
  expect(trigger).toBe(el("assignee-trigger"));
  const { userEvent } = await import("vite-plus/test/browser/context");
  await userEvent.hover(trigger);
  await waitFor(
    () =>
      expect(document.querySelector("[data-slot=tooltip-content]")?.textContent).toBe(
        "Assignee: Ann, Bo, Cy",
      ),
    { timeout: 3000 },
  );
  await userEvent.unhover(trigger);

  // Wide again: everything back.
  await resize(900);
  await waitFor(() => expect(filter.hasAttribute("data-fit-tags")).toBe(false));
  expect(filter.hasAttribute("data-fit-label")).toBe(false);
  expect(tagsShown("assignee")).toBe(3);
});

it("refuses its label step without an icon", async () => {
  await wide();
  function NoIcon() {
    const [value, setValue] = useState<string[]>([...PEOPLE]);
    return (
      <ComboboxTagFilter
        name="Assignee"
        items={PEOPLE}
        value={value}
        onValueChange={setValue}
        labelOf={same}
        valueLabel={assigneeLabel}
        clearFilterLabel="Clear Assignee"
        clearLabel="Clear"
        removeLabel={removeLabel}
        tagsOrder={10}
        labelOrder={20}
        testId="assignee"
      />
    );
  }
  inRegion(
    120,
    <FitToolbarGroup className="gap-2">
      <NoIcon />
    </FitToolbarGroup>,
  );
  await frame();
  await frame();
  expect(el("assignee").hasAttribute("data-fit-tags")).toBe(true);
  expect(el("assignee").hasAttribute("data-fit-label")).toBe(false);
});

it("folds two filters in one group together, and unfolds them together", async () => {
  await wide();
  inRegion(
    1000,
    <FitToolbarGroup className="gap-2" data-testid="filters">
      <Status tagsOrder={10} />
      <Assignee tagsOrder={10} />
    </FitToolbarGroup>,
  );
  await frame();
  expect(tagsShown("status")).toBe(3);
  expect(tagsShown("assignee")).toBe(3);
  const full = width("filters");

  // Folding the last filter alone would fit; the group folds both.
  await resize(full - 4);
  await waitFor(() => expect(el("assignee").hasAttribute("data-fit-tags")).toBe(true));
  expect(el("status").hasAttribute("data-fit-tags")).toBe(true);
  expect(tagsShown("status")).toBe(1);
  expect(moreShown("status")).toEqual(["+2"]);
  expect(tagsShown("assignee")).toBe(1);

  await resize(full + 4);
  await waitFor(() => expect(el("assignee").hasAttribute("data-fit-tags")).toBe(false));
  expect(el("status").hasAttribute("data-fit-tags")).toBe(false);
  expect(tagsShown("status")).toBe(3);
});

const noop = () => {};
const ONE = ["Ann"];
const ALL_PEOPLE = [...PEOPLE];

/** The seam's box: the clear ×'s ::before, 1px wide. */
function seam(clear: Element) {
  const before = getComputedStyle(clear, "::before");
  const left = clear.getBoundingClientRect().left + parseFloat(before.left);
  return { left, right: left + parseFloat(before.width) };
}

function Seamed({ value, maxTagCount }: { value: string[]; maxTagCount?: number }) {
  return (
    <ThemeProvider mode="light">
      <ComboboxTagFilter
        name="Assignee"
        icon={<User aria-hidden data-icon="inline-start" />}
        items={PEOPLE}
        value={value}
        onValueChange={noop}
        labelOf={same}
        valueLabel={assigneeLabel}
        clearFilterLabel="Clear Assignee"
        clearLabel="Clear"
        removeLabel={removeLabel}
        maxTagCount={maxTagCount}
        testId="filter"
      />
    </ThemeProvider>
  );
}

it("keeps the clear ×'s seam as far from a tag as from +N, and as far from the × glyph", () => {
  const spaces = (before: Element) => {
    const clear = screen.getByRole("button", { name: "Clear Assignee" });
    const line = seam(clear);
    const glyph = clear.querySelector("svg")!.getBoundingClientRect();
    return {
      before: line.left - before.getBoundingClientRect().right,
      after: glyph.left - line.right,
    };
  };
  const { unmount } = render(<Seamed value={ONE} />);
  const tag = el("filter").querySelector('[data-slot="tag-filter-tag"]')!;
  const afterTag = spaces(tag);
  expect(afterTag.before).toBeCloseTo(afterTag.after, 0);
  unmount();

  render(<Seamed value={ALL_PEOPLE} maxTagCount={1} />);
  const count = el("filter").querySelector('[data-slot="combobox-trigger-count"]')!;
  const afterMore = spaces(count);
  expect(afterMore.before).toBeCloseTo(afterMore.after, 0);
  expect(afterMore.before).toBeCloseTo(afterTag.before, 0);
  expect(afterTag.before).toBeGreaterThanOrEqual(4);
});

const GROUPS = [
  { items: ["me", "none"] },
  { label: "People", items: ["Kirby", "Tenny"] },
  { label: "Bots", items: ["Scout"] },
] as const;
const SHORTCUTS: Record<string, string> = { me: "Me", none: "Unassigned" };
const shortcutLabel = (v: string) => SHORTCUTS[v] ?? v;
const SEARCH = { label: "Search people", placeholder: "Search" };

function Grouped() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <ThemeProvider mode="light">
      <ComboboxTagFilter
        name="Assignee"
        groups={GROUPS}
        value={value}
        onValueChange={setValue}
        labelOf={shortcutLabel}
        valueLabel={assigneeLabel}
        clearFilterLabel="Clear Assignee"
        clearLabel="Clear"
        removeLabel={removeLabel}
        search={SEARCH}
        emptyLabel="No match"
        testId="filter"
      />
    </ThemeProvider>
  );
}

it("hides a group the search empties, with its heading and the separator before it", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<Grouped />);
  await userEvent.click(el("filter-trigger"));
  const input = await screen.findByRole("combobox", { name: "Search people" });
  await waitFor(() => expect(document.activeElement).toBe(input));
  const list = screen.getByRole("listbox");
  const visible = (selector: string) =>
    [...list.querySelectorAll(selector)].filter((node) => node.getClientRects().length > 0);
  const headings = () => visible('[data-slot="combobox-group-label"]').map((h) => h.textContent);
  const separators = () => visible('[data-slot="tag-filter-group-separator"]').length;
  expect(headings()).toEqual(["People", "Bots"]);
  expect(separators()).toBe(2);

  await userEvent.keyboard("Scout");
  await waitFor(() => expect(headings()).toEqual(["Bots"]));
  expect(separators()).toBe(0);
  expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Scout"]);

  await userEvent.clear(input);
  await userEvent.keyboard("e");
  // Me and Tenny: the unlabelled group, then People, one separator between.
  await waitFor(() => expect(headings()).toEqual(["People"]));
  expect(separators()).toBe(1);
  const option = screen.getByRole("option", { name: "Me" });
  const line = visible('[data-slot="tag-filter-group-separator"]')[0]!;
  expect(line.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    option.getBoundingClientRect().bottom,
  );
});
