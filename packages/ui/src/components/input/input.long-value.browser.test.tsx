import "./input.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { InputGroup, InputGroupInput } from "../input-group/input-group";
import { Input } from "./input";

// A value too long for the input ends in an ellipsis while the input isn't
// focused, with its whole text as the title (forms.md, "Long values in
// fields"). The input clipped it with neither. While people type it scrolls,
// with no title. A password never gets one.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const LONG = "accounts/fireworks/routers/deepseek-v4p1-flash-1214-us-spot-long";
const WIDTH = { width: 332 };

function Fields() {
  return (
    <ThemeProvider mode="light">
      <div style={WIDTH}>
        <Input aria-label="Input" defaultValue={LONG} />
        <InputGroup>
          <InputGroupInput aria-label="Group" defaultValue={LONG} />
        </InputGroup>
        <Input aria-label="Short" defaultValue="deepseek-v4p1" />
        <Input aria-label="Read-only" readOnly defaultValue={LONG} />
        <Input aria-label="Key" type="password" defaultValue={LONG} />
      </div>
      <button type="button">Next</button>
    </ThemeProvider>
  );
}

it.each(["Input", "Group"])(
  "%s: a value that doesn't fit ends in an ellipsis with a title, until the input is focused",
  async (label) => {
    const { userEvent } = await import("vite-plus/test/browser/context");
    render(<Fields />);
    const input = screen.getByLabelText<HTMLInputElement>(label);
    expect(input.scrollWidth).toBeGreaterThan(input.clientWidth);
    expect(getComputedStyle(input).textOverflow).toBe("ellipsis");
    await expect.poll(() => input.getAttribute("title")).toBe(LONG);

    await userEvent.click(input);
    expect(getComputedStyle(input).textOverflow).toBe("clip");
    await expect.poll(() => input.hasAttribute("title")).toBe(false);
    await userEvent.keyboard("{End}");
    expect(input.scrollLeft).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(input.scrollLeft).toBe(0);
    expect(getComputedStyle(input).textOverflow).toBe("ellipsis");
    await expect.poll(() => input.getAttribute("title")).toBe(LONG);
  },
);

it("a value that fits and a password have no title; a read-only value keeps its own while focused", async () => {
  const { userEvent } = await import("vite-plus/test/browser/context");
  render(<Fields />);
  const readOnly = screen.getByLabelText<HTMLInputElement>("Read-only");
  const key = screen.getByLabelText<HTMLInputElement>("Key");
  await expect.poll(() => readOnly.getAttribute("title")).toBe(LONG);
  await userEvent.click(readOnly);
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(getComputedStyle(readOnly).textOverflow).toBe("ellipsis");
  expect(readOnly.getAttribute("title")).toBe(LONG);

  // The password is measured in the same frame as the others, and is cut off too.
  expect(key.scrollWidth).toBeGreaterThan(key.clientWidth);
  expect(key.hasAttribute("title")).toBe(false);
  expect(screen.getByLabelText("Short").hasAttribute("title")).toBe(false);
});
