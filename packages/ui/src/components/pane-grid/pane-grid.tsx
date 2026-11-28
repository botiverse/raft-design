import { Fragment, useCallback, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Layout, LayoutChangedMeta } from "react-resizable-panels";
import type { DataAttributes } from "../../lib/data-attributes";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "../resizable/index";
import { paneGrid } from "./pane-grid.recipe";

/** A cell clips what it holds: its least size can be under its content's. */
const CELL_STYLE: CSSProperties = { overflow: "hidden" };

export type PaneGridCell = {
  id: string;
  /** The saved size in px: a column's width, a split pane's height. */
  size: number;
  /** The least size in px: 160 for a column, a tab bar's height for a folded pane. */
  min?: number;
  max?: number;
  /** A folded pane, only its tab bar: fixed at its size, with no handle on either side. */
  fixed?: boolean;
  /** While another cell is maximized, this one stays on screen at its size beside it (else it is hidden). */
  keepWhenMaximized?: boolean;
  content: ReactNode;
  className?: string;
  /** `data-*` attributes for the cell, for the app's hit-testing. */
  data?: DataAttributes;
};

/** The words the grid says. The defaults are English; pass your translations. */
export type PaneGridMessages = {
  /** The handles' accessible name. */
  resize: string;
};

export const DEFAULT_PANE_GRID_MESSAGES: PaneGridMessages = { resize: "Resize" };

export type PaneGridProps = {
  /** Columns side by side, or one column split top to bottom (a vertical PaneGrid inside a cell). */
  orientation?: "horizontal" | "vertical";
  cells: PaneGridCell[];
  /** A seam was dragged: each cell's new size in px. Never called for a layout the grid made itself. */
  onResize?: (sizes: Record<string, number>) => void;
  /**
   * Changes when the cells' structure changes (a pane added or folded, the
   * window's width): the grid lays out again from the saved sizes.
   */
  layoutKey: string;
  /**
   * One cell fills the grid; the others are hidden. Maximizing and restoring
   * lay the grid out anew, so the cells' content mounts again: keep what must
   * live on (a page, a draft) outside the grid, as the shell's fixed layer does.
   */
  maximized?: string | null;
  messages?: Partial<PaneGridMessages>;
  className?: string;
};

/**
 * How panes are laid out: columns side by side, a column split top and
 * bottom, and one pane maximized. Built on `ResizableGroup`, `ResizablePanel`
 * and `ResizableHandle`: a seam is a focusable separator the arrow keys move.
 * Sizes are px kept by the caller; the grid only reports a dragged seam.
 */
export function PaneGrid({
  orientation = "horizontal",
  cells,
  onResize,
  layoutKey,
  maximized = null,
  messages,
  className,
}: PaneGridProps) {
  const element = useRef<HTMLDivElement | null>(null);
  const styles = paneGrid({ orientation });
  const resizeLabel = messages?.resize ?? DEFAULT_PANE_GRID_MESSAGES.resize;
  const onLayoutChanged = useCallback(
    (layout: Layout, meta: LayoutChangedMeta) => {
      // Only a seam someone dragged changes the saved sizes; a layout for a narrower window never does.
      if (!meta?.isUserInteraction || !onResize) return;
      const box = element.current;
      const total = orientation === "horizontal" ? box?.offsetWidth : box?.offsetHeight;
      if (!total) return;
      const sizes: Record<string, number> = {};
      // The size asked for, before a narrow window clamped it: what to save.
      const asked = meta.requestedLayout ?? layout;
      for (const [id, percent] of Object.entries(asked)) sizes[id] = (percent / 100) * total;
      onResize(sizes);
    },
    [onResize, orientation],
  );

  if (maximized && cells.some((cell) => cell.id === maximized)) {
    return (
      <div
        data-slot="pane-grid"
        data-orientation={orientation}
        data-maximized={maximized}
        className={styles.maximizedRoot({ className })}
      >
        {cells.map((cell) => {
          const shown =
            cell.id === maximized ? "front" : cell.keepWhenMaximized ? "kept" : "hidden";
          return (
            <div
              key={cell.id}
              {...cell.data}
              data-slot="pane-grid-cell"
              className={paneGrid({ orientation, shown }).maximizedCell({
                className: cell.className,
              })}
              style={
                shown === "kept"
                  ? orientation === "horizontal"
                    ? { width: cell.size }
                    : { height: cell.size }
                  : undefined
              }
            >
              {cell.content}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <ResizableGroup
      key={layoutKey}
      orientation={orientation}
      elementRef={element}
      className={className}
      data-slot="pane-grid"
      onLayoutChanged={onLayoutChanged}
    >
      {cells.map((cell, index) => (
        <Fragment key={cell.id}>
          {index > 0 ? (
            <ResizableHandle
              disabled={cell.fixed || cells[index - 1]!.fixed}
              aria-label={resizeLabel}
            />
          ) : null}
          <ResizablePanel
            {...cell.data}
            id={cell.id}
            data-slot="pane-grid-cell"
            defaultSize={cell.size}
            minSize={cell.fixed ? cell.size : cell.min}
            maxSize={cell.fixed ? cell.size : cell.max}
            disabled={cell.fixed}
            style={CELL_STYLE}
            className={paneGrid({ orientation, seam: index > 0 }).cell({
              className: cell.className,
            })}
          >
            {cell.content}
          </ResizablePanel>
        </Fragment>
      ))}
    </ResizableGroup>
  );
}
