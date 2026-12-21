// The toolbar, its groups and its More, which a page needs on its first screen
// (slock web's composer). The list-page controls are in
// fit-toolbar-controls.tsx, which says why.
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import {
  cloneElement,
  createContext,
  Fragment,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { MoreHorizontal } from "lucide-react";
import type { ReactElement, ReactNode, Ref } from "react";
import { laidOutChildren } from "../../lib/laid-out-children";
import {
  isElement,
  isHTMLElement,
  isNode,
  ownerDocument,
  ownerWindow,
} from "../../lib/owner-window";
import { useAttachCount } from "../../lib/use-attach-count";
import type { StyledProps } from "../../lib/styled-props";
import { useMergedRef } from "../../lib/use-merged-ref";
import { Button } from "../button/button";
import type { ButtonProps } from "../button/button";
import { ScrollArea } from "../scroll-area/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip";
import { fitToolbar } from "./fit-toolbar.recipe";

/**
 * The ways an item gives way, each one step:
 * - `tags`: a TagFilter shows its first tag alone, the rest folded into +N;
 * - `label`: its label hides and its icon stays (the label stays its accessible name);
 * - `more`: it moves into More;
 * - `collapse`: a group shows its one button instead of its items (a Filter button for its filters);
 * - `wrap`: a group moves to a line of its own, only in a toolbar that allows it;
 * - `plus`: a primary action shows as + alone (the label stays its accessible name).
 */
export type FitStep = "tags" | "label" | "more" | "collapse" | "wrap" | "plus";

/**
 * When each of an item's steps comes, one order for the whole toolbar: lower
 * gives way first; at the same number, the last item first, and one item's
 * steps in the order of `FitStep`.
 */
export type FitSteps = Partial<Record<FitStep, number>>;

type Applied = {
  /** The steps taken by each item, by its id. */
  items: ReadonlyMap<string, ReadonlySet<FitStep>>;
  /** The items in More, in their order. */
  more: readonly string[];
  /** A group has moved to a line of its own. */
  wrapping: boolean;
};

const NONE: Applied = { items: new Map(), more: [], wrapping: false };
const STEPS: readonly FitStep[] = ["tags", "label", "more", "collapse", "wrap", "plus"];
const ID = "data-fit-id";
const DECLARED = "data-fit-steps";
const MORE_TRIGGER = "data-fit-more-trigger";
const SHOWN = "data-fit-shown";
const WRAPPING = "data-fit-wrapping";
const ROW = "data-fit-row";
const NO_WRAP = "data-fit-first-line";
const WRAP_LINE = "data-fit-wrap-line";
/** The zero-height break before each wrapped line (also read by FitToolbarSearch, fit-toolbar-controls.tsx). */
export const BREAK = "data-fit-break";

const NEEDS_ICON = "data-fit-needs-icon";
const PINNED_END = "[data-slot=fit-toolbar-group-end]";

const stepAttribute = (step: FitStep) => `data-fit-${step}`;

/**
 * The item has an icon to show once its label gives way. `data-fit-needs-icon`
 * may name where that icon is (a TagFilter's trigger, not its tags' ×),
 * as a selector for the icon itself; empty, any svg or img in the item counts.
 */
const hasIcon = (item: Element) =>
  item.querySelector(item.getAttribute(NEEDS_ICON) || "svg, img") !== null;

/** The group has a `wrap` step it may take: the toolbar wraps and the page lets it. */
function canWrap(group: HTMLElement, allowWrap: boolean) {
  return (
    allowWrap &&
    !group.hasAttribute(NO_WRAP) &&
    / wrap:/.test(` ${group.getAttribute(DECLARED) ?? ""}`)
  );
}

function declare(steps: FitSteps) {
  return STEPS.filter((step) => steps[step] !== undefined)
    .map((step) => `${step}:${steps[step]}`)
    .join(" ");
}

/**
 * Nothing pokes out of the toolbar or out of any of its rows, and no line has
 * broken by itself: while groups wrap, each line (one `order`) stays one line.
 */
function fits(root: HTMLElement, allowWrap: boolean) {
  const rows = [root, ...root.querySelectorAll<HTMLElement>(`[${ROW}]`)];
  const inside = rows.every((row) => {
    if (row.getClientRects().length === 0) return true;
    const style = getComputedStyle(row);
    const end =
      row.getBoundingClientRect().right -
      parseFloat(style.borderRightWidth) -
      parseFloat(style.paddingRight);
    return laidOutChildren(row).every((box) => box.getBoundingClientRect().right <= end + 0.5);
  });
  if (!inside) return false;
  // A scrolling group gives way by scrolling, but shows one item whole at least.
  // Scrolling is its last state: while it can still wrap and hasn't, its
  // content must fit whole, so the labels and the wrap come first and only a
  // group on a line of its own scrolls (sindresorhus, 780px, 2026-11-10).
  for (const group of root.querySelectorAll<HTMLElement>("[data-fit-scroll]")) {
    if (group.getClientRects().length === 0) continue;
    const content = group.querySelector("[data-slot=scroll-area-content]") ?? group;
    const scroller = group.querySelector<HTMLElement>("[data-fit-scroller]") ?? group;
    const [first] = laidOutChildren(content);
    if (first && scroller.clientWidth + 0.5 < first.getBoundingClientRect().width) return false;
    if (canWrap(group, allowWrap) && !group.hasAttribute(stepAttribute("wrap"))) {
      if (scroller.scrollWidth > scroller.clientWidth + 0.5) return false;
    }
  }
  if (!root.hasAttribute(WRAPPING)) return true;
  // Items of different heights centered on one line start at different tops:
  // a line has broken only where an item sits wholly below or above its first.
  const lines = new Map<string, DOMRect>();
  for (const child of laidOutChildren(root)) {
    if (child.hasAttribute(BREAK)) continue;
    const line = getComputedStyle(child).order;
    const rect = child.getBoundingClientRect();
    const first = lines.get(line);
    if (first === undefined) lines.set(line, rect);
    else if (rect.top >= first.bottom - 0.5 || rect.bottom <= first.top + 0.5) return false;
  }
  return true;
}

/**
 * Takes the steps one at a time, in their order, until the toolbar fits its
 * region; writes each on the DOM as it goes (React renders the same after)
 * and returns them. It starts from nothing taken every time, so the outcome
 * depends on the width alone.
 */
function measure(root: HTMLElement, allowWrap: boolean): Applied {
  const elements = Array.from(root.querySelectorAll<HTMLElement>(`[${ID}]`));
  // Taking the steps from nothing squeezes a scrolling group (to 0px on a full
  // first line), which loses where the person scrolled it: keep it.
  const scrolled = Array.from(
    root.querySelectorAll<HTMLElement>("[data-fit-scroller]"),
    (scroller) => [scroller, scroller.scrollLeft] as const,
  );
  const triggers = Array.from(root.querySelectorAll<HTMLElement>(`[${MORE_TRIGGER}]`));
  for (const element of elements) {
    for (const step of STEPS) element.removeAttribute(stepAttribute(step));
    element.style.removeProperty("order");
  }
  for (const trigger of triggers) trigger.removeAttribute(SHOWN);
  root.removeAttribute(WRAPPING);
  for (const line of Array.from(root.querySelectorAll(`:scope > [${BREAK}]`))) line.remove();
  root.style.setProperty("--fit-gap", getComputedStyle(root).columnGap);

  const queue = elements.flatMap((element, index) =>
    (element.getAttribute(DECLARED) ?? "")
      .split(" ")
      .filter(Boolean)
      .map((entry) => {
        const [step, order] = entry.split(":") as [FitStep, string];
        return { element, step, order: Number(order), index };
      })
      .filter(({ step, element: item }) => {
        if (step === "more") return triggers.length > 0;
        if (step === "wrap") return canWrap(item, allowWrap);
        // An item with no icon to show refuses its `label` step: a SegmentedControl
        // of text alone (Mine and All) keeps its labels and counts.
        if (step === "label") return !item.hasAttribute(NEEDS_ICON) || hasIcon(item);
        return true;
      }),
  );
  queue.sort((a, b) => a.order - b.order || b.index - a.index);

  // Items of the same kind in one group change form at the same time: the
  // same form step (`tags`, `label`, `plus`) at the same number in one group is one
  // step for all of them. A group already says its items are one kind, and a
  // row of filters half icons and half labels reads as broken (sindresorhus,
  // Tasks at 780px; Jasper, 2026-11-10).
  const batches: { members: HTMLElement[]; step: FitStep }[] = [];
  const byKind = new Map<string, { members: HTMLElement[]; step: FitStep }>();
  for (const { element, step, order } of queue) {
    const group =
      step === "tags" || step === "label" || step === "plus"
        ? element.parentElement?.closest<HTMLElement>("[data-slot=fit-toolbar-group]")
        : null;
    const kind = group ? `${group.getAttribute(ID)}|${step}|${order}` : undefined;
    const existing = kind === undefined ? undefined : byKind.get(kind);
    if (existing) {
      existing.members.push(element);
      continue;
    }
    const batch = { members: [element], step };
    batches.push(batch);
    if (kind !== undefined) byKind.set(kind, batch);
  }

  const taken = new Map<HTMLElement, Set<FitStep>>();
  const history: { members: HTMLElement[]; step: FitStep }[] = [];
  const showMore = () => {
    const shown = Array.from(taken.values()).some((steps) => steps.has("more"));
    for (const trigger of triggers) trigger.toggleAttribute(SHOWN, shown);
  };
  const take = (element: HTMLElement, step: FitStep) => {
    const steps = taken.get(element) ?? new Set<FitStep>();
    steps.add(step);
    taken.set(element, steps);
    element.setAttribute(stepAttribute(step), "");
    if (step === "more") showMore();
    if (step === "wrap") layOutLines(root, elements);
  };
  const undo = (element: HTMLElement, step: FitStep) => {
    taken.get(element)?.delete(step);
    element.removeAttribute(stepAttribute(step));
    if (step === "more") showMore();
  };

  for (const { members, step } of batches) {
    if (fits(root, allowWrap)) break;
    // An item in More, or in a group in More, has nothing left to give.
    const giving = members.filter(
      (element) =>
        !taken.get(element)?.has("more") &&
        element.parentElement?.closest(`[${stepAttribute("more")}]`) == null,
    );
    if (giving.length === 0) continue;
    for (const element of giving) take(element, step);
    history.push({ members: giving, step });
  }

  // A group that wrapped has room again on its new line: give back, last
  // first, what its items gave before it wrapped, wherever the toolbar still
  // fits without it. Taken from nothing on every measure, so a width always
  // gives the same result, narrowing or widening.
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const { members, step } = history[index]!;
    if (step === "wrap") continue;
    const group = members[0]!.closest<HTMLElement>(`[${stepAttribute("wrap")}]`);
    if (!group || !root.contains(group)) continue;
    const wrappedAt = history.findIndex(
      (entry) => entry.members.includes(group) && entry.step === "wrap",
    );
    if (wrappedAt < index) continue;
    // What is pinned at a scrolling group's end keeps the form it took: Clear
    // all stays × on the filters' line while the filters get their labels back.
    const back = members.filter((element) => element.closest(PINNED_END) === null);
    if (back.length === 0) continue;
    for (const element of back) undo(element, step);
    if (!fits(root, allowWrap)) for (const element of back) take(element, step);
  }

  const items = new Map<string, ReadonlySet<FitStep>>();
  const more: string[] = [];
  let wrapping = false;
  for (const element of elements) {
    const steps = taken.get(element);
    if (!steps || steps.size === 0) continue;
    const id = element.getAttribute(ID)!;
    items.set(id, steps);
    if (steps.has("more")) more.push(id);
    if (steps.has("wrap")) wrapping = true;
  }
  for (const [scroller, left] of scrolled) scroller.scrollLeft = left;
  return { items, more, wrapping };
}

