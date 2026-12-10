import type { ComponentPropsWithRef } from "react";
import { createPortal } from "react-dom";
import { usePortalContainer } from "../../lib/portal-container";
import { DropPlaceholder } from "../drag/index";
import { paneDropOverlay } from "./pane-drop-overlay.recipe";

export type PaneDropZone = "top" | "bottom" | "left" | "right" | "center";

/** The share of a pane's width or height that counts as its edge. */
export const PANE_DROP_EDGE = 0.25;

/** The words each zone says. The defaults are English; pass your translations. */
export type PaneDropOverlayMessages = Record<PaneDropZone, string>;

export const DEFAULT_PANE_DROP_OVERLAY_MESSAGES: PaneDropOverlayMessages = {
  top: "Split up",
  bottom: "Split down",
  left: "Split left",
  right: "Split right",
  center: "Move to this pane",
};

export type PaneDropRect = { left: number; top: number; width: number; height: number };

/**
 * The zone of a pane a point is in: the nearest edge within 25% of the whole
 * pane (its tab bar included), else the middle.
 */
export function paneDropZone(rect: PaneDropRect, x: number, y: number): PaneDropZone {
  const fx = (x - rect.left) / rect.width;
  const fy = (y - rect.top) / rect.height;
  const distance = { left: fx, right: 1 - fx, top: fy, bottom: 1 - fy };
  const sides = Object.keys(distance) as (keyof typeof distance)[];
  const side = sides.reduce((a, b) => (distance[a] < distance[b] ? a : b));
  return distance[side] < PANE_DROP_EDGE ? side : "center";
}

/** The area a drop in `zone` gives the new pane: half the pane at an edge, the whole pane in the middle. */
export function paneDropArea(rect: PaneDropRect, zone: PaneDropZone): PaneDropRect {
  const halfWidth = rect.width / 2;
  const halfHeight = rect.height / 2;
  switch (zone) {
    case "left":
      return { ...rect, width: halfWidth };
    case "right":
      return { ...rect, left: rect.left + halfWidth, width: halfWidth };
    case "top":
      return { ...rect, height: halfHeight };
    case "bottom":
      return { ...rect, top: rect.top + halfHeight, height: halfHeight };
    default:
      return rect;
  }
}

export type PaneDropOverlayProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  /** The pane's box in client px (`portal`) or in its positioned parent's px: the whole pane, its tab bar included. */
  rect: PaneDropRect;
  zone: PaneDropZone;
  /** Words in place of the zone's own, such as "Split right of the conversation". */
  label?: string;
  /**
   * Render in a portal (the nearest `PortalContainerProvider`'s container,
   * else `document.body`), `fixed` above live pages laid over the panes. Off:
   * `absolute` in the pane's own positioned parent.
   * @default true
   */
  portal?: boolean;
  messages?: Partial<PaneDropOverlayMessages>;
};

/**
 * Where a dragged tab will land, as the area the new pane will take: an edge
 * shades that half of the pane, its tab bar included, and the middle shades
 * the whole pane, each with its words in a HUD chip. The shade is the one
 * look for a place, `DropPlaceholder`, on the strong fill because it lies over
 * live content. Hidden from assistive technology: the drag's announcements
 * say where the tab is.
 */
export function PaneDropOverlay({
  rect,
  zone,
  label,
  portal = true,
  messages,
  className,
  style,
  ...props
}: PaneDropOverlayProps) {
  const styles = paneDropOverlay({ portal });
  const container = usePortalContainer();
  const words = label ?? { ...DEFAULT_PANE_DROP_OVERLAY_MESSAGES, ...messages }[zone];
  const node = (
    <div
      {...props}
      aria-hidden
      data-slot="pane-drop-overlay"
      data-zone={zone}
      className={styles.root({ className })}
      style={{ ...paneDropArea(rect, zone), ...style }}
    >
      <DropPlaceholder className={styles.place()} />
      <div className={styles.words()}>
        <span className={styles.chip()}>{words}</span>
      </div>
    </div>
  );
  if (!portal) return node;
  if (typeof document === "undefined") return null;
  return createPortal(node, container ?? document.body);
}
