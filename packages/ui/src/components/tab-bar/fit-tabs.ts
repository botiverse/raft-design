/**
 * How a TabBar fits its tabs into its room (tab-bar.md, "Width"). Pure: the
 * bar measures, this decides, the bar applies. No layout is read here, so the
 * rule is tested without a browser.
 */

/**
 * Every tab's widest, and its least once tabs give way: the same for every
 * tab, in front or not, so choosing a tab never changes a width.
 */
export const TAB_MAX_WIDTH = 200;
export const TAB_MIN_WIDTH = 80;
/** The same for a title-only tab (every tab of a `density="compact"` bar). */
export const TAB_TITLE_MAX_WIDTH = 120;
export const TAB_TITLE_MIN_WIDTH = 48;
/** Once tabs have moved into All tabs, a tab kept in the bar is at least readable. */
export const TAB_READABLE_WIDTH = 120;
export const TAB_TITLE_READABLE_WIDTH = 72;
/** The one tab a bar keeps never gets narrower than this, even in a bar too short for its least width. */
export const TAB_FLOOR = 56;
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
  /** The front tab: never moved into All tabs. It gets no other width than any tab. */
  front?: boolean;
  /** A tab of a `density="compact"` bar: its title alone. */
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
};

/** A tab's widest, in front or not: 200px, 120px title-only. */
export function tabCap(tab: Pick<FitTab, "titleOnly">) {
  return tab.titleOnly ? TAB_TITLE_MAX_WIDTH : TAB_MAX_WIDTH;
}

function least(tab: FitTab) {
  if (tab.pinned) return tab.natural;
  return Math.min(tab.natural, tab.titleOnly ? TAB_TITLE_MIN_WIDTH : TAB_MIN_WIDTH);
}

function readable(tab: FitTab) {
  if (tab.pinned) return tab.natural;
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
 * Fits the tabs (tab-bar.md, "Width") by one rule, the same for every tab:
 * names in full first; when they don't fit, the longest give way first, down
 * to 80px (48px title-only). Which tab is in front changes no width. Only
 * when every tab is at its least does All tabs appear: its room is kept
 * first, then the pinned tabs are placed, then as many tabs as fit, in
 * order, each at a readable width; the rest move into the list whole. The
 * front tab is never in the list: when it would be, it takes the place of
 * the last tabs kept, at its own readable width.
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
    if (tabs.length === 1 && !tabs[0]!.pinned && mins[0]! > roomAll) {
      mins[0] = Math.max(TAB_FLOOR, roomAll);
    }
    return { overflow: false, widths: capsAt(tabs, mins, all, roomAll), hidden: [] };
  }

  const roomLeft = room - reserve;
  const keep = new Set(all.filter((i) => tabs[i]!.pinned));
  // Each tab kept adds its gap before it and its width; the first has no gap before it.
  let used = keep.size ? sum([...keep].map((i) => mins[i]!)) + gaps(keep.size) : -gap;
  for (const i of all) {
    if (keep.has(i)) continue;
    const width = readable(tabs[i]!);
    if (used + gap + width <= roomLeft) {
      keep.add(i);
      used += gap + width;
      mins[i] = width;
    }
  }

  // The front tab stays in the bar, or, with no front tab, the first: it
  // takes the place of the last tabs kept, never a width of its own.
  const front = all.find((i) => tabs[i]!.front) ?? all.find((i) => !tabs[i]!.pinned);
  if (front !== undefined && !keep.has(front)) {
    const width = readable(tabs[front]!);
    const kept = all.filter((i) => keep.has(i) && !tabs[i]!.pinned);
    while (kept.length && used + gap + width > roomLeft) {
      const last = kept.pop()!;
      keep.delete(last);
      used -= gap + mins[last]!;
    }
    keep.add(front);
    used += gap + width;
    // A bar too short even for that: it takes what is left, never past the button.
    mins[front] = Math.min(width, Math.max(TAB_FLOOR, width - (used - roomLeft)));
  }

  const visible = all.filter((i) => keep.has(i));
  const hidden = all.filter((i) => !keep.has(i));
  return {
    overflow: true,
    widths: capsAt(tabs, mins, visible, roomLeft - gaps(visible.length)),
    hidden,
  };
}

