/**
 * @vitest-environment jsdom
 *
 * A code block scrolls its long lines sideways; in a message, its
 * CodeBlockWrapToggle, before Copy, wraps them (code-block.md, "Behavior"):
 * pressed (`aria-pressed`) means the block wraps. `defaultWrap` starts a block
 * wrapped; `wrap` with `onWrapChange` lets the app hold the choice and
 * remember it. The toggle shows only while a line is wider than the block. jsdom has no layout,
 * so this checks the classes and the pressed state against a stubbed layout
 * (below); whether a line really wraps is a layout question for a browser.
 */
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from "vite-plus/test";
import { useCallback, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  CodeBlock,
  CodeBlockAction,
  CodeBlockActions,
  CodeBlockBody,
  CodeBlockHeader,
  CodeBlockPre,
  CodeBlockWrapToggle,
} from "./code-block";
import type { CodeBlockProps } from "./code-block";

// jsdom has no ResizeObserver; CodeBlockPre uses it to measure overflow. Like
// a browser's, this one reports each element once when it starts observing it.
const ResizeObserverBefore = globalThis.ResizeObserver;
class ResizeObserverStub {
  callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }
  observe() {
    this.callback([], this as unknown as ResizeObserver);
  }
  unobserve() {}
  disconnect() {}
}

// jsdom has no layout either. A `pre` is PRE_WIDTH wide, and each character
// CHAR_WIDTH: a line longer than that overflows, unless the pre wraps it (its
// wrap class, and no inline `white-space: pre` measuring it unwrapped).
const PRE_WIDTH = 400;
const CHAR_WIDTH = 8;
const scrollWidthBefore = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollWidth");
const clientWidthBefore = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
const isPre = (element: HTMLElement) => element.dataset.slot === "code-block-pre";

beforeAll(() => {
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get(this: HTMLElement) {
      return isPre(this) ? PRE_WIDTH : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get(this: HTMLElement) {
      if (!isPre(this)) return 0;
      const wraps =
        this.classList.contains("whitespace-pre-wrap") && this.style.whiteSpace !== "pre";
      const longest = Math.max(...(this.textContent ?? "").split("\n").map((line) => line.length));
      return wraps ? PRE_WIDTH : Math.max(PRE_WIDTH, longest * CHAR_WIDTH);
    },
  });
});

afterAll(() => {
  globalThis.ResizeObserver = ResizeObserverBefore;
  if (scrollWidthBefore)
    Object.defineProperty(HTMLElement.prototype, "scrollWidth", scrollWidthBefore);
  if (clientWidthBefore)
    Object.defineProperty(HTMLElement.prototype, "clientWidth", clientWidthBefore);
});

afterEach(cleanup);

const COMMAND =
  'curl -X POST https://api.raft.chat/v1/channels/general/messages -H "Authorization: Bearer $RAFT_TOKEN"';

function Block({
  name,
  code = COMMAND,
  ...props
}: CodeBlockProps & { name: string; code?: string }) {
  return (
    <CodeBlock data-testid={name} {...props}>
      <CodeBlockHeader>
        <CodeBlockActions>
          <CodeBlockWrapToggle aria-label={`Wrap Lines (${name})`} />
          <CodeBlockAction aria-label="Copy code" />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockBody>
        <CodeBlockPre aria-label={`${name} code`} className="shiki">
          <code>{code}</code>
        </CodeBlockPre>
      </CodeBlockBody>
    </CodeBlock>
  );
}

const preOf = (name: string) =>
  screen.getByTestId(name).querySelector<HTMLElement>("[data-slot=code-block-pre]")!;
const toggleOf = (name: string) => screen.getByRole("button", { name: `Wrap Lines (${name})` });

