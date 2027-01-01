/** @vitest-environment jsdom */
import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { InputGroup, InputGroupInput } from "../input-group/input-group";
import { Input } from "./input";

// The input's whole value is its title only while it is cut off and the input
// isn't focused, and never on a password (forms.md, "Long values in fields").
// jsdom has no layout, so the widths are set by hand; the browser test
// measures real ones.

afterEach(cleanup);

const LONG = "accounts/fireworks/routers/deepseek-v4p1-flash-1214-us-spot-long";
const CALLER_REF = createRef<HTMLInputElement>();

function field() {
  return screen.getByLabelText<HTMLInputElement>("Model");
}

function setWidths(input: HTMLElement, scrollWidth: number, clientWidth: number) {
  Object.defineProperty(input, "scrollWidth", { configurable: true, get: () => scrollWidth });
  Object.defineProperty(input, "clientWidth", { configurable: true, get: () => clientWidth });
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

test.each([
  ["Input", <Input key="input" aria-label="Model" defaultValue={LONG} />],
  [
    "InputGroupInput",
    <InputGroup key="group">
      <InputGroupInput aria-label="Model" defaultValue={LONG} />
    </InputGroup>,
  ],
])("%s: a cut-off value is the title until the input is focused", async (_name, element) => {
  render(element);
  setWidths(field(), 600, 300);
  await waitFor(() => expect(field().getAttribute("title")).toBe(LONG));

  act(() => field().focus());
  await waitFor(() => expect(field().hasAttribute("title")).toBe(false));
  act(() => field().blur());
  await waitFor(() => expect(field().getAttribute("title")).toBe(LONG));
});

test("a password never gets a title, and hiding a shown one takes it away", async () => {
  const { rerender } = render(<Input aria-label="Model" type="password" defaultValue={LONG} />);
  setWidths(field(), 600, 300);
  act(() => field().focus());
  act(() => field().blur());
  await nextFrame();
  expect(field().hasAttribute("title")).toBe(false);

  rerender(<Input aria-label="Model" type="text" defaultValue={LONG} />);
  await waitFor(() => expect(field().getAttribute("title")).toBe(LONG));
  rerender(<Input aria-label="Model" type="password" defaultValue={LONG} />);
  await waitFor(() => expect(field().hasAttribute("title")).toBe(false));
});

test("a value the browser fills in without focusing the input is measured", async () => {
  render(<Input aria-label="Model" />);
  await nextFrame();
  setWidths(field(), 600, 300);
  // The native event, as autofill sends it: nothing renders.
  field().value = LONG;
  fireEvent(field(), new Event("change", { bubbles: true }));
  await waitFor(() => expect(field().getAttribute("title")).toBe(LONG));
});

test("a title the caller passes is kept, and the caller's ref still gets the input", async () => {
  render(<Input ref={CALLER_REF} aria-label="Model" title="Model" defaultValue={LONG} />);
  setWidths(field(), 600, 300);
  await nextFrame();
  expect(field().getAttribute("title")).toBe("Model");
  expect(CALLER_REF.current).toBe(field());
});
