#!/usr/bin/env node
// Optical alignment audit (design/foundations/alignment.md#checking-alignment).
//
// Renders every docs composition alone (the iframe example route) on a desktop
// and on a phone, finds every row whose parts are meant to sit on one line, and
// measures each part's optical centre against the row's main text:
//
//   - text by the pixels of one flat letter (H, E, x, n ...) for its baseline,
//     cap height or x-height, the rest from the font's metrics: on a line
//     without a fill, text of any size by its baseline; inside a chip, smaller
//     or other text by the middle of its x-height (of its cap height when it
//     has no lowercase), against the main text's;
//   - an icon, a pixel or anything else without text by its ink, from the pixels
//     it draws (a screenshot with and without it);
//   - a shape with words in it (a badge, a filled button) by its box.
//
// The reference is the row's main text (its largest, then boldest, first run):
// its cap-height middle for icons and shapes. Chromium rounds a line box's
// ascent and descent to whole pixels and floors its half-leading, which moves
// letters up to 0.5px; that share is computed for every text and reported
// apart, and only the rest is flagged when it reaches 0.75px. Inline chips are
// also checked against the sentence's baseline.
//
// Usage (start the docs first: `pnpm dev`, or `pnpm exec vp dev` in apps/doc):
//   node scripts/align-audit.mjs [--base http://localhost:5173] [--out align-audit/<name>]
//        [--only substring] [--threshold 0.75] [--no-images] [--workers 4]
//        [--half-pixel-only]
// Writes report.md, results.json and one overlay PNG per flagged row.
//
// Other pages than the docs:
//   --pages <file.json>  A JSON list of pages that render from their URL alone,
//                        each {"key", "url", "root"?, "group"?, "viewports"?}:
//                        `url` is resolved against --base, `root` (default
//                        body) limits the rows to one element, `viewports` is
//                        any of "desktop" and "phone" (default both).
//   --report-only        Write report.md and results.json from the pages that
//                        another harness measured into --out with auditPage().
//   --reset              Empty --out (made by this audit) and stop.
//
// From another Playwright harness (one that mounts its pages with its own
// fixtures, such as an app's visual-testing cases), import this file:
//
//   node scripts/align-audit.mjs --reset --out align-audit/<name>   (once, first)
//   const audit = await import("<raft-design>/scripts/align-audit.mjs");
//   await audit.routePinnedFonts(page);   // before the page loads, after the
//                                         // harness's own routes (the last
//                                         // route registered runs first)
//   ... load and settle the page ...
//   await audit.auditPage(page, { key, viewport, root, out });
//
// then `node scripts/align-audit.mjs --report-only --out align-audit/<name>`.
// The fonts are the ones in design/fonts: routePinnedFonts() answers Google
// Fonts' stylesheet, and a self-hosted latin Space Grotesk or Space Mono
// file, from there. A page is measured at its own density; under 2x the
// pixels it reads are coarser than the 0.75px threshold.

