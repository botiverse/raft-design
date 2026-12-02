import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
// Base UI's internals, on purpose: Combobox.Chips (the TagFilter group) opens
// a composite list of its own for the tags, so in a FitToolbar the trigger
// and the clear × would register there instead of with the toolbar's list,
// each a Tab stop of its own and out of the toolbar's roving focus. TagFilter
// reads the toolbar's list outside Chips and gives it back to those two.
// Guarded in CI by tag-filter.toolbar.test.tsx ("registers its trigger and
// clear × with the toolbar…" and "moves with the arrow keys…"); raft-ui pins
// @base-ui/react to an exact version for this import.
import { CompositeListContext } from "@base-ui/react/internals/composite";
import type { CompositeListContextValue } from "@base-ui/react/internals/composite";
import { ChevronDown, X } from "lucide-react";
import {
  Fragment,
  createContext,
  use,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ComponentPropsWithRef, ReactNode, RefObject } from "react";
import type { StyledProps } from "../../lib/styled-props";
import { chipRemoveBase } from "../../lib/chip-remove";
import { cn } from "../../lib/cn";
import { tv } from "../../lib/tv";
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxClear,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxHeader,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxTriggerCount,
  comboboxTagClasses,
  useComboboxHasValue,
} from "../combobox/combobox";
import { POINTER_ONLY, useFitItem, useInFitToolbar } from "../fit-toolbar/fit-toolbar";
import {
  PickerTriggerButton,
  pickerTriggerButtonClassName,
} from "../picker-trigger-button/picker-trigger-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip";

/**
 * A filter of several values that shows them as tags (Select › Filters;
 * Artea chose it, 2026-12-02, #proj-raft-ui:#346). Unset it is a
 * PickerTriggerButton that says the filter's name. Applied, the whole filter
 * is one `info-soft` group, as high as the button: the name (the trigger that
 * opens the list), a 24px tag per value with its own ×, `+N` for the tags
 * that don't fit, and, when `clearable`, a × that clears the filter.
 *
 * The group is a `role="group"` named by the filter, not a button: the
 * trigger, each tag's × and the clear × are siblings. Two Tab stops per
 * filter, the trigger and the clear ×; a tag's × is for a pointer
 * (`tabIndex=-1`), the keyboard unticks a value in the list. `+N` opens the
 * list too, and the trigger's name and tooltip list every value, the hidden
 * ones included.
 */
const tagFilter = tv({
  slots: {
    root: [
      // At most 320px by default; a caller's `max-w-*` replaces it (the cap
      // used to sit behind data-has-value, where no className reached it).
      "relative inline-flex min-w-0 max-w-80 shrink-0 items-center",
      "data-has-value:h-control-small data-has-value:gap-1 data-has-value:rounded-control data-has-value:bg-info-soft data-has-value:pe-1",
      "data-wrap:data-has-value:h-auto data-wrap:data-has-value:min-h-control-small data-wrap:data-has-value:flex-wrap data-wrap:data-has-value:py-1",
    ],
    trigger: [
      // The name gives way last: the tags shrink first (to an ellipsis and
      // their ×), and only when they can't, the name truncates (Kirby,
      // #proj-chat:#62: at 280px both were cut, "Destinati… [Private ch… ×]").
      "in-data-has-value:min-w-0 in-data-has-value:shrink-[0.00001] in-data-has-value:bg-transparent in-data-has-value:text-foreground in-data-has-value:inset-ring-0",
      // Inside the group the name hovers, presses and shows its list open
      // with the medium overlay on a rounded box 2px inside the group's
      // edge, not on the button's own box, which the group's edge would cut
      // square on one side (Kirby, #proj-raft-ui:#346).
      "in-data-has-value:isolate in-data-has-value:hover:bg-transparent in-data-has-value:active:bg-transparent",
      "in-data-has-value:before:absolute in-data-has-value:before:inset-0.5 in-data-has-value:before:z-below in-data-has-value:before:rounded-[calc(var(--radius-control)-2px)] in-data-has-value:before:content-['']",
      "in-data-has-value:hover:before:bg-fill-medium in-data-has-value:active:before:bg-fill-medium in-data-has-value:data-popup-open:before:bg-fill-medium",
    ],
    more: [
      // No padding at its end: its text ends where a tag's edge would, so the
      // clear ×'s seam is as far from +N as from a tag.
      "shrink-0 cursor-pointer select-none ps-0.5",
      // By touch it is part of the trigger's tap area.
      "pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']",
    ],
    clear: [
      ...chipRemoveBase,
      "relative size-6 ms-0.5 px-0 [&>svg]:size-3.5",
      // The seam sits as far from what is before it (a tag's edge, +N's
      // text) as from the × glyph after it: 5px each side.
      "before:absolute before:inset-s-[-1px] before:inset-y-1 before:w-px before:bg-line-seam before:content-['']",
      "pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']",
    ],
  },
});

