// Pages inside a panel (panel-stack.md, Behavior), in real layout: the slide
// with `ease-slide` and none with reduced motion, the parent's scroll position
// kept under its child, and focus moving to the new page's title and back to
// the row.
//
// Revert to fail: panel-stack.recipe.ts, the `data-enter:starting:` and
// `data-exiting:` translate classes (no slide), `motion-reduce:transition-none`
// (a slide with reduced motion), `data-below:invisible` (the parent stays
// visible under its child), `isolate` (the parent's sticky head shows through
// the page sliding over it); panel-stack.tsx, the `inert` and the opener
// (focus stays on Back or goes to the body).
import "../panel/panel-header.test.css";
import { afterAll, afterEach, expect, test } from "vite-plus/test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { Panel, PanelBody, PanelScrollViewport } from "../panel/panel";
import { PanelHeader, PanelHeaderContent, PanelHeading, PanelTitle } from "../panel/panel-header";
import { PanelStack, PanelStackBack, PanelStackPage } from "./panel-stack";

const it = test.skipIf(typeof window === "undefined");

async function emulateReducedMotion(on: boolean) {
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Emulation.setEmulatedMedia", {
    features: on ? [{ name: "prefers-reduced-motion", value: "reduce" }] : [],
  });
}

afterEach(async () => {
  cleanup();
  await emulateReducedMotion(false);
});
afterAll(async () => {
  if (typeof window === "undefined") return;
  await emulateReducedMotion(false);
});

type Shot = { width: number; height: number; data: Uint8ClampedArray };

async function shot(element: HTMLElement): Promise<Shot> {
  const { page: browserPage } = await import("vite-plus/test/browser/context");
  const base64 = await browserPage.screenshot({ element, save: false });
  const blob = await (await fetch(`data:image/png;base64,${base64}`)).blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext("2d")!;
  context.drawImage(bitmap, 0, 0);
  const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
  return { width: bitmap.width, height: bitmap.height, data };
}