import { createRequire } from "node:module";
import {
  readdirSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  existsSync,
  realpathSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Reports go in align-audit/ in the repository (ignored by git), or a folder
// inside it. A folder is only ever emptied when the audit made it: it carries
// a marker file. Anything else is refused.
export const AUDIT_ROOT = path.join(root, "align-audit");
const MARKER = ".align-audit";
const DEFAULT_THRESHOLD = 0.75;

const VIEWPORTS = [
  { name: "desktop", viewport: { width: 1280, height: 1800 }, isMobile: false, hasTouch: false },
  { name: "phone", viewport: { width: 390, height: 1800 }, isMobile: true, hasTouch: true },
];

// ---- In the page ----------------------------------------------------------

function collect(rootSelector) {
  // A page measured before (light, then dark) keeps the ids of that run.
  for (const el of document.querySelectorAll("[data-audit-id], [data-audit-text]")) {
    delete el.dataset.auditId;
    delete el.dataset.auditText;
  }
  const scope = document.querySelector(rootSelector);
  if (!scope) throw new Error(`no element matches ${rootSelector}`);
  const ctx = document.createElement("canvas").getContext("2d");
  const alphaCache = new Map();
  const alpha = (color) => {
    if (!color || color === "transparent") return 0;
    if (alphaCache.has(color)) return alphaCache.get(color);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "rgba(0,0,0,0)";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const a = ctx.getImageData(0, 0, 1, 1).data[3] / 255;
    alphaCache.set(color, a);
    return a;
  };
  const visible = (el) => {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const isShape = (el) => {
    const cs = getComputedStyle(el);
    if (alpha(cs.backgroundColor) > 0.02 || cs.backgroundImage !== "none") return true;
    for (const side of ["Top", "Right", "Bottom", "Left"])
      if (parseFloat(cs[`border${side}Width`]) > 0 && alpha(cs[`border${side}Color`]) > 0.02)
        return true;
    return cs.boxShadow !== "none" && /inset/.test(cs.boxShadow);
  };
  const metricsCache = new Map();
  const metrics = (cs) => {
    const font = `${cs.fontStyle} ${cs.fontWeight} 1000px ${cs.fontFamily}`;
    if (!metricsCache.has(font)) {
      ctx.font = font;
      const x = ctx.measureText("x");
      const H = ctx.measureText("H");
      metricsCache.set(font, {
        x: x.actualBoundingBoxAscent / 1000,
        cap: H.actualBoundingBoxAscent / 1000,
        ascent: x.fontBoundingBoxAscent / 1000,
        descent: x.fontBoundingBoxDescent / 1000,
      });
    }
    return metricsCache.get(font);
  };
  const textNodes = (node) => {
    const out = [];
    const walk = (n) => {
      if (n.nodeType === 3) {
        if (n.textContent.trim() && visible(n.parentElement)) out.push(n);
      } else if (n.nodeType === 1 && visible(n) && n.tagName !== "svg") {
        for (const c of n.childNodes) walk(c);
      }
    };
    walk(node);
    return out;
  };
  const describeText = (t) => {
    const cs = getComputedStyle(t.parentElement);
    const size = parseFloat(cs.fontSize);
    const m = metrics(cs);
    const text = t.textContent;
    const first = text.search(/\S/);
    const range = document.createRange();
    range.setStart(t, first);
    range.setEnd(t, first + 1);
    const r = range.getClientRects()[0] ?? range.getBoundingClientRect();
    // The glyph's box is the font's content area. Chromium rounds the ascent
    // and the descent to whole pixels (to whole device pixels when its font
    // hinting is off, as in Slock's captures), and draws the baseline where
    // the rounded ascent ends.
    const unit = [1, window.devicePixelRatio].find(
      (k) =>
        Math.abs(
          Math.round(m.ascent * size * k) / k + Math.round(m.descent * size * k) / k - r.height,
        ) < 0.05,
    );
    const rounded = unit !== undefined;
    const ascent = rounded
      ? Math.round(m.ascent * size * unit) / unit
      : Math.round(m.ascent * size);
    const baseline = rounded
      ? r.top + ascent
      : r.top + (r.height - (m.ascent + m.descent) * size) / 2 + m.ascent * size;
    const word = text.trim();
    const caps = !/\p{Ll}/u.test(word);
    // Chromium's share: besides rounding the ascent and the descent it floors
    // the half-leading (in the same unit), so the baseline lands off where the
    // font's metrics put it in the line box
    // (alignment.md#a-control-and-its-label). Positive: the letters sit low.
    const L = cs.lineHeight === "normal" ? null : parseFloat(cs.lineHeight);
    const k = unit ?? 1;
    const renderer =
      L === null
        ? 0
        : Math.floor(((L - ascent - Math.round(m.descent * size * k) / k) * k) / 2) / k +
          ascent -
          ((L - (m.ascent + m.descent) * size) / 2 + m.ascent * size);
    // A flat letter to read from the pixels: one that stands on the baseline
    // and reaches the cap height (or the x-height) without overshoot, and is
    // drawn: in a truncated text the letters past the ellipsis are not.
    const rectOf = (i) => {
      const fr = document.createRange();
      fr.setStart(t, i);
      fr.setEnd(t, i + 1);
      return fr.getClientRects()[0];
    };
    const whole = document.createRange();
    whole.selectNodeContents(t);
    const textRight = whole.getBoundingClientRect().right;
    const drawn = (rect) => {
      for (let e = t.parentElement; e && e !== document.body; e = e.parentElement) {
        const ecs = getComputedStyle(e);
        // Only a clip: what a scroller hides is scrolled into view to be read.
        if (!/hidden|clip/.test(ecs.overflowX)) continue;
        // The ellipsis and the clip are at the content box's edges.
        const box = e.getBoundingClientRect();
        const left = box.left + parseFloat(ecs.borderLeftWidth) + parseFloat(ecs.paddingLeft);
        const right = box.right - parseFloat(ecs.borderRightWidth) - parseFloat(ecs.paddingRight);
        const cut = e.scrollWidth > e.clientWidth || textRight > right + 0.01;
        const ellipsis = ecs.textOverflow === "ellipsis" && cut ? size : 0;
        if (rect.left < left - 0.5 || rect.right > right - ellipsis + 0.5) return false;
      }
      return true;
    };
    const flatAt = (re) => {
      for (let i = 0; i < text.length; i++) {
        if (!re.test(text[i])) continue;
        const rect = rectOf(i);
        if (rect && drawn(rect)) return i;
      }
      return -1;
    };
    let flatIndex = flatAt(/[HEFILTNMKXZ]/);
    let flatKind = "cap";
    if (flatIndex < 0) {
      flatIndex = flatAt(/[xzvwnmru]/);
      flatKind = "x";
    }
    let flat = null;
    if (flatIndex >= 0) {
      const rect = rectOf(flatIndex);
      if (rect && Math.abs(rect.top - r.top) < size) {
        t.parentElement.dataset.auditText ??= String(Math.random()).slice(2);
        flat = {
          kind: flatKind,
          left: rect.left,
          right: rect.right,
          parent: t.parentElement.dataset.auditText,
        };
      }
    }
    return {
      text: word.slice(0, 28),
      size,
      weight: Number(cs.fontWeight),
      mono: /mono/i.test(cs.fontFamily.split(",")[0]),
      baseline,
      capMid: baseline - (m.cap * size) / 2,
      xMid: baseline - (m.x * size) / 2,
      cap: m.cap * size,
      xHeight: m.x * size,
      renderer,
      lineHeight: L,
      flat,
      caps,
      left: r.left,
      right: r.right,
    };
  };
  // Two texts of a part a line apart, one under the other (a title over its
  // subtitle). A text placed on its own (a count pinned to a corner) is not
  // a line of the part.
  const stacked = (part, size) => {
    const placed = (t) => {
      for (let e = t.parentElement; e && e !== part; e = e.parentElement)
        if (/absolute|fixed/.test(getComputedStyle(e).position)) return true;
      return false;
    };
    const lines = textNodes(part)
      .filter((t) => !placed(t))
      .map((t) => {
        const range = document.createRange();
        range.selectNodeContents(t);
        const box = range.getBoundingClientRect();
        return { baseline: describeText(t).baseline, left: box.left, right: box.right };
      });
    return lines.some((a) =>
      lines.some((b) => b.baseline - a.baseline >= size && b.left < a.right && a.left < b.right),
    );
  };
  const mainRun = (node) => {
    const runs = textNodes(node).map(describeText);
    if (!runs.length) return null;
    return runs.reduce((a, b) =>
      b.size > a.size + 0.01 || (Math.abs(b.size - a.size) < 0.01 && b.weight > a.weight) ? b : a,
    );
  };
  const label = (el) => {
    const slot = el.getAttribute?.("data-slot");
    const cls = (el.getAttribute?.("class") ?? "")
      .split(/\s+/)
      .filter(
        (c) =>
          !/^(hover|active|focus|data|aria|has|group|peer|motion|transition|duration|ease|outline|cursor|select|pointer)/.test(
            c,
          ),
      )
      .slice(0, 6)
      .join(".");
    return `${el.tagName?.toLowerCase()}${slot ? `[${slot}]` : ""}${cls ? `.${cls}` : ""}`;
  };

  let nextId = 0;
  const idOf = (el) => {
    if (!el.dataset.auditId) el.dataset.auditId = String(nextId++);
    return el.dataset.auditId;
  };

  // Turned: a sticker set at an angle has no horizontal line to sit on.
  const turned = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const t = getComputedStyle(e).transform;
      if (t !== "none") {
        const m = new DOMMatrixReadOnly(t);
        if (Math.abs(m.b) > 0.001 || Math.abs(m.c) > 0.001) return true;
      }
    }
    return false;
  };
  // A grid part over more than one row: `span 2` or more, or lines more than
  // one apart (`1 / 3`, `1 / -1` in a grid of several rows).
  const spansRows = (grid, part) => {
    if (/span ([2-9]|\d\d)/.test(`${part.gridRowStart} ${part.gridRowEnd}`)) return true;
    const start = parseInt(part.gridRowStart);
    let end = parseInt(part.gridRowEnd);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
    if (end < 0 || start < 0) {
      const tracks = grid.gridTemplateRows.split(/\s+/).filter((v) => v.endsWith("px")).length;
      if (start < 0) return false;
      end = tracks + 2 + end;
    }
    return end - start > 1;
  };
  const lineHeight = (cs) =>
    cs.lineHeight === "normal" ? parseFloat(cs.fontSize) * 1.3 : parseFloat(cs.lineHeight);
  const lines = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return new Set(
      [...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)),
    ).size;
  };

  const rows = [];
  // Marks that land on a half pixel of their line: a 9px light in an 18px
  // line, a 19px avatar in a 36px row. They blur at 1x and snap at 3x.
  const halfPixel = [];
  const isMark = (c) =>
    c.tagName === "svg" ||
    c.tagName === "IMG" ||
    c.matches(
      "[data-slot=status], [data-slot=avatar], [data-slot=task-status-icon], [data-slot=spinner]",
    );
  for (const el of [scope, ...scope.querySelectorAll("*")]) {
    if (el === document.body || el === document.documentElement) continue;
    if (el.closest("svg") || !visible(el)) continue;
    const cs = getComputedStyle(el);
    const flexRow =
      /flex/.test(cs.display) &&
      cs.flexDirection.startsWith("row") &&
      cs.flexWrap !== "wrap-reverse";
    const gridRow = /grid/.test(cs.display);
    if (!flexRow && !gridRow) continue;
    const align = cs.alignItems;
    // A row laid out at the top puts its parts on the first line of its text
    // (alignment.md#a-control-and-its-label): they are measured against it.
    const firstLine = /^(start|flex-start|self-start)$/.test(align);
    if (!firstLine && !/center|baseline/.test(align)) continue;
    if (turned(el)) continue;
    {
      const rowRect = el.getBoundingClientRect();
      const ecs = getComputedStyle(el);
      const contentTop = rowRect.top + parseFloat(ecs.borderTopWidth) + parseFloat(ecs.paddingTop);
      for (const c of el.children) {
        if (!visible(c)) continue;
        // The mark itself, or the one mark inside a slot that is not a line
        // of its own (a wrapper the size of the mark centres nothing).
        const mark = isMark(c)
          ? c
          : c.children.length === 1 && isMark(c.children[0])
            ? c.children[0]
            : null;
        if (!mark) continue;
        const m = mark.getBoundingClientRect();
        if (Math.abs(m.height - Math.round(m.height)) > 0.01) continue;
        const offset = m.top - contentTop;
        const frac = offset - Math.floor(offset);
        if (Math.abs(frac - 0.5) < 0.2) {
          halfPixel.push({
            row: label(el),
            mark: label(mark),
            size: m.height,
            line: rowRect.height,
            offset: Number(offset.toFixed(2)),
            slot: mark === c ? null : { desc: label(c), height: c.getBoundingClientRect().height },
          });
        }
      }
    }
    const items = [];
    for (const c of el.childNodes) {
      if (c.nodeType === 3) {
        if (c.textContent.trim())
          items.push({
            kind: "text",
            run: describeText(c),
            lines: lines(c),
            desc: `"${c.textContent.trim().slice(0, 20)}"`,
          });
        continue;
      }
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(c.tagName)) continue;
      if (c.nodeType !== 1 || !visible(c)) continue;
      const ccs = getComputedStyle(c);
      if (ccs.position === "absolute" || ccs.position === "fixed") continue;
      // In a row laid out at the top, a part that centres itself or spans
      // several rows (a card's trailing control, a leading tile over a title
      // and its description) has chosen its own line.
      if (firstLine && (/center|end|baseline/.test(ccs.alignSelf) || /span/.test(ccs.gridRowEnd)))
        continue;
      // In a grid of several rows (a list row's avatar beside its name and a
      // status line below it), a part over more than one row is not on the
      // line of any of them.
      if (gridRow && spansRows(cs, ccs)) continue;
      const r = c.getBoundingClientRect();
      // A column (a title over a description) is not a part of the row's line.
      if (c.tagName !== "svg" && /flex/.test(ccs.display) && /column/.test(ccs.flexDirection))
        continue;
      const run = c.tagName === "svg" ? null : mainRun(c);
      // A shape that fills the part (an avatar's fallback, a tile) makes it one.
      const filled =
        isShape(c) ||
        [...c.querySelectorAll("*")].some((d) => {
          const dr = d.getBoundingClientRect();
          return isShape(d) && dr.width >= r.width - 2 && dr.height >= r.height - 2;
        });
      if (filled && c !== el && (run === null || r.height <= 44)) {
        items.push({
          kind: "shape",
          top: r.top,
          bottom: r.bottom,
          desc: label(c),
          left: r.left,
          right: r.right,
          run,
        });
        continue;
      } else if (run) {
        // A block of several lines (a title over its description) is not one
        // line of a row: it is taller than two of its lines, or its texts stand
        // on baselines a line apart (a header's title over its subtitle, whose
        // box the line height does not tell).
        if (
          !firstLine &&
          ((r.height > lineHeight(getComputedStyle(c)) * 1.6 && r.height > run.size * 2) ||
            stacked(c, run.size))
        )
          continue;
        items.push({
          kind: "text",
          run,
          lines: lines(c),
          desc: label(c),
          left: r.left,
          right: r.right,
        });
      } else {
        items.push({
          kind: "ink",
          id: idOf(c),
          desc: label(c),
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
        });
      }
    }
    const texts = items.filter((i) => i.kind === "text");
    if (items.length < 2 || !texts.length) continue;
    // The main text; in a row laid out at the top, the main text of the
    // first line.
    const firstLineTexts = firstLine
      ? texts.filter(
          (t) => t.run.baseline - Math.min(...texts.map((u) => u.run.baseline)) < t.run.size * 0.5,
        )
      : texts;
    const ref = firstLineTexts.reduce((a, b) =>
      b.run.size > a.run.size + 0.01 ||
      (Math.abs(b.run.size - a.run.size) < 0.01 && b.run.weight > a.run.weight)
        ? b
        : a,
    );
    const r = el.getBoundingClientRect();
    if (r.height > (firstLine ? 160 : 48)) continue; // a block, not a line
    // Only what sits on the main text's line: in a wrapping row the rest moved
    // to another line.
    const top = ref.run.baseline - ref.run.size;
    const bottom = ref.run.baseline + ref.run.size * 0.35;
    const onLine = items.filter((i) => {
      if (i === ref) return true;
      if (i.kind === "text") return Math.abs(i.run.baseline - ref.run.baseline) < ref.run.size;
      // In a row laid out at the top, a shape taller than the line (an avatar
      // beside a title and a preview, a tile) lines up by its edge, not on the
      // first line (alignment.md#usage).
      if (firstLine && i.bottom - i.top > (ref.run.lineHeight ?? ref.run.size * 1.4) + 12)
        return false;
      return i.bottom > top && i.top < bottom && i.bottom - i.top <= 44;
    });
    if (onLine.length < 2) continue;
    items.length = 0;
    items.push(...onLine);
    rows.push({
      id: idOf(el),
      desc: label(el),
      slot: el.getAttribute("data-slot"),
      align,
      filled: isShape(el),
      rect: { left: r.left, top: r.top, width: r.width, height: r.height },
      ref: items.indexOf(ref),
      items,
    });
  }

  // Inline chips keep the sentence's baseline.
  const inline = [];
  for (const el of scope.querySelectorAll(
    ":scope p *, :scope li *, :scope td *, :scope [data-slot=markdown] *",
  )) {
    const cs = getComputedStyle(el);
    if (!/inline-(flex|block|grid)/.test(cs.display) || !visible(el) || el.closest("svg")) continue;
    const parent = el.parentElement;
    if (![...parent.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const run = mainRun(el);
    if (!run) continue;
    // A probe just before and just after the chip; at a wrap one of them lands
    // on the neighbouring line, so take the one on the chip's line.
    const probeAt = (before) => {
      const probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      parent.insertBefore(probe, before);
      const y = probe.getBoundingClientRect().top;
      probe.remove();
      return y;
    };
    const sentence = [probeAt(el), probeAt(el.nextSibling)].reduce((a, b) =>
      Math.abs(b - run.baseline) < Math.abs(a - run.baseline) ? b : a,
    );
    const r = el.getBoundingClientRect();
    inline.push({
      id: idOf(el),
      desc: label(el),
      text: run.text,
      deviation: run.baseline - sentence,
      rect: { left: r.left, top: r.top, width: r.width, height: r.height },
    });
  }
  return { rows, inline, halfPixel };
}

// Ink rows of an element from two screenshots, with and without it.
function inkFromShots([a, b, scale]) {
  return Promise.all(
    [a, b].map(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const x = c.getContext("2d");
      x.drawImage(img, 0, 0);
      return x.getImageData(0, 0, c.width, c.height);
    }),
  ).then(([on, off]) => {
    // The largest change in each row of pixels, as a share of the largest
    // anywhere: a row half covered by an edge counts half, so the edges are
    // read to a fraction of a device pixel.
    const cover = [];
    for (let j = 0; j < on.height; j++) {
      let m = 0;
      for (let i = 0; i < on.width; i++) {
        const o = (j * on.width + i) * 4;
        m = Math.max(
          m,
          Math.abs(on.data[o] - off.data[o]) +
            Math.abs(on.data[o + 1] - off.data[o + 1]) +
            Math.abs(on.data[o + 2] - off.data[o + 2]),
        );
      }
      cover.push(m);
    }
    const max = Math.max(...cover);
    if (max < 60) return null;
    const n = cover.map((v) => v / max);
    const first = n.findIndex((v) => v > 0.05);
    const last = n.length - 1 - [...n].reverse().findIndex((v) => v > 0.05);
    return { top: (first + 1 - n[first]) / scale, bottom: (last + n[last]) / scale };
  });
}

