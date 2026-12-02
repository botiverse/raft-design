/// <reference types="vite-plus/client" />
import "./selection-audit.test.css";
import { afterEach, expect, test } from "vite-plus/test";

// Every text a component draws stays readable when it is selected, and the
// selection shows on the surface under it, in every theme and both modes
// (design/foundations/color.md#text-selection; Artea, 2026-12-02,
// #proj-raft-ui:#345). The pairs come from the recipes themselves: a class
// string that sets both a text color and a fill is a text on that surface. A
// new token, surface or theme that breaks either rule fails here.
//
// What a class string selects with: nothing when it says `select-none` (a
// control or a label, not text to copy; say it on the class string that
// paints the fill, even when the root already does, so the check sees it);
// `selection-on-dark` and `selection-on-brand` take their surface's selection;
// anything else the page's.

const it = test.skipIf(typeof window === "undefined");

const SOURCES = import.meta.glob(
  ["./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "!./**/*.test.*", "!./**/*.test-*.*"],
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
) as Record<string, string>;

/** Text tokens a reader reads; a disabled label is not text to read (WCAG 1.4.3). */
const EXEMPT_TEXT = new Set(["foreground-disabled"]);
/** The surfaces any text can sit on, whatever the recipe says. */
const LAYERS = [
  "layer-canvas",
  "layer-card",
  "layer-popover",
  "layer-sidebar",
  "layer-code",
  "fill-subtle",
  "fill-muted",
  "fill-cell-hover",
  "fill-cell-selected",
  "located-fill",
];
const READING_TEXT = [
  "foreground",
  "foreground-muted",
  "foreground-hint",
  "foreground-link",
  "danger-strong",
  "info-strong",
  "warning-strong",
  "success-strong",
  "attention-strong",
];
const THEMES = [
  "",
  "boring",
  "bots",
  "critters",
  "desk",
  "food",
  "plants",
  "quest",
  "space",
  "spooky",
  "weather",
];

type Rgba = [number, number, number, number];
type Pair = { text: string; surface: string; mode: "page" | "dark" | "brand"; where: string };

const literal = /"([^"\n]{3,})"|`([^`]{3,})`|'([^'\n]{3,})'/g;
const colorClass = /(?:^|[\s:])(bg|text)-([a-z0-9-]+)(?=$|[\s\]])/g;

function pairs(tokens: Set<string>): Pair[] {
  const out = new Map<string, Pair>();
  const add = (p: Pair) =>
    out.set(`${p.text}|${p.surface}|${p.mode}`, out.get(`${p.text}|${p.surface}|${p.mode}`) ?? p);
  for (const [file, src] of Object.entries(SOURCES)) {
    for (const m of src.matchAll(literal)) {
      const s = m[1] ?? m[2] ?? m[3];
      if (/\bselect-none\b/.test(s)) continue;
      const bgs = new Set<string>();
      const texts = new Set<string>();
      for (const c of ` ${s}`.matchAll(colorClass)) {
        if (!tokens.has(c[2])) continue;
        (c[1] === "bg" ? bgs : texts).add(c[2]);
      }
      const mode = /\bselection-on-dark\b/.test(s)
        ? "dark"
        : /\bselection-on-brand\b/.test(s)
          ? "brand"
          : "page";
      for (const surface of bgs)
        for (const text of texts)
          if (!EXEMPT_TEXT.has(text)) add({ text, surface, mode, where: file });
    }
  }
  for (const surface of LAYERS)
    for (const text of READING_TEXT) add({ text, surface, mode: "page", where: "(every layer)" });
  return [...out.values()];
}

let ctx: CanvasRenderingContext2D | null = null;
function rgba(css: string): Rgba {
  if (!ctx) {
    // Made on first use: CI runs this file in Node, where the test is skipped and there is no document.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  }
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}
const over = (top: Rgba, base: Rgba): Rgba =>
  [0, 1, 2].map((i) => top[i] * top[3] + base[i] * (1 - top[3])).concat(1) as Rgba;
const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (c: Rgba) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const contrast = (a: Rgba, b: Rgba) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
function oklab(c: Rgba) {
  const [r, g, b] = [lin(c[0]), lin(c[1]), lin(c[2])];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.107396956 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
/** OKLab distance ×100: how far the selected surface is from the surface. */
const deltaE = (a: Rgba, b: Rgba) => 100 * Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));

/** A token's color as the element resolves it. */
function resolver(host: HTMLElement) {
  const probe = document.createElement("span");
  host.appendChild(probe);
  return (name: string) => {
    probe.style.color = `var(--${name})`;
    return rgba(getComputedStyle(probe).color);
  };
}

afterEach(() => {
  document.documentElement.className = "";
  delete document.documentElement.dataset.theme;
});

it("keeps selected text readable and the selection visible, every theme and mode", () => {
  const root = document.documentElement;
  const tokenNames = new Set<string>();
  for (const sheet of Array.from(document.styleSheets)) {
    const walk = (rules: CSSRuleList) => {
      for (const r of Array.from(rules)) {
        const st = (r as CSSStyleRule).style;
        if (st)
          for (let i = 0; i < st.length; i++)
            if (st[i].startsWith("--")) tokenNames.add(st[i].slice(2));
        if ((r as CSSGroupingRule).cssRules) walk((r as CSSGroupingRule).cssRules);
      }
    };
    walk(sheet.cssRules);
  }
  const all = pairs(tokenNames);
  expect(all.length).toBeGreaterThan(90);
  const failures: string[] = [];
  for (const theme of THEMES) {
    for (const mode of ["light", "dark"] as const) {
      root.className = mode;
      if (theme) root.dataset.theme = theme;
      else delete root.dataset.theme;
      const get = resolver(document.body);
      const page = get("layer-canvas");
      // `currentcolor` keeps each text's own color (the selected text is the text).
      const keepsColor =
        getComputedStyle(document.body).getPropertyValue("--selection-foreground").trim() ===
        "currentcolor";
      const selectionOf = {
        page: [get("selection"), get("selection-foreground")],
        dark: [get("selection-dark"), get("foreground-on-hud")],
        brand: [get("selection-brand"), get("sticker-ink")],
      } as const;
      for (const p of all) {
        const surface = over(get(p.surface), page);
        const text = over(get(p.text), surface);
        // Not a reading pair: a hover tint's text, or a text this surface never carries.
        if (contrast(text, surface) < 3) continue;
        const [fill, ink] = selectionOf[p.mode];
        const selected = over(fill, surface);
        const c = contrast(
          over(p.mode === "page" && keepsColor ? get(p.text) : ink, selected),
          selected,
        );
        const shows = deltaE(selected, surface);
        if (c < 4.5 || shows < 5) {
          failures.push(
            `${theme || "default"}/${mode}: ${p.text} on ${p.surface} (${p.mode}) selected ${c.toFixed(2)}:1, shows ΔE ${shows.toFixed(1)} — ${p.where}`,
          );
        }
      }
    }
  }
  expect(failures).toEqual([]);
});
