/**
 * @vitest-environment jsdom
 */
/* oxlint-disable react-perf/jsx-no-new-function-as-prop, react-perf/jsx-no-new-array-as-prop, react-perf/jsx-no-new-object-as-prop --
   each scene renders once, written inline as a caller would. */
import { afterEach, beforeAll, describe, expect, test, vi } from "vite-plus/test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Tab } from "../tab/index";
import { TabBar } from "./tab-bar";
import type { TabBarProps } from "./tab-bar";

afterEach(cleanup);

beforeAll(() => {
  window.matchMedia ??= ((query: string) =>
    ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }) as unknown as MediaQueryList) as typeof window.matchMedia;
});

const ICON = <svg />;

function renderBar(props: Partial<TabBarProps> = {}) {
  return render(
    <TabBar
      label="Tabs"
      value="a"
      onValueChange={() => {}}
      allTabs={[
        { value: "a", label: "Launch notes", icon: ICON },
        { value: "b", label: "vite.dev", icon: ICON },
      ]}
      {...props}
    >
      <Tab value="a" source="object" icon={ICON} title="Launch notes" front />
      <Tab value="b" source="site" icon={ICON} title="vite.dev" />
    </TabBar>,
  );
}

const bar = () => document.querySelector<HTMLElement>("[data-slot=tab-bar]")!;

describe("TabBar", () => {
  test("is a tab list named by its label, holding its tabs", () => {
    renderBar();
    expect(screen.getByRole("tablist", { name: "Tabs" })).not.toBeNull();
    expect(screen.getAllByRole("tab")).toHaveLength(2);
  });

  test("ends with + and Maximize, each only with its handler", () => {
    const onNewTab = vi.fn();
    const onToggleMaximize = vi.fn();
    renderBar({ onNewTab, onToggleMaximize });
    fireEvent.click(screen.getByRole("button", { name: "New tab" }));
    fireEvent.click(screen.getByRole("button", { name: "Maximize" }));
    expect(onNewTab).toHaveBeenCalledTimes(1);
    expect(onToggleMaximize).toHaveBeenCalledTimes(1);
    cleanup();
    renderBar();
    expect(screen.queryByRole("button", { name: "New tab" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Maximize" })).toBeNull();
  });

  test("while maximized, a labelled Restore in place of Maximize", () => {
    renderBar({ maximized: true, onToggleMaximize: () => {} });
    const restore = screen.getByRole("button", { name: "Restore" });
    expect(restore.textContent).toContain("Restore");
    expect(screen.queryByRole("button", { name: "Maximize" })).toBeNull();
    expect(bar().hasAttribute("data-maximized")).toBe(true);
  });

  test("has no ⋯ and no All tabs while the tabs fit", () => {
    renderBar({ onNewTab: () => {}, onToggleMaximize: () => {} });
    expect(document.querySelector("[data-tab-overflow]")).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  test("puts squeezed tabs after a divider", () => {
    renderBar({
      squeezed: <Tab value="g" source="object" icon={ICON} title="Tasks" squeezed />,
    });
    const list = screen.getByRole("tablist");
    const divider = list.querySelector("[data-slot=tab-bar-divider]");
    expect(divider).not.toBeNull();
    expect(divider?.nextElementSibling?.hasAttribute("data-squeezed")).toBe(true);
  });

  test("a double click on the bar's empty part maximizes; on a tab it doesn't", () => {
    const onEmptyDoubleClick = vi.fn();
    renderBar({ onEmptyDoubleClick });
    fireEvent.doubleClick(screen.getAllByRole("tab")[0]!);
    expect(onEmptyDoubleClick).not.toHaveBeenCalled();
    fireEvent.doubleClick(bar());
    expect(onEmptyDoubleClick).toHaveBeenCalledTimes(1);
  });

  test("draws the insertion line only while a tab is dropped here", () => {
    renderBar();
    expect(document.querySelector("[data-slot=tab-drop-line]")).toBeNull();
    cleanup();
    renderBar({ insertAt: 1 });
    expect(document.querySelector("[data-slot=tab-drop-line]")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  test("takes translations for its buttons", () => {
    renderBar({
      onNewTab: () => {},
      onToggleMaximize: () => {},
      messages: { newTab: "新标签页", maximize: "最大化" },
    });
    expect(screen.getByRole("button", { name: "新标签页" })).not.toBeNull();
    expect(screen.getByRole("button", { name: "最大化" })).not.toBeNull();
  });

  test("marks a narrow bar", () => {
    renderBar({ narrow: true });
    expect(bar().hasAttribute("data-narrow")).toBe(true);
  });
});