type TagFilterContextValue = {
  triggerRef: RefObject<HTMLButtonElement | null>;
  /** Called by a tag's × and the clear ×: after the commit that removes them, focus goes to the trigger. */
  refocusTrigger: () => void;
  /**
   * The FitToolbar's list of items, read outside the group: Base UI's Chips
   * starts a list of its own for the tags, and the trigger and the clear ×
   * must register with the toolbar's, not with it.
   */
  toolbarList: CompositeListContextValue<unknown>;
};
const TagFilterContext = createContext<TagFilterContextValue | null>(null);

export type TagFilterProps = StyledProps<BaseCombobox.Chips.Props> & {
  /** The filter's name: the group's accessible name. */
  name: string;
  /** Tags that don't fit wrap onto more lines (no `maxTagCount`), instead of folding into +N. */
  wrap?: boolean;
};

/** The filter's group: the trigger, the tags, +N and the clear ×. Inside a `Combobox` with `multiple`. */
export function TagFilter({ className, name, wrap = false, children, ...props }: TagFilterProps) {
  const hasValue = useComboboxHasValue();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const refocusRef = useRef(false);
  const { root } = tagFilter();
  const toolbarList = use(CompositeListContext);
  const contextValue = useMemo(
    () => ({
      triggerRef,
      refocusTrigger: () => {
        refocusRef.current = true;
      },
      toolbarList,
    }),
    [toolbarList],
  );
  // A × removes itself, and Base UI then focuses the combobox's input, which
  // this filter doesn't have: focus would fall to the page. After the commit
  // that removed it, focus goes to the trigger, whose new name ("Assignee",
  // or the values left) a screen reader reads (Kirby, #proj-raft-ui:#346).
  useLayoutEffect(() => {
    if (!refocusRef.current) return;
    refocusRef.current = false;
    triggerRef.current?.focus();
  });
  return (
    <TagFilterContext value={contextValue}>
      <BaseCombobox.Chips
        role="group"
        aria-label={name}
        data-slot="tag-filter"
        data-has-value={hasValue ? "" : undefined}
        // An applied filter marks itself active, as FitToolbar's items do, so
        // a scrolling toolbar keeps it in view (FitToolbar › Behavior).
        data-active={hasValue ? "" : undefined}
        data-wrap={wrap ? "" : undefined}
        className={root({ className })}
        {...props}
      >
        {children}
      </BaseCombobox.Chips>
    </TagFilterContext>
  );
}

/** Registers a toolbar item with the FitToolbar's list, past the Chips' own list around it. */
function ToolbarItem({
  list,
  children,
}: {
  list: CompositeListContextValue<unknown> | undefined;
  children: ReactNode;
}) {
  return list ? <CompositeListContext value={list}>{children}</CompositeListContext> : children;
}

export type TagFilterTriggerProps = StyledProps<BaseCombobox.Trigger.Props> & {
  /**
   * The trigger's accessible name: the filter's name unset ("Runtime"),
   * with every chosen value applied ("Runtime: Claude Code, Codex"), which
   * is also its tooltip. A combobox takes no name from its text, so pass it
   * unset too.
   */
  valueLabel?: string;
};

