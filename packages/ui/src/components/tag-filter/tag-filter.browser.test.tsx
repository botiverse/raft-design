import "./tag-filter.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { User } from "lucide-react";
import { useState } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { PickerTriggerButton } from "../picker-trigger-button/picker-trigger-button";
import { ComboboxTagFilter } from "./tag-filter";

// TagFilter (tag-filter.md): unset as high as a PickerTriggerButton; applied
// one group of the same height, 24px tags with an 18px × 3px from the tag's
// end, two Tab stops, focus on the trigger after a × removes itself, and
// with maxTagCount="responsive" only the tags that fit. Real layout only:
// jsdom has none.

const it = test.skipIf(typeof window === "undefined");
const MODES = ["light", "dark"] as const;
const PEOPLE = ["Kirby", "Tenny", "Lagoon", "Scout"] as const;
const ALL = [...PEOPLE];
const TWO = ["Kirby", "Tenny"];
const ONE = ["Kirby"];
const NONE: string[] = [];
const same = (v: string) => v;
const removeLabel = (label: string) => `Remove ${label}`;
const assigneeLabel = (labels: readonly string[]) => `Assignee: ${labels.join(", ")}`;

afterEach(() => {
  cleanup();
});

function Filter({
  value: initial,
  width,
  maxTagCount,
  className,
}: {
  value: string[];
  width?: string;
  maxTagCount?: "responsive" | number | "none";
  className?: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <div data-testid="row" className="flex min-w-0 items-center gap-2" style={{ width }}>
      <ComboboxTagFilter
        name="Assignee"
        valueLabel={assigneeLabel}
        clearFilterLabel="Clear Assignee"
        icon={<User aria-hidden data-icon="inline-start" />}
        items={PEOPLE}
        value={value}
        onValueChange={setValue}
        labelOf={same}
        clearLabel="Clear"
        removeLabel={removeLabel}
        maxTagCount={maxTagCount}
        className={className}
        testId="filter"
      />
      <PickerTriggerButton data-testid="button">Status</PickerTriggerButton>
    </div>
  );
}

const box = (el: Element) => el.getBoundingClientRect();

for (const mode of MODES) {
  it(`is as high as a picker button, set or unset, with 24px tags and an 18px × 3px in (${mode})`, () => {
    render(
      <ThemeProvider mode={mode}>
        <Filter value={TWO} />
      </ThemeProvider>,
    );
    const group = box(screen.getByTestId("filter"));
    const button = box(screen.getByTestId("button"));
    expect(group.height).toBe(button.height);
    expect(group.top).toBe(button.top);

    const tag = screen.getAllByText("Kirby")[0]!.closest('[data-slot="tag-filter-tag"]')!;
    const remove = box(screen.getByRole("button", { name: "Remove Kirby" }));
    expect(box(tag).height).toBe(24);
    expect(remove.width).toBe(18);
    expect(remove.height).toBe(18);
    expect(box(tag).right - remove.right).toBe(3);
    expect(remove.top - box(tag).top).toBe(3);
  });
}

it("unset, is a picker button's height and width", () => {
  render(
    <ThemeProvider>
      <Filter value={NONE} />
    </ThemeProvider>,
  );
  expect(box(screen.getByTestId("filter")).height).toBe(box(screen.getByTestId("button")).height);
});

// The measure runs in a layout effect, so the first frame already shows only
// the tags that fit. A test can't tell that from a passive effect: React runs
// both before the browser paints a render a test starts (tried, 2026-12-02).
it("folds the tags that don't fit into +N when the row is narrow, keeping one", () => {
  render(
    <ThemeProvider>
      <Filter value={ALL} width="240px" />
    </ThemeProvider>,
  );
  const group = screen.getByTestId("filter");
  const shown = group.querySelectorAll('[data-slot="tag-filter-tag"]').length;
  expect(shown).toBeGreaterThanOrEqual(1);
  expect(shown).toBeLessThan(PEOPLE.length);
  expect(group.textContent).toContain(`+${PEOPLE.length - shown}`);
  expect(box(group).right).toBeLessThanOrEqual(box(screen.getByTestId("row")).right);
});

