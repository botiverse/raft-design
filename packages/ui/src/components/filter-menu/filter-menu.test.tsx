/**
 * @vitest-environment jsdom
 */
/* oxlint-disable react-perf/jsx-no-new-function-as-prop, react-perf/jsx-no-new-array-as-prop, react-perf/jsx-no-new-object-as-prop --
   each scene renders once, written inline as a caller would. */
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { FilterMenu, FilterMenuButton, FilterMenuChips } from "./filter-menu";
import type { FilterField, FilterMenuMessages, FilterMenuValue } from "./filter-menu";
import { PHONE_MEDIA_QUERY } from "../../lib/phone-media";

// FilterMenu (filter-menu.md): one Filter button that opens the fields, then a
// field's values beside it; a search across every field's values at the first
// level; the applied filters as chips under the toolbar, each opening its
// values, each with a × and Clear all at the row's end; one field skips the
// first level; on a phone a bottom sheet. Layout is in the browser tests.

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const list = new Intl.ListFormat("en", { type: "unit" });
const MESSAGES: FilterMenuMessages = {
  button: "Filter",
  buttonApplied: (count) => `Filter, ${count} applied`,
  search: { label: "Search filters", placeholder: "Filter…" },
  noMatch: (query) => `No filter matches “${query}”`,
  match: (field, option) => `${field}: ${option}`,
  chosen: (count) => (count > 0 ? `${count} chosen, opens values` : "opens values"),
  chip: (field, options) => `${field}: ${list.format(options)}`,
  removeChip: (field) => `Clear ${field}`,
  clearAll: "Clear all",
  chips: "Applied filters",
  back: "Back",
  done: "Done",
};

const STATUS: FilterField = {
  key: "status",
  label: "Status",
  options: [
    { value: "todo", label: "Todo" },
    { value: "in-progress", label: "In progress" },
    { value: "done", label: "Done" },
  ],
};
const ASSIGNEE: FilterField = {
  key: "assignee",
  label: "Assignee",
  options: [
    { value: "me", label: "Assigned to me" },
    { value: "kirby", label: "Kirby", searchText: "Kirby kirby-bot" },
    { value: "jose", label: "José" },
  ],
  search: { label: "Search people", placeholder: "Search", emptyLabel: "No one found" },
};
const CHANNEL: FilterField = {
  key: "channel",
  label: "Channel",
  options: [
    { value: "design", label: "#design" },
    { value: "launch", label: "#launch-week" },
  ],
};
const FIELDS = [CHANNEL, STATUS, ASSIGNEE];

function Harness({
  fields = FIELDS,
  initial = {},
  onChange,
}: {
  fields?: FilterField[];
  initial?: FilterMenuValue;
  onChange?: (value: FilterMenuValue) => void;
}) {
  const [value, setValue] = useState<FilterMenuValue>(initial);
  return (
    <FilterMenu
      fields={fields}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      messages={MESSAGES}
    >
      <FilterMenuButton data-testid="button" />
      <FilterMenuChips data-testid="chips" />
    </FilterMenu>
  );
}

const button = () => screen.getByTestId("button");

async function openMenu() {
  fireEvent.click(button());
  return await screen.findByRole("combobox", { name: "Search filters" });
}