/**
 * Puts the wrapped groups on the lines after the first: groups with the same
 * `wrapLine` share a line, in their order; any other takes one of its own.
 * A zero-height break before each line ends the one before it.
 */
function layOutLines(root: HTMLElement, elements: readonly HTMLElement[]) {
  root.setAttribute(WRAPPING, "");
  for (const line of Array.from(root.querySelectorAll(`:scope > [${BREAK}]`))) line.remove();
  const lines: string[] = [];
  for (const group of elements) {
    if (!group.hasAttribute(stepAttribute("wrap"))) continue;
    const line = group.getAttribute(WRAP_LINE) ?? `#${group.getAttribute(ID)}`;
    let number = lines.indexOf(line);
    if (number < 0) {
      number = lines.push(line) - 1;
      const lineBreak = document.createElement("span");
      lineBreak.setAttribute(BREAK, "");
      lineBreak.setAttribute("aria-hidden", "true");
      lineBreak.style.cssText = `flex-basis: 100%; height: 0; order: ${2 * number + 1}`;
      root.append(lineBreak);
    }
    group.style.order = String(2 * number + 2);
  }
}

/** A control the arrow keys pass over: it is for a pointer, and the keyboard reaches what it does another way. */
export const POINTER_ONLY = "data-fit-pointer-only";