/** The filter's name, the button that opens the list. Unset it carries the chevron. */
export function TagFilterTrigger({
  className,
  children,
  valueLabel,
  ...props
}: TagFilterTriggerProps) {
  const context = use(TagFilterContext);
  const hasValue = useComboboxHasValue();
  const inFitToolbar = useInFitToolbar();
  const { trigger } = tagFilter();
  const render = useMemo(
    () => (
      <PickerTriggerButton
        ref={context?.triggerRef}
        className={trigger({ className })}
        data-slot="tag-filter-trigger"
      />
    ),
    [className, context?.triggerRef, trigger],
  );
  const content = (
    <>
      {children}
      {hasValue ? null : (
        <span data-picker-trigger-indicator="">
          <ChevronDown aria-hidden />
        </span>
      )}
    </>
  );
  const own = {
    render,
    // The group carries the applied fill; the trigger inside it stays clear.
    "data-has-value": undefined,
    "aria-label": valueLabel,
    title: hasValue ? valueLabel : undefined,
  };
  // In a FitToolbar the trigger is one of its items, as a FitToolbarPicker
  // is: the toolbar stays one Tab stop and its arrow keys reach it.
  if (inFitToolbar) {
    return (
      <ToolbarItem list={context?.toolbarList}>
        <BaseToolbar.Button {...props} render={<ComboboxTrigger {...own} />}>
          {content}
        </BaseToolbar.Button>
      </ToolbarItem>
    );
  }
  return (
    <ComboboxTrigger {...own} {...props}>
      {content}
    </ComboboxTrigger>
  );
}

export type TagFilterTagProps = Omit<ComponentPropsWithRef<typeof ComboboxChip>, "size"> & {
  /** Names the tag's ×: "Remove Codex". */
  removeLabel: string;
};

/** One value: a 24px ComboboxChip with its ×, for a pointer only (the keyboard unticks it in the list). */
export function TagFilterTag({ children, className, removeLabel, ...props }: TagFilterTagProps) {
  const context = use(TagFilterContext);
  const inFitToolbar = useInFitToolbar();
  const handleRemove = useCallback(() => {
    context?.refocusTrigger();
  }, [context]);
  return (
    // At least room for a letter, the ellipsis and its ×: a tag gives way before the name does.
    <ComboboxChip
      size="sm"
      data-slot="tag-filter-tag"
      className={cn("min-w-14", className)}
      {...props}
    >
      <span className="min-w-0 truncate">{children}</span>
      <ComboboxChipRemove
        tabIndex={-1}
        aria-label={removeLabel}
        onClick={handleRemove}
        {...(inFitToolbar ? { [POINTER_ONLY]: "" } : null)}
      />
    </ComboboxChip>
  );
}

export type TagFilterMoreProps = StyledProps<ComponentPropsWithRef<"span">> & { count: number };

/** `+N`: the tags that don't fit. It opens the list as the trigger does; hidden from screen readers, whose trigger names every value. */
export function TagFilterMore({ className, count, ...props }: TagFilterMoreProps) {
  const context = use(TagFilterContext);
  const { more } = tagFilter();
  const handleClick = useCallback(() => context?.triggerRef.current?.click(), [context]);
  return (
    <span
      aria-hidden
      data-slot="tag-filter-more"
      className={more({ className })}
      onClick={handleClick}
      {...props}
    >
      <ComboboxTriggerCount>+{count}</ComboboxTriggerCount>
    </span>
  );
}

export type TagFilterClearProps = StyledProps<BaseCombobox.Clear.Props>;

/**
 * `clearable`: the × at the group's end that clears the whole filter. A Tab
 * stop, or in a FitToolbar one of its items; focus then goes to the trigger.
 */
export function TagFilterClear({ className, onClick, ...props }: TagFilterClearProps) {
  const context = use(TagFilterContext);
  const inFitToolbar = useInFitToolbar();
  const { clear } = tagFilter();
  const handleClick = useCallback(
    (event: Parameters<NonNullable<BaseCombobox.Clear.Props["onClick"]>>[0]) => {
      onClick?.(event);
      context?.refocusTrigger();
    },
    [context, onClick],
  );
  if (inFitToolbar) {
    // The toolbar's item after the trigger: the toolbar gives it its tabIndex.
    return (
      <ToolbarItem list={context?.toolbarList}>
        <BaseToolbar.Button
          render={
            <ComboboxClear
              data-slot="tag-filter-clear"
              className={clear({ className })}
              onClick={handleClick}
              {...props}
            />
          }
        >
          <X aria-hidden />
        </BaseToolbar.Button>
      </ToolbarItem>
    );
  }
  return (
    <ComboboxClear
      // The filter's second Tab stop (Base UI's Clear is out of the Tab order by default).
      tabIndex={0}
      data-slot="tag-filter-clear"
      className={clear({ className })}
      onClick={handleClick}
      {...props}
    >
      <X aria-hidden />
    </ComboboxClear>
  );
}