function drawOverlay({ lines, box }) {
  const layer = document.createElement("div");
  layer.dataset.auditOverlay = "";
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647";
  for (const l of lines) {
    const d = document.createElement("div");
    d.style.cssText = `position:fixed;left:${l.left}px;top:${l.y - 1 / 6}px;width:${l.width}px;height:${1 / 3}px;background:${l.color}`;
    layer.append(d);
  }
  const frame = document.createElement("div");
  frame.style.cssText = `position:fixed;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;outline:1px dashed rgb(0 0 0 / 0.15)`;
  layer.append(frame);
  document.body.append(layer);
}

// ---- Output ---------------------------------------------------------------

// The folder by its real path, as this module's own path is (a checkout
// reached through a symlink names the same folder).
const realFolder = (dir) => {
  let base = dir;
  const rest = [];
  while (!existsSync(base) && path.dirname(base) !== base) {
    rest.unshift(path.basename(base));
    base = path.dirname(base);
  }
  return path.join(realpathSync(base), ...rest);
};

function auditFolder(out) {
  const dir = realFolder(path.resolve(out ?? AUDIT_ROOT));
  if (dir !== AUDIT_ROOT && !dir.startsWith(AUDIT_ROOT + path.sep))
    throw new Error(`the output must be ${AUDIT_ROOT} or a folder inside it, not ${dir}`);
  return dir;
}