/** What the arrow keys stop on: every control a person can reach, a segment each. */
const STOP = [
  "button",
  "a[href]",
  "input",
  "select",
  "textarea",
  "[role=button]",
  "[role=radio]",
  "[role=checkbox]",
  "[role=switch]",
  "[role=combobox]",
].join(", ");

/** The line an element is on: the CSS `order` of the toolbar's flex item that holds it. */
function lineOf(element: HTMLElement, root: HTMLElement) {
  const chain: HTMLElement[] = [];
  for (let node: HTMLElement | null = element; node && node !== root; node = node.parentElement) {
    chain.unshift(node);
  }
  const item = chain.find((node) => getComputedStyle(node).display !== "contents") ?? element;
  return Number(getComputedStyle(item).order) || 0;
}

/**
 * The toolbar's controls in reading order: line by line as they show, in the
 * order of the DOM on each line. Wrapped groups move with CSS `order`, which
 * neither the browser's focus order nor Base UI's list follows (WCAG 2.4.3).
 * Leaves out what isn't shown (in More, a collapsed group's items), what is
 * disabled natively, hidden from assistive technology or `inert` (the first
 * line under an open search), a popup's focus guard, or a control for a
 * pointer only (`data-fit-pointer-only`: a TagFilter tag's ×).
 */
function readingOrder(root: HTMLElement): HTMLElement[] {
  const controls = Array.from(root.querySelectorAll<HTMLElement>(STOP)).filter(
    (control) =>
      !control.matches(":disabled") &&
      control.closest("[aria-hidden=true], [inert]") === null &&
      !control.hasAttribute("data-base-ui-focus-guard") &&
      !control.hasAttribute(POINTER_ONLY) &&
      control.getClientRects().length > 0,
  );
  const lines = new Map(controls.map((control) => [control, lineOf(control, root)]));
  // A stable sort: the DOM's order on each line.
  return controls.sort((a, b) => lines.get(a)! - lines.get(b)!);
}

