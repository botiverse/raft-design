import { useLayoutEffect } from "react";
import { ownerDocument, ownerWindow } from "../../lib/owner-window";

/**
 * The least room a one-line row leaves its message beside a status's word: the
 * larger of its place and its sender ("#launch-week · Mira: "), measured, with
 * 4em more for the first letters of what was said and the line's ellipsis,
 * and 10rem, so a message with neither keeps a few words.
 */
const messageRoom = { minRem: 10, afterSenderEm: 4 };

const statusWord = "[data-inbox-item-status-word]";
const statusPart = `${statusWord}, [data-slot=inbox-item-status-pixel]`;
const marksPart = ":scope > [data-slot=inbox-item-marks]";
const prefixPart = "[data-slot=inbox-item-location], [data-slot=inbox-item-sender]";
const pixelAttribute = "data-status-pixel";

/**
 * The widths of a status's word and of a message's place and sender depend
 * only on their text, their classes and their font, not on the line. Each is
 * kept per element, with what it depends on (`widthKey`) and the fonts its
 * document had loaded, and used while the element can't be read whole: a word
 * hidden by its pixel, a place or a sender split or cut by the line.
 */
const widths = new WeakMap<Element, { width: number; key: string; fonts: number }>();
const fontGenerations = new WeakMap<Document, number>();

function fontGeneration(doc: Document): number {
  let generation = fontGenerations.get(doc);
  if (generation === undefined) {
    generation = 0;
    fontGenerations.set(doc, generation);
    doc.fonts?.addEventListener("loadingdone", () => {
      fontGenerations.set(doc, (fontGenerations.get(doc) ?? 0) + 1);
    });
  }
  return generation;
}

/** What an element's width depends on, read from its computed style (read-only, shown or not). */
function widthKey(el: Element): string {
  const style = ownerWindow(el).getComputedStyle(el);
  return [el.className, style.font, style.letterSpacing, style.wordSpacing, el.textContent].join(
    "|",
  );
}

function keptWidth(el: Element): number | null {
  const kept = widths.get(el);
  if (!kept || kept.fonts !== fontGeneration(ownerDocument(el))) return null;
  return kept.key === widthKey(el) ? kept.width : null;
}

function keepWidth(el: Element, width: number) {
  widths.set(el, { width, key: widthKey(el), fonts: fontGeneration(ownerDocument(el)) });
}

/** A word's width, read while it shows. */
function shownWord(word: HTMLElement): number | null {
  return word.getClientRects().length ? word.getBoundingClientRect().width : null;
}

/**
 * A place's or a sender's width, read only while it is whole: one rect, with
 * what follows it in the message on the same line. A span the line cuts at
 * its end draws the line's ellipsis in its box and loses its trailing space,
 * so its rect says nothing about its width.
 */
function wholePrefix(el: HTMLElement, message: HTMLElement): number | null {
  const rects = el.getClientRects();
  if (rects.length !== 1) return null;
  const rect = rects[0]!;
  const rest = ownerDocument(el).createRange();
  rest.setStartAfter(el);
  rest.setEnd(message, message.childNodes.length);
  const next = Array.from(rest.getClientRects()).find((r) => r.width > 0);
  if (!next) return null;
  const middle = (next.top + next.bottom) / 2;
  return middle > rect.top && middle < rect.bottom ? rect.width : null;
}

type LineParts = {
  marks: HTMLElement;
  words: HTMLElement[];
  message?: HTMLElement;
  prefixes: HTMLElement[];
};

function lineParts(line: HTMLElement): LineParts | null {
  const marks = line.querySelector<HTMLElement>(marksPart);
  if (!marks) return null;
  const words = Array.from(marks.querySelectorAll<HTMLElement>(statusWord));
  if (!words.length) return null;
  const message = Array.from(line.children).find(
    (child): child is HTMLElement => child !== marks && child.querySelector(prefixPart) !== null,
  );
  const prefixes = message ? Array.from(message.querySelectorAll<HTMLElement>(prefixPart)) : [];
  return { marks, words, message, prefixes };
}

/**
 * The parts of a line whose widths can't be read now and aren't kept: they
 * have to be laid out whole once (`readWhole`). Reads only.
 */
function unknownWidths(line: HTMLElement): { words: HTMLElement[]; messages: HTMLElement[] } {
  const parts = lineParts(line);
  if (!parts) return { words: [], messages: [] };
  const words = parts.words.filter((word) => shownWord(word) === null && keptWidth(word) === null);
  const { message } = parts;
  const cut =
    message &&
    parts.prefixes.some((el) => wholePrefix(el, message) === null && keptWidth(el) === null);
  return { words, messages: cut ? [message] : [] };
}

/**
 * Lays out every given word shown and every given message on one line at
 * once, reads and keeps their widths, and puts them back: one layout for all
 * the lines of a frame. The only writes the measuring does, for an element
 * never seen whole: a word first laid out already hidden, a sender first laid
 * out cut.
 */
