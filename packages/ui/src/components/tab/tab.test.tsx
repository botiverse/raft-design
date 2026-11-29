/**
 * @vitest-environment jsdom
 */
/* oxlint-disable react-perf/jsx-no-new-function-as-prop, react-perf/jsx-no-new-array-as-prop, react-perf/jsx-no-new-object-as-prop --
   each scene renders once, written inline as a caller would. */
import { afterEach, beforeAll, describe, expect, test, vi } from "vite-plus/test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { ContextMenuItem } from "../context-menu/index";
import { TabBar } from "../tab-bar/tab-bar";
import { Tabs, TabsList } from "../tabs/index";
import type { TabBarDensity } from "../tab-bar/tab-bar-context";
import { Tab, splitTabReference, tabAccessibleName } from "./tab";
import type { TabProps } from "./tab";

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

const ICON = <svg data-testid="icon" />;
const MENU = <ContextMenuItem>Pin tab</ContextMenuItem>;

function Bar({
  front = "a",
  density,
  children,
}: {
  front?: string;
  density?: TabBarDensity;
  children: ReactNode;
}) {
  return (
    <TabBar label="Tabs" value={front} onValueChange={() => {}} density={density}>
      {children}
    </TabBar>
  );
}

/** One tab in a bar: in front with `front`, the bar compact with `density`. */
function renderTab({
  front,
  density,
  ...props
}: Partial<TabProps> & { front?: boolean; density?: TabBarDensity } = {}) {
  const value = props.value ?? "a";
  return render(
    <Bar front={front ? value : "other"} density={density}>
      <Tab value={value} source="object" icon={ICON} title="Launch notes" {...props} />
    </Bar>,
  );
}

const slot = () => document.querySelector<HTMLElement>("[data-slot=tab]")!;

describe("tabAccessibleName", () => {
  test("reads the reference and the title, then the states", () => {
    expect(
      tabAccessibleName({
        source: "object",
        prefix: "#launch-week:#25",
        title: "Ship the tab bar",
        unread: 2,
      }),
    ).toBe("#launch-week:#25 Ship the tab bar, 2 new");
    expect(tabAccessibleName({ source: "site", title: "example.com", pinned: true })).toBe(
      "example.com, pinned",
    );
    expect(
      tabAccessibleName({ source: "app", title: "Board", unreadDot: true, waitingSignIn: true }),
    ).toBe("Board, new, waiting to sign in");
  });

  test("adds a site's page title after its domain, and only a site's", () => {
    expect(
      tabAccessibleName({ source: "site", title: "vite.dev", pageTitle: "Getting started" }),
    ).toBe("vite.dev — Getting started");
    expect(tabAccessibleName({ source: "app", title: "Board", pageTitle: "Sprint board" })).toBe(
      "Board",
    );
  });

  test("takes translations", () => {
    expect(
      tabAccessibleName(
        { source: "object", title: "分栏草图", pinned: true, unread: 3 },
        { pinned: "已固定", unread: (count) => `${count} 条新动静` },
      ),
    ).toBe("分栏草图, 已固定, 3 条新动静");
  });
});

describe("splitTabReference", () => {
  test("splits a task reference into its place and its number", () => {
    expect(splitTabReference("#launch-week:#25")).toEqual(["#launch-week:", "#25"]);
    expect(splitTabReference("dm:@Martin:#3")).toEqual(["dm:@Martin:", "#3"]);
    expect(splitTabReference("#25")).toEqual(["", "#25"]);
  });
});