/** The two forms of a collapsing group: its items, and the one control it shows collapsed (`collapsed`). */
const GROUP_ITEMS = "data-slot=fit-toolbar-group-items";
const GROUP_COLLAPSED = "data-slot=fit-toolbar-group-collapsed";

/**
 * Where focus goes when the focused control's group changes form under it:
 * a segment of the scope collapsing goes to the Select that replaces it, the
 * same item of the toolbar, and that Select expanding goes to the chosen
 * segment (or the first shown). Null when the control isn't in a collapsing
 * group, or the other form has nothing to focus.
 */
function counterpartOf(control: HTMLElement, root: HTMLElement): HTMLElement | null {
  const side = control.closest<HTMLElement>(`[${GROUP_ITEMS}], [${GROUP_COLLAPSED}]`);
  const group = side?.parentElement;
  if (!side || !group || !root.contains(group)) return null;
  const other = side.matches(`[${GROUP_ITEMS}]`) ? GROUP_COLLAPSED : GROUP_ITEMS;
  const target = Array.from(group.children).find((child) => child.matches(`[${other}]`));
  if (!target) return null;
  const shown = readingOrder(root).filter((candidate) => target.contains(candidate));
  return (
    shown.find((candidate) =>
      candidate.matches("[aria-checked=true], [aria-selected=true], [aria-pressed=true]"),
    ) ??
    shown[0] ??
    null
  );
}

/**
 * A text field keeps the arrow keys while its caret has somewhere to go, as
 * in Base UI's composite: only at its start or end does an arrow leave it.
 */
function keepsArrow(target: HTMLElement, forward: boolean) {
  const view = ownerWindow(target);
  if (!(target instanceof view.HTMLInputElement || target instanceof view.HTMLTextAreaElement)) {
    return false;
  }
  let start: number | null;
  try {
    start = target.selectionStart;
  } catch {
    return false;
  }
  if (start === null) return false;
  if (start !== target.selectionEnd) return true;
  return forward ? start < target.value.length : start > 0;
}

const keyOf = (applied: Applied) =>
  `${applied.wrapping}|${Array.from(applied.items, ([id, steps]) => `${id}:${[...steps].join(",")}`).join(";")}`;

/**
 * What each item shows in More while it is there, outside React state: the
 * items write it on every render, and only `FitToolbarMoreItems` (in an open
 * menu) reads it.
 */
function createMoreItemStore() {
  const items = new Map<string, ReactNode>();
  const listeners = new Set<() => void>();
  let version = 0;
  const notify = () => {
    version += 1;
    for (const listener of listeners) listener();
  };
  return {
    set(id: string, item: ReactNode) {
      items.set(id, item);
      notify();
    },
    delete(id: string) {
      if (items.delete(id)) notify();
    },
    get: (id: string) => items.get(id),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    version: () => version,
  };
}

type FitToolbarContextValue = {
  applied: Applied;
  store: ReturnType<typeof createMoreItemStore>;
};

const FitToolbarContext = createContext<FitToolbarContextValue | null>(null);

export type FitToolbarProps = StyledProps<BaseToolbar.Root.Props> & {
  ref?: Ref<HTMLDivElement>;
  /**
   * Groups may move to a line of their own (the `wrap` step) when the row
   * runs out of room. Off for a toolbar that floats over content: a second
   * line would cover it, so its last step is into More.
   */
  wrap?: boolean;
};

/**
 * A toolbar whose items give way, in named steps and an order the items
 * declare, as the region it sits in narrows: it measures its content in its
 * own width, never the window's. The steps are written on each item as
 * `data-fit-<step>` for its styles. A Base UI Toolbar: one Tab stop, the
 * arrow keys inside.
 */