describe("FilterMenuButton", () => {
  it("always says Filter; its name adds how many filters apply", () => {
    render(<Harness />);
    expect(button().textContent).toBe("Filter");
    expect(button().getAttribute("aria-label")).toBeNull();
    cleanup();
    render(<Harness initial={{ status: ["done"], assignee: ["kirby", "jose"], channel: [] }} />);
    expect(screen.getByRole("button", { name: "Filter, 2 applied" })).toBe(button());
    // It never fills: the chips carry the applied look.
    expect(button().hasAttribute("data-has-value")).toBe(false);
  });

  it("opens the fields under a search, each with how many values it has chosen", async () => {
    render(<Harness initial={{ assignee: ["kirby", "jose"] }} />);
    const search = await openMenu();
    expect(document.activeElement).toBe(search);
    const fields = screen.getByRole("listbox", { name: "Filter" });
    const rows = within(fields).getAllByRole("option");
    expect(rows.map((row) => row.textContent)).toEqual([
      "Channelopens values",
      "Statusopens values",
      "Assignee22 chosen, opens values",
    ]);
    // An option can't carry aria-haspopup (ARIA): the count, and that the row
    // opens its values, are said in words.
    expect(rows[2]?.hasAttribute("aria-haspopup")).toBe(false);
  });

  it("finds values across every field from the first level, and toggles them in place", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const search = await openMenu();
    fireEvent.change(search, { target: { value: "done" } });
    const found = within(screen.getByRole("listbox", { name: "Filter" })).getAllByRole("option");
    expect(found.map((row) => row.textContent)).toEqual(["Status: Done"]);
    expect(search.getAttribute("aria-activedescendant")).toBe(found[0]?.id);
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith({ status: ["done"] });
    expect(found[0]?.getAttribute("aria-selected")).toBe("true");
    // The menu stays open, so a second value can follow.
    expect(screen.getByRole("combobox", { name: "Search filters" })).toBe(search);
  });

  it("names its rows by position, so a value with a space still has a valid id", async () => {
    const team: FilterField = {
      key: "team",
      label: "Team",
      options: [{ value: "design ops", label: "Design ops" }],
    };
    render(<Harness fields={[team, STATUS]} />);
    const search = await openMenu();
    fireEvent.change(search, { target: { value: "design" } });
    const id = search.getAttribute("aria-activedescendant")!;
    expect(id).not.toMatch(/\s/);
    expect(document.getElementById(id)?.textContent).toBe("Team: Design ops");
  });

  it("ignores the Enter that commits an IME composition", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const search = await openMenu();
    fireEvent.change(search, { target: { value: "done" } });
    // Safari: isComposing false, keyCode 229.
    fireEvent.keyDown(search, { key: "Enter", keyCode: 229 });
    fireEvent.keyDown(search, { key: "Enter", isComposing: true });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("matches a field's name, a value's search text and ignores accents", async () => {
    render(<Harness />);
    const search = await openMenu();
    const shown = () =>
      within(screen.getByRole("listbox", { name: "Filter" }))
        .queryAllByRole("option")
        .map((row) => row.textContent);
    fireEvent.change(search, { target: { value: "status" } });
    expect(shown()).toEqual(["Status: Todo", "Status: In progress", "Status: Done"]);
    fireEvent.change(search, { target: { value: "kirby-bot" } });
    expect(shown()).toEqual(["Assignee: Kirby"]);
    fireEvent.change(search, { target: { value: "jose" } });
    expect(shown()).toEqual(["Assignee: José"]);
    fireEvent.change(search, { target: { value: "zzz" } });
    expect(shown()).toEqual([]);
    expect(screen.getByText("No filter matches “zzz”")).toBeTruthy();
  });

  it("opens a field's values with → or Enter and goes back a level with Esc or ←", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const search = await openMenu();
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "ArrowRight" });
    const values = await screen.findByRole("listbox", { name: "Status" });
    await waitFor(() => expect(document.activeElement).toBe(values));
    expect(values.getAttribute("aria-multiselectable")).toBe("true");
    fireEvent.keyDown(values, { key: "ArrowDown" });
    fireEvent.keyDown(values, { key: " " });
    expect(onChange).toHaveBeenLastCalledWith({ status: ["in-progress"] });
    fireEvent.keyDown(values, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "Status" })).toBeNull());
    expect(document.activeElement).toBe(search);
    // Esc took one level back: the fields are still open, Status highlighted.
    const status = within(screen.getByRole("listbox", { name: "Filter" })).getAllByRole(
      "option",
    )[1];
    expect(search.getAttribute("aria-activedescendant")).toBe(status?.id);
    fireEvent.keyDown(search, { key: "Enter" });
    const again = await screen.findByRole("listbox", { name: "Status" });
    await waitFor(() => expect(document.activeElement).toBe(again));
    fireEvent.keyDown(again, { key: "ArrowLeft" });
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "Status" })).toBeNull());
    expect(document.activeElement).toBe(search);
  });

  it("marks found values multiselectable only while one of them is of a field of several", async () => {
    render(<Harness fields={[CHANNEL, { ...STATUS, single: true }]} />);
    const search = await openMenu();
    const fields = () => screen.getByRole("listbox", { name: "Filter" });
    fireEvent.change(search, { target: { value: "done" } });
    expect(within(fields()).getAllByRole("option")).toHaveLength(1);
    expect(fields().hasAttribute("aria-multiselectable")).toBe(false);
    fireEvent.change(search, { target: { value: "e" } });
    expect(fields().getAttribute("aria-multiselectable")).toBe("true");
  });

  it("moves the focus into values a resting pointer opened, on Enter or →", async () => {
    render(<Harness />);
    const search = await openMenu();
    const field = (name: string) =>
      within(screen.getByRole("listbox", { name: "Filter" })).getByRole("option", {
        name: new RegExp(`^${name}`),
      });
    fireEvent.pointerMove(field("Status"), { pointerType: "mouse" });
    const values = await screen.findByRole("listbox", { name: "Status" });
    // Hovering leaves the focus in the first level's search.
    expect(document.activeElement).toBe(search);
    fireEvent.keyDown(search, { key: "Enter" });
    await waitFor(() => expect(document.activeElement).toBe(values));
    fireEvent.keyDown(values, { key: "ArrowLeft" });
    await waitFor(() => expect(document.activeElement).toBe(search));
    // Open by the pointer again, then → on it, then ↓ to another field and Enter.
    fireEvent.pointerMove(field("Channel"), { pointerType: "mouse" });
    const channel = await screen.findByRole("listbox", { name: "Channel" });
    expect(document.activeElement).toBe(search);
    fireEvent.keyDown(search, { key: "ArrowRight" });
    await waitFor(() => expect(document.activeElement).toBe(channel));
    fireEvent.keyDown(channel, { key: "ArrowLeft" });
    await waitFor(() => expect(document.activeElement).toBe(search));
    fireEvent.pointerMove(field("Status"), { pointerType: "mouse" });
    await screen.findByRole("listbox", { name: "Status" });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });
    const people = await screen.findByRole("combobox", { name: "Search people" });
    await waitFor(() => expect(document.activeElement).toBe(people));
  });

  it("keeps the focus in the menu when a resting pointer swaps the values it is in", async () => {
    render(<Harness />);
    const search = await openMenu();
    const fields = screen.getByRole("listbox", { name: "Filter" });
    const [channel, status, assignee] = within(fields).getAllByRole("option");
    fireEvent.click(status!);
    const values = await screen.findByRole("listbox", { name: "Status" });
    await waitFor(() => expect(document.activeElement).toBe(values));
    fireEvent.pointerMove(assignee!, { pointerType: "mouse" });
    await screen.findByRole("listbox", { name: "Assignee" });
    expect(screen.queryByRole("listbox", { name: "Status" })).toBeNull();
    // Back in the first level's search, as ← would take it, never on the page.
    expect(document.activeElement).toBe(search);
    expect(search.getAttribute("aria-activedescendant")).toBe(assignee!.id);
    // The keys still work: ↑ moves the highlight, Enter opens, ← comes back.
    fireEvent.keyDown(search, { key: "ArrowUp" });
    expect(search.getAttribute("aria-activedescendant")).toBe(status!.id);
    fireEvent.keyDown(search, { key: "ArrowUp" });
    expect(search.getAttribute("aria-activedescendant")).toBe(channel!.id);
    fireEvent.keyDown(search, { key: "Enter" });
    const channelValues = await screen.findByRole("listbox", { name: "Channel" });
    await waitFor(() => expect(document.activeElement).toBe(channelValues));
    fireEvent.keyDown(channelValues, { key: "ArrowLeft" });
    await waitFor(() => expect(document.activeElement).toBe(search));
  });

  it("builds each change on the last one sent, while the caller still renders the old value", async () => {
    // A caller that applies the value in a transition or through the URL
    // renders the old one meanwhile.
    const onChange = vi.fn();
    render(
      <FilterMenu fields={[STATUS]} value={{}} onValueChange={onChange} messages={MESSAGES}>
        <FilterMenuButton data-testid="button" />
      </FilterMenu>,
    );
    fireEvent.click(button());
    const values = await screen.findByRole("listbox", { name: "Status" });
    fireEvent.click(within(values).getByRole("option", { name: "Todo" }));
    fireEvent.click(within(values).getByRole("option", { name: "Done" }));
    expect(onChange).toHaveBeenLastCalledWith({ status: ["todo", "done"] });
  });

  it("puts the focus in a field's own search when it has one", async () => {
    render(<Harness />);
    const search = await openMenu();
    fireEvent.keyDown(search, { key: "ArrowUp" });
    fireEvent.keyDown(search, { key: "Enter" });
    const own = await screen.findByRole("combobox", { name: "Search people" });
    await waitFor(() => expect(document.activeElement).toBe(own));
    fireEvent.change(own, { target: { value: "nobody" } });
    expect(screen.getByText("No one found")).toBeTruthy();
  });

  it("with one field, opens its values straight away", async () => {
    const onChange = vi.fn();
    render(<Harness fields={[STATUS]} onChange={onChange} />);
    fireEvent.click(button());
    const values = await screen.findByRole("listbox", { name: "Status" });
    expect(screen.queryByRole("combobox", { name: "Search filters" })).toBeNull();
    fireEvent.click(within(values).getByRole("option", { name: "Done" }));
    expect(onChange).toHaveBeenLastCalledWith({ status: ["done"] });
  });

  it("a field of one value replaces it", async () => {
    const onChange = vi.fn();
    render(<Harness fields={[{ ...STATUS, single: true }]} onChange={onChange} />);
    fireEvent.click(button());
    const values = await screen.findByRole("listbox", { name: "Status" });
    expect(values.getAttribute("aria-multiselectable")).toBeNull();
    fireEvent.click(within(values).getByRole("option", { name: "Todo" }));
    fireEvent.click(within(values).getByRole("option", { name: "Done" }));
    expect(onChange).toHaveBeenLastCalledWith({ status: ["done"] });
  });
});

