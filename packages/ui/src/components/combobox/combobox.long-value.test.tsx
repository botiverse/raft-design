/** @vitest-environment jsdom */
import type { ReactNode } from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { Combobox, ComboboxControl, ComboboxInput } from "./combobox";

// The input's whole value is its title only while it is cut off and the input
// isn't focused (forms.md, "Long values in fields"). jsdom has no layout, so
// the widths are set by hand; the browser test measures real ones.

afterEach(cleanup);

const LONG = "Default (DeepSeek V4 Flash Reasoning, extended context preview (2026-11))";

function setWidths(input: HTMLElement, scrollWidth: number, clientWidth: number) {
  Object.defineProperty(input, "scrollWidth", { configurable: true, get: () => scrollWidth });
  Object.defineProperty(input, "clientWidth", { configurable: true, get: () => clientWidth });
}

// Made once, so a new value renders the input only through the Combobox's
// context: a value set from outside fires no event.
const STABLE_INPUT = <ComboboxInput aria-label="Model" />;

function Field({ inputValue, input = STABLE_INPUT }: { inputValue: string; input?: ReactNode }) {
  return (
    <Combobox inputValue={inputValue}>
      <ComboboxControl>{input}</ComboboxControl>
    </Combobox>
  );
}

test("a cut-off value is the input's title until the input is focused", async () => {
  const { rerender } = render(<Field inputValue={LONG} />);
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Model" });
  setWidths(input, 600, 300);
  await waitFor(() => expect(input.getAttribute("title")).toBe(LONG));

  act(() => input.focus());
  await waitFor(() => expect(input.hasAttribute("title")).toBe(false));

  act(() => input.blur());
  await waitFor(() => expect(input.getAttribute("title")).toBe(LONG));

  setWidths(input, 300, 300);
  rerender(<Field inputValue="DeepSeek V4" />);
  await waitFor(() => expect(input.hasAttribute("title")).toBe(false));
});

test("a title the caller passes is kept", async () => {
  render(<Field inputValue={LONG} input={<ComboboxInput aria-label="Model" title="Model" />} />);
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Model" });
  setWidths(input, 600, 300);
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(input.getAttribute("title")).toBe("Model");
});