export function FitToolbar({ className, wrap = false, ref, children, ...props }: FitToolbarProps) {
  const { root } = fitToolbar();
  const rootRef = useRef<HTMLDivElement | null>(null);
  // The element as state too, so the observers follow a swapped element and
  // its region, not the first one an effect read.
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const [setRef] = useMergedRef<HTMLDivElement>(rootRef, setElement, ref);
  const [applied, setApplied] = useState<Applied>(NONE);
  const [store] = useState(createMoreItemStore);

  const update = useCallback(() => {
    const current = rootRef.current;
    if (!current) return;
    const next = measure(current, wrap);
    setApplied((previous) => (keyOf(previous) === keyOf(next) ? previous : next));
  }, [wrap]);

  // After every render (an item came, went or changed its label); when its
  // region changes width; when its content changes on its own (a label that
  // becomes "Copied", a count, an item that comes or goes inside a child that
  // rendered alone); and when a font arrives.
  useLayoutEffect(update);
  useLayoutEffect(() => {
    if (!element) return;
    const region = element.parentElement;
    // The toolbar's own window: another window's under PortalContainerProvider,
    // whose observers report in its frames, which run while the page's are stopped.
    const view = ownerWindow(element);
    const resize =
      typeof view.ResizeObserver === "undefined" ? null : new view.ResizeObserver(update);
    if (region) resize?.observe(region);
    const content =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver((records) => {
            // The line breaks it inserts itself are not a change of content.
            const own = (node: Node) => isElement(node) && node.hasAttribute(BREAK);
            const changed = records.some(
              (record) =>
                record.type === "characterData" ||
                ![...record.addedNodes, ...record.removedNodes].every(own),
            );
            if (changed) update();
          });
    content?.observe(element, { childList: true, subtree: true, characterData: true });
    const fonts = view.document.fonts;
    fonts?.addEventListener?.("loadingdone", update);
    return () => {
      resize?.disconnect();
      content?.disconnect();
      fonts?.removeEventListener?.("loadingdone", update);
    };
  }, [element, update]);

  // Focus follows the reading order (WCAG 2.4.3), not the DOM's: a wrapped
  // group sits later on screen than where it is in the DOM. The arrow keys go
  // through the controls line by line, and Tab first enters at the first
  // control on screen, then wherever the person last was.
  const tabbing = useRef(false);
  const entered = useRef(false);
  useLayoutEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      tabbing.current = event.key === "Tab";
    };
    const off = () => {
      tabbing.current = false;
    };
    // The keys and the pointer of the toolbar's own document: another
    // window's reach only that window's listeners.
    const doc = ownerDocument(element);
    doc.addEventListener("keydown", onKey, true);
    doc.addEventListener("keyup", off, true);
    doc.addEventListener("pointerdown", off, true);
    return () => {
      doc.removeEventListener("keydown", onKey, true);
      doc.removeEventListener("keyup", off, true);
      doc.removeEventListener("pointerdown", off, true);
    };
  }, [element]);

  const horizontal = (props.orientation ?? "horizontal") === "horizontal";
  const { onKeyDownCapture, onFocus, loopFocus = true } = props;
  const handleKeyDown = useCallback(
    (event: Parameters<NonNullable<BaseToolbar.Root.Props["onKeyDownCapture"]>>[0]) => {
      onKeyDownCapture?.(event);
      const current = rootRef.current;
      if (!current || !horizontal || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target as HTMLElement;
      // Up and Down do nothing in a horizontal toolbar, a SegmentedControl's
      // segments too: its radio group would choose the next segment as it
      // moved, while Left and Right only move between the toolbar's items.
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        if (target.closest("[role=radiogroup]") && current.contains(target)) {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const rtl = getComputedStyle(current).direction === "rtl";
      const forward = (event.key === "ArrowRight") !== rtl;
      if (keepsArrow(target, forward)) return;
      const order = readingOrder(current);
      const index = order.findIndex((control) => control === target || control.contains(target));
      if (index < 0) return;
      let next = index + (forward ? 1 : -1);
      if (next < 0 || next >= order.length) {
        if (!loopFocus) return;
        next = (next + order.length) % order.length;
      }
      // Ours alone: neither Base UI's toolbar (the DOM's order) nor a
      // SegmentedControl's radio group (which would choose as it moves).
      event.preventDefault();
      event.stopPropagation();
      if (next !== index) order[next]!.focus();
    },
    [horizontal, loopFocus, onKeyDownCapture],
  );
  const handleFocus = useCallback(
    (event: Parameters<NonNullable<BaseToolbar.Root.Props["onFocus"]>>[0]) => {
      onFocus?.(event);
      const current = rootRef.current;
      if (!current) return;
      const from = event.relatedTarget;
      const fromOutside = !(isNode(from) && current.contains(from));
      if (fromOutside && tabbing.current && !entered.current) {
        entered.current = true;
        const [first] = readingOrder(current);
        if (first && first !== event.target) {
          first.focus();
          return;
        }
      }
      entered.current = true;
    },
    [onFocus],
  );

  // The focused item moving into More (or hidden by any other step) would
  // drop focus to the page: it goes to More instead, where the item now is.
  // A focused segment whose group collapses goes to the group's one control
  // (the scope's Select) instead, and back to the chosen segment when the
  // group expands under that control (`counterpartOf`).
  const lastFocused = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!element) return;
    const onFocusIn = (event: FocusEvent) => {
      lastFocused.current = event.target as HTMLElement;
    };
    const onFocusOut = (event: FocusEvent) => {
      // Still shown as it blurs: the person moved focus away themselves.
      if ((event.target as HTMLElement).getClientRects().length > 0) lastFocused.current = null;
    };
    element.addEventListener("focusin", onFocusIn);
    element.addEventListener("focusout", onFocusOut);
    return () => {
      element.removeEventListener("focusin", onFocusIn);
      element.removeEventListener("focusout", onFocusOut);
    };
  }, [element]);
  useLayoutEffect(() => {
    const current = rootRef.current;
    const last = lastFocused.current;
    if (!current || !last || last.getClientRects().length > 0) return;
    const doc = ownerDocument(current);
    const active = doc.activeElement;
    if (active !== last && active !== doc.body && active !== null) return;
    lastFocused.current = null;
    const counterpart = counterpartOf(last, current);
    if (counterpart) {
      counterpart.focus();
      return;
    }
    const more = Array.from(current.querySelectorAll<HTMLElement>(`[${MORE_TRIGGER}]`)).find(
      (trigger) => trigger.getClientRects().length > 0,
    );
    more?.focus();
  }, [applied]);

  // Rendered before it was in the document, its items registered while
  // detached, and Base UI's list numbered none of them: no item held the Tab
  // stop. Once attached, an item mounted then (hidden, never a stop) makes
  // the list number them all again, the person's state kept (no remount).
  const attached = useAttachCount(element);

  // The item holding the Tab stop gave way after the first layout (the scope
  // collapsed into its Select as the region narrowed or its counts arrived,
  // an item moved into More): Base UI checks that its stop is shown only
  // when its list changes, so it stayed on the hidden item and Tab passed
  // over the toolbar (slock's Apps at 375px). The same renumbering moves it
  // to the first shown item, and the next Tab in enters at the first control
  // in reading order (`handleFocus`), as on a first visit.
  const [renumbered, setRenumbered] = useState(0);
  useLayoutEffect(() => {
    const current = rootRef.current;
    if (!current) return;
    const shown = readingOrder(current);
    if (shown.length === 0 || shown.some((control) => control.tabIndex >= 0)) return;
    // Focus just moved to a shown control (a collapsed segment's Select):
    // Base UI moves its stop there as it takes focus, which is where the
    // person is.
    const active = ownerDocument(current).activeElement;
    if (shown.some((control) => control === active || control.contains(active))) return;
    entered.current = false;
    setRenumbered((count) => count + 1);
  }, [applied]);

  const context = useMemo(() => ({ applied, store }), [applied, store]);

  return (
    <FitToolbarContext.Provider value={context}>
      <BaseToolbar.Root
        ref={setRef}
        data-slot="fit-toolbar"
        data-fit-wrapping={applied.wrapping ? "" : undefined}
        className={root({ className })}
        {...props}
        onKeyDownCapture={handleKeyDown}
        onFocus={handleFocus}
      >
        {children}
        {attached === 0 && renumbered === 0 ? null : (
          <BaseToolbar.Link
            key={`${attached}:${renumbered}`}
            render={<span hidden data-fit-renumber="" />}
          />
        )}
      </BaseToolbar.Root>
    </FitToolbarContext.Provider>
  );
}

