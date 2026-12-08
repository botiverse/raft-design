/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Pin } from "lucide-react";
import {
  FilterChip,
  FilterChipLabel,
  FilterChipRemove,
  FilterChipRow,
  FilterChipTrigger,
} from "./filter-chip";

afterEach(() => {
  cleanup();
});

function renderChip(onClick = vi.fn()) {
  render(
    <FilterChip data-testid="chip">
      <Pin aria-hidden />
      <FilterChipLabel>Pinned</FilterChipLabel>
      <FilterChipRemove aria-label="Clear Filter" onClick={onClick} />
    </FilterChip>,
  );
  return onClick;
}

describe("FilterChip", () => {
  it("is text with one button, named by its aria-label", () => {
    renderChip();
    const chip = screen.getByTestId("chip");
    expect(chip.tagName).toBe("SPAN");
    expect(chip.getAttribute("role")).toBeNull();
    expect(chip.textContent).toBe("Pinned");
    const remove = screen.getByRole("button", { name: "Clear Filter" });
    expect(remove.getAttribute("type")).toBe("button");
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("calls the remove handler on press", () => {
    const onClick = renderChip();
    fireEvent.click(screen.getByRole("button", { name: "Clear Filter" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("draws an X, hidden from assistive technology, unless given children", () => {
    renderChip();
    const glyph = screen.getByRole("button").querySelector("svg");
    expect(glyph?.getAttribute("aria-hidden")).toBe("true");
    cleanup();
    render(
      <FilterChipRemove aria-label="Show All">
        <span data-testid="custom" />
      </FilterChipRemove>,
    );
    expect(screen.getByTestId("custom")).toBeTruthy();
    expect(screen.getByRole("button").querySelector("svg")).toBeNull();
  });

  it("has the applied filter's fill and the slots its recipe targets", () => {
    renderChip();
    const chip = screen.getByTestId("chip");
    expect(chip.dataset.slot).toBe("filter-chip");
    expect(chip.className).toContain("bg-info-soft");
    expect(chip.className).toContain("h-control-small");
    expect(chip.querySelector('[data-slot="filter-chip-label"]')?.className).toContain("truncate");
    const remove = screen.getByRole("button");
    expect(remove.dataset.slot).toBe("filter-chip-remove");
    expect(remove.className).toContain("size-6");
  });

  it("reaches a 44px hit area on a touch screen: a transparent ::after, 6px toward the label and 14px past the ×'s end", () => {
    renderChip();
    const remove = screen.getByRole("button");
    expect(remove.className).toContain("relative");
    expect(remove.className).toContain("after:absolute");
    expect(remove.className).toContain("pointer-coarse:after:-inset-y-2.5");
    expect(remove.className).toContain("pointer-coarse:after:-left-1.5");
    expect(remove.className).toContain("pointer-coarse:after:-right-3.5");
  });

  it("can open its values: the words are a button beside the ×, never around it", () => {
    const onOpen = vi.fn();
    render(
      <FilterChip data-testid="chip">
        <FilterChipTrigger onClick={onOpen}>
          <Pin aria-hidden />
          <span>Status: In progress, Done</span>
        </FilterChipTrigger>
        <FilterChipRemove aria-label="Clear Status" />
      </FilterChip>,
    );
    const trigger = screen.getByRole("button", { name: "Status: In progress, Done" });
    const remove = screen.getByRole("button", { name: "Clear Status" });
    expect(trigger.dataset.slot).toBe("filter-chip-trigger");
    expect(trigger.getAttribute("type")).toBe("button");
    expect(trigger.contains(remove)).toBe(false);
    expect(trigger.nextElementSibling).toBe(remove);
    fireEvent.click(trigger);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("FilterChipRow", () => {
  it("is a group named by its label: the chips in a strip, the end after it", () => {
    render(
      <FilterChipRow aria-label="Applied filters" end={<button type="button">Clear all</button>}>
        <FilterChip>
          <FilterChipLabel>Unread</FilterChipLabel>
          <FilterChipRemove aria-label="Clear Unread" />
        </FilterChip>
      </FilterChipRow>,
    );
    const row = screen.getByRole("group", { name: "Applied filters" });
    const strip = row.querySelector('[data-slot="filter-chip-row-strip"]');
    const end = row.querySelector('[data-slot="filter-chip-row-end"]');
    expect(strip?.querySelector('[data-slot="filter-chip"]')).toBeTruthy();
    // A horizontal ScrollArea (scroll-area.md#native-scrolling), never a native scroller.
    expect(strip?.className).toContain("r-scroll-area--horizontal-orientation");
    expect(strip?.className).not.toMatch(/overflow-x-(auto|scroll)/);
    expect(strip?.getAttribute("tabindex")).toBe("-1");
    expect(strip?.className).toContain("mask-fade-x");
    expect(end?.textContent).toBe("Clear all");
    expect(strip?.nextElementSibling).toBe(end);
  });
});
