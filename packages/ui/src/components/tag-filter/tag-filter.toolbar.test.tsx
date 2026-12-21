/**
 * @vitest-environment jsdom
 */
import { afterEach, expect, it, vi } from "vite-plus/test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ArrowDownUp, User } from "lucide-react";
import { FitToolbar, FitToolbarGroup } from "../fit-toolbar/fit-toolbar";
import { FitToolbarButton } from "../fit-toolbar/fit-toolbar-controls";
import { ComboboxTagFilter } from "./tag-filter";

// The CI guard for TagFilter in a FitToolbar (tag-filter.md, In a
// FitToolbar): its trigger and clear × must register with the toolbar's
// composite list, not with the one Base UI's Combobox.Chips opens for the
// tags. TagFilter reaches past Chips through Base UI's internals
// (`CompositeListContext`); a Base UI change there turns this red. The
// layout-dependent half (reading order, scrolling into view) is in
// tag-filter.toolbar-keys.browser.test.tsx, which CI doesn't run.

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const PEOPLE = ["Kirby", "Tenny"] as const;
const VALUE = [...PEOPLE];
const same = (v: string) => v;
const noop = () => {};
const removeLabel = (label: string) => `Remove ${label}`;
const assigneeLabel = (labels: readonly string[]) => `Assignee: ${labels.join(", ")}`;

function renderToolbar() {
  render(
    <FitToolbar aria-label="Tasks">
      <FitToolbarGroup>
        <ComboboxTagFilter
          name="Assignee"
          icon={<User aria-hidden data-icon="inline-start" />}
          items={PEOPLE}
          value={VALUE}
          onValueChange={noop}
          labelOf={same}
          valueLabel={assigneeLabel}
          clearFilterLabel="Clear Assignee"
          clearLabel="Clear"
          removeLabel={removeLabel}
          maxTagCount={2}
        />
        <FitToolbarButton icon={<ArrowDownUp />} onClick={noop}>
          Sort
        </FitToolbarButton>
      </FitToolbarGroup>
    </FitToolbar>,
  );
  return {
    trigger: screen.getByRole("combobox", { name: "Assignee: Kirby, Tenny" }),
    clear: screen.getByRole("button", { name: "Clear Assignee" }),
    sort: screen.getByRole("button", { name: "Sort" }),
  };
}

it("registers its trigger and clear × with the toolbar: one Tab stop among them", () => {
  const { trigger, clear, sort } = renderToolbar();
  // The toolbar's roving tabindex: its first item holds the one stop.
  expect([trigger.tabIndex, clear.tabIndex, sort.tabIndex]).toEqual([0, -1, -1]);
  for (const remove of screen.getAllByRole("button", { name: /^Remove / })) {
    expect(remove.tabIndex).toBe(-1);
  }
});

it("moves with the arrow keys trigger, clear ×, the next item, and back", () => {
  // jsdom lays nothing out: every element shows, so the toolbar's reading
  // order (what is shown, line by line) is the DOM's.
  vi.spyOn(Element.prototype, "getClientRects").mockImplementation(
    () => [new DOMRect(0, 0, 10, 10)] as unknown as DOMRectList,
  );
  const { trigger, clear, sort } = renderToolbar();
  act(() => trigger.focus());
  const press = (key: string) => {
    act(() => {
      fireEvent.keyDown(document.activeElement!, { key });
    });
    return document.activeElement;
  };
  expect(press("ArrowRight")).toBe(clear);
  expect(press("ArrowRight")).toBe(sort);
  // One stop, on the item with focus: none left on the filter's own parts.
  expect([trigger.tabIndex, clear.tabIndex, sort.tabIndex]).toEqual([-1, -1, 0]);
  expect(press("ArrowLeft")).toBe(clear);
  expect(press("ArrowLeft")).toBe(trigger);
  // The stop follows focus.
  press("ArrowRight");
  expect([trigger.tabIndex, clear.tabIndex, sort.tabIndex]).toEqual([-1, 0, -1]);
});