// What the audit writes in its folder; anything else there is left alone
// (another run's folder inside it, align-audit/slock in align-audit/).
const OWN = new Set([MARKER, "rows", "pages", "report.md", "results.json"]);

// The output folder, made when missing. A folder holding anything else and
// no marker was not made by the audit and is refused; `empty` empties what
// the audit wrote in one it made.
export function openAuditFolder(out, { empty = false } = {}) {
  const dir = auditFolder(out);
  if (existsSync(dir)) {
    const entries = readdirSync(dir);
    if (!entries.includes(MARKER) && entries.some((e) => !OWN.has(e)))
      throw new Error(
        `${dir} exists and was not made by this audit (no ${MARKER}); not touching it`,
      );
    if (empty)
      for (const e of entries) if (OWN.has(e)) rmSync(path.join(dir, e), { recursive: true });
  }
  mkdirSync(path.join(dir, "rows"), { recursive: true });
  mkdirSync(path.join(dir, "pages"), { recursive: true });
  writeFileSync(path.join(dir, MARKER), "Made by scripts/align-audit.mjs; emptied on every run.\n");
  return dir;
}

// ---- Fonts ----------------------------------------------------------------

const FONT_CSS = `
@font-face { font-family: "Space Grotesk"; src: url("/__audit-fonts/SpaceGrotesk-Variable.woff2") format("woff2"); font-weight: 300 700; }
@font-face { font-family: "Space Mono"; src: url("/__audit-fonts/SpaceMono-Regular.woff2") format("woff2"); font-weight: 400; }
@font-face { font-family: "Space Mono"; src: url("/__audit-fonts/SpaceMono-Bold.woff2") format("woff2"); font-weight: 700; }`;
const PINNED_FONTS = new Set([
  "SpaceGrotesk-Variable.woff2",
  "SpaceMono-Regular.woff2",
  "SpaceMono-Bold.woff2",
]);
// A page that serves the fonts itself (the files of Google Fonts' latin
// subset under their own names, a build adding a hash) gets the same files.
const SELF_HOSTED_FONTS = [
  [/\/space-grotesk-latin(?!-ext)(?![^/]*italic)[^/]*\.woff2$/i, "SpaceGrotesk-Variable.woff2"],
  [/\/space-mono-latin-400(?![^/]*italic)[^/]*\.woff2$/i, "SpaceMono-Regular.woff2"],
  [/\/space-mono-latin-700(?![^/]*italic)[^/]*\.woff2$/i, "SpaceMono-Bold.woff2"],
];
const pinnedFont = (pathname) => {
  if (pathname.startsWith("/__audit-fonts/")) {
    const name = pathname.split("/").pop();
    return PINNED_FONTS.has(name) ? name : undefined;
  }
  return SELF_HOSTED_FONTS.find(([pattern]) => pattern.test(pathname))?.[1];
};

