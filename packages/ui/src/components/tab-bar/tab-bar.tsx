import { ChevronDown, Maximize2, Minimize2, Plus } from "lucide-react";
import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import type { DataAttributes } from "../../lib/data-attributes";
import { useMergedRef } from "../../lib/use-merged-ref";
import { Button } from "../button/index";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItemCount,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../dropdown-menu/index";
import { PanelAction, PanelToggleAction } from "../panel/index";
import { Status } from "../status/index";
import { Tabs, TabsList } from "../tabs/index";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/index";
import { createFitGuard, fitSqueezedTabs, fitTabs, tabCap } from "./fit-tabs";
import type { FitTab, FitTabsResult } from "./fit-tabs";
import { TabBarContext, tabLabel } from "./tab-bar-context";
import type { TabBarItem, TabBarState } from "./tab-bar-context";
import { tabBar } from "./tab-bar.recipe";

/** The gap a drop opens in the bar: the tabs from the insertion point on slide right by this much. */
export const TAB_DROP_GAP = 28;

/** The gap between the bar's parts (`gap-1`). */
const BAR_GAP = 4;
/** The All tabs button's width before it was first measured. */
const OVERFLOW_ESTIMATE = 116;
const OVERFLOW_ESTIMATE_COMPACT = 56;

type TabLikeProps = {
  value?: unknown;
  title?: unknown;
  prefix?: unknown;
  source?: unknown;
  pageTitle?: unknown;
  icon?: ReactNode;
  unread?: number;
  unreadDot?: boolean;
  children?: ReactNode;
};

/** Which of the bar's slots a tab is in: its `children`, `merged` or `squeezed`. */
type TabGroup = "own" | "merged" | "squeezed";

/**
 * All tabs' lines, from the bar's children: every element with a string
 * `value` and `title` (a `Tab`, or a component that passes a Tab's props on),
 * in order, through fragments and arrays.
 */
function tabItems(children: ReactNode, group: TabGroup = "own", items: TabBarItem[] = []) {
  Children.forEach(children, (child) => {
    if (!isValidElement<TabLikeProps>(child)) return;
    const props = child.props;
    if (child.type === Fragment) {
      tabItems(props.children, group, items);
      return;
    }
    if (typeof props.value !== "string" || typeof props.title !== "string") return;
    const prefix = typeof props.prefix === "string" ? props.prefix : "";
    items.push({
      value: props.value,
      label: tabLabel({
        title: props.title,
        prefix,
        source: props.source,
        pageTitle: props.pageTitle,
      }),
      icon: props.icon,
      unread: props.unread,
      unreadDot: props.unreadDot,
      merged: group === "merged",
      squeezed: group === "squeezed",
    });
  });
  return items;
}

/**
 * All tabs' lines in the bar's order. The children's props come first (they
 * are this render's); a tab they don't show, inside a wrapper that doesn't
 * pass its props on, is listed from what it wrote into the registry, so every
 * tab the fit can hide stays reachable.
 */
function listedTabs(
  fromChildren: TabBarItem[],
  registry: Map<string, TabBarItem>,
  order: string[],
) {
  if (!order.length) return fromChildren;
  const known = new Map(fromChildren.map((item) => [item.value, item]));
  const listed: TabBarItem[] = [];
  for (const value of order) {
    const item = known.get(value) ?? registry.get(value);
    if (item && !listed.includes(item)) listed.push(item);
    known.delete(value);
  }
  // A child the bar hasn't measured yet (added this render) goes at the end until the next fit.
  return [...listed, ...known.values()];
}

/**
 * The words a TabBar says and is read by. The defaults are English; pass your
 * translations. Tooltips may carry the app's shortcut, such as "New tab (⌘T)".
 */
export type TabBarMessages = {
  allTabs: string;
  /** All tabs' accessible name: the count, and whether a hidden tab has something new. */
  allTabsName: (details: { count: number; hiddenNew: boolean }) => string;
  allTabsTooltip: (details: { hiddenNew: boolean }) => ReactNode;
  /** The heading of the All tabs list. */
  allTabsHeading: (count: number) => string;
  /** Added to a listed tab's name: its count of new things… */
  unread: (count: number) => string;
  /** …or its uncountable new thing. */
  unreadDot: string;
  newTab: string;
  newTabTooltip: ReactNode;
  maximize: string;
  maximizeTooltip: ReactNode;
  restore: string;
  restoreTooltip: ReactNode;
};