describe("Tab", () => {
  test("is a tab named by its title and states, with its icon and title", () => {
    renderTab({ unread: 4 });
    const tab = screen.getByRole("tab");
    expect(tab.getAttribute("aria-label")).toBe("Launch notes, 4 new");
    expect(tab.getAttribute("title")).toBe("Launch notes, 4 new");
    expect(tab.querySelector("[data-tab-icon]")).not.toBeNull();
    expect(tab.textContent).toContain("Launch notes");
    expect(tab.querySelector("[data-tab-count]")?.textContent).toBe("4");
  });

  test("the front tab shows its ⌄ and ×; a background tab only its ×", () => {
    render(
      <Bar front="a">
        <Tab value="a" source="object" icon={ICON} title="One" onClose={() => {}} menu={MENU} />
        <Tab value="b" source="object" icon={ICON} title="Two" onClose={() => {}} menu={MENU} />
      </Bar>,
    );
    expect(screen.getAllByRole("button", { name: "Tab actions" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Close One" })).not.toBeNull();
    expect(screen.getByRole("button", { name: "Close Two" })).not.toBeNull();
    // Neither is in the Tab order: the tab is.
    for (const button of screen.getAllByRole("button")) expect(button.tabIndex).toBe(-1);
  });

  test("a pinned tab is its icon alone, with no ⌄ and no ×", () => {
    renderTab({ pinned: true, front: true, onClose: () => {}, menu: MENU });
    expect(slot().hasAttribute("data-pinned")).toBe(true);
    expect(screen.getByRole("tab").getAttribute("aria-label")).toBe("Launch notes, pinned");
    expect(document.querySelector("[data-slot=tabs-label]")).toBeNull();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  test("in a compact bar a background tab is its title alone, no icon and no ×", () => {
    renderTab({ density: "compact", onClose: () => {} });
    expect(slot().dataset.fit).toBe("title");
    expect(document.querySelector("[data-tab-icon]")).toBeNull();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  test("in a compact bar the front tab keeps its icon, ⌄ and ×, and a pinned tab its icon", () => {
    renderTab({ density: "compact", front: true, onClose: () => {}, menu: MENU });
    expect(slot().dataset.fit).toBeUndefined();
    expect(document.querySelector("[data-tab-icon]")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Tab actions" })).not.toBeNull();
    expect(screen.getByRole("button", { name: "Close Launch notes" })).not.toBeNull();
    cleanup();
    renderTab({ density: "compact", pinned: true });
    expect(document.querySelector("[data-tab-icon]")).not.toBeNull();
  });

  test("Delete, Backspace and a middle click close the tab; never a pinned one", () => {
    const onClose = vi.fn();
    renderTab({ onClose });
    fireEvent.keyDown(screen.getByRole("tab"), { key: "Delete" });
    fireEvent.keyDown(screen.getByRole("tab"), { key: "Backspace" });
    fireEvent(slot(), new MouseEvent("auxclick", { bubbles: true, cancelable: true, button: 1 }));
    expect(onClose).toHaveBeenCalledTimes(3);
    expect(onClose).toHaveBeenLastCalledWith("a");
    cleanup();
    const pinnedClose = vi.fn();
    renderTab({ pinned: true, onClose: pinnedClose });
    fireEvent.keyDown(screen.getByRole("tab"), { key: "Delete" });
    fireEvent(slot(), new MouseEvent("auxclick", { bubbles: true, cancelable: true, button: 1 }));
    expect(pinnedClose).not.toHaveBeenCalled();
  });

  test("the × closes without selecting", () => {
    const onClose = vi.fn();
    const onValueChange = vi.fn();
    render(
      <TabBar label="Tabs" value="b" onValueChange={onValueChange}>
        <Tab value="a" source="object" icon={ICON} title="Launch notes" onClose={onClose} />
        <Tab value="b" source="object" icon={ICON} title="Roadmap" onClose={onClose} />
      </TabBar>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close Roadmap" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenLastCalledWith("b");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test("puts its id and its links to a panel on the tab element, not its wrapper", () => {
    renderTab({ id: "tab-notes", "aria-controls": "panel-notes", "aria-describedby": "hint" });
    const element = screen.getByRole("tab");
    expect(element.id).toBe("tab-notes");
    expect(element.getAttribute("aria-controls")).toBe("panel-notes");
    expect(element.getAttribute("aria-describedby")).toBe("hint");
    expect(slot().id).toBe("");
    expect(slot().hasAttribute("aria-controls")).toBe(false);
  });

  test("splits a task reference so its place can give way", () => {
    renderTab({ prefix: "#launch-week:#25", title: "Ship the tab bar" });
    expect(document.querySelector("[data-tab-reference-place]")?.textContent).toBe("#launch-week:");
    expect(screen.getByRole("tab").textContent).toContain("#25");
  });

  test("a site's tab draws its domain with SiteDomain, Not secure on http, and its page title only in front", () => {
    renderTab({
      source: "site",
      title: "oncall.example.internal",
      insecure: true,
      pageTitle: "Pager",
    });
    expect(document.querySelector("[data-slot=site-domain]")?.textContent).toBe(
      "oncall.example.internal",
    );
    expect(screen.getByRole("tab").textContent).toContain("Not secure");
    expect(screen.getByRole("tab").textContent).not.toContain("Pager");
    cleanup();
    renderTab({ source: "site", title: "vite.dev", pageTitle: "Getting started", front: true });
    expect(screen.getByRole("tab").textContent).toContain("Getting started");
  });

  test("a dot for an uncountable new thing, a key while waiting to sign in", () => {
    renderTab({ unreadDot: true, waitingSignIn: true });
    expect(document.querySelector("[data-tab-dot]")).not.toBeNull();
    expect(document.querySelector("[data-tab-count]")).toBeNull();
    expect(screen.getByRole("tab").querySelector("svg.lucide-key-round")).not.toBeNull();
  });

  test("a squeezed tab has no × or menu, and is marked for the bar", () => {
    renderTab({ squeezed: true, front: true, onClose: () => {}, menu: MENU });
    expect(slot().hasAttribute("data-squeezed")).toBe(true);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  test("a dragged tab stays in place as the drag's origin; a shifted one slides", () => {
    renderTab({ dragging: true, shift: 28 });
    expect(slot().hasAttribute("data-drag-origin")).toBe(true);
    expect(slot().style.transform).toBe("translateX(28px)");
  });

  test("is in front when it is its bar's value, and marked for the bar's fit", () => {
    renderTab({ front: true });
    expect(slot().hasAttribute("data-front")).toBe(true);
    expect(slot().dataset.fit).toBeUndefined();
    expect(slot().dataset.tabValue).toBe("a");
    cleanup();
    renderTab();
    expect(slot().hasAttribute("data-front")).toBe(false);
    expect(slot().dataset.fit).toBe("");
  });

  test("a squeezed tab is never in front, even with the bar's value", () => {
    renderTab({ squeezed: true, front: true });
    expect(slot().hasAttribute("data-front")).toBe(false);
  });

  test("outside a TabBar a tab is not in front", () => {
    render(
      <Tabs value="a">
        <TabsList aria-label="Tabs">
          <Tab value="a" source="object" icon={ICON} title="Launch notes" />
        </TabsList>
      </Tabs>,
    );
    expect(slot().hasAttribute("data-front")).toBe(false);
  });
});
