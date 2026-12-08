import "./choice-list.test.css";
import { afterAll, afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { Button } from "../button/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "../popover/popover";
import { ChoiceList } from "./choice-list";
import type { ChoiceListItem } from "./choice-list";
import { helperText } from "../../lib/helper-text";

const h = (content: string) => helperText(content, { why: "consequence", about: "machine" });

// What needs a real browser: the Tab order, arrow keys, clicks on the row and
// its action, the action laid beside its row, the 36px and 44px rows and the
// scrolling frame. jsdom has no layout, focus order or media queries; the rest
// of the behaviour is in choice-list.test.tsx.

const it = test.skipIf(typeof window === "undefined");

async function context() {
  return import("vite-plus/test/browser/context");
}

// Turning touch emulation off leaves Chromium with no fine pointer, whatever
// the media emulation says (option-height.browser.test.tsx), so it is only
// ever turned on: the mouse cases come first in this file, the touch cases
// last, and afterAll resets it.
async function useCoarsePointer() {
  const { cdp } = await context();
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  await cdp().send("Emulation.setEmulatedMedia", {
    features: [{ name: "pointer", value: "coarse" }],
  });
}

afterEach(cleanup);
afterAll(async () => {
  if (typeof window === "undefined") return;
  const { cdp } = await context();
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});

const NAMES = ["atlas", "borealis", "cassini", "dione", "europa", "fermi", "galileo", "hubble"];

function Details({ name }: { name: string }) {
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-md" aria-label={`Details for ${name}`} />}
      >
        i
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>{name}</PopoverTitle>
      </PopoverContent>
    </Popover>
  );
}

function makeItems(
  names: readonly string[],
  withAction: (name: string) => boolean = () => true,
): ChoiceListItem[] {
  return names.map((name) => ({
    value: name,
    label: name,
    description: name === "borealis" ? [h("16 GB free"), h("3 agents")] : undefined,
    action: withAction(name) ? <Details name={name} /> : undefined,
  }));
}

function Picker({
  items,
  initial = null,
  search,
}: {
  items: readonly ChoiceListItem[];
  initial?: string | null;
  search?: "auto" | "always";
}) {
  const [value, setValue] = useState<string | null>(initial);
  return (
    <div style={{ width: 360 }}>
      <ChoiceList
        aria-label="Target computer"
        searchLabel="Search computers"
        clearSearchLabel="Clear search"
        noMatchLabel="No matches"
        search={search}
        items={items}
        value={value}
        onValueChange={setValue}
      />
      <span data-testid="value">{value ?? ""}</span>
    </div>
  );
}

function value() {
  return screen.getByTestId("value").textContent;
}

const GROUPS = [
  { value: "agents", label: "Agents" },
  { value: "people", label: "People" },
];

function groupedItems(): ChoiceListItem[] {
  return ["kirby", "noel", "mia", "ricky"].map((name, index) => ({
    value: name,
    label: name,
    group: index < 2 ? "agents" : "people",
    action: <Details name={name} />,
  }));
}

function ignore() {}

function row(name: string) {
  return screen.getByRole("radio", { name }).closest("label") as HTMLElement;
}

it("Tab: the search box, the group as one stop, then each row's action in row order", async () => {
  const { userEvent } = await context();
  render(<Picker items={makeItems(NAMES, (name) => name !== "cassini")} initial="dione" />);
  const stops: string[] = [];
  for (let index = 0; index < 1 + 1 + 7; index += 1) {
    await userEvent.tab();
    const active = document.activeElement as HTMLElement;
    stops.push(active.getAttribute("aria-label") ?? active.getAttribute("role") ?? active.tagName);
  }
  expect(stops).toEqual([
    "Search computers",
    "radio",
    ...NAMES.filter((name) => name !== "cassini").map((name) => `Details for ${name}`),
  ]);
  // The radio that takes the group's stop is the chosen one.
  await userEvent.tab({ shift: true });
  for (let index = 0; index < 6; index += 1) await userEvent.tab({ shift: true });
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "dione" }));
});