export const DEFAULT_TAB_BAR_MESSAGES: TabBarMessages = {
  allTabs: "All tabs",
  allTabsName: ({ count, hiddenNew }) =>
    `All tabs (${count})${hiddenNew ? ", new in hidden tabs" : ""}`,
  allTabsTooltip: ({ hiddenNew }) => (hiddenNew ? "All tabs: new in hidden tabs" : "All tabs"),
  allTabsHeading: (count) => `${count} tabs in this pane`,
  unread: (count) => `${count} new`,
  unreadDot: "new",
  newTab: "New tab",
  newTabTooltip: "New tab",
  maximize: "Maximize",
  maximizeTooltip: "Maximize",
  restore: "Restore",
  restoreTooltip: "Restore",
};

export type TabBarProps = Omit<ComponentPropsWithRef<"div">, "children" | "onDoubleClick"> &
  DataAttributes & {
    /** The tab list's accessible name: the pane's name, or "Tabs". */
    label: string;
    /** The front tab's value: the `Tab` with this value is in front. */
    value: string;
    onValueChange: (value: string) => void;
    /**
     * The pane's `Tab`s, pinned ones first. All tabs lists them from their
     * props (`value`, `prefix` and `title`, `icon`, `unread`, `unreadDot`), or,
     * for a Tab inside a wrapper that doesn't pass them on, from the Tab itself.
     */
    children: ReactNode;
    /**
     * The `Tab`s of the column merged into this pane in a narrow window, after
     * a divider. They are the bar's tabs as much as its `children` are: the
     * same width rule and fit, All tabs (after the same divider), any of them
     * the bar's `value`, each with its ×, menu and drag.
     */
    merged?: ReactNode;
    /**
     * Every other pane's tabs while this one is maximized, after a divider
     * (`Tab` with `squeezed`): dimmed, never in front, given only the room the
     * bar's own tabs leave (they give way first, then move into All tabs, after
     * a divider). Choosing one comes to `onValueChange`, for the app to restore
     * the layout with.
     */
    squeezed?: ReactNode;
    /**
     * A tab is being dropped into this bar before the tab at this index of
     * its `children` (their count puts it at the end of them, before the
     * divider): a line in the gap the tabs open. `null` for no drop here.
     */
    insertAt?: number | null;
    /**
     * The same for the `merged` tabs: a drop into the merged column, before
     * its tab at this index (their count puts it at the end). An index of its
     * own, as the merged tabs are another pane's. `insertAt` wins if both are
     * given.
     */
    mergedInsertAt?: number | null;
    /** The + button: a new tab. Without it there is no +. */
    onNewTab?: () => void;
    maximized?: boolean;
    /** The Maximize button, and Restore while maximized. Without it neither shows. */
    onToggleMaximize?: () => void;
    /** A double click on the bar's empty part: maximize or restore. */
    onEmptyDoubleClick?: () => void;
    /**
     * `compact`, for a pane under 280px: every tab shows its title alone, in
     * front or not (no icon; its × laid over the title's end, the front
     * tab's always, another's on hover), and All tabs its count and chevron
     * (its name stays its tooltip and accessible name).
     */
    density?: "regular" | "compact";
    messages?: Partial<TabBarMessages>;
  };

