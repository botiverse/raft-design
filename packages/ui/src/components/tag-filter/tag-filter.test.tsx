/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ComboboxTagFilter, fitTagCount } from "./tag-filter";
import type { ComboboxTagFilterProps } from "./tag-filter";

afterEach(() => {
  cleanup();
});

describe("fitTagCount", () => {
  const base = { fixed: 100, more: 20, gap: 4 };
  it("keeps every tag when they all fit", () => {
    expect(fitTagCount({ ...base, tags: [50, 50], room: 300 })).toBe(2);
  });
  it("folds the tags that don't fit into +N, counting +N's own width", () => {
    // 100 + 54 + 54 + 24 = 232 > 220; 100 + 54 + 24 = 178 fits.
    expect(fitTagCount({ ...base, tags: [50, 50, 50], room: 220 })).toBe(1);
    expect(fitTagCount({ ...base, tags: [50, 50, 50], room: 232 })).toBe(2);
  });
  it("always keeps one tag", () => {
    expect(fitTagCount({ ...base, tags: [50, 50], room: 10 })).toBe(1);
  });
  it("is 0 with no tags", () => {
    expect(fitTagCount({ ...base, tags: [], room: 10 })).toBe(0);
  });
});

const ITEMS = ["Kirby", "Tenny", "Lagoon"] as const;
const same = (v: string) => v;
const removeLabel = (label: string) => `Remove ${label}`;
const assigneeLabel = (labels: readonly string[]) => `Assignee: ${labels.join(", ")}`;

function renderFilter(
  value: string[],
  props: Partial<Omit<ComboboxTagFilterProps<string>, "items" | "groups">> = {},
) {
  const onValueChange = vi.fn();
  render(
    <ComboboxTagFilter
      name="Assignee"
      valueLabel={assigneeLabel}
      clearFilterLabel="Clear Assignee"
      items={ITEMS}
      value={value}
      onValueChange={onValueChange}
      labelOf={same}
      clearLabel="Clear"
      removeLabel={removeLabel}
      maxTagCount={2}
      {...props}
    />,
  );
  return onValueChange;
}