/**
 * How many tags fit (`maxTagCount="responsive"`): the widths of the tags in
 * order, the room the group has, and what else it holds (the name, `+N`, the
 * clear ×, the gaps). Folds tags into +N before the name is cut, and always
 * keeps one tag.
 */
export function fitTagCount({
  tags,
  room,
  fixed,
  more,
  gap,
}: {
  tags: readonly number[];
  room: number;
  /** The name, the clear × and the padding: always there. */
  fixed: number;
  /** `+N`'s width, when some tags are folded. */
  more: number;
  gap: number;
}): number {
  if (tags.length === 0) return 0;
  const total = (k: number) =>
    fixed +
    tags.slice(0, k).reduce((sum, w) => sum + w + gap, 0) +
    (k < tags.length ? more + gap : 0);
  for (let k = tags.length; k > 1; k -= 1) {
    if (total(k) <= room) return k;
  }
  return 1;
}

/**
 * `maxTagCount="responsive"`: measures, before paint and again on resize,
 * how many of the tags fit the group's room, so the first frame never shows
 * tags it then takes back. The tags are measured in a hidden copy of the row.
 *
 * In a FitToolbar (`ownCapOnly`) the room is the group's own cap alone, not
 * its parent's width: the toolbar's items never shrink, and the toolbar folds
 * the tags itself (its `tags` step), so two measures of one room never fight.
 */
function useResponsiveTagCount(enabled: boolean, count: number, ownCapOnly: boolean, key: string) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(count);
  const measure = useCallback(() => {
    const root = rootRef.current;
    const ruler = measureRef.current;
    if (!enabled || !root || !ruler) return;
    const style = getComputedStyle(root);
    const gap = parseFloat(style.columnGap) || 0;
    const parentRoom =
      !ownCapOnly && root.parentElement ? root.parentElement.clientWidth : Number.POSITIVE_INFINITY;
    // Only a length caps it: "none" or a percentage leaves the parent's room.
    const maxWidth = style.maxWidth.endsWith("px") ? parseFloat(style.maxWidth) : Number.NaN;
    const room = Math.min(
      parentRoom,
      Number.isFinite(maxWidth) ? maxWidth : Number.POSITIVE_INFINITY,
    );
    const outer = (el: HTMLElement) => {
      const m = getComputedStyle(el);
      return (
        el.getBoundingClientRect().width +
        (parseFloat(m.marginInlineStart) || 0) +
        (parseFloat(m.marginInlineEnd) || 0)
      );
    };
    const tags = [...ruler.querySelectorAll<HTMLElement>("[data-measure=tag]")].map(outer);
    const fixedEls = [...ruler.querySelectorAll<HTMLElement>("[data-measure=fixed]")];
    const fixed =
      fixedEls.reduce((sum, el) => sum + outer(el) + gap, 0) +
      (parseFloat(style.paddingInlineEnd) || 0);
    const more = (() => {
      const el = ruler.querySelector<HTMLElement>("[data-measure=more]");
      return el ? outer(el) : 0;
    })();
    setFit(fitTagCount({ tags, room, fixed, more, gap }));
  }, [enabled, ownCapOnly]);
  useLayoutEffect(() => {
    measure();
  }, [measure, count, key]);
  useLayoutEffect(() => {
    const parent = rootRef.current?.parentElement;
    if (!enabled || ownCapOnly || !parent) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(parent);
    return () => observer.disconnect();
  }, [enabled, ownCapOnly, measure]);
  return { rootRef, measureRef, fit: enabled ? Math.min(fit, count) : count };
}

/** A group of the list (`groups`): its heading, if any, and its values. */
export type ComboboxTagFilterGroup<Value extends string> = {
  /** The group's heading; a group without one shows none (a first row of shortcuts: Me, Unassigned). */
  label?: string;
  items: readonly Value[];
};