function Tip({ label, children }: { label: ReactNode; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** The fit on screen: All tabs shown, the tabs it hides, and the order of the bar's tabs (its own, then its merged ones). */
type Fit = { overflow: boolean; hidden: string[]; order: string[] };

const NO_FIT: Fit = { overflow: false, hidden: [], order: [] };

/** What a tab needs with its name in full: its width now, plus what its cut parts hide. */
function naturalWidth(slot: HTMLElement, cap: number) {
  let hidden = 0;
  slot.querySelectorAll<HTMLElement>(".truncate").forEach((part) => {
    if (part.parentElement?.closest(".truncate")) return;
    hidden += Math.max(0, part.scrollWidth - part.clientWidth);
  });
  return Math.min(cap, Math.ceil(slot.offsetWidth + hidden));
}

/** An element's width with its margins (a divider's). */
function outerWidth(element: HTMLElement) {
  const style = getComputedStyle(element);
  return (
    element.offsetWidth + (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0)
  );
}

/**
 * Measures the bar, fits its tabs (`fitTabs`) and applies the result to the
 * tabs' inline widths. The measurement never depends on the last fit's
 * output: every tab is measured whole, unshrunk and uncapped.
 */
function measureAndFit(
  area: HTMLElement,
  reserve: number,
  overflowShown: boolean,
  holdOverflow: boolean,
) {
  const list = area.querySelector<HTMLElement>("[role=tablist]");
  // The area keeps 4px on its left for the first tab's rings, inside its own padding.
  const areaPadding = parseFloat(getComputedStyle(area).paddingLeft) || 0;
  const areaWidth = area.clientWidth - areaPadding;
  if (!list) return NO_FIT;
  const slots = [...list.querySelectorAll<HTMLElement>("[data-slot=tab]")];
  // Its own and its merged tabs are fitted alike, in order; a maximized pane's squeezed tabs get what they leave.
  const own = slots.filter((slot) => slot.dataset.squeezed === undefined);
  const mergedDivider = list.querySelector<HTMLElement>("[data-slot=tab-bar-divider][data-merged]");
  if (mergedDivider) mergedDivider.style.display = "";
  const squeezedDivider = list.querySelector<HTMLElement>(
    "[data-slot=tab-bar-divider][data-squeezed]",
  );
  if (squeezedDivider) squeezedDivider.style.display = "";
  const squeezed = slots.filter((slot) => slot.dataset.squeezed !== undefined);
  for (const slot of slots) {
    slot.style.display = "";
    slot.style.maxWidth = "";
  }
  area.querySelectorAll<HTMLElement>("[data-tab-reference-place]").forEach((place) => {
    place.style.display = "";
  });
  const listStyle = getComputedStyle(list);
  const gap = parseFloat(listStyle.columnGap) || 0;
  const padding =
    (parseFloat(listStyle.paddingLeft) || 0) + (parseFloat(listStyle.paddingRight) || 0);
  const extras = [...list.children].filter(
    (child) => !child.matches("[data-slot=tab]") && !child.querySelector("[data-slot=tab]"),
  ) as HTMLElement[];

  // Measure with nothing squeezed: the list at its content width, nothing
  // shrinking and nothing capped by the last fit's room.
  const previous = { width: list.style.width, maxWidth: list.style.maxWidth };
  list.style.width = "max-content";
  list.style.maxWidth = "none";
  for (const slot of slots) {
    slot.style.flexShrink = "0";
    if (slot.dataset.pinned === undefined) slot.style.maxWidth = "none";
  }
  const fixed = extras.reduce((total, extra) => total + outerWidth(extra), 0);
  const tabs: FitTab[] = own.map((slot) => {
    const pinned = slot.dataset.pinned !== undefined;
    const titleOnly = slot.dataset.fit === "title";
    return {
      pinned,
      // Only so it is never moved into All tabs: its width follows the same rule as every tab's.
      front: slot.dataset.front !== undefined,
      titleOnly,
      natural: pinned ? slot.offsetWidth : naturalWidth(slot, tabCap({ titleOnly })),
    };
  });
  const squeezedNatural = squeezed.map((slot) =>
    naturalWidth(slot, tabCap({ titleOnly: slot.dataset.fit === "title" })),
  );
  list.style.width = previous.width;
  list.style.maxWidth = previous.maxWidth;
  for (const slot of slots) {
    slot.style.flexShrink = "";
    slot.style.maxWidth = "";
  }

  // The room with no All tabs button. The list is 8px wider than the area: the room it keeps for focus rings.
  const base = areaWidth + (overflowShown ? reserve : 0);
  const room = base + 8 - padding - fixed - gap * extras.length;
  // The bar's own tabs first, as in a bar with nothing squeezed; the squeezed tabs get what they leave.
  const squeezedIn = (ownFit: FitTabsResult, roomNow: number) => {
    if (ownFit.overflow)
      return { widths: squeezed.map(() => null), hidden: squeezed.map((_, i) => i) };
    const used =
      tabs.reduce((total, tab, i) => total + (ownFit.widths[i] ?? tab.natural), 0) +
      gap * Math.max(0, tabs.length - 1);
    return fitSqueezedTabs({ natural: squeezedNatural, room: roomNow - used, gap });
  };
  let fit = fitTabs({ tabs, room, gap, reserve, overflowShown, holdOverflow });
  let rest = squeezedIn(fit, room);
  if (!fit.overflow && rest.hidden.length) {
    // All tabs shows for the squeezed tabs it takes: its room comes off the bar first, then the own tabs fit again.
    fit = fitTabs({ tabs, room: room - reserve, gap, reserve: 0, overflowShown, holdOverflow });
    rest = squeezedIn(fit, room - reserve);
  }
  own.forEach((slot, i) => {
    const width = fit.widths[i];
    slot.style.maxWidth = width == null ? "" : `${width}px`;
    if (fit.hidden.includes(i)) slot.style.display = "none";
  });
  squeezed.forEach((slot, i) => {
    const width = rest.widths[i];
    slot.style.maxWidth = width == null ? "" : `${width}px`;
    if (rest.hidden.includes(i)) slot.style.display = "none";
  });
  if (squeezedDivider && squeezed.length && rest.hidden.length === squeezed.length)
    squeezedDivider.style.display = "none";
  // A task's place squeezed to a stub ("#…") says nothing: it goes, and the number and title keep the room.
  area.querySelectorAll<HTMLElement>("[data-tab-reference-place]").forEach((place) => {
    if (place.scrollWidth > place.clientWidth + 1 && place.clientWidth < 44)
      place.style.display = "none";
  });
  // The divider shows only between tabs: every merged tab, or every own one, in All tabs takes it away too
  // (its room stays counted, so the fit can't chase it).
  const mergedSlots = own.filter((slot) => slot.dataset.merged !== undefined);
  const allHidden = (group: HTMLElement[]) => group.every((slot) => slot.style.display === "none");
  if (
    mergedDivider &&
    (allHidden(mergedSlots) || allHidden(own.filter((slot) => !mergedSlots.includes(slot))))
  )
    mergedDivider.style.display = "none";

  return {
    overflow: fit.overflow || rest.hidden.length > 0,
    hidden: [
      ...fit.hidden.map((i) => own[i]!.dataset.tabValue ?? ""),
      ...rest.hidden.map((i) => squeezed[i]!.dataset.tabValue ?? ""),
    ],
    order: [...own, ...squeezed].map((slot) => slot.dataset.tabValue ?? ""),
  };
}

/**
 * A pane's first row: its tabs (`Tabs` › `TabsList`), then at its end only
 * + and Maximize (pressed, as Restore, while maximized), with All tabs before
 * them while the tabs don't fit. What is done to a tab or its pane is in the
 * tab's own menu; the bar has no ⋯.
 */
export function TabBar({
  label,
  value,
  onValueChange,
  children,
  merged,
  squeezed,
  insertAt = null,
  mergedInsertAt = null,
  onNewTab,
  maximized = false,
  onToggleMaximize,
  onEmptyDoubleClick,
  density = "regular",
  messages,
  className,
  ref,
  ...props
}: TabBarProps) {
  const m = { ...DEFAULT_TAB_BAR_MESSAGES, ...messages };
  const styles = tabBar();
  const compact = density === "compact";
  const [registry] = useState(() => new Map<string, TabBarItem>());
  const bar = useMemo<TabBarState>(
    () => ({ value, density, registry }),
    [value, density, registry],
  );
  const mergedBar = useMemo<TabBarState>(() => ({ ...bar, merged: true }), [bar]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [setRootRef] = useMergedRef<HTMLDivElement>(rootRef, ref);
  const areaRef = useRef<HTMLDivElement | null>(null);
  const [fit, setFit] = useState<Fit>(NO_FIT);
  const allTabs = listedTabs(
    [...tabItems(children), ...tabItems(merged, "merged"), ...tabItems(squeezed, "squeezed")],
    registry,
    fit.order,
  );
  // All tabs lists the bar's own tabs, then, after a divider, its merged ones, then, after another, the squeezed ones.
  const ownTabs = allTabs.filter((item) => !item.merged && !item.squeezed);
  const mergedTabs = allTabs.filter((item) => item.merged);
  const squeezedTabs = allTabs.filter((item) => item.squeezed);
  const [line, setLine] = useState<number | null>(null);
  const overflowWidth = useRef(0);
  const [guard] = useState(() => createFitGuard());

  // The fit on screen, for the next measurement (only refit sets it, together with the state).
  const fitRef = useRef(fit);
  const release = useRef<number | undefined>(undefined);
  const refitRef = useRef<() => void>(() => {});

  const refit = () => {
    const area = areaRef.current;
    if (!area) return;
    const button = rootRef.current?.querySelector<HTMLElement>("[data-tab-overflow]");
    if (button?.offsetWidth) overflowWidth.current = button.offsetWidth;
    const reserve =
      (overflowWidth.current || (compact ? OVERFLOW_ESTIMATE_COMPACT : OVERFLOW_ESTIMATE)) +
      BAR_GAP;
    const shown = fitRef.current.overflow;
    const now = performance.now();
    let next = measureAndFit(area, reserve, shown, guard.holding(now));
    if (next.overflow !== shown && guard.change(now)) {
      // All tabs kept showing and hiding: the fit is chasing its own output.
      // Hold the overflowing state, the one that always fits, and look again
      // once the window has passed.
      if (guard.tripped) console.warn(`TabBar "${label}": the fit kept changing; holding All tabs`);
      if (!next.overflow) next = measureAndFit(area, reserve, shown, true);
      window.clearTimeout(release.current);
      release.current = window.setTimeout(() => refitRef.current(), guard.windowMs + 50);
    }
    const current = fitRef.current;
    if (
      current.overflow === next.overflow &&
      current.hidden.join("\n") === next.hidden.join("\n") &&
      current.order.join("\n") === next.order.join("\n")
    )
      return;
    fitRef.current = next;
    setFit(next);
  };
  useLayoutEffect(() => {
    refitRef.current = refit;
  });
  useEffect(() => () => window.clearTimeout(release.current), []);

  useLayoutEffect(() => {
    const area = areaRef.current;
    if (!area || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => refitRef.current());
    observer.observe(area);
    // Widths measured in a fallback font are stale once the web fonts load.
    const fonts = area.ownerDocument.fonts;
    const onFonts = () => refitRef.current();
    fonts?.addEventListener?.("loadingdone", onFonts);
    return () => {
      observer.disconnect();
      fonts?.removeEventListener?.("loadingdone", onFonts);
    };
  }, []);
  // Every render: the front tab, the titles and the merged or squeezed tabs may change with no resize. Cheap and idempotent.
  useLayoutEffect(refit);

  useLayoutEffect(() => {
    const area = areaRef.current;
    const at = insertAt ?? mergedInsertAt;
    if (at === null || !area) {
      setLine(null);
      return;
    }
    // The group the drop is into: the bar's own tabs, or its merged ones (squeezed tabs take no drop).
    const intoMerged = insertAt === null;
    const shown = [...area.querySelectorAll<HTMLElement>("[data-slot=tab]")].filter(
      (slot) => slot.dataset.squeezed === undefined && slot.style.display !== "none",
    );
    const tabs = shown.filter((slot) => (slot.dataset.merged !== undefined) === intoMerged);
    const scroll = area.scrollLeft || 0;
    const after = (slot: HTMLElement) =>
      slot.offsetLeft + slot.offsetWidth + TAB_DROP_GAP / 2 - scroll;
    if (!tabs.length) {
      // None of the group in the bar: the merged tabs' place is after the bar's own, the own tabs' its start.
      const last = intoMerged ? shown[shown.length - 1] : undefined;
      setLine(last ? after(last) : 8);
      return;
    }
    if (at >= tabs.length) {
      setLine(after(tabs[tabs.length - 1]!));
      return;
    }
    setLine(tabs[at]!.offsetLeft + TAB_DROP_GAP / 2 - 1 - scroll);
  }, [insertAt, mergedInsertAt]);

  const onTabsValueChange = useCallback(
    (next: unknown) => onValueChange(String(next)),
    [onValueChange],
  );

  const listItem = (item: TabBarItem) => (
    <DropdownMenuRadioItem
      key={item.value}
      value={item.value}
      aria-label={[
        item.label,
        item.unread ? m.unread(item.unread) : item.unreadDot ? m.unreadDot : "",
      ]
        .filter(Boolean)
        .join(", ")}
    >
      <span className={styles.itemIcon()}>{item.icon}</span>
      <span className={styles.itemLabel()}>{item.label}</span>
      {item.unread ? (
        <DropdownMenuItemCount aria-hidden variant="accent">
          {item.unread}
        </DropdownMenuItemCount>
      ) : item.unreadDot ? (
        <Status aria-hidden variant="accent" size="sm" />
      ) : null}
    </DropdownMenuRadioItem>
  );

  const hiddenNew = allTabs.some(
    (item) => fit.hidden.includes(item.value) && (item.unread || item.unreadDot),
  );

  return (
    <div
      {...props}
      ref={setRootRef}
      data-slot="tab-bar"
      data-maximized={maximized ? "" : undefined}
      data-density={density}
      className={styles.root({ className })}
      onDoubleClick={(event) => {
        if (
          (event.target as HTMLElement).closest("[data-slot=tab], button, [role=tab], [role=menu]")
        )
          return;
        onEmptyDoubleClick?.();
      }}
    >
      <div ref={areaRef} data-slot="tab-bar-tabs" className={styles.area()}>
        <Tabs<string> value={value} onValueChange={onTabsValueChange} className={styles.tabs()}>
          <TabsList aria-label={label} className={styles.list()}>
            <TabBarContext.Provider value={bar}>{children}</TabBarContext.Provider>
            {merged ? (
              <TabBarContext.Provider value={mergedBar}>
                <span
                  aria-hidden
                  data-slot="tab-bar-divider"
                  data-merged=""
                  className={styles.divider()}
                />
                {merged}
              </TabBarContext.Provider>
            ) : null}
            {squeezed ? (
              <TabBarContext.Provider value={bar}>
                <span
                  aria-hidden
                  data-slot="tab-bar-divider"
                  data-squeezed=""
                  className={styles.divider()}
                />
                {squeezed}
              </TabBarContext.Provider>
            ) : null}
          </TabsList>
        </Tabs>
        {line !== null ? (
          <span
            aria-hidden
            data-slot="tab-drop-line"
            className={styles.dropLine()}
            style={{ left: line }}
          />
        ) : null}
      </div>
      {fit.overflow ? (
        <DropdownMenu>
          <Tip label={m.allTabsTooltip({ hiddenNew })}>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="md"
                  className={styles.overflow()}
                  aria-label={m.allTabsName({ count: allTabs.length, hiddenNew })}
                  data-tab-overflow=""
                >
                  {compact ? (
                    <span className={styles.overflowCount()}>{allTabs.length}</span>
                  ) : (
                    m.allTabs
                  )}
                  <ChevronDown className="size-3.5" aria-hidden />
                  {hiddenNew ? (
                    <Status aria-hidden variant="accent" size="sm" data-tab-overflow-dot="" />
                  ) : null}
                </Button>
              }
            />
          </Tip>
          <DropdownMenuContent align="end" className={styles.overflowMenu()}>
            <DropdownMenuLabel>{m.allTabsHeading(ownTabs.length)}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={value} onValueChange={onTabsValueChange}>
              {ownTabs.map(listItem)}
              {ownTabs.length && mergedTabs.length ? (
                <DropdownMenuSeparator data-tab-overflow-divider="" />
              ) : null}
              {mergedTabs.map(listItem)}
              {(ownTabs.length || mergedTabs.length) && squeezedTabs.length ? (
                <DropdownMenuSeparator data-tab-overflow-divider="" />
              ) : null}
              {squeezedTabs.map(listItem)}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {onNewTab ? (
        <Tip label={m.newTabTooltip}>
          <PanelAction aria-label={m.newTab} onClick={onNewTab}>
            <Plus />
          </PanelAction>
        </Tip>
      ) : null}
      {onToggleMaximize ? (
        <Tip label={maximized ? m.restoreTooltip : m.maximizeTooltip}>
          <PanelToggleAction
            aria-label={maximized ? m.restore : m.maximize}
            pressed={maximized}
            onClick={onToggleMaximize}
          >
            {maximized ? <Minimize2 /> : <Maximize2 />}
          </PanelToggleAction>
        </Tip>
      ) : null}
    </div>
  );
}
