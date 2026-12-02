import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { ChevronDown, X } from "lucide-react";
import { createContext, use, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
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
  ComboboxContent,
  ComboboxEmpty,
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
import {
  PickerTriggerButton,
  pickerTriggerButtonClassName,
} from "../picker-trigger-button/picker-trigger-button";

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
      "shrink-0 cursor-pointer select-none px-0.5",
      // By touch it is part of the trigger's tap area.
      "pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']",
    ],
    clear: [
      ...chipRemoveBase,
      "relative size-6 ms-0.5 px-0 [&>svg]:size-3.5",
      "before:absolute before:inset-s-[-3px] before:inset-y-1 before:w-px before:bg-line-seam before:content-['']",
      "pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']",
    ],
  },
});

type TagFilterContextValue = {
  triggerRef: RefObject<HTMLButtonElement | null>;
  /** Called by a tag's × and the clear ×: after the commit that removes them, focus goes to the trigger. */
  refocusTrigger: () => void;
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
  const contextValue = useMemo(
    () => ({
      triggerRef,
      refocusTrigger: () => {
        refocusRef.current = true;
      },
    }),
    [],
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
        data-wrap={wrap ? "" : undefined}
        className={root({ className })}
        {...props}
      >
        {children}
      </BaseCombobox.Chips>
    </TagFilterContext>
  );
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
  return (
    <ComboboxTrigger
      render={render}
      // The group carries the applied fill; the trigger inside it stays clear.
      data-has-value={undefined}
      aria-label={valueLabel}
      title={hasValue ? valueLabel : undefined}
      {...props}
    >
      {children}
      {hasValue ? null : (
        <span data-picker-trigger-indicator="">
          <ChevronDown aria-hidden />
        </span>
      )}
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
      <ComboboxChipRemove tabIndex={-1} aria-label={removeLabel} onClick={handleRemove} />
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

/** `clearable`: the × at the group's end that clears the whole filter. A Tab stop; focus then goes to the trigger. */
export function TagFilterClear({ className, onClick, ...props }: TagFilterClearProps) {
  const context = use(TagFilterContext);
  const { clear } = tagFilter();
  const handleClick = useCallback(
    (event: Parameters<NonNullable<BaseCombobox.Clear.Props["onClick"]>>[0]) => {
      onClick?.(event);
      context?.refocusTrigger();
    },
    [context, onClick],
  );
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
 */
function useResponsiveTagCount(enabled: boolean, count: number) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(count);
  const measure = useCallback(() => {
    const root = rootRef.current;
    const ruler = measureRef.current;
    if (!enabled || !root || !ruler) return;
    const style = getComputedStyle(root);
    const gap = parseFloat(style.columnGap) || 0;
    const parentRoom = root.parentElement
      ? root.parentElement.clientWidth
      : Number.POSITIVE_INFINITY;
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
  }, [enabled]);
  useLayoutEffect(() => {
    measure();
  }, [measure, count]);
  useLayoutEffect(() => {
    const parent = rootRef.current?.parentElement;
    if (!enabled || !parent) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(parent);
    return () => observer.disconnect();
  }, [enabled, measure]);
  return { rootRef, measureRef, fit: enabled ? Math.min(fit, count) : count };
}

export type ComboboxTagFilterProps<Value extends string> = {
  /** The filter's name: what the button says unset, the list's title and the group's name. */
  name: string;
  /** A leading icon, 14px, `data-icon="inline-start"`. */
  icon?: ReactNode;
  /** Every value, in the list's order. */
  items: readonly Value[];
  value: Value[];
  onValueChange: (value: Value[]) => void;
  /** A value's name, in the tags, the list and the trigger's name. */
  labelOf: (value: Value) => string;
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

/** The ready-made filter: TagFilter's parts over a `multiple` Combobox, with `maxTagCount` and `clearable`. */
export function ComboboxTagFilter<Value extends string>({
  name,
  icon,
  items,
  value,
  onValueChange,
  labelOf,
  renderItem,
  maxTagCount = "responsive",
  clearable = true,
  search,
  clearLabel,
  valueLabel: formatValueLabel,
  clearFilterLabel,
  removeLabel,
  emptyLabel,
  className,
  popupClassName,
  testId,
}: ComboboxTagFilterProps<Value>) {
  const responsive = maxTagCount === "responsive";
  const wrap = maxTagCount === "none";
  const { rootRef, measureRef, fit } = useResponsiveTagCount(
    responsive && value.length > 0,
    value.length,
  );
  const shown = responsive
    ? fit
    : typeof maxTagCount === "number"
      ? Math.min(maxTagCount, value.length)
      : value.length;
  const hidden = value.length - shown;
  const valueLabel = value.length ? formatValueLabel(value.map(labelOf)) : name;
  const clear = useCallback(() => onValueChange([]), [onValueChange]);
  // The ruler takes its classes from the parts' own recipes, so it measures
  // what renders: one copy of the styles (Kirby, #proj-raft-ui:#346).
  const { trigger, more, clear: clearSlot } = tagFilter();
  const tagClasses = useMemo(() => comboboxTagClasses(), []);
  const handleValue = useCallback((next: Value[]) => onValueChange(next), [onValueChange]);
  return (
    <Combobox<Value, true>
      multiple
      items={items}
      value={value}
      onValueChange={handleValue}
      itemToStringLabel={labelOf}
      filter={search ? undefined : null}
      // With a search, Enter takes the first match, as typing then Enter did before.
      autoHighlight={Boolean(search)}
    >
      <TagFilter ref={rootRef} name={name} wrap={wrap} className={className} data-testid={testId}>
        <TagFilterTrigger
          valueLabel={valueLabel}
          data-testid={testId ? `${testId}-trigger` : undefined}
        >
          {icon}
          <span className="min-w-0 truncate">{name}</span>
        </TagFilterTrigger>
        {value.slice(0, shown).map((v) => (
          <TagFilterTag key={v} removeLabel={removeLabel(labelOf(v))}>
            {labelOf(v)}
          </TagFilterTag>
        ))}
        {hidden > 0 ? <TagFilterMore count={hidden} /> : null}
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
              <span>{labelOf(v)}</span>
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
          {(v: Value) => (
            <ComboboxItem key={v} value={v}>
              {renderItem ? renderItem(v) : <span className="truncate">{labelOf(v)}</span>}
              <ComboboxItemIndicator />
            </ComboboxItem>
          )}
        </ComboboxList>
        {search && emptyLabel ? <ComboboxEmpty>{emptyLabel}</ComboboxEmpty> : null}
      </ComboboxContent>
    </Combobox>
  );
}
