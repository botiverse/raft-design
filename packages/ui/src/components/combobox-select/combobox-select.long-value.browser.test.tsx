import "../select/select.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { ComboboxSelect } from "./combobox-select";

// A selected value too long for the input ends in an ellipsis while the input
// isn't focused, with its whole text as the title (forms.md, "Long values in
// fields"). The input clipped it with neither. While people type it scrolls,
// with no title.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const LONG = "Default (DeepSeek V4 Flash Reasoning, extended context preview (2026-11))";
const WIDTH = { width: 300 };
const OPTIONS = [
  { value: "default", label: LONG },
  { value: "short", label: "DeepSeek V4" },
];

function Field({ value }: { value: string }) {
  return (
    <ThemeProvider mode="light">
      <div style={WIDTH}>
        <ComboboxSelect aria-label="Model" options={OPTIONS} value={value} />
      </div>
      <button type="button">Next</button>
    </ThemeProvider>
  );
}

it("a value that doesn't fit ends in an ellipsis, with its whole text as the title, until the input is focused", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<Field value="default" />);
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Model" });
  await expect.poll(() => input.value).toBe(LONG);
  expect(input.scrollWidth).toBeGreaterThan(input.clientWidth);
  expect(getComputedStyle(input).textOverflow).toBe("ellipsis");
  await expect.poll(() => input.getAttribute("title")).toBe(LONG);

  await userEvent.click(input);
  expect(getComputedStyle(input).textOverflow).toBe("clip");
  await expect.poll(() => input.hasAttribute("title")).toBe(false);

  await userEvent.keyboard("{Escape}");
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(getComputedStyle(input).textOverflow).toBe("ellipsis");
  await expect.poll(() => input.getAttribute("title")).toBe(LONG);
});

it("a value that fits has no title, and a value chosen from outside is measured again", async () => {
  const { rerender } = render(<Field value="short" />);
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Model" });
  await expect.poll(() => input.value).toBe("DeepSeek V4");
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(input.hasAttribute("title")).toBe(false);

  rerender(<Field value="default" />);
  await expect.poll(() => input.getAttribute("title")).toBe(LONG);
});

it("read-only, the value keeps its ellipsis and title while focused", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(
    <ThemeProvider mode="light">
      <div style={WIDTH}>
        <ComboboxSelect aria-label="Model" options={OPTIONS} value="default" filterable={false} />
      </div>
    </ThemeProvider>,
  );
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Model" });
  await expect.poll(() => input.getAttribute("title")).toBe(LONG);
  await userEvent.click(input);
  expect(input.readOnly).toBe(true);
  expect(document.activeElement).toBe(input);
  expect(getComputedStyle(input).textOverflow).toBe("ellipsis");
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(input.getAttribute("title")).toBe(LONG);
});