/**
 * Inside a FitToolbar: a control that would measure its own fit (a
 * SegmentedControl's `iconsOnlyBelow`) leaves it to the toolbar's steps.
 */
export function useInFitToolbar() {
  return useContext(FitToolbarContext) !== null;
}

export type FitItemOptions = FitSteps & {
  /** What the item is in More's menu while it is there (`FitToolbarMoreItems`). */
  moreItem?: ReactNode;
};

/**
 * Makes an element an item of the nearest FitToolbar: spread `props` on it.
 * Says which steps it has taken, for what it renders (a tooltip once its
 * label is gone, say).
 */
export function useFitItem({ moreItem, ...steps }: FitItemOptions = {}) {
  const id = useId();
  const context = useContext(FitToolbarContext);
  const taken = context?.applied.items.get(id);
  const store = context?.store;
  const declared = declare(steps);

  useLayoutEffect(() => {
    if (moreItem !== undefined) store?.set(id, moreItem);
  });
  useLayoutEffect(() => () => store?.delete(id), [store, id]);

  const props: Record<string, string | undefined> = {
    [ID]: id,
    [DECLARED]: declared || undefined,
  };
  for (const step of STEPS) props[stepAttribute(step)] = taken?.has(step) ? "" : undefined;

  return {
    id,
    props,
    /** Steps it has taken. */
    taken: (step: FitStep) => taken?.has(step) ?? false,
  };
}

/**
 * Makes an element the toolbar's More: spread `props` on it. It shows only
 * while an item is in More (`data-fit-shown`); hide it otherwise.
 */
export function useFitMore() {
  const shown = (useContext(FitToolbarContext)?.applied.more.length ?? 0) > 0;
  return {
    shown,
    props: { [MORE_TRIGGER]: "", [SHOWN]: shown ? "" : undefined } as Record<
      string,
      string | undefined
    >,
  };
}

/** The items in More, in their order, each as its `moreItem`: put it in More's menu. */
export function FitToolbarMoreItems() {
  const context = useContext(FitToolbarContext);
  const store = context?.store;
  useSyncExternalStore(
    store?.subscribe ?? noSubscription,
    store?.version ?? noVersion,
    store?.version ?? noVersion,
  );
  if (!context) return null;
  return context.applied.more.map((id) => <Fragment key={id}>{context.store.get(id)}</Fragment>);
}

export type FitToolbarMoreProps = Omit<
  ButtonProps,
  "children" | "size" | "variant" | "render" | "loading" | "loadingLabel"
