/**
 * How a TabBar fits its tabs into its room (tab-bar.md, "Width"). Pure: the
 * bar measures, this decides, the bar applies. No layout is read here, so the
 * rule is tested without a browser.
 */

/** A background tab's widest, and its least once tabs give way. */
export const TAB_MAX_WIDTH = 200;
export const TAB_MIN_WIDTH = 80;
/** The same for a title-only tab (a background tab of a `density="compact"` bar). */
export const TAB_TITLE_MAX_WIDTH = 120;
export const TAB_TITLE_MIN_WIDTH = 48;
/** The front tab's least width; its widest is the bar's room. */
export const TAB_FRONT_MIN_WIDTH = 120;
/** Once tabs have moved into All tabs, a tab kept in the bar is at least readable. */
export const TAB_READABLE_WIDTH = 120;
export const TAB_TITLE_READABLE_WIDTH = 72;
/** A front tab never gets narrower than this, even in a bar too short for its least width. */
export const TAB_FRONT_FLOOR = 56;
/**
 * Once All tabs shows, it goes only when the tabs fit with this much to
 * spare, so a bar whose width sits on the boundary can't flip it on every
 * layout.
 */
export const TAB_FIT_HYSTERESIS = 6;

export type FitTab = {
  /** What the tab needs with its name in full, in px, already capped at its widest. */
  natural: number;
  pinned?: boolean;
  front?: boolean;
  /** A background tab of a `density="compact"` bar: its title alone. */
  titleOnly?: boolean;
};

export type FitTabsInput = {
  tabs: readonly FitTab[];
  /** The room for the tabs and the gaps between them, with no All tabs button. */
  room: number;
  /** The gap between two tabs. */
  gap: number;
  /** The All tabs button's width with its gap. */
  reserve: number;
  /** Whether All tabs is on screen now (for the hysteresis). */
  overflowShown: boolean;
  /** Keep All tabs and lay the tabs out for it, even if they would fit (`createFitGuard` holding). */
  holdOverflow?: boolean;
};

export type FitTabsResult = {
  /** Whether All tabs is needed. */
  overflow: boolean;
  /** Each tab's width cap in px, or `null` to leave it at its natural width. Pinned tabs are always `null`. */
  widths: (number | null)[];
  /** Indexes of the tabs that moved into All tabs, in order. */
  hidden: number[];
  /** A width the front tab must keep, when the bar is too short for its least width. */
  frontMinWidth: number | null;
};

/** A tab's widest: a background tab 200px (120px title-only); the front tab only the bar's room. */
export function tabCap(tab: Pick<FitTab, "front" | "titleOnly">) {
  if (tab.front) return Infinity;
  return tab.titleOnly ? TAB_TITLE_MAX_WIDTH : TAB_MAX_WIDTH;
}

function least(tab: FitTab) {
  if (tab.pinned) return tab.natural;
  const min = tab.front ? TAB_FRONT_MIN_WIDTH : tab.titleOnly ? TAB_TITLE_MIN_WIDTH : TAB_MIN_WIDTH;
  return Math.min(tab.natural, min);
}

function readable(tab: FitTab) {
  if (tab.pinned || tab.front) return least(tab);
  return Math.min(tab.natural, tab.titleOnly ? TAB_TITLE_READABLE_WIDTH : TAB_READABLE_WIDTH);
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/**
 * The largest limit L with Σ max(least, min(natural, L)) ≤ room: the water
 * level. The longest tabs give way first and short names stay whole.
 * `Infinity` when every tab fits at its natural width.
 */
export function waterLevel(natural: readonly number[], least: readonly number[], room: number) {
  if (sum(natural) <= room) return Infinity;
  const widthAt = (level: number) =>
    natural.reduce((total, n, i) => total + Math.max(least[i] ?? 0, Math.min(n, level)), 0);
  // widthAt grows with the level, so the largest whole level that fits is found by halving.
  let low = 0;
  let high = Math.max(0, ...natural);
  if (widthAt(low) > room) return 0;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (widthAt(mid) <= room) low = mid;
    else high = mid - 1;
  }
  return low;
}

