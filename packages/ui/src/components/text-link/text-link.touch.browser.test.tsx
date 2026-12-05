import "./text-link.test.css";
import { afterAll, afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { TextLink } from "./text-link";

// A text button's hit area reaches 44px each way on a touch screen
// (design/foundations/spacing.md#hit-targets; Jasper ruled, huxijin raised it
// on the agent error notice's "View logs"). A link in running text follows the
// line instead, and a mouse needs no more than the text. Measured by where a
// tap lands (elementFromPoint), in a real browser with touch emulated through
// CDP; jsdom has no media queries or layout.

const it = test.skipIf(typeof window === "undefined");

// Turning touch emulation off again leaves Chromium reporting `pointer: none`,
// so the mouse case runs first, before this file emulates a finger.
let touching = false;

async function setPointer(pointer: "coarse" | "fine") {
  const { cdp, page } = await import("vite-plus/test/browser/context");
  await page.viewport(390, 800);
  if (pointer === "fine") return;
  touching = true;
  await cdp().send("Emulation.setEmulatedMedia", {
    features: [{ name: "pointer", value: "coarse" }],
  });
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
}

afterEach(async () => {
  cleanup();
  if (typeof window === "undefined" || !touching) return;
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "" }] });
  await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false, maxTouchPoints: 1 });
});

afterAll(async () => {
  if (typeof window === "undefined") return;
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(414, 896);
});

/** What a tap `dy` px above or below the centre, `dx` px left or right of it, lands on. */
function tapAt(element: Element, dx: number, dy: number) {
  const box = element.getBoundingClientRect();
  return document.elementFromPoint(box.left + box.width / 2 + dx, box.top + box.height / 2 + dy);
}

function renderLinks() {
  render(
    <ThemeProvider>
      <div className="p-16 text-footnote">
        <TextLink data-testid="button">Logs</TextLink>
      </div>
      <p className="m-0 w-[300px] p-16 text-footnote">
        Can&apos;t sign in?{" "}
        <TextLink data-testid="inline" variant="strong" nativeButton={false}>
          Reset
        </TextLink>{" "}
        it.
      </p>
      <p className="m-0 w-[300px] p-16 text-footnote">
        Read the{" "}
        <TextLink data-testid="link" variant="strong" render={<a href="#guide" />}>
          guide
        </TextLink>{" "}
        first.
      </p>
    </ThemeProvider>,
  );
  return {
    button: screen.getByTestId("button"),
    inline: screen.getByTestId("inline"),
    link: screen.getByTestId("link"),
  };
}

it("with a mouse a text button's hit area is its text", async () => {
  await setPointer("fine");
  expect(matchMedia("(pointer: fine)").matches).toBe(true);
  const { button } = renderLinks();
  expect(button.getBoundingClientRect().height).toBeLessThan(44);
  expect(tapAt(button, 0, 21)).not.toBe(button);
});

it("on a touch screen a text button's hit area is 44px each way, centred on its text", async () => {
  await setPointer("coarse");
  expect(matchMedia("(pointer: coarse)").matches).toBe(true);
  const { button } = renderLinks();
  const box = button.getBoundingClientRect();
  expect(box.height).toBeLessThan(44);
  expect(box.width).toBeLessThan(44);
  for (const [dx, dy] of [
    [0, -21],
    [0, 21],
    [-21, 0],
    [21, 0],
  ] as const) {
    expect(tapAt(button, dx, dy), `a tap at ${dx},${dy}`).toBe(button);
  }
  expect(tapAt(button, 0, 24)).not.toBe(button);
});

it("on a touch screen a link in a sentence keeps to its text", async () => {
  await setPointer("coarse");
  const { inline, link } = renderLinks();
  for (const element of [inline, link]) {
    expect(getComputedStyle(element, "::after").content).toBe("none");
    expect(tapAt(element, 0, 21)).not.toBe(element);
  }
});