describe("FilterMenuChips", () => {
  it("renders nothing while no filter applies", () => {
    render(<Harness initial={{ status: [] }} />);
    expect(screen.queryByTestId("chips")).toBeNull();
  });

  it("shows one chip per applied field, in the fields' order, its values in theirs", () => {
    render(
      <Harness
        initial={{
          assignee: ["jose", "kirby"],
          status: ["done", "in-progress"],
          channel: ["launch"],
        }}
      />,
    );
    const row = screen.getByRole("group", { name: "Applied filters" });
    const chips = row.querySelectorAll('[data-slot="filter-menu-chip"]');
    expect([...chips].map((chip) => chip.getAttribute("title"))).toEqual([
      "Channel: #launch-week",
      "Status: In progress, Done",
      "Assignee: Kirby, José",
    ]);
    expect(within(row).getByRole("button", { name: "Status: In progress, Done" })).toBeTruthy();
    expect(within(row).getByRole("button", { name: "Clear Status" })).toBeTruthy();
    expect(within(row).getByRole("button", { name: "Clear all" })).toBeTruthy();
  });

  it("opens a chip's values to change them", async () => {
    const onChange = vi.fn();
    render(<Harness initial={{ status: ["done"] }} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Status: Done" }));
    const values = await screen.findByRole("listbox", { name: "Status" });
    await waitFor(() => expect(document.activeElement).toBe(values));
    fireEvent.click(within(values).getByRole("option", { name: "Todo" }));
    expect(onChange).toHaveBeenLastCalledWith({ status: ["done", "todo"] });
    expect(screen.getByRole("button", { name: "Status: Todo, Done" })).toBeTruthy();
  });

  it("keeps a chip's list open while its last value is unticked, then hands the focus on", async () => {
    render(<Harness initial={{ status: ["done"], assignee: ["kirby"] }} />);
    fireEvent.click(screen.getByRole("button", { name: "Status: Done" }));
    const values = await screen.findByRole("listbox", { name: "Status" });
    await waitFor(() => expect(document.activeElement).toBe(values));
    fireEvent.click(within(values).getByRole("option", { name: "Done" }));
    // The list stays under the pointer, and the chip says only its field.
    expect(screen.getByRole("listbox", { name: "Status" })).toBe(values);
    expect(screen.getByRole("button", { name: "Status" })).toBeTruthy();
    fireEvent.keyDown(values, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "Status" })).toBeNull());
    expect(screen.queryByRole("button", { name: "Status" })).toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Assignee: Kirby" })),
    );
  });

  it("× clears its field and hands the focus to the next chip, then the one before, then the button", async () => {
    const onChange = vi.fn();
    render(
      <Harness
        initial={{ channel: ["design"], status: ["done"], assignee: ["kirby"] }}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear Status" }));
    expect(onChange).toHaveBeenLastCalledWith({
      channel: ["design"],
      status: [],
      assignee: ["kirby"],
    });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Assignee: Kirby" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear Assignee" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Channel: #design" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear Channel" }));
    expect(screen.queryByTestId("chips")).toBeNull();
    expect(document.activeElement).toBe(button());
  });

  it("leaves the focus alone when the caller keeps a chip its × asked to clear", () => {
    const scene = (value: FilterMenuValue) => (
      <FilterMenu fields={FIELDS} value={value} onValueChange={() => {}} messages={MESSAGES}>
        <FilterMenuButton data-testid="button" />
        <FilterMenuChips data-testid="chips" />
      </FilterMenu>
    );
    const { rerender } = render(scene({ status: ["done"], assignee: ["kirby"] }));
    fireEvent.click(screen.getByRole("button", { name: "Clear Status" }));
    expect(screen.getByRole("button", { name: "Status: Done" })).toBeTruthy();
    button().focus();
    // Later the chips change for another reason: the × of before takes nothing.
    rerender(scene({ status: ["done"], assignee: ["kirby"], channel: ["design"] }));
    expect(document.activeElement).toBe(button());
  });

  it("Clear all clears every field and hands the focus to the Filter button", () => {
    const onChange = vi.fn();
    render(<Harness initial={{ status: ["done"], assignee: ["kirby"] }} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onChange).toHaveBeenLastCalledWith({});
    expect(screen.queryByTestId("chips")).toBeNull();
    expect(document.activeElement).toBe(button());
  });
});

