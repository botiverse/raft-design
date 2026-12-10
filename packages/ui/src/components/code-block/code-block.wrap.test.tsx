/**
 * @vitest-environment jsdom
 *
 * Code in a message wraps its long lines; where people read code as code it
 * scrolls them sideways (code-block.md, "Behavior"). `defaultWrap` on
 * CodeBlock picks the start, and CodeBlockWrapToggle, before Copy, switches
 * that one block: pressed (`aria-pressed`) means the block scrolls. The
 * toggle shows only while a line is wider than the block. jsdom has no layout,
 * so this checks the classes and the pressed state against a stubbed layout
 * (below); whether a line really wraps is a layout question for a browser.
 */
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vite-plus/test";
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
          <CodeBlockWrapToggle aria-label={`Don't Wrap Lines (${name})`} />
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

describe("CodeBlock wrap", () => {
  test("a block with defaultWrap wraps, and its toggle is a named, unpressed toggle", () => {
    render(<Block name="message" defaultWrap />);
    const toggle = screen.getByRole("button", { name: "Don't Wrap Lines (message)" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.getAttribute("data-slot")).toBe("code-block-wrap-toggle");
    expect(toggle.getAttribute("type")).toBe("button");

    const pre = preOf("message");
    expect(pre.classList).toContain("whitespace-pre-wrap");
    expect(pre.classList).toContain("wrap-anywhere");
    expect(pre.classList).toContain("shiki");
    expect(screen.getByTestId("message").hasAttribute("data-wrap")).toBe(true);
  });

  test("pressing the toggle makes the block scroll; pressing it again wraps", () => {
    render(<Block name="message" defaultWrap />);
    const toggle = screen.getByRole("button", { name: "Don't Wrap Lines (message)" });

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.hasAttribute("data-pressed")).toBe(true);
    expect(preOf("message").classList).not.toContain("whitespace-pre-wrap");
    expect(preOf("message").classList).not.toContain("wrap-anywhere");
    expect(preOf("message").className).toBe("shiki");
    expect(screen.getByTestId("message").hasAttribute("data-wrap")).toBe(false);

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(preOf("message").classList).toContain("whitespace-pre-wrap");
  });

  test("without defaultWrap a block scrolls as before, with the toggle pressed", () => {
    render(<Block name="file" />);
    expect(
      screen.getByRole("button", { name: "Don't Wrap Lines (file)" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(preOf("file").className).toBe("shiki");
    expect(screen.getByTestId("file").hasAttribute("data-wrap")).toBe(false);
  });

  test("the toggle changes only its own block", () => {
    render(
      <>
        <Block name="first" defaultWrap />
        <Block name="second" defaultWrap />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Don't Wrap Lines (first)" }));
    expect(preOf("first").classList).not.toContain("whitespace-pre-wrap");
    expect(preOf("second").classList).toContain("whitespace-pre-wrap");
    expect(
      screen
        .getByRole("button", { name: "Don't Wrap Lines (second)" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
  });

  test("a block whose lines all fit has no toggle, wrapping or not", () => {
    render(
      <>
        <Block name="short" code={"pnpm install\npnpm dev"} defaultWrap />
        <Block name="short-file" code="pnpm install" />
      </>,
    );
    expect(screen.queryByRole("button", { name: /Don't Wrap Lines/ })).toBeNull();
    expect(screen.getByTestId("short").hasAttribute("data-wrap")).toBe(true);
    expect(preOf("short").classList).toContain("whitespace-pre-wrap");
  });

  test("a wrapping block measures its lines unwrapped, and leaves no inline style behind", () => {
    render(<Block name="message" defaultWrap />);
    expect(screen.getByRole("button", { name: "Don't Wrap Lines (message)" })).toBeTruthy();
    expect(preOf("message").getAttribute("style")).toBeFalsy();
    // Wrapped, its lines fit: it doesn't scroll, so it adds no Tab stop.
    expect(preOf("message").hasAttribute("tabindex")).toBe(false);
  });

  test("the toggle styles its pressed state as a pressed toggle: the yellow sticker", () => {
    render(<Block name="message" defaultWrap />);
    const toggle = screen.getByRole("button", { name: "Don't Wrap Lines (message)" });
    expect(toggle.className).toContain("data-pressed:bg-selected");
    expect(toggle.className).toContain("data-pressed:border-sticker-ink");
    expect(toggle.className).toContain("rounded-chip");
  });
});