export type FitSqueezedInput = {
  /** What each squeezed tab needs with its name in full, in px, already capped at its widest. */
  natural: readonly number[];
  /** The room the pane's own tabs leave, with a gap before each squeezed tab. */
  room: number;
  /** The gap between two tabs. */
  gap: number;
};

export type FitSqueezedResult = {
  /** Each squeezed tab's width cap in px, or `null` to leave it at its natural width. */
  widths: (number | null)[];
  /** Indexes of the squeezed tabs that moved into All tabs, the last ones first to go. */
  hidden: number[];
};

/**
 * Fits a maximized pane's squeezed tabs (every other pane's, dimmed) into
 * what its own tabs leave (tab-bar.md, "Merged and squeezed tabs"): the
 * pane's own tabs are fitted first, as in a bar with none, and these get
 * only the rest. Names in full where they fit; else the longest give way
 * first, down to the floor every tab has; then the last ones move into All
 * tabs, whole.
 */
export function fitSqueezedTabs({ natural, room, gap }: FitSqueezedInput): FitSqueezedResult {
  const mins = natural.map((width) => Math.min(width, TAB_FLOOR));
  let count = natural.length;
  while (count > 0 && sum(mins.slice(0, count)) + gap * count > room) count -= 1;
  const widths: (number | null)[] = natural.map(() => null);
  const level = waterLevel(natural.slice(0, count), mins.slice(0, count), room - gap * count);
  if (level !== Infinity) {
    for (let i = 0; i < count; i += 1) widths[i] = Math.max(mins[i]!, Math.min(natural[i]!, level));
  }
  return { widths, hidden: natural.map((_, i) => i).slice(count) };
}

export type FitBarInput = FitTabsInput & {
  /** What each of a maximized pane's squeezed tabs needs with its name in full, in px; none if it isn't maximized. */
  squeezed: readonly number[];
};

export type FitBarResult = {
  /** Whether All tabs is needed, for the bar's own tabs or for its squeezed ones. */
  overflow: boolean;
  /** The bar's own (and merged) tabs. */
  own: FitTabsResult;
  /** Its squeezed tabs, in the room the own tabs leave. */
  squeezed: FitSqueezedResult;
};

/**
 * A whole bar's fit: its own tabs (`fitTabs`), then its squeezed ones in what
 * they leave (`fitSqueezedTabs`), never the reverse. Should the squeezed tabs
 * need All tabs, its room comes off the bar and the own tabs fit again: that
 * button's width is all they give up. All tabs keeps the own tabs' hysteresis
 * and hold for the squeezed ones too, so a bar on the edge can't show and hide
 * it in turn.
 */
export function fitBar(input: FitBarInput): FitBarResult {
  const { tabs, room, gap, reserve, overflowShown, holdOverflow = false } = input;
  const natural = input.squeezed;
  const squeezedIn = (own: FitTabsResult, roomNow: number): FitSqueezedResult => {
    if (own.overflow) return { widths: natural.map(() => null), hidden: natural.map((_, i) => i) };
    const used =
      tabs.reduce((total, tab, i) => total + (own.widths[i] ?? tab.natural), 0) +
      gap * Math.max(0, tabs.length - 1);
    return fitSqueezedTabs({ natural, room: roomNow - used, gap });
  };
  const own = fitTabs(input);
  const spare = overflowShown ? TAB_FIT_HYSTERESIS : 0;
  const squeezedOverflow =
    natural.length > 0 && (holdOverflow || squeezedIn(own, room - spare).hidden.length > 0);
  if (own.overflow || !squeezedOverflow) {
    return { overflow: own.overflow, own, squeezed: squeezedIn(own, room) };
  }
  // With no spare: All tabs shows either way.
  const refit = fitTabs({ tabs, room: room - reserve, gap, reserve: 0, overflowShown: false });
  return { overflow: true, own: refit, squeezed: squeezedIn(refit, room - reserve) };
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
