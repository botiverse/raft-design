import "./tag-filter.test.css";
import { afterAll, afterEach, beforeAll, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { useState } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { ComboboxTagFilter } from "./tag-filter";

// Opened by a tap, a TagFilter with a search doesn't focus it, so the phone's
// keyboard doesn't come up over the list (tag-filter.md, Behavior). Touch is
// emulated through CDP for the whole file.

const it = test.skipIf(typeof window === "undefined");

async function setCoarsePointer(enabled: boolean) {
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Emulation.setEmulatedMedia", {
    features: [{ name: "pointer", value: enabled ? "coarse" : "" }],
  });
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled, maxTouchPoints: 1 });
}

beforeAll(async () => {
  if (typeof window === "undefined") return;
  await setCoarsePointer(true);
});

afterEach(cleanup);

afterAll(async () => {
  if (typeof window === "undefined") return;
  await setCoarsePointer(false);
});

const PEOPLE = ["Kirby", "Tenny", "Lagoon"] as const;
const SEARCH = { label: "Search people", placeholder: "Search" };
const same = (v: string) => v;
const label = (labels: readonly string[]) => `Assignee: ${labels.join(", ")}`;
const remove = (l: string) => `Remove ${l}`;

function SearchFilter() {
  const [value, setValue] = useState<string[]>(["Kirby"]);
  return (
    <ComboboxTagFilter
      name="Assignee"
      items={PEOPLE}
      value={value}
      onValueChange={setValue}
      labelOf={same}
      valueLabel={label}
      clearFilterLabel="Clear Assignee"
      clearLabel="Clear"
      removeLabel={remove}
      search={SEARCH}
      testId="filter"
    />
  );
}

it("opened by a tap, leaves the search unfocused", async () => {
  const { cdp } = await import("vite-plus/test/browser/context");
  render(
    <ThemeProvider>
      <SearchFilter />
    </ThemeProvider>,
  );
  const box = screen.getByTestId("filter-trigger").getBoundingClientRect();
  const point = { x: box.left + 12, y: box.top + box.height / 2 };
  await cdp().send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await cdp().send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  const search = await screen.findByRole("combobox", { name: "Search people" });
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(document.activeElement).not.toBe(search);
});
