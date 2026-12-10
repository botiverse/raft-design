import { createContext, useContext } from "react";
import type { ReactNode } from "react";

/**
 * How much a bar's tabs say (TabBar's `density`). `regular`: every tab its icon and title, and
 * All tabs by name. `compact`, for a pane under 280px: every tab its title
 * alone (no icon), in front or not, and All tabs only its count and chevron.
 */
export type TabBarDensity = "regular" | "compact";

/** One line of All tabs: what a tab is called and shows. */
export type TabBarItem = {
  value: string;
  /** The name its tab shows: a task's reference and title, a web page's title (its domain until it has one), an App's name. */
  label: string;
  icon: ReactNode;
  unread?: number;
  unreadDot?: boolean;
  /** A tab of the bar's `merged` slot: listed after the divider. */
  merged?: boolean;
  /** A tab of the bar's `squeezed` slot (another pane's, while this one is maximized): listed last, after a divider. */
  squeezed?: boolean;
};

/**
 * What a TabBar tells its tabs: which one is in front, how much they say, and
 * whether they are in its `merged` slot. Each tab also writes its line of All
 * tabs into `registry`, so a tab inside a wrapper that doesn't pass its props
 * on is still listed.
 */
export type TabBarState = {
  value: string;
  density: TabBarDensity;
  registry: Map<string, TabBarItem>;
  /** The tabs given in the bar's `merged` slot, after its divider. */
  merged?: boolean;
};

/**
 * The name a tab shows: a web page's title, or its domain while it has none;
 * otherwise its reference and title.
 */
export function tabLabel(parts: {
  title: string;
  prefix?: string;
  source?: unknown;
  pageTitle?: unknown;
}) {
  if (parts.source === "site") {
    return typeof parts.pageTitle === "string" && parts.pageTitle ? parts.pageTitle : parts.title;
  }
  return parts.prefix ? `${parts.prefix} ${parts.title}`.trim() : parts.title;
}

export const TabBarContext = createContext<TabBarState | null>(null);

/** The TabBar a tab is in; `null` outside one. */
export function useTabBar() {
  return useContext(TabBarContext);
}