function readWhole(words: HTMLElement[], messages: HTMLElement[]) {
  if (!words.length && !messages.length) return;
  const touched = [...words, ...messages];
  const saved = touched.map((el) => el.getAttribute("style"));
  for (const word of words) word.style.display = "inline-flex";
  for (const message of messages) message.style.whiteSpace = "nowrap";
  for (const word of words) {
    const width = word.getBoundingClientRect().width;
    // Hidden by a wrapper of its own: there is nothing to keep.
    if (width > 0) keepWidth(word, width);
  }
  for (const message of messages) {
    for (const el of Array.from(message.querySelectorAll<HTMLElement>(prefixPart))) {
      keepWidth(el, el.getBoundingClientRect().width);
    }
  }
  touched.forEach((el, i) => {
    const style = saved[i];
    if (style === null || style === undefined) el.removeAttribute("style");
    else el.setAttribute("style", style);
  });
}

/**
 * The width an `InboxItemLine` needs to show its statuses' words: the gap, the
 * marks with the words in them, and the message's room (`messageRoom`); `null`
 * with no status in its marks. Every width is the one it would have with the
 * words shown and the message on one line, whatever the line shows now, so
 * it depends only on the line's content, not on its width or on what the
 * status shows. Deciding on the message's own width would flap: the pixel
 * gives the message the word's room, and with it the word would come back.
 *
 * It only reads, so the measurements of every row in a frame share one
 * layout. A word hidden by its pixel, and a place or a sender the line splits
 * or cuts, have the widths they had whole (`readWhole` lays out one never
 * seen whole); a word with no width at all counts as none. Only the place's
 * margin is counted between the place and the sender, as `InboxItemLocation`
 * spaces them; text between the two isn't.
 */
export function statusWordsNeed(line: HTMLElement): number | null {
  const parts = lineParts(line);
  if (!parts) return null;
  const { marks, words, message, prefixes } = parts;
  const view = ownerWindow(line);
  const lineGap = parseFloat(view.getComputedStyle(line).columnGap) || 0;
  const marksGap = parseFloat(view.getComputedStyle(marks).columnGap) || 0;
  const rem = parseFloat(view.getComputedStyle(ownerDocument(line).documentElement).fontSize);
  // The marks' other children (the count, the @ sticker, muted, a draft) keep
  // their widths whatever the status shows; one holding a status is the status's.
  let marksWidth = 0;
  let items = 0;
  for (const child of Array.from(marks.children)) {
    if (child.matches(statusPart) || child.querySelector(statusPart)) continue;
    if (!child.getClientRects().length) continue;
    marksWidth += child.getBoundingClientRect().width;
    items += 1;
  }
  for (const word of words) {
    const shown = shownWord(word);
    if (shown !== null) keepWidth(word, shown);
    marksWidth += shown ?? keptWidth(word) ?? 0;
    items += 1;
  }
  let room = messageRoom.minRem * rem;
  if (message) {
    let prefix = 0;
    prefixes.forEach((el, i) => {
      const whole = wholePrefix(el, message);
      if (whole !== null) keepWidth(el, whole);
      prefix += whole ?? keptWidth(el) ?? 0;
      const style = view.getComputedStyle(el);
      if (i > 0) prefix += parseFloat(style.marginInlineStart) || 0;
      if (i < prefixes.length - 1) prefix += parseFloat(style.marginInlineEnd) || 0;
    });
    const fontSize = parseFloat(view.getComputedStyle(message).fontSize);
    room = Math.max(room, prefix + messageRoom.afterSenderEm * fontSize);
  }
  return lineGap + marksWidth + marksGap * (items - 1) + room;
}

/**
 * The line's width at rest. With a mouse, `InboxItemContent` ends its lines
 * short of hover-revealed actions only while they show (hover, keyboard focus,
 * the active row, an open menu): that room is given back, so pointing at a
 * row or selecting it never changes its status. On a touch screen the actions
 * show at rest, and their room is the line's for good.
 */
function restWidth(line: HTMLElement): number {
  const width = line.getBoundingClientRect().width;
  const content = line.closest<HTMLElement>("[data-slot=inbox-item-content]");
  if (!content?.querySelector(":scope > [data-reveal=hover]")) return width;
  const view = ownerWindow(line);
  if (view.matchMedia("(pointer: coarse)").matches) return width;
  return width + (parseFloat(view.getComputedStyle(content).paddingRight) || 0);
}

/** One per line, however many statuses its marks hold. */
type LineFit = {
  line: HTMLElement;
  view: Window & typeof globalThis;
  /** What the words need, measured again when `stale`. */
  need: number | null;
  stale: boolean;
  statuses: number;
  disconnect: () => void;
};

/**
 * Whether the fit can be decided now, reads only: not while the line is in a
 * hidden subtree (it has no widths), nor while a word it has never seen whole
 * is hidden by the row's own query (narrower than 360px), which shows the
 * pixel whatever this decides: it is measured when the row widens.
 */
function decidable(fit: LineFit): boolean {
  const { line } = fit;
  if (!line.isConnected || !line.getClientRects().length) return false;
  if (!fit.stale || line.hasAttribute(pixelAttribute)) return true;
  return !unknownWidths(line).words.length;
}

