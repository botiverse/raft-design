import "../select/select.test.css";
import { useState } from "react";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { Combobox, ComboboxControl, ComboboxInput } from "./combobox";

// A value too long for the input ends in an ellipsis while the input isn't
// focused, with its whole text as the title, as a Select's value does
// (forms.md, "Long values in fields"). The input clipped it with neither.
// While people type it scrolls, with no title.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const LONG = "Default (DeepSeek V4 Flash Reasoning, extended context preview (2026-11))";
const WIDTH = { width: 300 };

function Field({ inputValue }: { inputValue: string }) {
  return (
    <ThemeProvider mode="light">
      <Combobox inputValue={inputValue}>
        <ComboboxControl style={WIDTH}>
          <ComboboxInput aria-label="Model" />
        </ComboboxControl>
      </Combobox>
      <button type="button">Next</button>
    </ThemeProvider>
  );
}

it("a value that doesn't fit ends in an ellipsis, with its whole text as the title, until the input is focused", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<Field inputValue={LONG} />);
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Model" });
  expect(input.value).toBe(LONG);
  expect(input.scrollWidth).toBeGreaterThan(input.clientWidth);
  expect(getComputedStyle(input).textOverflow).toBe("ellipsis");
  await expect.poll(() => input.getAttribute("title")).toBe(LONG);

  await userEvent.click(input);
  expect(getComputedStyle(input).textOverflow).toBe("clip");
  await expect.poll(() => input.hasAttribute("title")).toBe(false);
  await userEvent.keyboard("{End}");
  expect(input.scrollLeft).toBeGreaterThan(0);

  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  // Blurred, the input scrolls back to its start, so the ellipsis is at the end.
  expect(input.scrollLeft).toBe(0);
  expect(getComputedStyle(input).textOverflow).toBe("ellipsis");
  await expect.poll(() => input.getAttribute("title")).toBe(LONG);
});

// The input is an element made once, so only the Combobox renders when the
// value changes: a value set from outside fires no input event.
const STABLE_INPUT = <ComboboxInput aria-label="Model" />;

function OutsideValue() {
  const [value, setValue] = useState("DeepSeek V4");
  return (
    <ThemeProvider mode="light">
      <Combobox inputValue={value}>
        <ComboboxControl style={WIDTH}>{STABLE_INPUT}</ComboboxControl>
      </Combobox>
      <button type="button" onClick={() => setValue(value === LONG ? "DeepSeek V4" : LONG)}>
        Switch
      </button>
    </ThemeProvider>
  );
}

it("a value that fits has no title, and a value set from outside is measured again", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<OutsideValue />);
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Model" });
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(input.scrollWidth).toBe(input.clientWidth);
  expect(input.hasAttribute("title")).toBe(false);

  const swap = screen.getByRole("button", { name: "Switch" });
  await userEvent.click(swap);
  expect(input.value).toBe(LONG);
  await expect.poll(() => input.getAttribute("title")).toBe(LONG);

  await userEvent.click(swap);
  expect(input.value).toBe("DeepSeek V4");
  await expect.poll(() => input.hasAttribute("title")).toBe(false);
});
