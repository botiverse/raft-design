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

/**
 * The width an `InboxItemLine` needs to show its statuses' words: the gap, the
 * marks with the words in them, and the message's room (`messageRoom`); `null`
 * with no status in its marks. Every width is read as it would be with the
 * words shown and the message on one line, whatever the line shows now (a
 * word hidden by its pixel is shown for the read, and the message's wrapping
 * turned off, then both are put back), so it depends only on the line's
 * content, not on its width or on what the status shows. Deciding on the
 * message's own width would flap: the pixel gives the message the word's
 * room, and with it the word would come back.
 */
export function statusWordsNeed(line: HTMLElement): number | null {
  const marks = line.querySelector<HTMLElement>(marksPart);
  if (!marks) return null;
  const words = Array.from(marks.querySelectorAll<HTMLElement>(statusWord));
  if (!words.length) return null;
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
  const message = Array.from(line.children).find(
    (child): child is HTMLElement => child !== marks && child.querySelector(prefixPart) !== null,
  );
  const prefixes = message ? Array.from(message.querySelectorAll<HTMLElement>(prefixPart)) : [];
  // Only the words that are hidden now are shown for the read.
  const hidden = words.filter((word) => !word.getClientRects().length);
  const saved = hidden.map(({ style }) => style.display);
  const savedWrap = message?.style.whiteSpace ?? "";
  for (const { style } of hidden) style.display = "inline-flex";
  if (message) message.style.whiteSpace = "nowrap";
  for (const word of words) {
    marksWidth += word.getBoundingClientRect().width;
    items += 1;
  }
  let room = messageRoom.minRem * rem;
  if (message && prefixes.length) {
    // From the place's start to the sender's end, on one line.
    const style = view.getComputedStyle(message);
    const start = prefixes[0]!.getBoundingClientRect();
    const end = prefixes.at(-1)!.getBoundingClientRect();
    const prefixWidth = style.direction === "rtl" ? start.right - end.left : end.right - start.left;
    room = Math.max(room, prefixWidth + messageRoom.afterSenderEm * parseFloat(style.fontSize));
  }
  hidden.forEach(({ style }, i) => {
    style.display = saved[i]!;
  });
  if (message) message.style.whiteSpace = savedWrap;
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

/**
 * Sets `data-status-pixel` on the `InboxItemLine` around `part` while the
 * line at rest is narrower than its statuses' words need
 * (`statusWordsNeed`), and takes it off when they fit again: the recipe does
 * the rest. What the words need is measured in the layout effect, for the
 * first frame, and again when the line's content changes (its text, its
 * children, a class or `hidden`) or a web font arrives. A resize of the line
 * only compares its width with that, in the next animation frame, once for
 * every notification before it, as `useLabelValueFit` does; it writes no
 * style and forces no layout of its own. Switching the status changes the
 * message's width, never the line's, so a decision can't start another.
 * Rendered on a server, the word shows until this runs.
 */
export function useInboxItemStatusRoom(part: HTMLElement | null) {
  useLayoutEffect(() => {
    const line = part?.closest<HTMLElement>("[data-slot=inbox-item-line]");
    const marks = line?.querySelector<HTMLElement>(marksPart);
    if (!line || !marks || !marks.contains(part!)) return undefined;
    const view = ownerWindow(line);
    if (typeof view.ResizeObserver === "undefined") return undefined;
    let need: number | null = null;
    let stale = true;
    const fit = (measure: boolean) => {
      // A line in a hidden subtree has no widths: keep what it shows, and
      // measure when it shows again.
      if (!line.getClientRects().length) {
        stale ||= measure;
        return;
      }
      if (measure || stale) {
        need = statusWordsNeed(line);
        stale = false;
      }
      const pixel = need !== null && restWidth(line) < need;
      if (pixel !== line.hasAttribute("data-status-pixel")) {
        line.toggleAttribute("data-status-pixel", pixel);
      }
    };
    let frame = 0;
    const resize = new view.ResizeObserver(() => {
      view.cancelAnimationFrame(frame);
      frame = view.requestAnimationFrame(() => {
        frame = 0;
        fit(false);
      });
    });
    resize.observe(line);
    const mutation = new view.MutationObserver(() => fit(true));
    mutation.observe(line, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["class", "hidden"],
    });
    const fonts = ownerDocument(line).fonts;
    const fontsDone = () => fit(true);
    fonts?.addEventListener("loadingdone", fontsDone);
    fit(true);
    return () => {
      view.cancelAnimationFrame(frame);
      resize.disconnect();
      mutation.disconnect();
      fonts?.removeEventListener("loadingdone", fontsDone);
      line.removeAttribute("data-status-pixel");
    };
  }, [part]);
}
