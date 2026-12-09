import { useCallback } from "react";
import type { KeyboardEvent } from "react";
import type { VideoPlayback } from "./use-video-playback";

export type VideoShortcut =
  | "toggle-playing"
  | "previous-frame"
  | "next-frame"
  | "slower"
  | "faster"
  | "toggle-muted"
  | "toggle-fullscreen"
  | "anchor-time";

/** The key each shortcut answers to, as the tooltips and the docs show it. */
export const VIDEO_SHORTCUT_KEYS: Record<VideoShortcut, readonly string[]> = {
  "toggle-playing": ["Space", "K"],
  "previous-frame": [","],
  "next-frame": ["."],
  slower: ["<"],
  faster: [">"],
  "toggle-muted": ["M"],
  "toggle-fullscreen": ["F"],
  "anchor-time": ["T"],
};

const TEXT_INPUT_TYPES = new Set([
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
  "number",
  "date",
  "datetime-local",
  "month",
  "time",
  "week",
]);

// Read through the element itself, not `instanceof Element`: the player may sit in another
// window's document (packages/ui/CLAUDE.md, Base UI, Overlays, and Portals).
function asElement(target: EventTarget | null): Element | null {
  return target && typeof (target as Element).closest === "function" ? (target as Element) : null;
}

/** A place where a key types a character: a text field, a textarea, editable content. */
function isTypingTarget(eventTarget: EventTarget | null) {
  const target = asElement(eventTarget);
  if (!target) return false;
  if (target.closest("[contenteditable]:not([contenteditable='false'])")) return true;
  if (target.tagName === "TEXTAREA" || target.tagName === "SELECT") return true;
  return target.tagName === "INPUT" && TEXT_INPUT_TYPES.has((target as HTMLInputElement).type);
}

/** A focused control that Space already presses (a button, a menu item, a link). */
function pressesOnSpace(eventTarget: EventTarget | null) {
  const target = asElement(eventTarget);
  if (!target) return false;
  return Boolean(
    target.closest(
      "button, a[href], summary, [role='button'], [role='menuitem'], [role='menuitemradio'], [role='menuitemcheckbox'], [role='option'], [role='checkbox'], [role='switch'], [role='tab']",
    ),
  );
}

/** Which shortcut a key press asks for, or `null`. Never one while the person is typing. */
export function getVideoShortcut(
  event: Pick<
    KeyboardEvent,
    "key" | "target" | "metaKey" | "ctrlKey" | "altKey" | "defaultPrevented" | "nativeEvent"
  >,
): VideoShortcut | null {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return null;
  if (event.nativeEvent.isComposing || isTypingTarget(event.target)) return null;
  switch (event.key) {
    case " ":
      return pressesOnSpace(event.target) ? null : "toggle-playing";
    case "k":
    case "K":
      return "toggle-playing";
    case ",":
      return "previous-frame";
    case ".":
      return "next-frame";
    case "<":
      return "slower";
    case ">":
      return "faster";
    case "m":
    case "M":
      return "toggle-muted";
    case "f":
    case "F":
      return "toggle-fullscreen";
    case "t":
    case "T":
      return "anchor-time";
    default:
      return null;
  }
}

export type UseVideoShortcutsOptions = {
  /** `F`: the caller decides what goes full screen (in Raft Desktop, the whole window). */
  onToggleFullscreen?: () => void;
  /** `T`: put the current time on the comment being written. */
  onAnchorTime?: () => void;
};

/**
 * The player's keys, as an `onKeyDown` for the region that holds the video and its controls. None
 * fires from a text field, so a person typing a comment can type `,` `.` `k` and Space; Escape out
 * of the composer is the caller's (send focus back to the video).
 */
export function useVideoShortcuts(
  playback: Pick<VideoPlayback, "togglePlaying" | "stepFrame" | "stepPlaybackRate" | "toggleMuted">,
  { onToggleFullscreen, onAnchorTime }: UseVideoShortcutsOptions = {},
) {
  return useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const shortcut = getVideoShortcut(event);
      if (!shortcut) return;
      const actions: Record<VideoShortcut, (() => void) | undefined> = {
        "toggle-playing": playback.togglePlaying,
        "previous-frame": () => playback.stepFrame(-1),
        "next-frame": () => playback.stepFrame(1),
        slower: () => playback.stepPlaybackRate(-1),
        faster: () => playback.stepPlaybackRate(1),
        "toggle-muted": playback.toggleMuted,
        "toggle-fullscreen": onToggleFullscreen,
        "anchor-time": onAnchorTime,
      };
      const action = actions[shortcut];
      if (!action) return;
      event.preventDefault();
      action();
    },
    [playback, onToggleFullscreen, onAnchorTime],
  );
}