> & {
  /**
   * Its menu's trigger, which opens the menu holding `FitToolbarMoreItems`:
   * `<DropdownMenuTrigger />`. It renders it as a toolbar button.
   */
  trigger: ReactElement<{ render?: unknown }>;
  /** Its accessible name and tooltip, in the page's language: "More" by default, in English. */
  "aria-label"?: string;
  /** Its icon: ⋯ by default. */
  children?: ReactNode;
};

/**
 * The toolbar's More as one toolbar item: a ghost ⋯ icon button, shown only
 * while an item is in More, its name as a tooltip. Put it where the items it
 * holds were: on a list's toolbar, before the primary action.
 */
export function FitToolbarMore({
  trigger,
  "aria-label": label = "More",
  children,
  className,
  ...props
}: FitToolbarMoreProps) {
  const { more } = fitToolbar();
  const fit = useFitMore();
  const ownTrigger = cloneElement(trigger, {
    render: (
      <Button
        variant="ghost"
        size="icon-md"
        aria-label={label}
        className={more({ className })}
        {...fit.props}
        {...props}
      />
    ),
  });
  return (
    <Tooltip>
      <TooltipTrigger data-slot="button" render={<BaseToolbar.Button render={ownTrigger} />}>
        {children ?? <MoreHorizontal />}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

const noSubscription = () => () => {};
const noVersion = () => 0;

export type FitToolbarGroupProps = StyledProps<BaseToolbar.Group.Props> & {
  /** When it moves to a line of its own (the `wrap` step), in a toolbar that allows it. */
  wrapOrder?: number;
  /** Stays on the first line: it never wraps. The page decides which groups do. */
  firstLine?: boolean;
  /**
   * Groups with the same `wrapLine` wrap onto the same line, in their order, a
   * fixed gap apart; a group without one takes a line of its own.
   */
  wrapLine?: string;
  /** When it shows `collapsed` instead of its items (the `collapse` step). */
  collapseOrder?: number;
  /**
   * When the whole group moves into More (the `more` step), its items
   * together: the sort, the grouping and the view switch of a list's toolbar,
   * folded into one menu. Give the group a `moreItem` for More's menu.
   */
  moreOrder?: number;
  /** What the group is in More's menu while it is there (`FitToolbarMoreItems`). */
  moreItem?: ReactNode;
  /**
   * Pinned at the group's end, outside its scroll, with `overflow="scroll"`:
   * Clear all, as ×, at the end of the filters' line. It changes form with
   * the group's items and keeps the form it took once the group wraps, while
   * the items get theirs back.
   */
  end?: ReactNode;
  /** The group as one button (a Filter button for its filters), shown once it collapses. */
  collapsed?: ReactNode;
  /**
   * `scroll`: the group takes the rest of its line and scrolls sideways
   * instead of giving way, its items whole, the side that hides more fading.
   * Mark an applied or chosen item `data-active`: it is kept in view.
   */
  overflow?: "scroll";
};

/**
 * A scrolling group: which side hides more (`data-overflow`, for
 * `mask-fade-x`), a vertical wheel scrolling it, and its `data-active` items
 * and the focused one kept in view, clear of the fade, with no animation.
 * The same as slock web's FilterStrip, so the two behave alike.
 */
function useScrollGroup(group: HTMLElement | null) {
  useLayoutEffect(() => {
    if (!group) return;
    const edges = () => {
      const max = group.scrollWidth - group.clientWidth;
      const start = group.scrollLeft > 1;
      const end = max > 1 && group.scrollLeft < max - 1;
      const next = start && end ? "both" : start ? "start" : end ? "end" : null;
      if (next) group.setAttribute("data-overflow", next);
      else group.removeAttribute("data-overflow");
    };
    // Where it last scrolled itself: a scroll anywhere else is the person's,
    // and from then on a resize leaves it there.
    let placed = group.scrollLeft;
    let scrolledByPerson = false;
    const onScroll = () => {
      if (Math.abs(group.scrollLeft - placed) > 1) scrolledByPerson = true;
      edges();
    };
    const reveal = (item: Element | null) => {
      if (!isHTMLElement(item) || !group.contains(item)) return;
      const fade = parseFloat(getComputedStyle(group).getPropertyValue("--fade-edge")) || 24;
      const left = item.getBoundingClientRect().left - group.getBoundingClientRect().left;
      const start = left + group.scrollLeft;
      const end = start + item.offsetWidth;
      if (start - fade < group.scrollLeft) group.scrollLeft = Math.max(0, start - fade);
      else if (end + fade > group.scrollLeft + group.clientWidth) {
        group.scrollLeft = end + fade - group.clientWidth;
      }
      placed = group.scrollLeft;
      edges();
    };
    // The item to keep in view: the one that last became active (on mount
    // the first active), never every active one, so a filter just applied
    // comes into view even when another is active before it.
    let target: Element | null = group.querySelector("[data-active]");
    const revealActive = () => {
      if (!target || !group.contains(target) || !target.hasAttribute("data-active")) {
        target = group.querySelector("[data-active]");
      }
      reveal(target);
    };
    const onWheel = (event: WheelEvent) => {
      if (group.scrollWidth <= group.clientWidth) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const before = group.scrollLeft;
      group.scrollLeft += event.deltaY;
      if (group.scrollLeft !== before) event.preventDefault();
    };
    const onFocus = (event: FocusEvent) => reveal(event.target as Element);
    revealActive();
    edges();
    group.addEventListener("scroll", onScroll, { passive: true });
    group.addEventListener("wheel", onWheel, { passive: false });
    group.addEventListener("focusin", onFocus);
    const view = ownerWindow(group);
    const resize =
      typeof view.ResizeObserver === "undefined"
        ? null
        : new view.ResizeObserver(() => {
            // Its first layouts (the toolbar measuring, the group wrapping)
            // keep the active item in view, until the person scrolls it.
            if (!scrolledByPerson) revealActive();
            edges();
          });
    resize?.observe(group);
    // Only an item becoming active brings it back into view: a count or a
    // label changing inside the group leaves where the person scrolled it.
    const activated = (node: Node) =>
      isElement(node)
        ? node.hasAttribute("data-active")
          ? node
          : node.querySelector("[data-active]")
        : null;
    const changes = new MutationObserver((records) => {
      const newly = records
        .flatMap((record) =>
          record.type === "attributes"
            ? [
                isElement(record.target) && record.target.hasAttribute("data-active")
                  ? record.target
                  : null,
              ]
            : Array.from(record.addedNodes, activated),
        )
        .filter((node): node is Element => node !== null)
        .at(-1);
      if (newly) {
        target = newly;
        scrolledByPerson = false;
        revealActive();
      }
      edges();
    });
    changes.observe(group, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["data-active"],
    });
    return () => {
      group.removeEventListener("scroll", onScroll);
      group.removeEventListener("wheel", onWheel);
      group.removeEventListener("focusin", onFocus);
      resize?.disconnect();
      changes.disconnect();
    };
  }, [group]);
}

let warnedEndWithoutScroll = false;
function warnEndWithoutScroll() {
  if (warnedEndWithoutScroll) return;
  warnedEndWithoutScroll = true;
  console.warn(
    'raft-ui: a FitToolbarGroup has `end` without `overflow="scroll"`; it is not rendered. Pin an item at the end of a scrolling group only, or put it among the group\'s children.',
  );
}

/**
 * A group of items in one row, a fixed gap apart. A toolbar wraps only
 * between groups, the last first; groups with the same `wrapLine` share a
 * line, any other takes one of its own.
 */
export function FitToolbarGroup({
  className,
  wrapOrder = 0,
  firstLine = false,
  wrapLine,
  collapseOrder,
  collapsed,
  moreOrder,
  moreItem,
  overflow,
  end,
  children,
  ref,
  ...props
}: FitToolbarGroupProps & { ref?: Ref<HTMLDivElement> }) {
  const pinned = overflow === "scroll" && end !== undefined && end !== null;
  if (process.env.NODE_ENV !== "production" && !pinned && end !== undefined && end !== null) {
    warnEndWithoutScroll();
  }
  const {
    group,
    full,
    short,
    scroller,
    scrollContent,
    end: endSlot,
  } = fitToolbar({
    scroll: overflow === "scroll",
    pinned,
  });
  const [scrollerElement, setScroller] = useState<HTMLDivElement | null>(null);
  useScrollGroup(overflow === "scroll" ? scrollerElement : null);
  const item = useFitItem({
    wrap: wrapOrder,
    collapse: collapsed === undefined ? undefined : (collapseOrder ?? 0),
    more: moreOrder,
    moreItem,
  });

  return (
    <BaseToolbar.Group
      ref={ref}
      data-slot="fit-toolbar-group"
      data-fit-row={overflow === "scroll" ? undefined : ""}
      data-fit-scroll={overflow === "scroll" ? "" : undefined}
      data-fit-first-line={firstLine ? "" : undefined}
      data-fit-wrap-line={wrapLine}
      className={group({ className })}
      {...item.props}
      {...props}
    >
      {overflow === "scroll" ? (
        <>
          {/* The filters' own row, a horizontal ScrollArea as slock web's
              FilterStrip: a small scrollbar only while it scrolls, no tab stop
              of its own (each item is one); its padding is the items' hit area. */}
          <ScrollArea
            ref={setScroller}
            orientation="horizontal"
            overscroll="contain"
            size="small"
            trigger="scroll"
            tabIndex={-1}
            data-fit-scroller=""
            className={scroller()}
            contentClassName={scrollContent()}
          >
            {children}
          </ScrollArea>
          {pinned ? (
            <span data-slot="fit-toolbar-group-end" className={endSlot()}>
              {end}
            </span>
          ) : null}
        </>
      ) : collapsed === undefined ? (
        children
      ) : (
        <>
          <span data-slot="fit-toolbar-group-items" className={full()}>
            {children}
          </span>
          <span data-slot="fit-toolbar-group-collapsed" className={short()}>
            {collapsed}
          </span>
        </>
      )}
    </BaseToolbar.Group>
  );
}