// The design's fonts from the repository (design/fonts), not from Google Fonts
// or the page's own copies. `target` is a browser context or a page; `onFont`
// hears of each font request answered here.
export async function routePinnedFonts(target, { onFont } = {}) {
  await target.route(/fonts\.googleapis\.com/, (route) =>
    route.fulfill({ contentType: "text/css", body: FONT_CSS }),
  );
  await target.route(
    (url) => pinnedFont(url.pathname) !== undefined,
    (route) => {
      const url = new URL(route.request().url());
      onFont?.(url);
      return route.fulfill({
        contentType: "font/woff2",
        path: path.join(root, "design/fonts", pinnedFont(url.pathname)),
      });
    },
  );
}

// ---- Measuring one page ---------------------------------------------------

// A screenshot clip on whole device pixels: the pixels read from it are then
// where the arithmetic says, at any density (1x most of all).
const snap = ({ x, y, width, height }, scale) => {
  const x0 = Math.floor(x * scale) / scale;
  const y0 = Math.floor(y * scale) / scale;
  return {
    x: x0,
    y: y0,
    width: Math.ceil((x + width) * scale) / scale - x0,
    height: Math.ceil((y + height) * scale) / scale - y0,
  };
};

// No motion, no caret, and nothing under the pointer: the audit scrolls rows
// into view and reads their pixels twice, and a hover that comes and goes
// between the two reads (a row's hover fill) moves the ink it measures.
const FREEZE_CSS =
  "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;pointer-events:none!important}";

// Returns a function that lifts the freeze again: auditPage() calls it when it
// is done, so a test can go on clicking the page after measuring it.
export async function freezePage(page) {
  const style = await page.addStyleTag({ content: FREEZE_CSS });
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.fonts.ready);
  return () => style.evaluate((element) => element.remove()).catch(() => {});
}