it("arrow keys move the choice and focus among the rows drawn, and the rows hold still", async () => {
  const { userEvent } = await context();
  render(<Picker items={makeItems(NAMES)} initial="galileo" />);
  await userEvent.click(screen.getByRole("searchbox"));
  await userEvent.keyboard("e");
  const order = ["galileo", "borealis", "dione", "europa", "fermi", "hubble"];
  const drawn = () =>
    screen.getAllByRole("radio").map((radio) => radio.closest("label")?.textContent ?? "");
  await waitFor(() => expect(drawn().map((text) => text.split(/\d/)[0])).toEqual(order));

  // Past the clear button, which shows once there is text.
  await userEvent.tab();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Clear search" }));
  await userEvent.tab();
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "galileo" }));
  const seen: string[] = [];
  for (let index = 1; index < order.length; index += 1) {
    await userEvent.keyboard("{ArrowDown}");
    seen.push(value() ?? "");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: value() ?? "" }));
  }
  // atlas and cassini don't match and are never reached.
  expect(seen).toEqual(order.slice(1));
  expect(drawn().map((text) => text.split(/\d/)[0])).toEqual(order);
  await userEvent.keyboard("{ArrowUp}");
  expect(value()).toBe("fermi");
});

it("a click anywhere on the row chooses it; a click on its action chooses nothing", async () => {
  const { userEvent } = await context();
  render(<Picker items={makeItems(NAMES.slice(0, 3))} initial="atlas" />);
  await userEvent.click(screen.getByText("3 agents"));
  expect(value()).toBe("borealis");
  await userEvent.click(screen.getByText("cassini"));
  expect(value()).toBe("cassini");

  await userEvent.click(screen.getByRole("button", { name: "Details for atlas" }));
  await screen.findByRole("dialog");
  expect(value()).toBe("cassini");
  // Escape closes the action's popover and leaves the choice alone.
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(value()).toBe("cassini");
});

it("an action sits at the end of its own row, on the name's line, clear of the row's text", () => {
  const long = "a-computer-name-long-enough-to-run-under-the-button-if-nothing-stopped-it";
  render(<Picker items={makeItems(["atlas", "borealis", long])} />);
  for (const name of ["atlas", "borealis", long]) {
    const label = row(name).getBoundingClientRect();
    const nameBox = screen.getByText(name).getBoundingClientRect();
    const button = screen
      .getByRole("button", { name: `Details for ${name}` })
      .getBoundingClientRect();
    expect(button.top).toBeGreaterThanOrEqual(label.top - 0.5);
    expect(button.bottom).toBeLessThanOrEqual(label.bottom + 0.5);
    expect(
      Math.abs((button.top + button.bottom) / 2 - (nameBox.top + nameBox.bottom) / 2),
    ).toBeLessThanOrEqual(1);
    expect(nameBox.right).toBeLessThanOrEqual(button.left);
    expect(button.right).toBeLessThanOrEqual(label.right);
  }
});

it("with a mouse a one-line row is 36px; a description line adds its own height", () => {
  render(<Picker items={makeItems(NAMES.slice(0, 3))} />);
  expect(row("atlas").getBoundingClientRect().height).toBeCloseTo(36, 0);
  expect(row("borealis").getBoundingClientRect().height).toBeGreaterThan(36);
});

it("with the search on, the frame scrolls inside a fixed height", () => {
  const many = [...NAMES, "io", "juno", "kepler", "luna"];
  render(<Picker items={makeItems(many)} />);
  const scroller = document.querySelector("[data-slot=choice-list-scroller]") as HTMLElement;
  expect(scroller.getBoundingClientRect().height).toBeLessThanOrEqual(288.5);
  expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
  expect(getComputedStyle(scroller).overflowY).toBe("auto");
});

// Revert to fail: choice-list.recipe.ts, the scroll variant's `action: ["pr-3"]`
// (and the compound `pr-13`s) removed: each action's last 8px lie under the scrollbar.
it("in a list that scrolls, each action stays clear of the scrollbar's 16px gutter", () => {
  const many = [...NAMES, "io", "juno", "kepler", "luna"];
  render(<Picker items={makeItems(many)} />);
  const scroller = document.querySelector("[data-slot=choice-list-scroller]") as HTMLElement;
  expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
  const gutter = scroller
    .querySelector<HTMLElement>(".r-scroll-area__gutter--vertical")!
    .getBoundingClientRect();
  expect(gutter.width).toBeCloseTo(16, 0);
  for (const name of many.slice(0, 4)) {
    const button = screen.getByRole("button", { name: `Details for ${name}` });
    const rect = button.getBoundingClientRect();
    expect(rect.right).toBeLessThanOrEqual(gutter.left + 0.5);
    // The row's own text still stops before the button.
    expect(screen.getByText(name).getBoundingClientRect().right).toBeLessThanOrEqual(rect.left);
    // Its right edge is the button's, not the scrollbar's.
    const hit = document.elementFromPoint(rect.right - 1, (rect.top + rect.bottom) / 2);
    expect(button.contains(hit)).toBe(true);
  }
});

