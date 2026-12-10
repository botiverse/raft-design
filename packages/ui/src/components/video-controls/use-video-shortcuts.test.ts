/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from "vite-plus/test";
import { getVideoShortcut } from "./use-video-shortcuts";

function press(
  key: string,
  target: Element,
  modifiers: Partial<Record<"metaKey" | "ctrlKey" | "altKey", boolean>> = {},
) {
  return getVideoShortcut({
    key,
    target,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    defaultPrevented: false,
    nativeEvent: new KeyboardEvent("keydown", { key }),
    ...modifiers,
  });
}

describe("getVideoShortcut", () => {
  const region = document.createElement("div");

  it("maps the player's keys", () => {
    expect(press(" ", region)).toBe("toggle-playing");
    expect(press("k", region)).toBe("toggle-playing");
    expect(press(",", region)).toBe("previous-frame");
    expect(press(".", region)).toBe("next-frame");
    expect(press("<", region)).toBe("slower");
    expect(press(">", region)).toBe("faster");
    expect(press("m", region)).toBe("toggle-muted");
    expect(press("f", region)).toBe("toggle-fullscreen");
    expect(press("t", region)).toBe("anchor-time");
    expect(press("x", region)).toBeNull();
  });

  it("fires none while the person types in a field", () => {
    const textarea = document.createElement("textarea");
    const input = document.createElement("input");
    const editable = document.createElement("div");
    editable.setAttribute("contenteditable", "true");
    const inside = document.createElement("span");
    editable.append(inside);
    for (const target of [textarea, input, inside]) {
      for (const key of [" ", "k", ",", ".", "<", ">", "m", "f", "t"]) {
        expect(press(key, target)).toBeNull();
      }
    }
  });

  it("keeps the slider's own input, whose keys are not typing", () => {
    const range = document.createElement("input");
    range.type = "range";
    expect(press(".", range)).toBe("next-frame");
  });

  it("leaves Space to a focused button, which it presses", () => {
    const button = document.createElement("button");
    expect(press(" ", button)).toBeNull();
    expect(press("k", button)).toBe("toggle-playing");
  });

  it("ignores a key with a modifier (the app's and the browser's shortcuts)", () => {
    expect(press("f", region, { metaKey: true })).toBeNull();
    expect(press("k", region, { ctrlKey: true })).toBeNull();
    expect(press(".", region, { altKey: true })).toBeNull();
  });
});
