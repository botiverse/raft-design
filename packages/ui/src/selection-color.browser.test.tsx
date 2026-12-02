import "./selection-color.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "./lib/theme/theme-provider";

// Selected text is readable on every surface
// (design/foundations/color.md#text-selection). In light mode the selection is
// a light fill and its text is ink, so the light text of a toast or a tooltip
// (`foreground-on-hud`) doesn't vanish into it: it sat at 1.03:1 before
// (#proj-raft-ui:#344). In dark mode the wash is translucent and each text
// keeps its own color. Real styles only: jsdom has no ::selection.
//
// Dark mode is read from the token the element resolves (`currentcolor`), not
// from getComputedStyle(el, "::selection").color: Chromium paints currentcolor
// as the element's own color but reports some other element's color for it.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const selectionColor = (el: Element) => getComputedStyle(el, "::selection").color;
const selectionToken = (el: Element) =>
  getComputedStyle(el).getPropertyValue("--selection-foreground").trim();
const selectionFill = (el: Element) => getComputedStyle(el, "::selection").backgroundColor;

function Surfaces({ mode }: { mode: "light" | "dark" }) {
  return (
    <ThemeProvider mode={mode}>
      <p data-testid="ink" className="text-foreground">
        Page
      </p>
      <div className="bg-layer-hud selection-on-dark">
        <p data-testid="hud" className="text-foreground-on-hud">
          Toast
        </p>
      </div>
      <div className="bg-layer-hud">
        <p data-testid="dark-unmarked" className="text-foreground-on-hud">
          Unmarked dark surface
        </p>
      </div>
      <p data-testid="link" className="text-foreground-link">
        Link
      </p>
    </ThemeProvider>
  );
}

it("paints selected text ink in light mode, on an unmarked dark surface too", () => {
  render(<Surfaces mode="light" />);
  const ink = getComputedStyle(screen.getByTestId("ink")).color;
  for (const id of ["dark-unmarked", "link"]) {
    const el = screen.getByTestId(id);
    expect(selectionColor(el), id).toBe(ink);
    expect(selectionFill(el), id).not.toBe("rgba(0, 0, 0, 0)");
  }
});

it("selects a marked dark surface in light mode as dark mode does", () => {
  render(<Surfaces mode="light" />);
  const hud = screen.getByTestId("hud");
  const page = screen.getByTestId("ink");
  // Its own light text on a translucent wash, not ink on the page's light fill.
  expect(selectionToken(hud)).toBe("currentcolor");
  expect(selectionFill(hud)).not.toBe(selectionFill(page));
});

it("keeps each text's own color in dark mode", () => {
  render(<Surfaces mode="dark" />);
  for (const id of ["ink", "hud", "link"]) {
    const el = screen.getByTestId(id);
    expect(selectionToken(el), id).toBe("currentcolor");
    expect(selectionFill(el), id).not.toBe("rgba(0, 0, 0, 0)");
  }
});

it("follows a dark island inside a light page", () => {
  render(
    <ThemeProvider mode="light">
      <div className="dark">
        <p data-testid="island" className="text-foreground-link">
          Link
        </p>
      </div>
    </ThemeProvider>,
  );
  expect(selectionToken(screen.getByTestId("island"))).toBe("currentcolor");
});