function capsAt(tabs: readonly FitTab[], mins: readonly number[], indexes: number[], room: number) {
  const widths: (number | null)[] = tabs.map(() => null);
  const level = waterLevel(
    indexes.map((i) => tabs[i]!.natural),
    indexes.map((i) => mins[i]!),
    room,
  );
  if (level === Infinity) return widths;
  for (const i of indexes) {
    if (tabs[i]!.pinned) continue;
    widths[i] = Math.max(mins[i]!, Math.min(tabs[i]!.natural, level));
  }
  return widths;
}

/**
 * Fits the tabs (tab-bar.md, "Width"): names in full first; when they don't
 * fit, the longest give way first, background tabs down to 80px (48px
 * title-only), the front tab down to 120px. Only when every tab is at its
 * least does All tabs appear: its room is kept first, then the pinned tabs
 * and the front tab are placed (the front tab whole, up to 200px), then as
 * many background tabs as fit, in order, each at a readable width; the rest
 * move into the list whole.
 */
export function fitTabs({
  tabs,
  room,
  gap,
  reserve,
  overflowShown,
  holdOverflow = false,
}: FitTabsInput): FitTabsResult {
  const gaps = (count: number) => gap * Math.max(0, count - 1);
  const mins = tabs.map(least);
  const all = tabs.map((_, i) => i);
  const roomAll = room - gaps(tabs.length);
  const spare = overflowShown ? TAB_FIT_HYSTERESIS : 0;

  // One tab never moves into the list: it truncates.
  if (tabs.length <= 1 || (!holdOverflow && sum(mins) <= roomAll - spare)) {
    let frontMinWidth: number | null = null;
    const lone = tabs.length === 1 ? tabs[0]! : null;
    if (lone?.front && mins[0]! > roomAll) {
      mins[0] = Math.max(TAB_FRONT_FLOOR, roomAll);
      frontMinWidth = mins[0];
    }
    return { overflow: false, widths: capsAt(tabs, mins, all, roomAll), hidden: [], frontMinWidth };
  }

  const roomLeft = room - reserve;
  const keep = new Set(all.filter((i) => tabs[i]!.pinned || tabs[i]!.front));
  const frontIndex = all.find((i) => tabs[i]!.front);
  if (frontIndex !== undefined) {
    const front = tabs[frontIndex]!;
    mins[frontIndex] = Math.max(
      mins[frontIndex]!,
      Math.min(front.natural, TAB_MAX_WIDTH, roomLeft),
    );
  }
  let used = sum([...keep].map((i) => mins[i]!)) + gaps(keep.size);
  for (const i of all) {
    if (keep.has(i)) continue;
    const width = readable(tabs[i]!);
    if (used + gap + width <= roomLeft) {
      keep.add(i);
      used += gap + width;
      mins[i] = width;
    }
  }

  let frontMinWidth: number | null = null;
  if (frontIndex !== undefined) {
    // A bar too short even for the front tab at its least: it takes what is
    // left, never past the button.
    const others =
      sum([...keep].filter((i) => i !== frontIndex).map((i) => mins[i]!)) + gaps(keep.size);
    const can = Math.max(TAB_FRONT_FLOOR, roomLeft - others);
    if (mins[frontIndex]! > can) mins[frontIndex] = can;
    frontMinWidth = mins[frontIndex]!;
  }

  const visible = all.filter((i) => keep.has(i));
  const hidden = all.filter((i) => !keep.has(i));
  return {
    overflow: true,
    widths: capsAt(tabs, mins, visible, roomLeft - gaps(visible.length)),
    hidden,
    frontMinWidth,
  };
}

/**
 * Guards the fit against chasing its own output: a layout whose result
 * changes the room it measures would show and hide All tabs on every frame.
 * More than `limit` times within `windowMs` holds the overflowing state, the
 * one that always fits, until that window has passed.
 */
export function createFitGuard(limit = 6, windowMs = 1000) {
  let count = 0;
  let since = -Infinity;
  return {
    /** The time after which a hold ends. */
    windowMs,
    /** Call each time All tabs would show or hide; true when the fit must hold. */
    change(now: number) {
      if (now - since > windowMs) {
        count = 0;
        since = now;
      }
      count += 1;
      return count > limit;
    },
    /** Whether the fit is held now. */
    holding(now: number) {
      return count > limit && now - since <= windowMs;
    },
    /** True only on the first change past the limit (to warn once). */
    get tripped() {
      return count === limit + 1;
    },
  };
}
