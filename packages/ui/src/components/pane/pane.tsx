import { EllipsisVertical } from "lucide-react";
import { useCallback } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import type { DataAttributes } from "../../lib/data-attributes";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../dropdown-menu/index";
import { FitToolbar } from "../fit-toolbar/index";
import { PanelAction } from "../panel/index";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/index";
import { pane } from "./pane.recipe";

export type PaneRootProps = ComponentPropsWithRef<"div"> &
  DataAttributes & {
    /**
     * The pane the keyboard and the app's shortcuts act on, one at a time
     * across the row (`data-focused`). The app sets it, on a pointer press
     * anywhere in the pane for instance (`onPointerDownCapture`).
     */
    focused?: boolean;
  };

/**
 * One pane: its `TabBar`, then the front tab's `PaneToolRow` (only where the
 * object has buttons of its own), then `PaneBody`.
 */
export function PaneRoot({ focused = false, className, ...props }: PaneRootProps) {
  const { root } = pane();
  return (
    <div
      {...props}
      data-slot="pane"
      data-focused={focused ? "" : undefined}
      className={root({ className })}
    />
  );
}

export type PaneToolRowProps = Omit<ComponentPropsWithRef<"div">, "children"> &
  DataAttributes & {
    /** The toolbar's accessible name: "Document tools", "Page tools". */
    label: string;
    /** The front object's own buttons, as `FitToolbar` items: they give way as the pane narrows. */
    children: ReactNode;
    /**
     * The object's ⋯ at the row's end: `DropdownMenu` items, the object's own
     * actions. Never the tab's or the pane's (those are in the tab's menu).
     * Without it there is no ⋯: a page's actions lead its tab's menu.
     */
    menu?: ReactNode;
    /** The ⋯'s name and tooltip. */
    menuLabel?: string;
    /** Read once as the ⋯ closes: true when the item chosen moved focus on (a dialog, a panel, a find bar); otherwise focus returns to the ⋯. */
    menuHandsFocus?: () => boolean;
  };

/**
 * A pane's second row: the front object's own buttons, then one ⋯ with the
 * object's actions. Never the pane's controls (maximize, close): those are on
 * the TabBar and in the tab's menu. The buttons are a `FitToolbar`: one Tab
 * stop, the arrow keys inside, and they give way as the pane narrows. The ⋯
 * sits after the toolbar and never folds.
 */
export function PaneToolRow({
  label,
  children,
  menu,
  menuLabel = "More actions",
  menuHandsFocus,
  className,
  ...props
}: PaneToolRowProps) {
  const styles = pane();
  const finalFocus = useCallback(() => !menuHandsFocus?.(), [menuHandsFocus]);
  return (
    <div {...props} data-slot="pane-tool-row" className={styles.toolRow({ className })}>
      <FitToolbar aria-label={label} className={styles.toolbar()}>
        {children}
      </FitToolbar>
      {menu ? (
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  render={
                    <PanelAction aria-label={menuLabel} data-pane-tool-row-menu="">
                      <EllipsisVertical />
                    </PanelAction>
                  }
                />
              }
            />
            <TooltipContent>{menuLabel}</TooltipContent>
          </Tooltip>
          <DropdownMenuContent
            align="end"
            sideOffset={4}
            aria-label={menuLabel}
            className={styles.menu()}
            finalFocus={finalFocus}
          >
            {menu}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}

export type PaneBodyProps = ComponentPropsWithRef<"div"> & DataAttributes;

/** The pane's content, under its rows. A live page laid over it from a fixed layer takes its box. */
export function PaneBody({ className, ...props }: PaneBodyProps) {
  const { body } = pane();
  return <div {...props} data-slot="pane-body" className={body({ className })} />;
}