describe("ComboboxTagFilter", () => {
  it("unset, is one trigger that says the filter's name", () => {
    renderFilter([]);
    expect(screen.getByRole("group", { name: "Assignee" }).hasAttribute("data-has-value")).toBe(
      false,
    );
    expect(screen.getByRole("combobox").textContent).toBe("Assignee");
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Clear Assignee" })).toBeNull();
  });

  it("applied, names every value on the trigger, hidden ones included", () => {
    renderFilter(["Kirby", "Tenny", "Lagoon"]);
    const group = screen.getByRole("group", { name: "Assignee" });
    expect(group.hasAttribute("data-has-value")).toBe(true);
    const trigger = screen.getByRole("combobox", { name: "Assignee: Kirby, Tenny, Lagoon" });
    expect(trigger.getAttribute("title")).toBe("Assignee: Kirby, Tenny, Lagoon");
    expect(group.textContent).toContain("+1");
    expect(screen.queryByRole("button", { name: "Remove Lagoon" })).toBeNull();
  });

  it("has two Tab stops: the trigger and the clear ×", () => {
    renderFilter(["Kirby", "Tenny"]);
    expect(screen.getByRole("button", { name: "Remove Kirby" }).tabIndex).toBe(-1);
    expect(screen.getByRole("button", { name: "Remove Tenny" }).tabIndex).toBe(-1);
    expect(screen.getByRole("button", { name: "Clear Assignee" }).tabIndex).toBe(0);
  });

  it("clears the filter with the clear ×", () => {
    const onValueChange = renderFilter(["Kirby", "Tenny"]);
    fireEvent.click(screen.getByRole("button", { name: "Clear Assignee" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("removes one value with its tag's ×", () => {
    const onValueChange = renderFilter(["Kirby", "Tenny"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove Kirby" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["Tenny"]);
  });

  it("without clearable, has no clear ×", () => {
    renderFilter(["Kirby"], { clearable: false });
    expect(screen.queryByRole("button", { name: "Clear Assignee" })).toBeNull();
  });
});

const zhList = new Intl.ListFormat("zh", { type: "unit" });
const zhValueLabel = (labels: readonly string[]) => `负责人：${zhList.format(labels)}`;
const zhRemoveLabel = (label: string) => `移除 ${label}`;
const onZhChange = vi.fn();
const ZH_VALUE = ["Kirby", "Tenny"];

describe("ComboboxTagFilter's sentences", () => {
  it("takes the trigger's name and the clear ×'s name from the caller, in its language", () => {
    render(
      <ComboboxTagFilter
        name="负责人"
        items={ITEMS}
        value={ZH_VALUE}
        onValueChange={onZhChange}
        labelOf={same}
        valueLabel={zhValueLabel}
        clearFilterLabel="清除负责人"
        clearLabel="清除"
        removeLabel={zhRemoveLabel}
        maxTagCount={2}
      />,
    );
    expect(screen.getByRole("combobox").getAttribute("aria-label")).toBe(
      `负责人：${zhList.format(["Kirby", "Tenny"])}`,
    );
    expect(screen.getByRole("button", { name: "清除负责人" })).toBeTruthy();
  });
});

const EMPTY: string[] = [];
const GROUPS = [
  { items: ["me", "none"] },
  { label: "People", items: ["Kirby", "Tenny"] },
  { label: "Bots", items: ["Scout"] },
] as const;
const SAME_HEADING = [
  { label: "People", items: ["Kirby"] },
  { label: "People", items: ["Scout"] },
] as const;
const SHORTCUTS: Record<string, string> = { me: "Me", none: "Unassigned" };
const shortcutLabel = (v: string) => SHORTCUTS[v] ?? v;

describe("ComboboxTagFilter's groups", () => {
  it("shows each group's heading, none for a group without one, and a separator between groups", () => {
    render(
      <ComboboxTagFilter
        name="Assignee"
        groups={GROUPS}
        value={EMPTY}
        onValueChange={onZhChange}
        labelOf={shortcutLabel}
        valueLabel={assigneeLabel}
        clearFilterLabel="Clear Assignee"
        clearLabel="Clear"
        removeLabel={removeLabel}
        open
      />,
    );
    const list = screen.getByRole("listbox");
    const headings = [...list.querySelectorAll('[data-slot="combobox-group-label"]')].map(
      (el) => el.textContent,
    );
    expect(headings).toEqual(["People", "Bots"]);
    expect(list.querySelectorAll('[data-slot="combobox-group"]')).toHaveLength(3);
    expect(list.querySelectorAll('[data-slot="tag-filter-group-separator"]')).toHaveLength(2);
    expect(screen.getAllByRole("option").map((el) => el.textContent)).toEqual([
      "Me",
      "Unassigned",
      "Kirby",
      "Tenny",
      "Scout",
    ]);
  });

  it("keys each group by its place, so two groups with one heading both show", () => {
    const errors: unknown[] = [];
    const original = console.error;
    console.error = (...args: unknown[]) => errors.push(args);
    try {
      render(
        <ComboboxTagFilter
          name="Assignee"
          groups={SAME_HEADING}
          value={EMPTY}
          onValueChange={onZhChange}
          labelOf={same}
          valueLabel={assigneeLabel}
          clearFilterLabel="Clear Assignee"
          clearLabel="Clear"
          removeLabel={removeLabel}
          open
        />,
      );
    } finally {
      console.error = original;
    }
    expect(screen.getAllByRole("option").map((el) => el.textContent)).toEqual(["Kirby", "Scout"]);
    expect(errors.filter((args) => String(args).includes("same key"))).toHaveLength(0);
  });

  it("takes items or groups, never both", () => {
    const both = () => (
      // @ts-expect-error: `items` and `groups` exclude each other.
      <ComboboxTagFilter
        name="Assignee"
        items={ITEMS}
        groups={GROUPS}
        value={EMPTY}
        onValueChange={onZhChange}
        labelOf={same}
        valueLabel={assigneeLabel}
        clearFilterLabel="Clear Assignee"
        clearLabel="Clear"
        removeLabel={removeLabel}
      />
    );
    expect(typeof both).toBe("function");
  });
});

const COMPUTERS: Record<string, string> = {
  c1: "MBP-07 · Kirby's laptop",
  c2: "BOX-12 · Build box",
};
const COMPUTER_IDS = Object.keys(COMPUTERS);
const computerLabel = (v: string) => COMPUTERS[v]!;
const computerCode = (v: string) => COMPUTERS[v]!.split(" · ")[0]!;
const computerValueLabel = (labels: readonly string[]) => `Computer: ${labels.join(", ")}`;

describe("ComboboxTagFilter's tagLabelOf", () => {
  it("shows the short text in a tag, and the full name everywhere else", () => {
    render(
      <ComboboxTagFilter
        name="Computer"
        items={COMPUTER_IDS}
        value={COMPUTER_IDS}
        onValueChange={onZhChange}
        labelOf={computerLabel}
        tagLabelOf={computerCode}
        valueLabel={computerValueLabel}
        clearFilterLabel="Clear Computer"
        clearLabel="Clear"
        removeLabel={removeLabel}
        maxTagCount={2}
      />,
    );
    const tags = [...document.querySelectorAll('[data-slot="tag-filter-tag"]')];
    expect(tags.map((tag) => tag.textContent)).toEqual(["MBP-07", "BOX-12"]);
    expect(tags[0]!.getAttribute("title")).toBe("MBP-07 · Kirby's laptop");
    expect(screen.getByRole("button", { name: "Remove MBP-07 · Kirby's laptop" })).toBeTruthy();
    expect(screen.getByRole("combobox").getAttribute("aria-label")).toBe(
      "Computer: MBP-07 · Kirby's laptop, BOX-12 · Build box",
    );
  });
});

describe("ComboboxTagFilter's open", () => {
  it("opens and closes as the page says, and tells it when the person opens it", () => {
    const onOpenChange = vi.fn();
    const props = {
      name: "Assignee",
      items: ITEMS,
      value: [] as string[],
      onValueChange: onZhChange,
      labelOf: same,
      valueLabel: assigneeLabel,
      clearFilterLabel: "Clear Assignee",
      clearLabel: "Clear",
      removeLabel,
      onOpenChange,
    };
    const { rerender } = render(<ComboboxTagFilter {...props} open={false} />);
    expect(screen.queryByRole("listbox")).toBeNull();
    act(() => {
      fireEvent.click(screen.getByRole("combobox"));
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("listbox")).toBeNull();
    rerender(<ComboboxTagFilter {...props} open />);
    expect(screen.getByRole("listbox")).toBeTruthy();
    rerender(<ComboboxTagFilter {...props} open={false} />);
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});

const HANDLES: Record<string, string> = { Kirby: "kirby-bot", Tenny: "tenny", Lagoon: "lagoon" };
const byNameAndHandle = (v: string) => `${v} ${HANDLES[v] ?? ""}`;
const SEARCH_ROW = { label: "Search people", placeholder: "Search" };
const ACCENTED: Record<string, string> = {
  Kirby: "Kirby José",
  Tenny: "Tenny tenny",
  Lagoon: "Lagoon",
};
const accented = (v: string) => ACCENTED[v] ?? v;

describe("ComboboxTagFilter's search text, disabled and active", () => {
  it("matches what searchTextOf gives, a handle as well as the name", () => {
    renderFilter(EMPTY, { searchTextOf: byNameAndHandle, search: SEARCH_ROW, open: true });
    fireEvent.change(screen.getByRole("combobox", { name: "Search people" }), {
      target: { value: "bot" },
    });
    expect(screen.getAllByRole("option").map((el) => el.textContent)).toEqual(["Kirby"]);
  });

  it("matches searchTextOf as the default search does: accents and punctuation ignored", () => {
    renderFilter(EMPTY, { searchTextOf: accented, search: SEARCH_ROW, open: true });
    const search = screen.getByRole("combobox", { name: "Search people" });
    fireEvent.change(search, { target: { value: "jose" } });
    expect(screen.getAllByRole("option").map((el) => el.textContent)).toEqual(["Kirby"]);
    fireEvent.change(search, { target: { value: "@tenny" } });
    expect(screen.getAllByRole("option").map((el) => el.textContent)).toEqual(["Tenny"]);
  });

  it("matches labelOf without searchTextOf", () => {
    renderFilter(EMPTY, { search: SEARCH_ROW, open: true });
    fireEvent.change(screen.getByRole("combobox", { name: "Search people" }), {
      target: { value: "bot" },
    });
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });

  it("disabled, its trigger can't open the list", () => {
    renderFilter(EMPTY, { disabled: true });
    const trigger = screen.getByRole("combobox", { name: "Assignee" });
    expect(
      trigger.hasAttribute("disabled") ||
        trigger.getAttribute("aria-disabled") === "true" ||
        trigger.hasAttribute("data-disabled"),
    ).toBe(true);
    fireEvent.click(trigger);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("marks itself active while it has a value, for a scrolling toolbar", () => {
    renderFilter(["Kirby"]);
    expect(screen.getByRole("group", { name: "Assignee" }).hasAttribute("data-active")).toBe(true);
    cleanup();
    renderFilter(EMPTY);
    expect(screen.getByRole("group", { name: "Assignee" }).hasAttribute("data-active")).toBe(false);
  });
});
