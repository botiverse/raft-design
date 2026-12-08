import { Button as BaseButton } from "@base-ui/react/button";
import { X } from "lucide-react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { chipRemoveBase } from "../../lib/chip-remove";
import type { DataAttributes } from "../../lib/data-attributes";
import { defaultNativeButton } from "../../lib/default-native-button";
import { useOverflowEdges } from "../../lib/overflow-edges";
import type { StyledProps } from "../../lib/styled-props";
import { tv } from "../../lib/tv";
import { ScrollArea } from "../scroll-area/scroll-area";

const filterChip = tv({
  slots: {
    root: [
      "inline-flex h-control-small min-w-0 shrink items-center",
      "gap-1.5 rounded-control bg-info-soft pr-1 pl-2.5",
      "font-sans text-control font-semibold text-foreground",
      "[&>svg]:pointer-events-none [&>svg]:shrink-0",
      "[&>svg:not([class*='size-'])]:size-3.5 [&>svg:not([class*='stroke-'])]:stroke-2",
    ],
    label: ["min-w-0 truncate"],
    // The chip's words as a button that opens its values (FilterMenuChips):
    // the icon and the label, from the chip's start to the ×. It hovers,
    // presses and shows its list open with the medium fill on a rounded box
    // 2px inside the chip's edge, as TagFilter's name does, so the chip's
    // edge never cuts the fill square.
    trigger: [
      "relative isolate inline-flex h-full min-w-0 items-center",
      "-ms-2.5 gap-1.5 rounded-control ps-2.5 pe-0.5",
      "cursor-pointer select-none outline-none",
      "font-sans text-control font-semibold text-foreground",
      "before:absolute before:inset-0.5 before:z-below before:rounded-[calc(var(--radius-control)-2px)] before:content-['']",
      "hover:before:bg-fill-medium active:before:bg-fill-medium aria-expanded:before:bg-fill-medium",
      "focus-visible:keyboard:before:inset-ring-2 focus-visible:keyboard:before:inset-ring-foreground",
      "[&>svg]:pointer-events-none [&>svg]:shrink-0",
      "[&>svg:not([class*='size-'])]:size-3.5 [&>svg:not([class*='stroke-'])]:stroke-2",
      "[&>span]:min-w-0 [&>span]:truncate",
      // By touch it reaches 44px high, as the button beside it does.
      "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:content-['']",
    ],
    remove: [
      ...chipRemoveBase,
      "relative size-6",
      "after:absolute after:content-['']",
      "pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:-left-1.5 pointer-coarse:after:-right-3.5",
    ],
  },
});

export type FilterChipProps = ComponentPropsWithRef<"span"> & DataAttributes;

/**
 * A filter in effect: an `info-soft` chip as high as the Filter button, with
 * an optional 14px icon, its words (`FilterChipLabel`, or `FilterChipTrigger`
 * when they open the filter's values) and a `FilterChipRemove` × that clears
 * it. Several sit in a `FilterChipRow` under a list's toolbar.
 */
export function FilterChip({ className, ...props }: FilterChipProps) {
  const { root } = filterChip();
  return <span data-slot="filter-chip" className={root({ className })} {...props} />;
}

export type FilterChipLabelProps = ComponentPropsWithRef<"span">;

/** The name of the active filter. It truncates when the row has no room. */
export function FilterChipLabel({ className, ...props }: FilterChipLabelProps) {
  const { label } = filterChip();
  return <span data-slot="filter-chip-label" className={label({ className })} {...props} />;
}

export type FilterChipTriggerProps = StyledProps<BaseButton.Props> & DataAttributes;

/**
 * The chip's words as a button that opens the filter's values to change them
 * (render a `PopoverTrigger` with it). Put the icon and the text inside it; the
 * text truncates. The × stays a sibling after it, never inside.
 */
export function FilterChipTrigger({
  className,
  render,
  nativeButton,
  ...props
}: FilterChipTriggerProps) {
  const { trigger } = filterChip();
  return (
    <BaseButton
      {...props}
      render={render}
      nativeButton={nativeButton ?? defaultNativeButton(render)}
      type="button"
      data-slot="filter-chip-trigger"
      className={trigger({ className })}
    />
  );
}

export type FilterChipRemoveProps = Omit<StyledProps<BaseButton.Props>, "aria-label" | "type"> &
  DataAttributes & {
    /**
     * What the × does, said in words: the chip shows only a glyph. Name the
     * result, such as "Clear filter" or "Show all".
     */
    "aria-label": string;
  };

/** The × that resets the filter to its default. Shows an X unless given children. */
export function FilterChipRemove({
  className,
  children,
  render,
  nativeButton,
  ...props
}: FilterChipRemoveProps) {
  const { remove } = filterChip();
  return (
    <BaseButton
      {...props}
      render={render}
      nativeButton={nativeButton ?? defaultNativeButton(render)}
      type="button"
      data-slot="filter-chip-remove"
      className={remove({ className })}
    >
      {children ?? <X aria-hidden />}
    </BaseButton>
  );
}

const filterChipRow = tv({
  slots: {
    root: ["flex min-w-0 items-center gap-2"],
    // A horizontal ScrollArea, as FitToolbar's row of filters: a small
    // scrollbar only while it scrolls, and the fade on the side that runs past.
    strip: ["min-w-0 flex-1", "mask-fade-x", "-my-0.5"],
    // The keyboard focus ring of a chip's parts stays inside the chip, so
    // the strip clips nothing that matters; 2px of room keeps the chips'
    // edges off the clip.
    stripContent: ["flex w-max items-center gap-2", "py-0.5", "*:shrink-0 *:max-w-80"],
    end: ["flex shrink-0 items-center"],
  },
});

export type FilterChipRowProps = Omit<ComponentPropsWithRef<"div">, "aria-label"> &
  DataAttributes & {
    /** Names the row for a screen reader: "Applied filters". */
    "aria-label": string;
    /** What stays at the row's end while the chips scroll: Clear all. */
    end?: ReactNode;
  };

/**
 * The applied filters, a line of their own under a list's toolbar: the chips
 * in one strip that scrolls sideways when they don't fit, each at most 320px,
 * and `end` (Clear all) pinned after it. A `role="group"` named by its
 * `aria-label`. Render it only while a filter is applied.
 */
export function FilterChipRow({ className, children, end, ...props }: FilterChipRowProps) {
  const { root, strip, stripContent, end: endSlot } = filterChipRow();
  // The side the chips run past fades (`mask-fade-x`), as a scrolling strip's does.
  const stripRef = useOverflowEdges<HTMLDivElement>();
  return (
    <div role="group" data-slot="filter-chip-row" className={root({ className })} {...props}>
      <ScrollArea
        ref={stripRef}
        orientation="horizontal"
        overscroll="contain"
        size="small"
        trigger="scroll"
        // Each chip's buttons are tab stops and scroll into view: the strip is none.
        tabIndex={-1}
        data-slot="filter-chip-row-strip"
        className={strip()}
        contentClassName={stripContent()}
      >
        {children}
      </ScrollArea>
      {end ? (
        <div data-slot="filter-chip-row-end" className={endSlot()}>
          {end}
        </div>
      ) : null}
    </div>
  );
}