// Measures the rows of a page that is loaded and settled, in its current
// viewport and scale. `key` and `viewport` name it in the report, `group`
// heads its section (default: the key up to its first /), `root` limits the
// rows to one element. Writes one file in <out>/pages/ (named after the key
// and the viewport) and the
// overlay of each flagged row; returns the same.
export async function auditPage(
  page,
  {
    key,
    viewport,
    root: rootSelector = "body",
    group = key.split("/")[0],
    out = AUDIT_ROOT,
    threshold = DEFAULT_THRESHOLD,
    images = true,
    halfPixelOnly = false,
    log = (line) => process.stdout.write(`${line}\n`),
  },
) {
  const OUT = openAuditFolder(out);
  // One file per page: every other character spelled out, so `a/b` and `a_b` differ.
  const slug = `${key}--${viewport}`.replace(
    /[^A-Za-z0-9.-]/g,
    (c) => `_${c.codePointAt(0).toString(16)}`,
  );
  const unfreeze = await freezePage(page);
  const scale = await page.evaluate(() => window.devicePixelRatio);
  const { rows, inline, halfPixel } = await page.evaluate(collect, rootSelector);
  const flags = [];
  let imageCount = 0;
  for (const row of halfPixelOnly ? [] : rows)
    try {
      // Ink of icons and other parts without text, from the pixels.
      for (const item of row.items) {
        if (item.kind !== "ink") continue;
        const handle = await page.$(`[data-audit-id="${item.id}"]`);
        if (!handle) continue;
        await handle.scrollIntoViewIfNeeded().catch(() => {});
        const box = await handle.boundingBox();
        if (!box || box.width < 1 || box.height < 1) continue;
        const clip = snap(
          {
            x: Math.max(0, box.x - 2),
            y: Math.max(0, box.y - 2),
            width: box.width + 4,
            height: box.height + 4,
          },
          scale,
        );
        const on = (await page.screenshot({ clip })).toString("base64");
        await handle.evaluate((el) => el.style.setProperty("visibility", "hidden", "important"));
        const off = (await page.screenshot({ clip })).toString("base64");
        await handle.evaluate((el) => el.style.removeProperty("visibility"));
        const ink = await page.evaluate(inkFromShots, [on, off, scale]).catch(() => null);
        // Scrolling moved the page: express the ink in the row's frame.
        const rowBox = await page.$eval(
          `[data-audit-id="${row.id}"]`,
          (el) => el.getBoundingClientRect().top,
        );
        if (ink) {
          item.inkTop = clip.y + ink.top - rowBox + row.rect.top;
          item.inkBottom = clip.y + ink.bottom - rowBox + row.rect.top;
        }
      }
      // Text from its pixels: the flat letter alone, with and without its colour.
      await page
        .$eval(`[data-audit-id="${row.id}"]`, (el) => el.scrollIntoView({ block: "center" }))
        .catch(() => {});
      for (const item of row.items) {
        if (item.kind !== "text" || !item.run.flat) continue;
        const { flat: flatAtCollect } = item.run;
        const rowTop = await page.$eval(
          `[data-audit-id="${row.id}"]`,
          (el) => el.getBoundingClientRect().top,
        );
        // The page may have scrolled since the row was collected, across
        // too (a scroller brings the row into view): move both edges.
        const dx =
          (await page.$eval(
            `[data-audit-id="${row.id}"]`,
            (el) => el.getBoundingClientRect().left,
          )) - row.rect.left;
        const flat = {
          ...flatAtCollect,
          left: flatAtCollect.left + dx,
          right: flatAtCollect.right + dx,
        };
        const shift = rowTop - row.rect.top;
        // Only the letter's own line: the same columns on the next line of
        // a wrapping text would read as the same letter.
        const run = item.run;
        const letterTop = rowTop + (run.baseline - row.rect.top) - run.size * 1.1;
        const clip = snap(
          {
            x: Math.max(0, flat.left),
            y: Math.max(0, letterTop),
            width: Math.max(1, flat.right - flat.left),
            height: run.size * 1.5,
          },
          scale,
        );
        if (rowTop + row.rect.height < 0 || flat.right <= 0) continue;
        const on = (await page.screenshot({ clip })).toString("base64");
        await page.$eval(`[data-audit-text="${flat.parent}"]`, (el) => {
          el.style.setProperty("color", "transparent", "important");
          el.style.setProperty("-webkit-text-fill-color", "transparent", "important");
        });
        const off = (await page.screenshot({ clip })).toString("base64");
        await page.$eval(`[data-audit-text="${flat.parent}"]`, (el) => {
          el.style.removeProperty("color");
          el.style.removeProperty("-webkit-text-fill-color");
        });
        const ink = await page.evaluate(inkFromShots, [on, off, scale]).catch(() => null);
        if (!ink) continue;
        const top = clip.y + ink.top - shift;
        const bottom = clip.y + ink.bottom - shift;
        run.measured = "pixels";
        run.baseline = bottom;
        if (flat.kind === "cap") {
          run.capMid = (top + bottom) / 2;
          run.xMid = bottom - run.xHeight / 2;
        } else {
          run.xMid = (top + bottom) / 2;
          run.capMid = bottom - run.cap / 2;
        }
      }
      const ref = row.items[row.ref];
      const parts = [];
      for (const [index, item] of row.items.entries()) {
        if (index === row.ref) continue;
        let centre;
        let against;
        let how;
        if (item.kind === "text") {
          // Text in the same face and size is one line of text: it shares
          // the baseline. So does text of another size in a row laid out on
          // the baseline without a fill (a sender line). Anything else, a
          // smaller note in a chip or beside a label, centres its x-height.
          const sameType =
            Math.abs(item.run.size - ref.run.size) < 0.5 && item.run.mono === ref.run.mono;
          // Text of another size on a line without a fill (a name and its
          // note, a sender line) shares the baseline
          // (alignment.md#text-of-different-sizes-on-one-line); only inside
          // a chip does a smaller note centre its letters on the label's.
          if (sameType || !row.filled) {
            centre = item.run.baseline;
            against = ref.run.baseline;
            how = "baseline";
          } else if (item.run.caps) {
            // Capitals and figures have no x-height: their middle is the
            // cap height's.
            centre = item.run.capMid;
            against = ref.run.capMid;
            how = "cap-height middle";
          } else {
            centre = item.run.xMid;
            against = ref.run.xMid;
            how = "x-height middle";
          }
        } else if (item.kind === "shape" && row.align === "baseline" && item.run) {
          // A badge in a line laid out on the baseline lines up by its
          // words (alignment.md#text-of-different-sizes-on-one-line).
          centre = item.run.baseline;
          against = ref.run.baseline;
          how = "baseline";
        } else if (item.kind === "shape") {
          centre = (item.top + item.bottom) / 2;
          against = ref.run.capMid;
          how = "box middle vs cap-height middle";
        } else {
          if (item.inkTop === undefined) continue;
          centre = (item.inkTop + item.inkBottom) / 2;
          against = ref.run.capMid;
          how = "ink middle vs cap-height middle";
        }
        const measured = centre - against;
        // What Chromium's rounding moved: the main text by its share, a
        // text part by its own. The rest is ours.
        // In a row laid out on the baseline the browser lines the baselines
        // up itself, so its rounding moves both texts alike.
        const renderer =
          how === "baseline" && row.align === "baseline"
            ? 0
            : (item.kind === "text" ? item.run.renderer : 0) - ref.run.renderer;
        parts.push({
          index,
          desc: item.kind === "text" ? `${item.desc} ${JSON.stringify(item.run.text)}` : item.desc,
          kind: item.kind,
          centre,
          against,
          how,
          measured,
          renderer,
          deviation: measured - renderer,
        });
      }
      const worst = parts.reduce(
        (a, b) => (Math.abs(b.deviation) > Math.abs(a?.deviation ?? 0) ? b : a),
        null,
      );
      if (!worst || Math.abs(worst.deviation) < threshold) continue;
      const flag = {
        key,
        group,
        viewport,
        row: row.desc,
        slot: row.slot,
        align: row.align,
        reference: `${ref.desc} ${JSON.stringify(ref.run.text)}`,
        parts: parts.filter((p) => Math.abs(p.deviation) >= threshold),
        deviation: worst.deviation,
      };
      if (images) {
        const handle = await page.$(`[data-audit-id="${row.id}"]`);
        await handle.scrollIntoViewIfNeeded().catch(() => {});
        const geo = await page.evaluate(
          ([id, items, refIndex, rect]) => {
            const el = document.querySelector(`[data-audit-id="${id}"]`);
            const r = el.getBoundingClientRect();
            return {
              dy: r.top - rect.top,
              dx: r.left - rect.left,
              box: { left: r.left, top: r.top, width: r.width, height: r.height },
            };
          },
          [row.id, row.items, row.ref, row.rect],
        );
        const lines = [
          {
            left: geo.box.left - 6,
            width: geo.box.width + 12,
            y: flag.parts[0].against + geo.dy,
            color: "rgb(37 99 235)",
          },
        ];
        for (const p of parts) {
          const item = row.items[p.index];
          const left = (item.kind === "text" ? (item.left ?? item.run.left) : item.left) + geo.dx;
          const right =
            (item.kind === "text" ? (item.right ?? item.run.right) : item.right) + geo.dx;
          lines.push({
            left: left ?? geo.box.left,
            width: Math.max(4, (right ?? left + 8) - (left ?? 0)),
            y: p.centre + geo.dy,
            color: Math.abs(p.deviation) >= threshold ? "rgb(220 38 38)" : "rgb(22 163 74)",
          });
        }
        await page.evaluate(drawOverlay, { lines, box: geo.box });
        const file = `rows/${slug}-${String(imageCount++).padStart(3, "0")}.png`;
        const pad = 8;
        await page.screenshot({
          path: path.join(OUT, file),
          clip: {
            x: Math.max(0, geo.box.left - pad),
            y: Math.max(0, geo.box.top - pad),
            width: geo.box.width + pad * 2,
            height: geo.box.height + pad * 2,
          },
        });
        await page.evaluate(() => document.querySelector("[data-audit-overlay]")?.remove());
        flag.image = file;
      }
      flags.push(flag);
    } catch (error) {
      log(`${viewport} ${key}: row ${row.desc}: ${error.message.split("\n")[0]}`);
    }
  for (const chip of inline) {
    if (Math.abs(chip.deviation) < threshold) continue;
    flags.push({
      key,
      group,
      viewport,
      row: `${chip.desc} in a sentence`,
      align: "sentence baseline",
      reference: "the sentence's baseline",
      parts: [{ desc: JSON.stringify(chip.text), how: "baseline", deviation: chip.deviation }],
      deviation: chip.deviation,
    });
  }
  const result = {
    key,
    group,
    viewport,
    root: rootSelector,
    scale,
    rowsChecked: rows.length,
    inlineChecked: inline.length,
    threshold,
    flags,
    halfPixel: halfPixel.map((h) => ({ key, viewport, ...h })),
  };
  writeFileSync(path.join(OUT, "pages", `${slug}.json`), JSON.stringify(result, null, 2));
  await unfreeze();
  return result;
}