describe("FilterMenu on a phone", () => {
  function phone() {
    vi.stubGlobal(
      "matchMedia",
      (query: string) =>
        ({
          matches: query === PHONE_MEDIA_QUERY,
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList,
    );
  }

  it("opens a bottom sheet of the fields; a field pushes its values, with Back", async () => {
    phone();
    const onChange = vi.fn();
    render(<Harness initial={{ status: ["done"] }} onChange={onChange} />);
    fireEvent.click(button());
    const sheet = await screen.findByRole("dialog");
    // The title takes the focus: a screen reader enters the sheet, and no
    // search field brings the keyboard up.
    const title = within(sheet).getByRole("heading", { name: "Filter" });
    await waitFor(() => expect(document.activeElement).toBe(title));
    const status = within(sheet).getByRole("button", { name: /Status/ });
    expect(status.textContent).toContain("Done");
    fireEvent.click(status);
    const values = await within(sheet).findByRole("listbox", { name: "Status" });
    // The page's Back takes the focus, not the list.
    expect(document.activeElement).toBe(within(sheet).getByRole("button", { name: "Back" }));
    fireEvent.click(within(values).getByRole("option", { name: "Todo" }));
    expect(onChange).toHaveBeenLastCalledWith({ status: ["done", "todo"] });
    fireEvent.click(within(sheet).getByRole("button", { name: "Back" }));
    expect(within(sheet).getByRole("heading", { name: "Filter" })).toBeTruthy();
    // Back to the field that was opened.
    expect(document.activeElement).toBe(within(sheet).getByRole("button", { name: /Status/ }));
    fireEvent.click(within(sheet).getByRole("button", { name: "Clear all" }));
    expect(onChange).toHaveBeenLastCalledWith({});
    expect(document.activeElement).toBe(within(sheet).getByRole("heading", { name: "Filter" }));
    fireEvent.click(within(sheet).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("a chip opens its field's page alone, without Back", async () => {
    phone();
    render(<Harness initial={{ status: ["done"] }} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Status: Done" }));
    });
    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByRole("heading", { name: "Status" })).toBeTruthy();
    expect(within(sheet).queryByRole("button", { name: "Back" })).toBeNull();
    expect(within(sheet).getByRole("listbox", { name: "Status" })).toBeTruthy();
  });

  it("hands the focus to the Filter button when the chip that opened it has gone", async () => {
    phone();
    render(<Harness initial={{ status: ["done"] }} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Status: Done" }));
    });
    const sheet = await screen.findByRole("dialog");
    fireEvent.click(within(sheet).getByRole("option", { name: "Done" }));
    expect(screen.queryByTestId("chips")).toBeNull();
    fireEvent.click(within(sheet).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(button()));
  });
});
