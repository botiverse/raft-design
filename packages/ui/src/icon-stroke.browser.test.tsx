import "./icon-stroke.test.css";
import type { ReactNode } from "react";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render } from "@testing-library/react";
import { ThreadIcon } from "@botiverse/ricons";
import { BookOpen } from "lucide-react";
import { Button } from "./components/button";
import { SegmentedControl, SegmentedControlItem } from "./components/segmented-control";
import { contrastRatio } from "./lib/fill-contrast";
import type { Rgb } from "./lib/fill-contrast";

// An icon's strokes in a gray tier are opaque in light mode, so two strokes
// that cross make no dark spot (design/foundations/iconography.md#color). Real
// colors only: jsdom resolves neither the tokens nor a relative color.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

/** The pixel a CSS color makes over a ground, and its own alpha. */
function paint(color: string, ground?: string) {
  const context = new OffscreenCanvas(1, 1).getContext("2d")!;
  for (const fill of ground ? [ground, color] : [color]) {
    context.fillStyle = fill;
    context.fillRect(0, 0, 1, 1);
  }
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
  return { rgb: [r! / 255, g! / 255, b! / 255] as Rgb, alpha: a! / 255 };
}

function strokeOf(icon: ReactNode, className: string, mode = "light") {
  const { container } = render(
    <div className={mode}>
      <span className={className}>{icon}</span>
    </div>,
  );
  const svg = container.querySelector("svg")!;
  const style = getComputedStyle(svg);
  return { stroke: style.stroke, color: style.color, svg };
}

const TIERS = ["text-foreground-muted", "text-foreground-hint", "text-foreground-disabled"];

for (const tier of TIERS) {
  it(`${tier}: the stroke is opaque, in the gray its text has on white`, () => {
    for (const icon of [<BookOpen key="lucide" />, <ThreadIcon key="ricons" />]) {
      const { stroke, color } = strokeOf(icon, tier);
      expect(paint(color).alpha).toBeLessThan(1);
      expect(paint(stroke).alpha).toBe(1);
      const onWhite = paint(color, "white").rgb;
      paint(stroke).rgb.forEach((channel, i) => {
        expect(Math.abs(channel - onWhite[i]!)).toBeLessThanOrEqual(1.5 / 255);
      });
      cleanup();
    }
  });
}

it("reads a color class on the icon itself", () => {
  const { stroke } = strokeOf(<BookOpen className="text-foreground-hint" />, "text-foreground");
  const parent = strokeOf(<BookOpen />, "text-foreground-hint");
  expect(paint(stroke).alpha).toBe(1);
  expect(stroke).toBe(parent.stroke);
});

it("leaves opaque ink, dark mode and light ink on a dark surface as they are", () => {
  for (const [className, mode, alpha] of [
    ["text-foreground", "light", 1],
    ["text-foreground-hint", "dark", 1],
    ["text-foreground-on-hud-muted", "light", 0.7],
    ["text-white/70", "light", 0.7],
  ] as const) {
    const { stroke, color } = strokeOf(<BookOpen />, className, mode);
    expect(paint(color).alpha, className).toBeCloseTo(alpha, 2);
    expect(paint(stroke, "gray").rgb, className).toEqual(paint(color, "gray").rgb);
    expect(paint(stroke).alpha, className).toBeCloseTo(paint(color).alpha, 2);
    cleanup();
  }
});

it("leaves a transparent icon hidden, as an open task's check is", () => {
  for (const mode of ["light", "dark"]) {
    const { stroke } = strokeOf(<BookOpen />, "text-transparent", mode);
    expect(paint(stroke).alpha, mode).toBe(0);
    cleanup();
  }
});

it("keeps the token on the frame, where a theme may be dark", () => {
  const { container } = render(
    <div className="light">
      <Button variant="on-frame" disabled aria-label="Read">
        <BookOpen />
      </Button>
      <SegmentedControl variant="on-frame" defaultValue="a" aria-label="View">
        <SegmentedControlItem value="a">A</SegmentedControlItem>
        <SegmentedControlItem value="b" className="text-foreground-disabled!">
          <BookOpen />
        </SegmentedControlItem>
      </SegmentedControl>
    </div>,
  );
  const icons = Array.from(container.querySelectorAll("svg.lucide"));
  expect(icons).toHaveLength(2);
  for (const icon of icons) {
    const style = getComputedStyle(icon);
    expect(paint(style.color).alpha).toBeLessThan(1);
    expect(style.stroke).toBe(style.color);
  }
});

it("lets a stroke utility win", () => {
  const { stroke, svg } = strokeOf(<BookOpen className="stroke-danger" />, "text-foreground-hint");
  expect(paint(stroke).rgb).toEqual(paint(getComputedStyle(svg).getPropertyValue("--danger")).rgb);
});

it("keeps muted and hint icons at 3:1 on every light surface and soft tint, hovered or not", () => {
  const root = getComputedStyle(document.documentElement);
  const token = (name: string) => root.getPropertyValue(name).trim();
  const surfaces = [
    ...["canvas", "sidebar", "card", "popover", "code"].map((name) => `--layer-${name}`),
    ...["--fill-muted", "--fill-strong"],
    ...["brand", "info", "success", "warning", "danger", "attention", "inactive"].map(
      (name) => `--${name}-soft`,
    ),
  ];
  for (const tier of ["text-foreground-muted", "text-foreground-hint"]) {
    const icon = paint(strokeOf(<BookOpen />, tier).stroke).rgb;
    for (const surface of surfaces) {
      expect(token(surface), surface).not.toBe("");
      for (const ground of [
        paint(token(surface)).rgb,
        paint(token("--fill-subtle"), token(surface)).rgb,
      ]) {
        expect(contrastRatio(icon, ground), `${tier} on ${surface}`).toBeGreaterThanOrEqual(3);
      }
    }
    cleanup();
  }
});