it("with groups, each action stays on its own row's name line, under the headings", () => {
  render(
    <div style={{ width: 360 }}>
      <ChoiceList
        aria-label="Members"
        searchLabel="Search people"
        clearSearchLabel="Clear search"
        groups={GROUPS}
        items={groupedItems()}
        value={null}
        onValueChange={ignore}
      />
    </div>,
  );
  for (const name of ["kirby", "noel", "mia", "ricky"]) {
    const label = row(name).querySelector("[data-slot=choice-list-label]")!.getBoundingClientRect();
    const button = screen
      .getByRole("button", { name: `Details for ${name}` })
      .getBoundingClientRect();
    expect((button.top + button.bottom) / 2).toBeCloseTo((label.top + label.bottom) / 2, 0);
  }
  const heading = screen.getByText("People").getBoundingClientRect();
  expect(heading.bottom).toBeLessThanOrEqual(row("mia").getBoundingClientRect().top + 0.5);
  expect(heading.top).toBeGreaterThanOrEqual(row("noel").getBoundingClientRect().bottom - 0.5);
});

it("a footer stays in view under rows that scroll", () => {
  const many = [...NAMES, "io", "juno", "kepler", "luna"];
  render(
    <div style={{ width: 360 }}>
      <ChoiceList
        aria-label="Target computer"
        searchLabel="Search computers"
        clearSearchLabel="Clear search"
        items={makeItems(many)}
        value={null}
        onValueChange={ignore}
        footer={<Button>Create an agent</Button>}
      />
    </div>,
  );
  const frame = document.querySelector("[data-slot=choice-list-frame]")!.getBoundingClientRect();
  const scroller = document.querySelector("[data-slot=choice-list-scroller]") as HTMLElement;
  scroller.scrollTop = scroller.scrollHeight;
  const footer = screen.getByRole("button", { name: "Create an agent" }).getBoundingClientRect();
  expect(footer.bottom).toBeLessThanOrEqual(frame.bottom + 0.5);
  expect(footer.top).toBeGreaterThanOrEqual(scroller.getBoundingClientRect().bottom - 0.5);
});

it("a cut-off name or description line has its whole text as its title; one that fits has none", async () => {
  render(
    <div style={{ width: 240 }}>
      <ChoiceList
        aria-label="Members"
        searchLabel="Search people"
        clearSearchLabel="Clear search"
        items={TITLE_ITEMS}
        value={null}
        onValueChange={ignore}
      />
    </div>,
  );
  const lineOf = (name: string) =>
    row(name).querySelector("[data-slot=choice-list-description]") as HTMLElement;
  await waitFor(() => expect(lineOf("kirby").title).toBe(LONG_DESCRIPTION));
  expect(lineOf("noel").hasAttribute("title")).toBe(false);
  const label = row("noel").querySelector("[data-slot=choice-list-label]") as HTMLElement;
  expect(label.hasAttribute("title")).toBe(false);
});

const LONG_DESCRIPTION =
  "Writes the weekly release notes from merged pull requests and the changelog";
const TITLE_ITEMS: ChoiceListItem[] = [
  { value: "kirby", label: "kirby", description: h(LONG_DESCRIPTION) },
  { value: "noel", label: "noel", description: h("Reviews") },
];

it('search="always": with a mouse, focus starts in the box', () => {
  expect(matchMedia("(pointer: fine)").matches).toBe(true);
  render(<Picker search="always" items={makeItems(NAMES.slice(0, 3))} />);
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
});

it("items that load late never take focus from a field people are in", async () => {
  expect(matchMedia("(pointer: fine)").matches).toBe(true);
  function Late() {
    const [items, setItems] = useState<readonly ChoiceListItem[]>([]);
    return (
      <>
        <input aria-label="Channel name" />
        <button type="button" onClick={() => setItems(makeItems(NAMES.slice(0, 3)))}>
          Load
        </button>
        <Picker search="always" items={items} />
      </>
    );
  }
  render(<Late />);
  const name = screen.getByRole("textbox", { name: "Channel name" });
  name.focus();
  screen.getByRole("button", { name: "Load" }).click();
  await waitFor(() => expect(screen.getByRole("searchbox")).toBeTruthy());
  expect(document.activeElement).toBe(name);
});

// Touch from here on (see useCoarsePointer).

const META_ITEMS: ChoiceListItem[] = [
  { value: "atlas", label: "atlas" },
  { value: "borealis", label: "borealis", description: h("16 GB free") },
  { value: "cassini", label: "cassini", meta: "16 GB free" },
  {
    value: "dione",
    label: "dione",
    description: h("Moves in one step"),
    meta: "Claude Max · 5h 72% left · this week 40% left · 120 GB free · 3 agents",
  },
];