function decide(fit: LineFit): boolean {
  if (fit.stale) {
    fit.need = statusWordsNeed(fit.line);
    fit.stale = false;
  }
  return fit.need !== null && restWidth(fit.line) < fit.need;
}

type Queue = {
  soon: Set<LineFit>;
  frame: Set<LineFit>;
  microtask: boolean;
  animationFrame: number;
};
const queues = new WeakMap<Window, Queue>();

/**
 * Every line's reads first, then every line's writes: the lines of a frame
 * share one layout, two when some width has to be laid out whole first.
 */
function flush(view: Window, fits: Set<LineFit>) {
  const due = Array.from(fits).filter(decidable);
  fits.clear();
  const unknown = due.filter((fit) => fit.stale).map((fit) => unknownWidths(fit.line));
  readWhole(
    unknown.flatMap((parts) => parts.words),
    unknown.flatMap((parts) => parts.messages),
  );
  const answers = due.map((fit) => {
    try {
      return decide(fit);
    } catch (error) {
      view.reportError(error);
      return null;
    }
  });
  due.forEach(({ line }, i) => {
    const pixel = answers[i];
    if (pixel === null || pixel === undefined) return;
    if (pixel !== line.hasAttribute(pixelAttribute)) line.toggleAttribute(pixelAttribute, pixel);
  });
}

/**
 * Queues a line's decision with every other line's of its window: `soon` at
 * the end of the current task, before the frame is painted (a row just
 * rendered); `frame` in the next animation frame, once however many times it
 * is asked for before it (a resize, a change of content, a font).
 */
function schedule(fit: LineFit, when: "soon" | "frame") {
  const { view } = fit;
  let queue = queues.get(view);
  if (!queue) {
    queue = { soon: new Set(), frame: new Set(), microtask: false, animationFrame: 0 };
    queues.set(view, queue);
  }
  const q = queue;
  if (when === "soon") {
    q.frame.delete(fit);
    q.soon.add(fit);
    if (q.microtask) return;
    q.microtask = true;
    view.queueMicrotask(() => {
      q.microtask = false;
      flush(view, q.soon);
    });
    return;
  }
  if (q.soon.has(fit)) return;
  q.frame.add(fit);
  if (q.animationFrame) return;
  q.animationFrame = view.requestAnimationFrame(() => {
    q.animationFrame = 0;
    flush(view, q.frame);
  });
}

const lineFits = new WeakMap<HTMLElement, LineFit>();

function connect(line: HTMLElement, view: Window & typeof globalThis): LineFit {
  const fit: LineFit = { line, view, need: null, stale: true, statuses: 0, disconnect: () => {} };
  const resize = new view.ResizeObserver(() => schedule(fit, "frame"));
  resize.observe(line);
  const changed = () => {
    fit.stale = true;
    schedule(fit, "frame");
  };
  const mutation = new view.MutationObserver(changed);
  mutation.observe(line, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["class", "hidden"],
  });
  const doc = ownerDocument(line);
  fontGeneration(doc);
  doc.fonts?.addEventListener("loadingdone", changed);
  fit.disconnect = () => {
    const queue = queues.get(view);
    queue?.soon.delete(fit);
    queue?.frame.delete(fit);
    resize.disconnect();
    mutation.disconnect();
    doc.fonts?.removeEventListener("loadingdone", changed);
    line.removeAttribute(pixelAttribute);
  };
  return fit;
}

/**
 * Sets `data-status-pixel` on the `InboxItemLine` around `part` while the
 * line at rest is narrower than its statuses' words need
 * (`statusWordsNeed`), and takes it off when they fit again: the recipe does
 * the rest. A line has one of these however many statuses it holds. A row
 * just rendered decides before its first frame is painted; what the words
 * need is measured then, and again in the next animation frame when the
 * line's content changes (its text, its children, a class or `hidden`) or a
 * web font arrives. A resize of the line only compares its width with that,
 * in the next animation frame. All the lines of a window decide together:
 * every read, then every write. Switching the status changes the message's
 * width, never the line's, so a decision can't start another. Rendered on a
 * server, the word shows until this runs.
 */
export function useInboxItemStatusRoom(part: HTMLElement | null) {
  useLayoutEffect(() => {
    const line = part?.closest<HTMLElement>("[data-slot=inbox-item-line]");
    const marks = line?.querySelector<HTMLElement>(marksPart);
    if (!line || !marks || !marks.contains(part!)) return undefined;
    const view = ownerWindow(line);
    if (typeof view.ResizeObserver === "undefined") return undefined;
    let fit = lineFits.get(line);
    if (!fit) {
      fit = connect(line, view);
      lineFits.set(line, fit);
    }
    const own = fit;
    own.statuses += 1;
    own.stale = true;
    schedule(own, "soon");
    return () => {
      own.statuses -= 1;
      if (own.statuses > 0) {
        own.stale = true;
        schedule(own, "frame");
        return;
      }
      own.disconnect();
      lineFits.delete(line);
    };
  }, [part]);
}
