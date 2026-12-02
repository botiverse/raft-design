/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ComboboxTagFilter, fitTagCount } from "./tag-filter";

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
  props: Partial<Parameters<typeof ComboboxTagFilter>[0]> = {},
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