it("shows every tag when there is room, and folds again when the row narrows", async () => {
  const { rerender } = render(
    <ThemeProvider>
      <div style={{ width: 900 }} data-testid="outer">
        <Filter value={TWO} />
      </div>
    </ThemeProvider>,
  );
  const group = screen.getByTestId("filter");
  expect(group.querySelectorAll('[data-slot="tag-filter-tag"]').length).toBe(2);
  rerender(
    <ThemeProvider>
      <div style={{ width: 900 }} data-testid="outer">
        <Filter value={TWO} width="200px" />
      </div>
    </ThemeProvider>,
  );
  await waitFor(() =>
    expect(group.querySelectorAll('[data-slot="tag-filter-tag"]').length).toBe(1),
  );
  expect(group.textContent).toContain("+1");
});

it("wraps every tag onto more lines with maxTagCount none", () => {
  render(
    <ThemeProvider>
      <Filter value={ALL} width="200px" maxTagCount="none" />
    </ThemeProvider>,
  );
  const group = screen.getByTestId("filter");
  expect(group.querySelectorAll('[data-slot="tag-filter-tag"]').length).toBe(PEOPLE.length);
  expect(group.textContent).not.toContain("+");
  expect(box(group).height).toBeGreaterThan(box(screen.getByTestId("button")).height);
});

it("takes two Tab stops, the trigger and the clear ×, and refocuses the trigger after clearing", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(
    <ThemeProvider>
      <button type="button">before</button>
      <Filter value={TWO} />
    </ThemeProvider>,
  );
  screen.getByRole("button", { name: "before" }).focus();
  await userEvent.keyboard("{Tab}");
  const trigger = screen.getByRole("combobox", { name: "Assignee: Kirby, Tenny" });
  expect(document.activeElement).toBe(trigger);
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Clear Assignee" }));
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(screen.queryByRole("button", { name: "Clear Assignee" })).toBeNull());
  expect(document.activeElement).toBe(screen.getByRole("combobox", { name: "Assignee" }));
});

it("moves focus to the trigger when a tag's × removes the last value", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(
    <ThemeProvider>
      <Filter value={ONE} />
    </ThemeProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Remove Kirby" }));
  await waitFor(() => expect(screen.queryByRole("button", { name: "Remove Kirby" })).toBeNull());
  expect(document.activeElement).toBe(screen.getByRole("combobox", { name: "Assignee" }));
});

it("keeps focus on the trigger when a tag's × removes one of several values", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(
    <ThemeProvider>
      <Filter value={TWO} />
    </ThemeProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Remove Kirby" }));
  await waitFor(() => expect(screen.queryByRole("button", { name: "Remove Kirby" })).toBeNull());
  expect(document.activeElement).toBe(screen.getByRole("combobox", { name: "Assignee: Tenny" }));
});

// The ruler measures with the parts' own classes: what it measures is what
// renders, so a change to the tag or the button can't make the fit wrong.
for (const mode of MODES) {
  it(`measures in its ruler the widths the parts render at (${mode})`, () => {
    render(
      <ThemeProvider mode={mode}>
        <Filter value={TWO} />
      </ThemeProvider>,
    );
    const group = screen.getByTestId("filter");
    const ruler = document.querySelector('[data-slot="tag-filter-ruler"]')!;
    const width = (el: Element) => el.getBoundingClientRect().width;
    const tags = [...group.querySelectorAll('[data-slot="tag-filter-tag"]')].map(width);
    const measured = [...ruler.querySelectorAll("[data-measure=tag]")].map(width);
    expect(measured).toEqual(tags);
    const fixed = ruler.querySelectorAll("[data-measure=fixed]");
    expect(width(fixed[0]!)).toBe(width(screen.getByTestId("filter-trigger")));
    expect(width(fixed[1]!)).toBe(width(screen.getByRole("button", { name: "Clear Assignee" })));
  });
}