function pixel(image: Shot, x: number, y: number) {
  const i = (y * image.width + x) * 4;
  return [image.data[i]!, image.data[i + 1]!, image.data[i + 2]!];
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const SKILLS: string[] = ["skills"];

const RED = { background: "oklch(0.63 0.26 29)" };

function Head({ title, back = true }: { title: string; back?: boolean }) {
  return (
    <PanelHeader style={back ? undefined : RED}>
      {back ? <PanelStackBack /> : null}
      <PanelHeaderContent>
        <PanelHeading>
          <PanelTitle render={<h2 />}>{title}</PanelTitle>
        </PanelHeading>
      </PanelHeaderContent>
    </PanelHeader>
  );
}

const ROWS = Array.from({ length: 40 }, (_, index) => `Row ${index + 1}`);

function Profile({ initial = [] }: { initial?: string[] }) {
  const [stack, setStack] = useState<string[]>(initial);
  return (
    <ThemeProvider>
      <Panel className="flex h-[400px] w-[360px] flex-col">
        <PanelStack stack={stack} onStackChange={setStack}>
          <PanelStackPage>
            <Head title="Ada" back={false} />
            <PanelBody>
              <PanelScrollViewport data-testid="root-viewport">
                {ROWS.map((row) => (
                  <button
                    key={row}
                    type="button"
                    className="block h-10 w-full"
                    onClick={() => setStack(["skills"])}
                  >
                    {row}
                  </button>
                ))}
              </PanelScrollViewport>
            </PanelBody>
          </PanelStackPage>
          <PanelStackPage value="skills">
            <Head title="Skills" />
            <PanelBody>
              <PanelScrollViewport data-testid="child-viewport">
                <div className="h-[2000px]">Code review</div>
              </PanelScrollViewport>
            </PanelBody>
          </PanelStackPage>
        </PanelStack>
      </Panel>
    </ThemeProvider>
  );
}

const stackLeft = () =>
  document.querySelector<HTMLElement>('[data-slot="panel-stack"]')!.getBoundingClientRect().left;
const page = (selector: string) =>
  document.querySelector<HTMLElement>(`[data-slot="panel-stack-page"]${selector}`);

/** A page's left edge, relative to the stack's, in each animation frame for `ms`. */
async function lefts(selector: string, ms: number) {
  const values: number[] = [];
  const end = performance.now() + ms;
  await new Promise<void>((resolve) => {
    const sample = () => {
      const element = page(selector);
      if (element) values.push(element.getBoundingClientRect().left - stackLeft());
      if (performance.now() < end) requestAnimationFrame(sample);
      else resolve();
    };
    requestAnimationFrame(sample);
  });
  return values;
}

it("a pushed page slides in from the end, and out again when popped", async () => {
  // A phone, where PanelHeader is sticky with a z-index.
  const { page: browserPage } = await import("vite-plus/test/browser/context");
  await browserPage.viewport(414, 896);
  render(<Profile />);
  await wait(50);
  fireEvent.click(screen.getByRole("button", { name: "Row 3" }));
  await new Promise((resolve) => requestAnimationFrame(resolve));
  // Mid-slide (held at 100ms), the pushed page covers its parent, the
  // parent's sticky head (z-index) included: no red of the root's head shows
  // through the pushed page's head.
  const sliding = page("[data-current]")!.getAnimations();
  expect(sliding.length).toBeGreaterThan(0);
  for (const animation of sliding) {
    animation.pause();
    animation.currentTime = 100;
  }
  const stack = document.querySelector<HTMLElement>('[data-slot="panel-stack"]')!;
  const offset = page("[data-current]")!.getBoundingClientRect().left - stackLeft();
  expect(offset).toBeGreaterThan(10);
  const image = await shot(stack);
  const scale = image.width / stack.getBoundingClientRect().width;
  const [r, g] = pixel(image, Math.round((offset + 60) * scale), Math.round(12 * scale));
  expect(r - g).toBeLessThan(60);
  for (const animation of sliding) animation.finish();
  await wait(400);
  fireEvent.click(within(page("[data-current]")!).getByRole("button", { name: "Back" }));
  await wait(400);
  fireEvent.click(screen.getByRole("button", { name: "Row 3" }));
  const pushed = await lefts("[data-current]", 450);
  expect(pushed[0]).toBeGreaterThan(60);
  expect(pushed.at(-1)).toBe(0);

  fireEvent.click(within(page("[data-current]")!).getByRole("button", { name: "Back" }));
  const popped = await lefts("[data-exiting]", 200);
  expect(popped.length).toBeGreaterThan(2);
  expect(popped.at(-1)).toBeGreaterThan(60);
  await wait(300);
  expect(page("[data-exiting]")).toBeNull();
});

it("the parent shows during the slide and hides once its child covers it", async () => {
  render(<Profile />);
  await wait(50);
  fireEvent.click(screen.getByRole("button", { name: "Row 1" }));
  await wait(60);
  const root = page('[data-depth="0"]')!;
  expect(getComputedStyle(root).visibility).toBe("visible");
  await wait(400);
  expect(getComputedStyle(root).visibility).toBe("hidden");
});

it("a page opened directly is there at once, with no slide", async () => {
  render(<Profile initial={SKILLS} />);
  const values = await lefts("[data-current]", 120);
  expect(values.every((value) => value === 0)).toBe(true);
});

it("with reduced motion nothing slides, and a popped page leaves at once", async () => {
  await emulateReducedMotion(true);
  render(<Profile />);
  await wait(50);
  fireEvent.click(screen.getByRole("button", { name: "Row 1" }));
  const values = await lefts("[data-current]", 120);
  expect(values.every((value) => value === 0)).toBe(true);
  expect(getComputedStyle(page('[data-depth="0"]')!).visibility).toBe("hidden");

  fireEvent.click(within(page("[data-current]")!).getByRole("button", { name: "Back" }));
  expect(page("[data-exiting]")).toBeNull();
  expect(getComputedStyle(page('[data-depth="0"]')!).visibility).toBe("visible");
});

it("the parent keeps its scroll position under its child; the child opens at the top", async () => {
  await emulateReducedMotion(true);
  render(<Profile />);
  const rootViewport = screen.getByTestId("root-viewport");
  rootViewport.scrollTop = 600;
  await wait(50);
  expect(rootViewport.scrollTop).toBe(600);
  fireEvent.click(screen.getByRole("button", { name: "Row 18" }));
  const childViewport = screen.getByTestId("child-viewport");
  expect(childViewport.scrollTop).toBe(0);
  childViewport.scrollTop = 500;
  await wait(50);

  fireEvent.click(within(page("[data-current]")!).getByRole("button", { name: "Back" }));
  await wait(50);
  expect(rootViewport.scrollTop).toBe(600);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Row 18" }));

  // Pushed again, the child starts at the top, not where it was left.
  fireEvent.click(screen.getByRole("button", { name: "Row 18" }));
  expect(screen.getByTestId("child-viewport").scrollTop).toBe(0);
});

it("pushing focuses the new page's title, with no ring and no scroll; popping returns to the row", async () => {
  render(<Profile />);
  const row = screen.getByRole("button", { name: "Row 2" });
  row.focus();
  fireEvent.keyDown(row, { key: "Enter" });
  fireEvent.click(row);
  const heading = screen.getByRole("heading", { name: "Skills" });
  expect(document.activeElement).toBe(heading);
  expect(getComputedStyle(heading).outlineStyle).toBe("none");
  // The stack itself never scrolls to bring the sliding page's heading into view.
  expect(document.querySelector('[data-slot="panel-stack"]')!.scrollLeft).toBe(0);

  await wait(400);
  fireEvent.keyDown(heading, { key: "Escape" });
  expect(document.activeElement).toBe(row);
});
