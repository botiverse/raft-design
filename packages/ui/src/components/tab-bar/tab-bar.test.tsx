/**
 * @vitest-environment jsdom
 */
/* oxlint-disable react-perf/jsx-no-new-function-as-prop, react-perf/jsx-no-new-array-as-prop, react-perf/jsx-no-new-object-as-prop --
   each scene renders once, written inline as a caller would. */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ContextMenuItem } from "../context-menu/index";
import { Tab } from "../tab/index";
import { TAB_DROP_GAP, TabBar } from "./tab-bar";
import type { TabBarProps } from "./tab-bar";

afterEach(cleanup);
// A failed test never leaves its widths mocked for the next.
afterEach(() => vi.restoreAllMocks());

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
const slotOf = (value: string) =>
  document.querySelector<HTMLElement>(`[data-slot=tab][data-tab-value="${value}"]`)!;

/** Lets a menu's popup mount after it is asked to open. */
async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
}

/** jsdom lays nothing out: the tab area is `area` px wide and every tab needs `tab` px. */
function layOut(area: number, tab: number) {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.dataset.slot === "tab-bar-tabs" ? area : 0;
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.dataset.slot === "tab" ? tab : 0;
  });
}

/** The tabs' widths and everything that could change one. */
const widths = () =>
  [...document.querySelectorAll<HTMLElement>("[data-slot=tab]")].map((slot) => ({
    value: slot.dataset.tabValue,
    maxWidth: slot.style.maxWidth,
    minWidth: slot.style.minWidth,
    display: slot.style.display,
    className: slot.className,
    button: slot.querySelector("[role=tab]")!.className,
  }));