it("draws the name's hover inside the group, rounded and 2px from its edge", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(
    <ThemeProvider>
      <Filter value={TWO} />
    </ThemeProvider>,
  );
  const trigger = screen.getByTestId("filter-trigger");
  await userEvent.hover(trigger);
  expect(getComputedStyle(trigger).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  const before = getComputedStyle(trigger, "::before");
  expect(before.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(before.top).toBe("2px");
  expect(before.left).toBe("2px");
  expect(parseFloat(before.borderTopRightRadius)).toBeGreaterThan(0);
  expect(parseFloat(before.borderBottomRightRadius)).toBeGreaterThan(0);
});

it("is at most 320px by default, and a caller's max-w-* replaces the cap", () => {
  const { unmount } = render(
    <ThemeProvider>
      <Filter value={ALL} width="900px" />
    </ThemeProvider>,
  );
  const capped = screen.getByTestId("filter");
  expect(box(capped).width).toBeLessThanOrEqual(320);
  const cappedTags = capped.querySelectorAll('[data-slot="tag-filter-tag"]').length;
  expect(cappedTags).toBeLessThan(PEOPLE.length);
  unmount();
  render(
    <ThemeProvider>
      <Filter value={ALL} width="900px" className="max-w-full" />
    </ThemeProvider>,
  );
  const wide = screen.getByTestId("filter");
  expect(wide.querySelectorAll('[data-slot="tag-filter-tag"]').length).toBe(PEOPLE.length);
  expect(wide.textContent).not.toContain("+");
});

// When even one tag doesn't fit beside the name, the tag gives way, not the
// name: at 280px (the Forward dialog's column), "Destinations [Private c… ×] +2".
const KINDS = ["Private chats", "Channels", "Lounges"] as const;
const KINDS_VALUE = [...KINDS];
const noop = () => {};
const destinationsLabel = (labels: readonly string[]) => `Destinations: ${labels.join(", ")}`;
it("truncates the tag before the name when one tag doesn't fit (280px)", () => {
  render(
    <ThemeProvider>
      <div data-testid="row" style={{ width: 280 }}>
        <ComboboxTagFilter
          name="Destinations"
          icon={<User aria-hidden data-icon="inline-start" />}
          items={KINDS}
          value={KINDS_VALUE}
          onValueChange={noop}
          labelOf={same}
          valueLabel={destinationsLabel}
          clearFilterLabel="Clear filter"
          clearLabel="Clear"
          removeLabel={removeLabel}
          className="max-w-full"
          testId="filter"
        />
      </div>
    </ThemeProvider>,
  );
  const group = screen.getByTestId("filter");
  expect(box(group).right).toBeLessThanOrEqual(box(screen.getByTestId("row")).right);
  const name = screen.getByTestId("filter-trigger").querySelector("span.truncate")!;
  expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth);
  const tags = group.querySelectorAll('[data-slot="tag-filter-tag"]');
  expect(tags.length).toBe(1);
  const label = tags[0]!.querySelector("span.truncate")!;
  expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
  expect(group.textContent).toContain("+2");
  expect(box(screen.getByRole("button", { name: "Remove Private chats" })).width).toBe(18);
});

const PEOPLE_SEARCH = { label: "Search people", placeholder: "Search" };
function SearchFilter() {
  const [value, setValue] = useState<string[]>(["Kirby"]);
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
      search={PEOPLE_SEARCH}
      testId="filter"
    />
  );
}

it("with a search, focuses it when opened by the mouse, and Enter takes the first match", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(
    <ThemeProvider>
      <SearchFilter />
    </ThemeProvider>,
  );
  await userEvent.click(screen.getByTestId("filter-trigger"));
  const search = await screen.findByRole("combobox", { name: "Search people" });
  await waitFor(() => expect(document.activeElement).toBe(search));
  await userEvent.keyboard("Ten{Enter}");
  await waitFor(() => expect(screen.getByRole("button", { name: "Remove Tenny" })).toBeTruthy());
});