it("a meta line is a description line's height and ink, never lighter, and cut with its text as its title", async () => {
  render(
    <div style={{ width: 240 }}>
      <ChoiceList
        aria-label="Target computer"
        searchLabel="Search computers"
        clearSearchLabel="Clear search"
        items={META_ITEMS}
        value={null}
        onValueChange={ignore}
      />
      <span data-testid="hint" className="text-foreground-hint">
        hint
      </span>
    </div>,
  );
  const height = (name: string) => row(name).getBoundingClientRect().height;
  const meta = (name: string) =>
    row(name).querySelector("[data-slot=choice-list-meta]") as HTMLElement;
  // Moving a line from description to meta doesn't move the rows.
  expect(height("cassini")).toBeGreaterThan(height("atlas"));
  expect(height("cassini")).toBeCloseTo(height("borealis"), 0);
  // People choose by it: the description's ink, not the hint tier's.
  const descriptionInk = getComputedStyle(
    row("borealis").querySelector("[data-slot=choice-list-description]") as HTMLElement,
  ).color;
  expect(getComputedStyle(meta("cassini")).color).toBe(descriptionInk);
  expect(getComputedStyle(meta("cassini")).color).not.toBe(
    getComputedStyle(screen.getByTestId("hint")).color,
  );
  expect(getComputedStyle(meta("cassini")).fontWeight).toBe("400");
  // Under the description, one line each.
  const description = row("dione").querySelector(
    "[data-slot=choice-list-description]",
  ) as HTMLElement;
  expect(meta("dione").getBoundingClientRect().top).toBeGreaterThanOrEqual(
    description.getBoundingClientRect().bottom - 0.5,
  );
  await waitFor(() => expect(meta("dione").title).toBe(META_ITEMS[3]!.meta));
  expect(meta("cassini").hasAttribute("title")).toBe(false);
});

// A 240px list leaves its rows' text about 184px: "Claude Code · Codex ·
// Kimi" and "4 agents · RAM 69%" fit it each, not side by side.
const GROUPED_ITEMS: ChoiceListItem[] = [
  { value: "plain", label: "plain", meta: "Claude Code · Codex · Kimi · 4 agents · RAM 69%" },
  { value: "fits", label: "fits", meta: { groups: [["CC"], ["3 agents", "RAM 6%"]] } },
  {
    value: "wraps",
    label: "wraps",
    meta: {
      groups: [
        ["Claude Code", "Codex", "Kimi"],
        ["4 agents", "RAM 69%"],
      ],
    },
  },
  {
    value: "long",
    label: "long",
    meta: {
      groups: [["4 agents", "RAM 69% used", "Disk 22% used", "Low disk: 1.8 GB free"]],
    },
  },
];

it("a meta line in groups moves a group whole to the next line, with no dot to start it", () => {
  render(
    <div style={{ width: 240 }}>
      <ChoiceList
        aria-label="Target computer"
        searchLabel="Search computers"
        clearSearchLabel="Clear search"
        items={GROUPED_ITEMS}
        value={null}
        onValueChange={ignore}
      />
    </div>,
  );
  const meta = (name: string) =>
    row(name).querySelector("[data-slot=choice-list-meta]") as HTMLElement;
  const lineHeight = meta("plain").getBoundingClientRect().height;
  const box = (el: Element) => el.getBoundingClientRect();
  const groups = (name: string) => [
    ...meta(name).querySelectorAll<HTMLElement>("[data-slot=choice-list-meta-group]"),
  ];
  const facts = (name: string) => [
    ...meta(name).querySelectorAll<HTMLElement>("[data-slot=choice-list-meta-fact]"),
  ];
  const dot = (group: HTMLElement) => group.firstElementChild as HTMLElement;
  // What a person sees of an element inside the line, which clips its start.
  const seen = (el: HTMLElement) => {
    const line = box(meta("plain"));
    const rect = box(el);
    return Math.min(rect.right, line.right) - Math.max(rect.left, line.left);
  };

  // A plain line is still one line, cut at its end.
  expect(meta("plain").scrollWidth).toBeGreaterThan(meta("plain").clientWidth);
  expect(getComputedStyle(meta("plain")).textOverflow).toBe("ellipsis");

  // Groups that fit share one line, a dot between them and none before the first.
  expect(box(meta("fits")).height).toBeCloseTo(lineHeight, 0);
  const [first, second] = groups("fits");
  expect(box(first!).top).toBeCloseTo(box(second!).top, 0);
  expect(seen(dot(first!))).toBeLessThanOrEqual(0.5);
  expect(seen(dot(second!))).toBeGreaterThan(2);

  // The next group doesn't fit: it moves whole to the next line, starting with
  // its first fact, not a dot, and the line takes two lines' height.
  expect(box(meta("wraps")).height).toBeCloseTo(lineHeight * 2, 0);
  const [runtimes, info] = groups("wraps");
  expect(box(info!).top).toBeGreaterThanOrEqual(box(runtimes!).bottom - 0.5);
  expect(seen(dot(info!))).toBeLessThanOrEqual(0.5);
  expect(box(facts("wraps")[3]!).left).toBeCloseTo(box(meta("wraps")).left, 0);

  // A group wider than the row breaks between facts, never inside one: each
  // fact stays one line, and none runs past the row's end.
  expect(box(meta("long")).height).toBeGreaterThanOrEqual(lineHeight * 2 - 0.5);
  for (const name of ["fits", "wraps", "long"]) {
    for (const fact of facts(name)) {
      // One rect per text run, all on one line.
      const runs = [...fact.getClientRects()].map((rect) => Math.round(rect.top));
      expect(new Set(runs).size, fact.textContent ?? "").toBe(1);
      expect(box(fact).right).toBeLessThanOrEqual(box(meta(name)).right + 0.5);
    }
  }
  const tops = facts("long").map((fact) => Math.round(box(fact).top));
  expect(new Set(tops).size).toBeGreaterThan(1);
  // A broken group's next line starts with a fact; the dot ends the line before.
  const wrapped = facts("long").find((fact) => Math.round(box(fact).top) !== tops[0])!;
  expect(box(wrapped).left).toBeCloseTo(box(meta("long")).left, 0);
  expect(wrapped.textContent?.startsWith("·")).toBe(false);
  // No title: nothing is cut.
  expect(meta("wraps").hasAttribute("title")).toBe(false);
});

