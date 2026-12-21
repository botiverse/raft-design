import "../fit-toolbar/fit-toolbar.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { ArrowDownUp, CircleDot, User } from "lucide-react";
import { useState } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { FitToolbar, FitToolbarGroup } from "../fit-toolbar/fit-toolbar";
import { FitToolbarButton } from "../fit-toolbar/fit-toolbar-controls";
import { ComboboxTagFilter } from "./tag-filter";

// TagFilter in a FitToolbar is one or two toolbar items (tag-filter.md, In a
// FitToolbar): its trigger and, applied, its clear ×. The toolbar stays one
// Tab stop, and the arrow keys go trigger, clear ×, next item; a tag's × is
// for a pointer and never a stop. After the clear ×, focus is on the trigger
// and the toolbar still has one stop. In a scrolling group, an item the arrow
// keys reach under the fade comes into view. Real focus and layout only.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const PEOPLE = ["Kirby", "Tenny"] as const;
const STATUSES = ["Todo", "Done"] as const;
const NONE: string[] = [];
const BOTH = [...PEOPLE];
const same = (v: string) => v;
const removeLabel = (label: string) => `Remove ${label}`;
const assigneeLabel = (labels: readonly string[]) => `Assignee: ${labels.join(", ")}`;
const statusLabel = (labels: readonly string[]) => `Status: ${labels.join(", ")}`;
const noop = () => {};

function Filters({ assignee, scroll = false }: { assignee: string[]; scroll?: boolean }) {
  const [people, setPeople] = useState(assignee);
  const [status, setStatus] = useState<string[]>(NONE);
  return (
    <ThemeProvider mode="light">
      <button type="button">before</button>
      <div style={{ width: scroll ? 200 : 900 }} data-testid="region">
        <FitToolbar aria-label="Tasks" className="gap-2">
          <FitToolbarGroup
            className="gap-2"
            overflow={scroll ? "scroll" : undefined}
            firstLine
            data-testid="filters"
          >
            <ComboboxTagFilter
              name="Assignee"
              icon={<User aria-hidden data-icon="inline-start" />}
              items={PEOPLE}
              value={people}
              onValueChange={setPeople}
              labelOf={same}
              valueLabel={assigneeLabel}
              clearFilterLabel="Clear Assignee"
              clearLabel="Clear"
              removeLabel={removeLabel}
            />
            <ComboboxTagFilter
              name="Status"
              icon={<CircleDot aria-hidden data-icon="inline-start" />}
              items={STATUSES}
              value={status}
              onValueChange={setStatus}
              labelOf={same}
              valueLabel={statusLabel}
              clearFilterLabel="Clear Status"
              clearLabel="Clear"
              removeLabel={removeLabel}
            />
          </FitToolbarGroup>
          <FitToolbarGroup className="gap-2" firstLine>
            <FitToolbarButton icon={<ArrowDownUp />} onClick={noop}>
              Sort
            </FitToolbarButton>
          </FitToolbarGroup>
        </FitToolbar>
      </div>
      <button type="button">after</button>
    </ThemeProvider>
  );
}

const active = () => document.activeElement as HTMLElement;
const nameOf = (el: HTMLElement) => el.getAttribute("aria-label") ?? el.textContent?.trim();

async function walk(keys: string, count: number) {
  const { userEvent } = await import("vite-plus/test/browser/context");
  const names: (string | undefined)[] = [nameOf(active())];
  for (let index = 0; index < count; index += 1) {
    await userEvent.keyboard(keys);
    names.push(nameOf(active()));
  }
  return names;
}

const APPLIED_ORDER = ["Assignee: Kirby, Tenny", "Clear Assignee", "Status", "Sort"];

it("is one Tab stop, the arrow keys going trigger, clear ×, the next trigger, the button", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<Filters assignee={BOTH} />);
  screen.getByRole("button", { name: "before" }).focus();
  await userEvent.keyboard("{Tab}");
  expect(nameOf(active())).toBe("Assignee: Kirby, Tenny");
  expect(await walk("{ArrowRight}", 3)).toEqual(APPLIED_ORDER);
  expect(await walk("{ArrowLeft}", 3)).toEqual([...APPLIED_ORDER].reverse());
  // The tags' × never take a stop.
  for (const remove of screen.getAllByRole("button", { name: /^Remove / })) {
    expect(remove.tabIndex).toBe(-1);
  }
  await userEvent.keyboard("{Tab}");
  expect(active()).toBe(screen.getByRole("button", { name: "after" }));
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(screen.getByRole("toolbar").contains(active())).toBe(true);
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(active()).toBe(screen.getByRole("button", { name: "before" }));
});

it("unset, is its trigger alone: one Tab stop, trigger, trigger, button", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<Filters assignee={NONE} />);
  screen.getByRole("button", { name: "before" }).focus();
  await userEvent.keyboard("{Tab}");
  expect(nameOf(active())).toBe("Assignee");
  expect(await walk("{ArrowRight}", 2)).toEqual(["Assignee", "Status", "Sort"]);
  expect(await walk("{ArrowLeft}", 2)).toEqual(["Sort", "Status", "Assignee"]);
  await userEvent.keyboard("{Tab}");
  expect(active()).toBe(screen.getByRole("button", { name: "after" }));
});

it("after its clear ×, focus is on the trigger and the toolbar is still one Tab stop", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<Filters assignee={BOTH} />);
  screen.getByRole("button", { name: "before" }).focus();
  await userEvent.keyboard("{Tab}{ArrowRight}");
  expect(nameOf(active())).toBe("Clear Assignee");
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(screen.queryByRole("button", { name: "Clear Assignee" })).toBeNull());
  expect(active()).toBe(screen.getByRole("combobox", { name: "Assignee" }));
  const toolbar = screen.getByRole("toolbar");
  const stops = [...toolbar.querySelectorAll<HTMLElement>("button, [role=combobox]")].filter(
    (el) => el.tabIndex >= 0,
  );
  expect(stops).toEqual([active()]);
  expect(await walk("{ArrowRight}", 2)).toEqual(["Assignee", "Status", "Sort"]);
  await userEvent.keyboard("{Tab}");
  expect(active()).toBe(screen.getByRole("button", { name: "after" }));
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(nameOf(active())).toBe("Sort");
});

it("brings an item the arrow keys reach under a scrolling group's fade into view", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<Filters assignee={BOTH} scroll />);
  const scroller = screen.getByTestId("filters").querySelector<HTMLElement>("[data-fit-scroller]")!;
  await waitFor(() => expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth));
  scroller.scrollLeft = 0;
  const status = screen.getByRole("combobox", { name: "Status" });
  const clear = screen.getByRole("button", { name: "Clear Assignee" });
  const inView = (el: HTMLElement) => {
    const s = scroller.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return r.left >= s.left - 0.5 && r.right <= s.right + 0.5;
  };
  expect(inView(status)).toBe(false);
  screen.getByRole("button", { name: "before" }).focus();
  await userEvent.keyboard("{Tab}");
  await userEvent.keyboard("{ArrowRight}");
  expect(active()).toBe(clear);
  await waitFor(() => expect(inView(clear)).toBe(true));
  await userEvent.keyboard("{ArrowRight}");
  expect(active()).toBe(status);
  await waitFor(() => expect(inView(status)).toBe(true));
});