type ComboboxTagFilterItemsProps<Value extends string> =
  | {
      /** Every value, in the list's order. */
      items: readonly Value[];
      groups?: never;
    }
  | {
      /**
       * The list in groups, instead of `items`: each group's values under its
       * heading, a separator between groups. A group the search empties hides
       * with its heading and its separator.
       */
      groups: readonly ComboboxTagFilterGroup<Value>[];
      items?: never;
    };

export type ComboboxTagFilterProps<Value extends string> = ComboboxTagFilterItemsProps<Value> & {
  /** The filter's name: what the button says unset, the list's title and the group's name. */
  name: string;
  /** A leading icon, 14px, `data-icon="inline-start"`. In a FitToolbar, what stays once the name gives way (`labelOrder`). */
  icon?: ReactNode;
  value: Value[];
  onValueChange: (value: Value[]) => void;
  /** A value's name, in the list, the search, the trigger's name and each tag's × and title. */
  labelOf: (value: Value) => string;
  /**
   * What the search matches for a value, `labelOf` by default: a person's
   * display name and handle ("Kirby kirby"), or a "Me" row's own word with
   * the person's name and handle, so searching for yourself finds it.
   */
  searchTextOf?: (value: Value) => string;
  /** The filter can't be opened yet (its values are still loading): the trigger takes PickerTriggerButton's disabled look. */
  disabled?: boolean;
  /**
   * A shorter text for a value inside its tag alone (a computer's code). The
   * tag's title, its ×'s name, the trigger's name and tooltip and the search
   * keep `labelOf`'s full name. `labelOf` by default.
   */
  tagLabelOf?: (value: Value) => string;
  /** A row of the list; its name by default. */
  renderItem?: (value: Value) => ReactNode;
  /** `"responsive"` (default): as many tags as fit, then +N. A number: at most that many. None: every tag, and the group wraps. */
  maxTagCount?: "responsive" | number | "none";
  /** A × at the group's end that clears the filter. */
  clearable?: boolean;
  /** A search row in the list, for a list that can hold many values (people, places). */
  search?: { label: string; placeholder: string };
  /** What the list's Clear button says: "Clear". */
  clearLabel: string;
  /**
   * The trigger's name and tooltip once values are chosen, from their labels
   * in order: "Assignee: Kirby, Tenny" (in Chinese, with the ideographic comma).
   * The caller writes the sentence, in its language and with its list mark
   * (Intl.ListFormat or the catalog); unset the trigger's name is `name`.
   */
  valueLabel: (labels: readonly string[]) => string;
  /** Names the clear ×: "Clear Assignee". */
  clearFilterLabel: string;
  /** Names a tag's ×: (label) => "Remove {label}". */
  removeLabel: (label: string) => string;
  /** The list's empty state, with a search. */
  emptyLabel?: string;
  /** The list is open: with `onOpenChange`, the page keeps one filter's list open at a time. Uncontrolled by default. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** In a FitToolbar: when its tags fold to the first one and +N (the `tags` step). */
  tagsOrder?: number;
  /** In a FitToolbar: when its name gives way to its icon (the `label` step); the trigger's name and tooltip keep the name and every value. Needs an `icon`. */
  labelOrder?: number;
  className?: string;
  /** The list's width, `w-60` (240px) by default: wider for long names ("w-70" for computers by code and name). */
  popupClassName?: string;
  testId?: string;
};

/**
 * With a mouse or the keyboard, typing goes straight to the search; opened by
 * a tap, the list takes no focus, so the phone's keyboard doesn't come up over
 * it (Kirby, #proj-chat:#62: the log's filters did this before TagFilter).
 */
const focusSearchUnlessTouch = (openType: string) => openType !== "touch" && openType !== "pen";

/**
 * The icon that stays once the name gives way: an svg or img straight in the
 * trigger's content, never the chevron (in its own span) or a tag's ×.
 */
const TRIGGER_ICON =
  "[data-slot=combobox-trigger-content] > svg, [data-slot=combobox-trigger-content] > img";

/** Base UI's grouped items: each group keeps its place as its key. */
type ListGroup<Value> = { key: string; label?: string; items: readonly Value[] };