// A row that can't be chosen usually says why in its lines ("Connected to
// another channel"), so they drop only to the hint tier, which still reads.
const DISABLED_ITEMS: ChoiceListItem[] = [
  { value: "live", label: "live", meta: "Not connected" },
  {
    value: "taken",
    label: "taken",
    description: h("Moves in one step"),
    meta: "Connected to another channel",
    disabled: true,
  },
];

for (const listDisabled of [false, true]) {
  it(`a disabled row's lines take the hint ink, its name the disabled ink${listDisabled ? " (the whole list disabled)" : ""}`, () => {
    render(
      <div>
        <ChoiceList
          aria-label="Channel"
          searchLabel="Search channels"
          clearSearchLabel="Clear search"
          items={DISABLED_ITEMS}
          value={null}
          onValueChange={ignore}
          disabled={listDisabled}
        />
        <span data-testid="hint" className="text-foreground-hint">
          hint
        </span>
        <span data-testid="disabled" className="text-foreground-disabled">
          disabled
        </span>
      </div>,
    );
    const ink = (el: Element | null) => getComputedStyle(el as HTMLElement).color;
    const hint = ink(screen.getByTestId("hint"));
    const disabled = ink(screen.getByTestId("disabled"));
    expect(hint).not.toBe(disabled);
    const taken = row("taken");
    expect(ink(taken.querySelector("[data-slot=choice-list-label]"))).toBe(disabled);
    expect(ink(taken.querySelector("[data-slot=choice-list-description]"))).toBe(hint);
    expect(ink(taken.querySelector("[data-slot=choice-list-meta]"))).toBe(hint);
  });
}

it("on a touch screen a one-line row is 44px and its action keeps a 44px target", async () => {
  await useCoarsePointer();
  expect(matchMedia("(pointer: coarse)").matches).toBe(true);
  render(<Picker items={makeItems(NAMES.slice(0, 3))} />);
  expect(row("atlas").getBoundingClientRect().height).toBeCloseTo(44, 0);
  const button = screen.getByRole("button", { name: "Details for atlas" });
  const box = button.getBoundingClientRect();
  const x = (box.left + box.right) / 2;
  const y = (box.top + box.bottom) / 2;
  for (const dy of [-21, 21]) {
    expect(button.contains(document.elementFromPoint(x, y + dy))).toBe(true);
  }
  for (const dx of [-21, 21]) {
    expect(button.contains(document.elementFromPoint(x + dx, y))).toBe(true);
  }
});

it('search="always": on a touch screen, focus stays out of the box', async () => {
  await useCoarsePointer();
  expect(matchMedia("(pointer: fine)").matches).toBe(false);
  render(<Picker search="always" items={makeItems(NAMES.slice(0, 3))} />);
  expect(screen.getByRole("searchbox")).toBeTruthy();
  expect(document.activeElement).not.toBe(screen.getByRole("searchbox"));
});
