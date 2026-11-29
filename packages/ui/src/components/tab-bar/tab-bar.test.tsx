/**
 * @vitest-environment jsdom
 */
/* oxlint-disable react-perf/jsx-no-new-function-as-prop, react-perf/jsx-no-new-array-as-prop, react-perf/jsx-no-new-object-as-prop --
   each scene renders once, written inline as a caller would. */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vite-plus/test";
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
    <TabBar label="Tabs" value="a" onValueChange={() => {}} {...props}>
      <Tab value="a" source="object" icon={ICON} title="Launch notes" />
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

  test("while maximized, Maximize is pressed and named Restore, an icon like it (no label)", () => {
    const onToggleMaximize = vi.fn();
    renderBar({ maximized: true, onToggleMaximize });
    const restore = screen.getByRole("button", { name: "Restore" });
    expect(restore.getAttribute("aria-pressed")).toBe("true");
    expect(restore.textContent).toBe("");
    fireEvent.click(restore);
    expect(onToggleMaximize).toHaveBeenCalledTimes(1);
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

  test("puts in front the tab that is its value", () => {
    renderBar({ value: "b" });
    const front = document.querySelectorAll<HTMLElement>("[data-slot=tab][data-front]");
    expect(front).toHaveLength(1);
    expect(front[0]?.dataset.tabValue).toBe("b");
  });

  test("marks its density, and a compact bar's tabs show their title alone, the front one too", () => {
    renderBar();
    expect(bar().dataset.density).toBe("regular");
    cleanup();
    renderBar({ density: "compact" });
    expect(bar().dataset.density).toBe("compact");
    const tabs = document.querySelectorAll<HTMLElement>("[data-slot=tab]");
    expect(tabs[0]?.dataset.front).toBe("");
    expect(tabs[0]?.dataset.fit).toBe("title");
    expect(tabs[1]?.dataset.fit).toBe("title");
  });

  test("choosing a tab changes no tab's width", () => {
    // jsdom lays nothing out: a 400px bar holding three 190px tabs, so they give way.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.dataset.slot === "tab-bar-tabs" ? 400 : 0;
    });
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.dataset.slot === "tab" ? 190 : 0;
    });
    const scene = (value: string) => (
      <TabBar label="Tabs" value={value} onValueChange={() => {}}>
        <Tab value="a" source="object" icon={ICON} title="Launch notes" onClose={() => {}} />
        <Tab
          value="b"
          source="site"
          icon={ICON}
          title="vite.dev"
          pageTitle="Getting started"
          onClose={() => {}}
        />
        <Tab value="c" source="app" icon={ICON} title="Board" onClose={() => {}} />
      </TabBar>
    );
    const widths = () =>
      [...document.querySelectorAll<HTMLElement>("[data-slot=tab]")].map((slot) => ({
        maxWidth: slot.style.maxWidth,
        minWidth: slot.style.minWidth,
        display: slot.style.display,
        className: slot.className,
        button: slot.querySelector("[role=tab]")!.className,
      }));
    const { rerender } = render(scene("a"));
    const before = widths();
    // The tabs gave way, each to the same cap.
    expect(before.map((tab) => tab.maxWidth)).toEqual(["136px", "136px", "136px"]);
    rerender(scene("b"));
    expect(widths()).toEqual(before);
    rerender(scene("c"));
    expect(widths()).toEqual(before);
    vi.restoreAllMocks();
  });

  describe("when the tabs don't fit", () => {
    // jsdom lays nothing out: give every tab a width the bar has no room for.
    beforeEach(() => {
      vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
        this: HTMLElement,
      ) {
        return this.dataset.slot === "tab" ? 150 : 0;
      });
    });
    afterEach(() => vi.restoreAllMocks());

    function renderFull(props: Partial<TabBarProps> = {}) {
      return render(
        <TabBar label="Tabs" value="a" onValueChange={() => {}} {...props}>
          <Tab value="a" source="object" icon={ICON} title="Launch notes" />
          <>
            <Tab value="b" source="site" icon={ICON} title="vite.dev" />
          </>
          {["c"].map((value) => (
            <Tab
              key={value}
              value={value}
              source="object"
              icon={ICON}
              prefix="#launch-week:#7"
              title="Moving a tab never reloads it"
              unread={2}
            />
          ))}
        </TabBar>,
      );
    }

    test("All tabs counts the bar's own tabs, through fragments and lists", () => {
      renderFull();
      const button = document.querySelector<HTMLElement>("[data-tab-overflow]");
      expect(button?.getAttribute("aria-label")).toMatch(/^All tabs \(3\)/);
      expect(button?.textContent).toContain("All tabs");
    });

    test("All tabs lists a Tab inside a wrapper that doesn't pass its props on", () => {
      function ObjectTab({ id }: { id: string }) {
        return <Tab value={id} source="object" icon={ICON} title="Read from a store" unreadDot />;
      }
      render(
        <TabBar label="Tabs" value="a" onValueChange={() => {}}>
          <Tab value="a" source="object" icon={ICON} title="Launch notes" />
          <Tab value="b" source="site" icon={ICON} title="vite.dev" />
          <ObjectTab id="x" />
        </TabBar>,
      );
      const button = document.querySelector<HTMLElement>("[data-tab-overflow]");
      expect(button?.getAttribute("aria-label")).toMatch(/^All tabs \(3\)/);
    });

    test("in a compact bar All tabs shows its count, its name still its accessible name", () => {
      renderFull({ density: "compact" });
      const button = document.querySelector<HTMLElement>("[data-tab-overflow]");
      expect(button?.getAttribute("aria-label")).toMatch(/^All tabs \(3\)/);
      expect(button?.textContent).toBe("3");
    });
  });
});