// ---- Report ---------------------------------------------------------------

// report.md and results.json from every page measured into `out`.
export function writeReport(out = AUDIT_ROOT) {
  const OUT = openAuditFolder(out);
  const dir = path.join(OUT, "pages");
  const pages = (existsSync(dir) ? readdirSync(dir) : [])
    .filter((file) => file.endsWith(".json"))
    .sort((a, b) => a.localeCompare(b))
    .map((file) => JSON.parse(readFileSync(path.join(dir, file), "utf8")));
  const threshold = pages.length ? Math.min(...pages.map((p) => p.threshold)) : DEFAULT_THRESHOLD;
  const flags = pages
    .flatMap((p) => p.flags)
    .sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation));
  const halves = pages.flatMap((p) => p.halfPixel);
  const rowsChecked = pages.reduce((n, p) => n + p.rowsChecked, 0);
  const inlineChecked = pages.reduce((n, p) => n + p.inlineChecked, 0);
  writeFileSync(
    path.join(OUT, "results.json"),
    JSON.stringify(
      { pages: pages.length, rowsChecked, inlineChecked, threshold, flags, halfPixel: halves },
      null,
      2,
    ),
  );
  const file = path.join(OUT, "report.md");
  writeFileSync(file, report(flags, rowsChecked, inlineChecked, halves, threshold));
  return { pages: pages.length, flags: flags.length, rowsChecked, inlineChecked, file };
}

