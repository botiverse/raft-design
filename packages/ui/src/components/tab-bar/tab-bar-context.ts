import { createContext, useContext } from "react";

/**
 * How much a bar's tabs say (TabBar's `density`). `regular`: every tab its icon and title, and
 * All tabs by name. `compact`, for a pane under 280px: a background tab its
 * title alone (no icon, no ×), and All tabs only its count and chevron.
 */
export type TabBarDensity = "regular" | "compact";

/** What a TabBar tells its tabs: which one is in front, and how much they say. */
export type TabBarState = { value: string; density: TabBarDensity };

export const TabBarContext = createContext<TabBarState | null>(null);

/** The TabBar a tab is in; `null` outside one. */
export function useTabBar() {
  return useContext(TabBarContext);
}
