/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { PaneGrid } from "./pane-grid";
import type { PaneGridCell } from "./pane-grid";

afterEach(cleanup);

const CELLS: PaneGridCell[] = [
  { id: "conversation", size: 360, min: 160, content: "Conversation", keepWhenMaximized: true },
  { id: "notes", size: 320, min: 160, content: "Notes", data: { "data-pane-id": "notes" } },
  { id: "tasks", size: 280, min: 160, content: "Tasks" },
];

const cell = (text: string) =>
  screen.getByText(text).closest<HTMLElement>("[data-slot=pane-grid-cell]")!;

describe("PaneGrid maximized", () => {
  test("fills the grid with one cell and keeps the others mounted, hidden", () => {
    render(<PaneGrid layoutKey="three" cells={CELLS} maximized="notes" />);
    const grid = document.querySelector<HTMLElement>("[data-slot=pane-grid]")!;
    expect(grid.dataset.maximized).toBe("notes");
    expect(cell("Notes").classList.contains("flex-1")).toBe(true);
    expect(cell("Tasks").classList.contains("hidden")).toBe(true);
    expect(cell("Notes").dataset.paneId).toBe("notes");
  });

  test("keeps a cell marked `keepWhenMaximized` on screen at its saved size", () => {
    render(<PaneGrid layoutKey="three" cells={CELLS} maximized="notes" />);
    expect(cell("Conversation").classList.contains("hidden")).toBe(false);
    expect(cell("Conversation").style.width).toBe("360px");
  });

  test("stacks the cells of a vertical grid", () => {
    render(<PaneGrid layoutKey="two" orientation="vertical" cells={CELLS} maximized="tasks" />);
    const grid = document.querySelector<HTMLElement>("[data-slot=pane-grid]")!;
    expect(grid.classList.contains("flex-col")).toBe(true);
    expect(cell("Conversation").style.height).toBe("360px");
  });
});