function report(flags, rowsChecked, inlineChecked, halves, threshold) {
  const byComponent = new Map();
  for (const f of flags) {
    const component = f.group ?? f.key.split("/")[0];
    if (!byComponent.has(component)) byComponent.set(component, []);
    byComponent.get(component).push(f);
  }
  const groups = [...byComponent.entries()].sort(
    (a, b) =>
      Math.max(...b[1].map((f) => Math.abs(f.deviation))) -
      Math.max(...a[1].map((f) => Math.abs(f.deviation))),
  );
  const lines = [
    "# Optical alignment audit",
    "",
    `${rowsChecked} rows and ${inlineChecked} inline chips checked; ${flags.length} rows have a part ${threshold}px or more off the row's main text, after taking out what Chromium's line-box rounding moved. Deviation is in CSS pixels, positive when the part sits low.`,
    "",
    "| Component | Flagged rows | Worst |",
    "| --- | --- | --- |",
    ...groups.map(
      ([c, fs]) =>
        `| ${c} | ${fs.length} | ${Math.max(...fs.map((f) => Math.abs(f.deviation))).toFixed(2)}px |`,
    ),
    "",
  ];
  for (const [component, fs] of groups) {
    lines.push(`## ${component}`, "");
    for (const f of fs.sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation))) {
      lines.push(
        `### ${f.deviation > 0 ? "+" : ""}${f.deviation.toFixed(2)}px · ${f.key} · ${f.viewport}`,
        "",
      );
      lines.push(`- Row: \`${f.row}\` (${f.align})`, `- Reference: ${f.reference}`);
      const fmt = (v) => `${v > 0 ? "+" : ""}${v.toFixed(2)}px`;
      for (const p of f.parts)
        lines.push(
          `- \`${p.desc}\`: ${fmt(p.deviation)} (${p.how})${p.renderer === undefined ? "" : `; measured ${fmt(p.measured)}, of which Chromium's line-box rounding ${fmt(p.renderer)}`}`,
        );
      if (f.image) lines.push("", `![](${f.image})`);
      lines.push("");
    }
  }
  // Marks on a half pixel, one line per kind of row and mark.
  const kinds = new Map();
  for (const h of halves) {
    const k = `${h.row} | ${h.mark} | ${h.size}px in ${h.slot ? `a ${h.slot.height}px slot in ` : ""}a ${h.line}px line`;
    if (!kinds.has(k)) kinds.set(k, new Set());
    kinds.get(k).add(`${h.key} (${h.viewport})`);
  }
  lines.push(
    "## Marks on a half pixel",
    "",
    `For information, not flagged: ${kinds.size} kinds of mark sit a half pixel off their line, centred in a box whose size differs from theirs by an odd number of pixels. That leaves them up to 0.5px off in a given engine, which does not show in a row, so it is not corrected (alignment.md#a-control-and-its-label).`,
    "",
  );
  for (const [k, where] of [...kinds].sort())
    lines.push(
      `- \`${k}\`: ${[...where].slice(0, 4).join(", ")}${where.size > 4 ? ` and ${where.size - 4} more` : ""}`,
    );
  return lines.join("\n");
}

// ---- Command line ---------------------------------------------------------

function compositions(only) {
  const modules = path.join(root, "apps/doc/src/modules");
  const keys = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".composition.tsx"))
        keys.push(path.relative(modules, full).replace(/\.composition\.tsx$/, ""));
    }
  };
  walk(modules);
  return keys.filter((k) => k.includes(only)).sort();
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (name, fallback) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? args[i + 1] : fallback;
  };
  const BASE = opt("base", "http://localhost:5173");
  const ONLY = opt("only", "");
  const THRESHOLD = Number(opt("threshold", String(DEFAULT_THRESHOLD)));
  const IMAGES = !args.includes("--no-images");
  // Only list marks that land on a half pixel (fast: no screenshots).
  const HALF_ONLY = args.includes("--half-pixel-only");
  const PAGES = opt("pages", null);
  const WORKERS = Number(opt("workers", "4"));
  let OUT;
  try {
    OUT = auditFolder(opt("out", AUDIT_ROOT));
    if (args.includes("--reset")) {
      openAuditFolder(OUT, { empty: true });
      return;
    }
    if (!args.includes("--report-only")) openAuditFolder(OUT, { empty: true });
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }

  if (!args.includes("--report-only")) {
    // Each page: where it is, which element holds its rows, and in which viewports.
    const entries = PAGES
      ? JSON.parse(readFileSync(path.resolve(PAGES), "utf8"))
          .filter((p) => p.key.includes(ONLY))
          .map((p) => ({ ...p, url: new URL(p.url, BASE).href, root: p.root ?? "body" }))
      : compositions(ONLY).map((key) => ({
          key,
          url: `${BASE}/iframe/example?path=${encodeURIComponent(key)}&mode=light`,
          root: "body",
          ready: "[data-preview-theme], body *",
        }));

    // The Playwright this repository pins.
    const pnpmDir = path.join(root, "node_modules/.pnpm");
    const pwDir = readdirSync(pnpmDir).find((d) => d.startsWith("playwright-core@"));
    const { chromium } = createRequire(import.meta.url)(
      path.join(pnpmDir, pwDir, "node_modules/playwright-core"),
    );
    const browser = await chromium.launch();
    const worker = async (vp, queue) => {
      const context = await browser.newContext({
        ...vp,
        deviceScaleFactor: 3,
        reducedMotion: "reduce",
      });
      await routePinnedFonts(context);
      const page = await context.newPage();
      for (let job = queue.shift(); job; job = queue.shift()) {
        const { key, url, root: rootSelector, group, ready } = job;
        try {
          await page.goto(url, { waitUntil: "load", timeout: 30000 });
          await freezePage(page);
          await page.waitForFunction(
            (selector) => document.querySelector(selector),
            ready ?? rootSelector,
            {
              timeout: 10000,
            },
          );
          await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
          await page.waitForTimeout(300);
          const result = await auditPage(page, {
            key,
            viewport: vp.name,
            root: rootSelector,
            group,
            out: OUT,
            threshold: THRESHOLD,
            images: IMAGES,
            halfPixelOnly: HALF_ONLY,
          });
          process.stdout.write(`${vp.name} ${key}: ${result.rowsChecked} rows\n`);
        } catch (error) {
          process.stdout.write(`${vp.name} ${key}: ERROR ${error.message.split("\n")[0]}\n`);
        }
      }
      await context.close();
    };
    // Each worker takes the next page for its own viewport.
    await Promise.all(
      VIEWPORTS.flatMap((vp) => {
        const queue = entries.filter((e) => !e.viewports || e.viewports.includes(vp.name));
        return Array.from({ length: Math.max(1, Math.floor(WORKERS / VIEWPORTS.length)) }, () =>
          worker(vp, queue),
        );
      }),
    );
    await browser.close();
  }

  const summary = writeReport(OUT);
  process.stdout.write(
    `\n${summary.flags} flagged rows of ${summary.rowsChecked} rows and ${summary.inlineChecked} inline chips on ${summary.pages} pages. ${summary.file}\n`,
  );
}

// Run from the command line, not when imported by another harness.
// The real path on both sides: Node gives this module's real path, the
// command line the path as typed (a symlinked checkout).
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(realpathSync(path.resolve(process.argv[1]))).href
)
  await main();