describe("TabBar", () => {
  test("is a tab list named by its label, holding its tabs", () => {
    renderBar();
    expect(screen.getByRole("tablist", { name: "Tabs" })).not.toBeNull();
    expect(screen.getAllByRole("tab")).toHaveLength(2);
  });

  test("is as tall as the shell header (PanelHeader's height, short in a short window), so a pane's seam joins its neighbour's", () => {
    renderBar();
    expect(bar().className).toContain("h-(--shell-header-height,var(--header-height))");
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

  test("puts merged tabs after a divider, in the same tab list: whole tabs, not squeezed", () => {
    renderBar({
      merged: <Tab value="m" source="object" icon={ICON} title="Q3 review" onClose={() => {}} />,
    });
    const list = screen.getByRole("tablist");
    const divider = list.querySelector<HTMLElement>("[data-slot=tab-bar-divider]");
    expect(divider?.getAttribute("aria-hidden")).toBe("true");
    expect(divider?.hasAttribute("data-merged")).toBe(true);
    expect(divider?.nextElementSibling).toBe(slotOf("m"));
    expect(slotOf("m").hasAttribute("data-merged")).toBe(true);
    expect(slotOf("m").hasAttribute("data-squeezed")).toBe(false);
    expect(slotOf("a").hasAttribute("data-merged")).toBe(false);
    // One tablist: the arrow keys cross the divider, which is no tab.
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(list.contains(screen.getByRole("tab", { name: "Q3 review" }))).toBe(true);
    expect(screen.getByRole("button", { name: "Close Q3 review" })).not.toBeNull();
  });

  test("a merged tab can be the bar's front tab", () => {
    renderBar({
      value: "m",
      merged: <Tab value="m" source="object" icon={ICON} title="Q3 review" />,
    });
    const front = document.querySelectorAll<HTMLElement>("[data-slot=tab][data-front]");
    expect(front).toHaveLength(1);
    expect(front[0]).toBe(slotOf("m"));
    expect(screen.getByRole("tab", { name: "Q3 review" }).getAttribute("aria-selected")).toBe(
      "true",
    );
  });

  test("a merged tab closes and has its menu, as the bar's own tabs do", async () => {
    const onClose = vi.fn();
    renderBar({
      merged: (
        <Tab
          value="m"
          source="object"
          icon={ICON}
          title="Q3 review"
          onClose={onClose}
          menu={<ContextMenuItem>Close others</ContextMenuItem>}
        />
      ),
    });
    const tab = screen.getByRole("tab", { name: "Q3 review" });
    fireEvent.click(screen.getByRole("button", { name: "Close Q3 review" }));
    fireEvent.keyDown(tab, { key: "Delete" });
    fireEvent(
      slotOf("m"),
      new MouseEvent("auxclick", { bubbles: true, cancelable: true, button: 1 }),
    );
    expect(onClose).toHaveBeenCalledTimes(3);
    expect(onClose).toHaveBeenLastCalledWith("m");
    fireEvent.contextMenu(tab, { clientX: 20, clientY: 10 });
    await settle();
    const menu = document.querySelector<HTMLElement>("[data-slot=context-menu-content]");
    expect(menu?.textContent).toContain("Close others");
    expect(menu?.getAttribute("aria-label")).toBe("Tab menu: Q3 review");
  });

  test("one Tab stop: the merged tabs are in the same tab list, in order after the bar's own", async () => {
    renderBar({
      merged: (
        <>
          <Tab
            value="m1"
            source="object"
            icon={ICON}
            title="Q3 review"
            menu={<ContextMenuItem>Close others</ContextMenuItem>}
          />
          <Tab value="m2" source="object" icon={ICON} title="Design notes" dragging />
        </>
      ),
    });
    // The arrow keys go through the tab list in this order, the divider no tab of it
    // (Base UI's composite; jsdom moves no focus, the docs' merged example shows it).
    const tabs = screen.getAllByRole("tab");
    expect(screen.getAllByRole("tablist")).toHaveLength(1);
    expect(tabs.map((tab) => tab.getAttribute("aria-label"))).toEqual([
      "Launch notes",
      "vite.dev",
      "Q3 review",
      "Design notes",
    ]);
    expect(tabs.filter((tab) => tab.tabIndex === 0)).toEqual([tabs[0]]);
    // A merged tab's menu opens from the keyboard too, and a dragged one is the drag's origin, as any tab.
    fireEvent.keyDown(tabs[2]!, { key: "F10", shiftKey: true });
    await settle();
    expect(document.querySelector("[data-slot=context-menu-content]")?.textContent).toContain(
      "Close others",
    );
    expect(slotOf("m2").hasAttribute("data-drag-origin")).toBe(true);
  });

  test("a maximized pane's squeezed tabs get the room its own tabs leave: never in front, no ×", () => {
    layOut(500, 190);
    const onClose = vi.fn();
    render(
      <TabBar
        label="Tabs"
        value="g"
        onValueChange={() => {}}
        maximized
        squeezed={
          <Tab value="g" source="object" icon={ICON} title="Tasks" squeezed onClose={onClose} />
        }
      >
        <Tab value="a" source="object" icon={ICON} title="Launch notes" />
        <Tab value="b" source="site" icon={ICON} title="vite.dev" />
      </TabBar>,
    );
    expect(slotOf("g").hasAttribute("data-merged")).toBe(false);
    expect(slotOf("g").hasAttribute("data-front")).toBe(false);
    // The bar's own tabs first, whole (2 × 190 in 500 + 8); the squeezed tab gives way to what is left.
    expect(slotOf("a").style.maxWidth).toBe("");
    expect(slotOf("b").style.maxWidth).toBe("");
    expect(slotOf("g").style.maxWidth).toBe("128px");
    expect(screen.queryByRole("button", { name: "Close Tasks" })).toBeNull();
    vi.restoreAllMocks();
  });

  test("merged tabs join the fit: the same cap as every tab, never below the least width", () => {
    // A 200px compact bar (a merged column's) with two own and two merged tabs of 110px.
    layOut(200, 110);
    render(
      <TabBar
        label="Tabs"
        value="a"
        onValueChange={() => {}}
        density="compact"
        merged={
          <>
            <Tab value="m1" source="object" icon={ICON} title="Q3 review" />
            <Tab value="m2" source="object" icon={ICON} title="Design notes" />
          </>
        }
      >
        <Tab value="a" source="object" icon={ICON} title="Launch plan" />
        <Tab value="b" source="object" icon={ICON} title="Roadmap" />
      </TabBar>,
    );
    // 208px of room for four tabs: each gives way to the same 52px, above the 48px least.
    expect(widths().map((tab) => tab.maxWidth)).toEqual(["52px", "52px", "52px", "52px"]);
    expect(document.querySelector("[data-tab-overflow]")).toBeNull();
    vi.restoreAllMocks();
  });

  test("choosing a tab, merged or not, changes no tab's width; hovering one only shows its ×, in its room", () => {
    layOut(400, 190);
    const scene = (value: string) => (
      <TabBar
        label="Tabs"
        value={value}
        onValueChange={() => {}}
        merged={<Tab value="m" source="object" icon={ICON} title="Q3 review" onClose={() => {}} />}
      >
        <Tab value="a" source="object" icon={ICON} title="Launch notes" onClose={() => {}} />
        <Tab value="b" source="app" icon={ICON} title="Board" onClose={() => {}} />
      </TabBar>
    );
    const { rerender } = render(scene("a"));
    const before = widths();
    expect(before.map((tab) => tab.maxWidth)).toEqual(["136px", "136px", "136px"]);
    rerender(scene("m"));
    expect(slotOf("m").hasAttribute("data-front")).toBe(true);
    expect(widths()).toEqual(before);
    // jsdom applies no :hover: what a hover changes is the ×'s visibility, never its room, which every tab keeps.
    for (const value of ["a", "b"]) {
      const close = slotOf(value).querySelector<HTMLElement>("[data-tab-close]")!;
      expect(close.className).toMatch(/(^| )invisible( |$)/);
      expect(close.className).toContain("group-hover/tab:visible");
      expect(close.className).not.toMatch(
        /(^| )(hidden|group-hover\/tab:(flex|block|inline-flex))( |$)/,
      );
    }
    rerender(scene("b"));
    expect(widths()).toEqual(before);
    vi.restoreAllMocks();
  });

  test("a double click on the bar's empty part maximizes; on a tab it doesn't", () => {
    const onEmptyDoubleClick = vi.fn();
    renderBar({ onEmptyDoubleClick });
    fireEvent.doubleClick(screen.getAllByRole("tab")[0]!);
    expect(onEmptyDoubleClick).not.toHaveBeenCalled();
    fireEvent.doubleClick(bar());
    expect(onEmptyDoubleClick).toHaveBeenCalledTimes(1);
  });

  test("draws a drop's line among the bar's own tabs (`insertAt`) or its merged ones (`mergedInsertAt`)", () => {
    layOut(1000, 90);
    const lefts: Record<string, number> = { a: 0, b: 100, m1: 220, m2: 320 };
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return lefts[this.dataset.tabValue ?? ""] ?? 0;
    });
    const scene = (drop: Partial<TabBarProps>) => (
      <TabBar
        label="Tabs"
        value="a"
        onValueChange={() => {}}
        merged={
          <>
            <Tab value="m1" source="object" icon={ICON} title="Q3 review" />
            <Tab value="m2" source="object" icon={ICON} title="Design notes" />
          </>
        }
        {...drop}
      >
        <Tab value="a" source="object" icon={ICON} title="Launch notes" />
        <Tab value="b" source="site" icon={ICON} title="vite.dev" />
      </TabBar>
    );
    const line = () =>
      document.querySelector<HTMLElement>("[data-slot=tab-drop-line]")?.style.left ?? null;
    const { rerender } = render(scene({}));
    expect(line()).toBeNull();
    // At the end of the bar's own tabs: after "vite.dev", before the divider.
    rerender(scene({ insertAt: 2 }));
    expect(line()).toBe(`${100 + 90 + TAB_DROP_GAP / 2}px`);
    // Into the merged column: before its first tab, before its second, after its last.
    rerender(scene({ mergedInsertAt: 0 }));
    expect(line()).toBe(`${220 + TAB_DROP_GAP / 2 - 1}px`);
    rerender(scene({ mergedInsertAt: 1 }));
    expect(line()).toBe(`${320 + TAB_DROP_GAP / 2 - 1}px`);
    rerender(scene({ mergedInsertAt: 2 }));
    expect(line()).toBe(`${320 + 90 + TAB_DROP_GAP / 2}px`);
    rerender(scene({ mergedInsertAt: null }));
    expect(line()).toBeNull();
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

    test("merged tabs overflow into All tabs, listed after the same divider; the divider goes with them", async () => {
      vi.restoreAllMocks();
      const onValueChange = vi.fn();
      layOut(200, 110);
      render(
        <TabBar
          label="Tabs"
          value="a"
          onValueChange={onValueChange}
          density="compact"
          merged={
            <>
              <Tab value="m1" source="object" icon={ICON} title="Q3 review" />
              <Tab value="m2" source="object" icon={ICON} title="Design notes" unreadDot />
              <Tab value="m3" source="object" icon={ICON} title="Hiring plan" />
            </>
          }
        >
          <Tab value="a" source="object" icon={ICON} title="Launch plan" />
          <Tab value="b" source="object" icon={ICON} title="Roadmap" />
          <Tab value="c" source="object" icon={ICON} title="Budget" />
        </TabBar>,
      );
      const button = document.querySelector<HTMLElement>("[data-tab-overflow]")!;
      // Six tabs, a hidden merged one with something new.
      expect(button.getAttribute("aria-label")).toBe("All tabs (6), new in hidden tabs");
      // Two kept, each at least a readable 72px; the rest in the list whole. No merged tab is left, so no divider either.
      expect(widths().map((tab) => [tab.value, tab.display])).toEqual([
        ["a", ""],
        ["b", ""],
        ["c", "none"],
        ["m1", "none"],
        ["m2", "none"],
        ["m3", "none"],
      ]);
      expect(parseFloat(slotOf("a").style.maxWidth)).toBeGreaterThanOrEqual(72);
      expect(slotOf("b").style.maxWidth).toBe(slotOf("a").style.maxWidth);
      expect(
        document.querySelector<HTMLElement>("[data-slot=tab-bar-divider][data-merged]")!.style
          .display,
      ).toBe("none");
      fireEvent.click(button);
      await settle();
      const lines = [
        ...document.querySelectorAll<HTMLElement>(
          "[role=menuitemradio], [data-tab-overflow-divider]",
        ),
      ].map((line) => line.getAttribute("aria-label") ?? "divider");
      expect(lines).toEqual([
        "Launch plan",
        "Roadmap",
        "Budget",
        "divider",
        "Q3 review",
        "Design notes, new",
        "Hiring plan",
      ]);
      // Chosen from the list, a merged tab comes to the front like any other.
      fireEvent.click(screen.getByRole("menuitemradio", { name: "Hiring plan" }));
      expect(onValueChange).toHaveBeenCalledWith("m3");
    });

    test("a merged tab in front stays in the bar, in the place of the last tab kept", () => {
      vi.restoreAllMocks();
      layOut(200, 110);
      render(
        <TabBar
          label="Tabs"
          value="m3"
          onValueChange={() => {}}
          density="compact"
          merged={
            <>
              <Tab value="m1" source="object" icon={ICON} title="Q3 review" />
              <Tab value="m2" source="object" icon={ICON} title="Design notes" />
              <Tab value="m3" source="object" icon={ICON} title="Hiring plan" />
            </>
          }
        >
          <Tab value="a" source="object" icon={ICON} title="Launch plan" />
          <Tab value="b" source="object" icon={ICON} title="Roadmap" />
          <Tab value="c" source="object" icon={ICON} title="Budget" />
        </TabBar>,
      );
      expect(widths().map((tab) => [tab.value, tab.display])).toEqual([
        ["a", ""],
        ["b", "none"],
        ["c", "none"],
        ["m1", "none"],
        ["m2", "none"],
        ["m3", ""],
      ]);
      // The same readable width as the tab kept beside it, and the divider between them.
      expect(slotOf("m3").style.maxWidth).toBe(slotOf("a").style.maxWidth);
      expect(slotOf("m3").hasAttribute("data-front")).toBe(true);
      expect(
        document.querySelector<HTMLElement>("[data-slot=tab-bar-divider][data-merged]")!.style
          .display,
      ).toBe("");
    });

    test("a merged tab in front alone in the bar has no divider before it", () => {
      vi.restoreAllMocks();
      // Room for one readable tab beside All tabs: the front one, a merged tab.
      layOut(130, 110);
      render(
        <TabBar
          label="Tabs"
          value="m1"
          onValueChange={() => {}}
          density="compact"
          merged={<Tab value="m1" source="object" icon={ICON} title="Q3 review" />}
        >
          <Tab value="a" source="object" icon={ICON} title="Launch plan" />
          <Tab value="b" source="object" icon={ICON} title="Roadmap" />
          <Tab value="c" source="object" icon={ICON} title="Budget" />
          <Tab value="d" source="object" icon={ICON} title="Hiring plan" />
        </TabBar>,
      );
      expect(widths().map((tab) => [tab.value, tab.display])).toEqual([
        ["a", "none"],
        ["b", "none"],
        ["c", "none"],
        ["d", "none"],
        ["m1", ""],
      ]);
      expect(
        document.querySelector<HTMLElement>("[data-slot=tab-bar-divider][data-merged]")!.style
          .display,
      ).toBe("none");
    });

    test("a maximized pane's squeezed tabs with no room left move into All tabs, the bar's own tabs first", () => {
      renderFull({
        maximized: true,
        squeezed: <Tab value="g" source="object" icon={ICON} title="Tasks" squeezed />,
      });
      const button = document.querySelector<HTMLElement>("[data-tab-overflow]");
      expect(button?.getAttribute("aria-label")).toMatch(/^All tabs \(4\)/);
      expect(slotOf("g").style.display).toBe("none");
      expect(
        document.querySelector<HTMLElement>("[data-slot=tab-bar-divider][data-squeezed]")!.style
          .display,
      ).toBe("none");
    });

    test("All tabs lists the squeezed tabs last, after a divider, a wrapped one too; choosing one goes to the app", async () => {
      function OtherPaneTab({ id }: { id: string }) {
        return <Tab value={id} source="object" icon={ICON} title="Read from a store" squeezed />;
      }
      const onValueChange = vi.fn();
      renderFull({
        maximized: true,
        onValueChange,
        squeezed: (
          <>
            <Tab value="g" source="object" icon={ICON} title="Tasks" squeezed />
            <OtherPaneTab id="h" />
          </>
        ),
      });
      const button = document.querySelector<HTMLElement>("[data-tab-overflow]")!;
      expect(button.getAttribute("aria-label")).toMatch(/^All tabs \(5\)/);
      expect(slotOf("h").style.display).toBe("none");
      fireEvent.click(button);
      await settle();
      const lines = [
        ...document.querySelectorAll<HTMLElement>(
          "[role=menuitemradio], [data-tab-overflow-divider]",
        ),
      ].map((line) => line.getAttribute("aria-label") ?? "divider");
      expect(lines.slice(-3)).toEqual(["divider", "Tasks", "Read from a store"]);
      fireEvent.click(screen.getByRole("menuitemradio", { name: "Read from a store" }));
      expect(onValueChange).toHaveBeenCalledWith("h");
    });

    test("in a compact bar All tabs shows its count, its name still its accessible name", () => {
      renderFull({ density: "compact" });
      const button = document.querySelector<HTMLElement>("[data-tab-overflow]");
      expect(button?.getAttribute("aria-label")).toMatch(/^All tabs \(3\)/);
      expect(button?.textContent).toBe("3");
    });
  });
});