/** The ready-made filter: TagFilter's parts over a `multiple` Combobox, with `maxTagCount` and `clearable`. */
export function ComboboxTagFilter<Value extends string>({
  name,
  icon,
  items,
  groups,
  value,
  onValueChange,
  labelOf,
  searchTextOf,
  disabled = false,
  tagLabelOf,
  renderItem,
  maxTagCount = "responsive",
  clearable = true,
  search,
  clearLabel,
  valueLabel: formatValueLabel,
  clearFilterLabel,
  removeLabel,
  emptyLabel,
  open,
  onOpenChange,
  tagsOrder,
  labelOrder,
  className,
  popupClassName,
  testId,
}: ComboboxTagFilterProps<Value>) {
  const inFitToolbar = useInFitToolbar();
  const fitItem = useFitItem({ tags: tagsOrder, label: labelOrder });
  const nameGone = inFitToolbar && fitItem.taken("label");
  const responsive = maxTagCount === "responsive";
  const wrap = maxTagCount === "none";
  const tagLabel = tagLabelOf ?? labelOf;
  const { rootRef, measureRef, fit } = useResponsiveTagCount(
    responsive && value.length > 0,
    value.length,
    inFitToolbar,
    value.map(tagLabel).join("\u0000"),
  );
  const shown = responsive
    ? fit
    : typeof maxTagCount === "number"
      ? Math.min(maxTagCount, value.length)
      : value.length;
  const hidden = value.length - shown;
  // The toolbar's `tags` step shows the first tag and folds the rest into +N.
  // It is CSS (`data-fit-tags`), so the toolbar measures it the moment it
  // takes it; the +N of the fold is always there to measure.
  const folds = inFitToolbar && value.length > 1;
  const valueLabel = value.length ? formatValueLabel(value.map(labelOf)) : name;
  const clear = useCallback(() => onValueChange([]), [onValueChange]);
  // The ruler takes its classes from the parts' own recipes, so it measures
  // what renders: one copy of the styles (Kirby, #proj-raft-ui:#346).
  const { trigger, more, clear: clearSlot } = tagFilter();
  const tagClasses = useMemo(() => comboboxTagClasses(), []);
  const handleValue = useCallback((next: Value[]) => onValueChange(next), [onValueChange]);
  const handleOpenChange = useCallback((next: boolean) => onOpenChange?.(next), [onOpenChange]);
  const listItems = useMemo<readonly Value[] | readonly ListGroup<Value>[]>(
    () =>
      groups
        ? groups.map((group, index) => ({
            key: String(index),
            label: group.label,
            items: group.items,
          }))
        : (items ?? []),
    [groups, items],
  );
  const renderOption = (v: Value) => (
    <ComboboxItem key={v} value={v}>
      {renderItem ? renderItem(v) : <span className="truncate">{labelOf(v)}</span>}
      <ComboboxItemIndicator />
    </ComboboxItem>
  );
  const triggerContent = (
    <>
      {icon}
      <span className="min-w-0 truncate in-data-fit-label:hidden">{name}</span>
    </>
  );
  // With searchTextOf the search matches it the way Base UI's default does
  // (Intl.Collator, accents and punctuation ignored: "jose" finds José,
  // "@kirby" finds kirby), so every filter on a page searches alike.
  const collator = BaseCombobox.useFilter();
  const searchFilter = useMemo(() => {
    if (!searchTextOf) return undefined;
    return (item: Value, query: string) => collator.contains(item, query, searchTextOf);
  }, [collator, searchTextOf]);
  const triggerProps = {
    valueLabel,
    "data-testid": testId ? `${testId}-trigger` : undefined,
  };
  return (
    <Combobox<Value, true>
      multiple
      items={listItems as readonly Value[]}
      value={value}
      onValueChange={handleValue}
      open={open}
      onOpenChange={onOpenChange ? handleOpenChange : undefined}
      itemToStringLabel={labelOf}
      filter={search ? searchFilter : null}
      disabled={disabled}
      // With a search, Enter takes the first match, as typing then Enter did before.
      autoHighlight={Boolean(search)}
    >
      <TagFilter
        ref={rootRef}
        name={name}
        wrap={wrap}
        className={className}
        data-testid={testId}
        {...(inFitToolbar ? fitItem.props : undefined)}
        data-fit-needs-icon={inFitToolbar ? TRIGGER_ICON : undefined}
      >
        {inFitToolbar ? (
          // Once the name gives way, the trigger's name and a tooltip keep it
          // and every value, as a FitToolbarPicker's label does.
          <Tooltip disabled={!nameGone}>
            <TooltipTrigger
              render={
                // Its tooltip replaces the native title while the name is gone.
                <TagFilterTrigger {...triggerProps} {...(nameGone ? { title: undefined } : null)} />
              }
            >
              {triggerContent}
            </TooltipTrigger>
            <TooltipContent>{valueLabel}</TooltipContent>
          </Tooltip>
        ) : (
          <TagFilterTrigger {...triggerProps}>{triggerContent}</TagFilterTrigger>
        )}
        {value.slice(0, shown).map((v, index) => (
          <TagFilterTag
            key={v}
            removeLabel={removeLabel(labelOf(v))}
            title={tagLabelOf ? labelOf(v) : undefined}
            className={inFitToolbar && index > 0 ? "in-data-fit-tags:hidden" : undefined}
          >
            {tagLabel(v)}
          </TagFilterTag>
        ))}
        {hidden > 0 ? (
          <TagFilterMore count={hidden} className={folds ? "in-data-fit-tags:hidden" : undefined} />
        ) : null}
        {folds ? (
          <TagFilterMore count={value.length - 1} className="hidden in-data-fit-tags:block" />
        ) : null}
        {clearable && value.length > 0 ? <TagFilterClear aria-label={clearFilterLabel} /> : null}
      </TagFilter>
      {responsive && value.length > 0 ? (
        // The ruler: the same parts, off-screen, to measure before paint.
        <div
          ref={measureRef}
          aria-hidden
          className="pointer-events-none invisible fixed left-[-9999px] top-0 flex w-max gap-1"
          data-slot="tag-filter-ruler"
        >
          <span
            data-measure="fixed"
            data-has-value=""
            className={pickerTriggerButtonClassName(trigger())}
          >
            {icon}
            <span>{name}</span>
          </span>
          {value.map((v) => (
            <span key={v} data-measure="tag" data-size="sm" className={tagClasses.chip}>
              <span>{tagLabel(v)}</span>
              <span className={tagClasses.chipRemove} />
            </span>
          ))}
          <span data-measure="more" className={more()}>
            <span className={tagClasses.triggerCount}>+{value.length}</span>
          </span>
          {clearable ? <span data-measure="fixed" className={clearSlot()} /> : null}
        </div>
      ) : null}
      <ComboboxContent
        align="start"
        side="bottom"
        anchor={rootRef}
        initialFocus={search ? focusSearchUnlessTouch : false}
        className={cn("w-60", popupClassName)}
      >
        <ComboboxHeader>
          <ComboboxLabel>{name}</ComboboxLabel>
          {value.length ? <ComboboxClear onClick={clear}>{clearLabel}</ComboboxClear> : null}
        </ComboboxHeader>
        <ComboboxSeparator />
        {search ? (
          <ComboboxInputGroup>
            <ComboboxInput aria-label={search.label} placeholder={search.placeholder} />
          </ComboboxInputGroup>
        ) : null}
        <ComboboxList>
          {groups
            ? // Base UI drops a group the search empties, so its heading and
              // the separator before it go with it: a separator only between
              // the groups shown.
              (group: ListGroup<Value>, index: number) => (
                <Fragment key={group.key}>
                  {index > 0 ? (
                    <ComboboxSeparator
                      data-slot="tag-filter-group-separator"
                      className="-mx-1 my-1"
                    />
                  ) : null}
                  <ComboboxGroup items={group.items}>
                    {group.label ? <ComboboxGroupLabel>{group.label}</ComboboxGroupLabel> : null}
                    <ComboboxCollection>{renderOption}</ComboboxCollection>
                  </ComboboxGroup>
                </Fragment>
              )
            : renderOption}
        </ComboboxList>
        {search && emptyLabel ? <ComboboxEmpty>{emptyLabel}</ComboboxEmpty> : null}
      </ComboboxContent>
    </Combobox>
  );
}
