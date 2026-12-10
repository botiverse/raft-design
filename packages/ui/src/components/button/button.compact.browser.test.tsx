import "./button.test.css";
import { afterAll, afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { Badge } from "../badge/index";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { Button } from "./button";

// `compact`, an action on a dense status line (Button › Status-line actions):
// drawn as tall as the status chip beside it, 22px, and 20px with a mouse on
// a desktop, with a 12px label. On a touch screen its hit area (a transparent
// ::after) reaches 44px tall without making the line taller. Probed with
// elementFromPoint in a real browser; jsdom has no layout.

const it = test.skipIf(typeof window === "undefined");

let coarse = false;

afterEach(async () => {
  cleanup();
  if (typeof window === "undefined" || !coarse) return;
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "" }] });
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false, maxTouchPoints: 1 });
  coarse = false;
});

afterAll(async () => {
  if (typeof window === "undefined") return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(414, 896);
});

async function viewport(width: number) {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(width, 800);
}

function renderStatusLine({ loading = false } = {}) {
  render(
    <ThemeProvider mode="light">
      <div data-testid="line" className="flex items-center gap-2 p-16">
        <Badge data-testid="chip" appearance="soft" variant="warning">
          Can't reach its computer
        </Badge>
        <Button
          data-testid="action"
          variant="outline"
          size="compact"
          loading={loading}
          loadingLabel="Checking"
        >
          Retry
        </Button>
      </div>
    </ThemeProvider>,
  );
  return screen.getByTestId("action");
}

const hits = (x: number, y: number) => {
  const hit = document.elementFromPoint(x, y);
  return hit !== null && screen.getByTestId("action").contains(hit);
};

/** The target's height, probed in 1px steps past the drawing's top and bottom:
 * the half-pixel probes count up to 1px more than the overhang. */
function reachHeight() {
  const box = screen.getByTestId("action").getBoundingClientRect();
  const midX = box.left + box.width / 2;
  const probe = (step: (n: number) => [number, number]) => {
    let n = 0;
    while (n < 40 && hits(...step(n + 1))) n += 1;
    return n;
  };
  const top = probe((n) => [midX, box.top - n + 0.5]);
  const bottom = probe((n) => [midX, box.bottom + n - 0.5]);
  return box.height + top + bottom;
}

function expectDrawing(height: number, radius: string) {
  const action = screen.getByTestId("action");
  const box = action.getBoundingClientRect();
  expect(box.height).toBe(height);
  // As tall as the chip it follows, so the line keeps the chip's height.
  expect(screen.getByTestId("chip").getBoundingClientRect().height).toBe(height);
  expect(screen.getByTestId("line").getBoundingClientRect().height).toBe(height + 2 * 64);
  const cs = getComputedStyle(action);
  expect(cs.borderTopLeftRadius).toBe(radius);
  expect(cs.fontSize).toBe("12px");
  expect(cs.paddingLeft).toBe("8px");
}

it("with a mouse on a desktop it is 20px at the sticker's radius", async () => {
  await viewport(1280);
  expect(window.matchMedia("(pointer: fine)").matches).toBe(true);
  renderStatusLine();
  expectDrawing(20, "4px");
  // With a mouse, the control hit inset: 20 - 3 + 2 x (5 + 1.5).
  const reach = reachHeight();
  expect(reach).toBeGreaterThanOrEqual(30);
  expect(reach).toBeLessThanOrEqual(31);
});

it("with a mouse on a narrow window it is 22px at the chip's radius", async () => {
  await viewport(390);
  renderStatusLine();
  expectDrawing(22, "6px");
});

it("loading keeps its size and shows the spinner", async () => {
  await viewport(390);
  const action = renderStatusLine({ loading: true });
  const width = action.getBoundingClientRect().width;
  cleanup();
  renderStatusLine();
  expect(screen.getByTestId("action").getBoundingClientRect().width).toBe(width);
  cleanup();
  renderStatusLine({ loading: true });
  expectDrawing(22, "6px");
  const spinner = screen.getByLabelText("Checking").getBoundingClientRect();
  const box = screen.getByTestId("action").getBoundingClientRect();
  expect(spinner.height).toBeLessThanOrEqual(box.height - 3);
});

// Touch runs last in the file: turning touch emulation off again leaves
// Chromium reporting no pointer (badge.browser.test.tsx).
for (const width of [390, 1280]) {
  it(`on a touch screen ${width}px wide it is 22px and reaches a 44px target`, async () => {
    await viewport(width);
    const { cdp } = await import("vite-plus/test/browser/context");
    coarse = true;
    await cdp().send("Emulation.setEmulatedMedia", {
      features: [{ name: "pointer", value: "coarse" }],
    });
    await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(true);
    renderStatusLine();
    expectDrawing(22, "6px");
    const reach = reachHeight();
    expect(reach).toBeGreaterThanOrEqual(44);
    expect(reach).toBeLessThanOrEqual(45);
  });
}
