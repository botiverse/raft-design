import "./composer-suggestion-list.test.css";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { ComposerSuggestionList, ComposerSuggestionOption } from "./composer-suggestion-list";

const it = test.skipIf(typeof window === "undefined");

// What iOS Safari does while the on-screen keyboard is up, stood in for in
// Chromium: the visual viewport is shorter and panned down the page, and
// getBoundingClientRect() is measured from the visual viewport's top, while a
// fixed box is still laid out from the layout viewport's.
const PAN = 160;
const VISIBLE = 240;
let pan = 0;
let viewport: EventTarget & {
  offsetTop: number;
  offsetLeft: number;
  width: number;
  height: number;
};

beforeEach(() => {
  if (typeof window === "undefined") return;
  pan = 0;
  viewport = Object.assign(new EventTarget(), {
    offsetTop: 0,
    offsetLeft: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  });
  vi.stubGlobal("visualViewport", viewport);
  const supports = CSS.supports.bind(CSS);
  vi.spyOn(CSS, "supports").mockImplementation(
    ((property: string, value?: string) =>
      property === "-webkit-backdrop-filter" ||
      (value === undefined
        ? supports(property)
        : supports(property, value))) as typeof CSS.supports,
  );
  // oxlint-disable-next-line typescript/unbound-method -- called with the element below
  const measure = Element.prototype.getBoundingClientRect;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const box = measure.call(this);
    return new DOMRect(box.x, box.y - pan, box.width, box.height);
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function setKeyboard(up: boolean) {
  pan = up ? PAN : 0;
  viewport.offsetTop = pan;
  viewport.height = up ? VISIBLE : window.innerHeight;
  viewport.dispatchEvent(new Event("resize"));
}

// The app's shell: fixed to the visible area, clipping, the composer at its bottom.
function Shell({ up, open }: { up: boolean; open: boolean }) {
  return (
    <ThemeProvider>
      <div
        style={{
          position: "fixed",
          left: 0,
          width: 320,
          top: up ? PAN : 0,
          height: up ? VISIBLE : "100%",
          overflow: "hidden",
        }}
      >
        <div
          data-testid="composer"
          style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 60 }}
        >
          {open && (
            <ComposerSuggestionList data-testid="list">
              <ComposerSuggestionOption>Chouju</ComposerSuggestionOption>
              <ComposerSuggestionOption>Shijiu</ComposerSuggestionOption>
            </ComposerSuggestionList>
          )}
        </div>
      </div>
    </ThemeProvider>
  );
}

async function expectListAboveComposer() {
  await waitFor(() => {
    const list = screen.getByTestId("list");
    expect(getComputedStyle(list).visibility).toBe("visible");
    const gap =
      screen.getByTestId("composer").getBoundingClientRect().top -
      list.getBoundingClientRect().bottom;
    expect(Math.abs(gap - 8)).toBeLessThanOrEqual(1);
    expect(list.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  });
}

it("shows above the composer when it opens with the iOS keyboard up", async () => {
  setKeyboard(true);
  render(<Shell up open />);
  await expectListAboveComposer();
});

it("stays above the composer as the iOS keyboard comes up and goes down", async () => {
  const { rerender } = render(<Shell up={false} open />);
  await expectListAboveComposer();
  act(() => setKeyboard(true));
  rerender(<Shell up open />);
  await expectListAboveComposer();
  act(() => setKeyboard(false));
  rerender(<Shell up={false} open />);
  await expectListAboveComposer();
});