describe("CodeBlock wrap", () => {
  test("a block scrolls by default, and its toggle is a named, unpressed toggle", () => {
    render(<Block name="message" />);
    const toggle = toggleOf("message");
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.getAttribute("data-slot")).toBe("code-block-wrap-toggle");
    expect(toggle.getAttribute("type")).toBe("button");
    expect(preOf("message").className).toBe("shiki");
    expect(screen.getByTestId("message").hasAttribute("data-wrap")).toBe(false);
  });

  test("pressing the toggle wraps the block; pressing it again makes it scroll", () => {
    render(<Block name="message" />);
    const toggle = toggleOf("message");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.hasAttribute("data-pressed")).toBe(true);
    const pre = preOf("message");
    expect(pre.classList).toContain("whitespace-pre-wrap");
    expect(pre.classList).toContain("wrap-anywhere");
    expect(pre.classList).toContain("shiki");
    expect(screen.getByTestId("message").hasAttribute("data-wrap")).toBe(true);

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(preOf("message").className).toBe("shiki");
  });

  test("with defaultWrap a block starts wrapped, with the toggle pressed", () => {
    render(<Block name="wrapped" defaultWrap />);
    expect(toggleOf("wrapped").getAttribute("aria-pressed")).toBe("true");
    expect(preOf("wrapped").classList).toContain("whitespace-pre-wrap");
  });

  test("a block that holds its own state changes only itself", () => {
    render(
      <>
        <Block name="first" />
        <Block name="second" />
      </>,
    );
    fireEvent.click(toggleOf("first"));
    expect(preOf("first").classList).toContain("whitespace-pre-wrap");
    expect(preOf("second").classList).not.toContain("whitespace-pre-wrap");
    expect(toggleOf("second").getAttribute("aria-pressed")).toBe("false");
  });

  test("with wrap and onWrapChange the app holds the choice, and every block follows it", () => {
    const onWrapChange = vi.fn();
    function Messages() {
      const [wrap, setWrap] = useState(false);
      const change = useCallback((next: boolean) => {
        onWrapChange(next);
        setWrap(next);
      }, []);
      return (
        <>
          <Block name="first" wrap={wrap} onWrapChange={change} />
          <Block name="second" wrap={wrap} onWrapChange={setWrap} />
        </>
      );
    }
    render(<Messages />);
    fireEvent.click(toggleOf("first"));
    expect(onWrapChange).toHaveBeenCalledWith(true);
    expect(preOf("first").classList).toContain("whitespace-pre-wrap");
    expect(preOf("second").classList).toContain("whitespace-pre-wrap");
    expect(toggleOf("second").getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(toggleOf("second"));
    expect(preOf("first").className).toBe("shiki");
  });

  test("a controlled block doesn't change until the app changes wrap", () => {
    const onWrapChange = vi.fn();
    render(<Block name="held" wrap={false} onWrapChange={onWrapChange} />);
    fireEvent.click(toggleOf("held"));
    expect(onWrapChange).toHaveBeenCalledWith(true);
    expect(preOf("held").className).toBe("shiki");
    expect(toggleOf("held").getAttribute("aria-pressed")).toBe("false");
  });

  test("a block whose lines all fit has no toggle, wrapping or not", () => {
    render(
      <>
        <Block name="short" code={"pnpm install\npnpm dev"} defaultWrap />
        <Block name="short-file" code="pnpm install" />
      </>,
    );
    expect(screen.queryByRole("button", { name: /Wrap Lines/ })).toBeNull();
    expect(screen.getByTestId("short").hasAttribute("data-wrap")).toBe(true);
    expect(preOf("short").classList).toContain("whitespace-pre-wrap");
  });

  test("a wrapping block measures its lines unwrapped, and leaves no inline style behind", () => {
    render(<Block name="message" defaultWrap />);
    expect(toggleOf("message")).toBeTruthy();
    expect(preOf("message").getAttribute("style")).toBeFalsy();
    // Wrapped, its lines fit: it doesn't scroll, so it adds no Tab stop.
    expect(preOf("message").hasAttribute("tabindex")).toBe(false);
  });

  test("a scrolling block with a long line is a region the keyboard can reach", () => {
    render(<Block name="message" />);
    expect(preOf("message").getAttribute("tabindex")).toBe("0");
    fireEvent.click(toggleOf("message"));
    expect(preOf("message").hasAttribute("tabindex")).toBe(false);
  });

  test("the toggle styles its pressed state as a pressed toggle: the yellow sticker", () => {
    render(<Block name="message" />);
    const toggle = toggleOf("message");
    expect(toggle.className).toContain("data-pressed:bg-selected");
    expect(toggle.className).toContain("data-pressed:border-sticker-ink");
    expect(toggle.className).toContain("rounded-chip");
  });
});
