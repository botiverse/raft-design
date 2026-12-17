/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PanelHeader, PanelHeaderContent, PanelHeading, PanelTitle } from "../panel/panel-header";
import {
  PanelStack,
  PanelStackBack,
  PanelStackPage,
  formatPanelStack,
  parsePanelStack,
} from "./panel-stack";
import type { PanelStackChangeDetails } from "./panel-stack";

let reducedMotion = true;

beforeEach(() => {
  reducedMotion = true;
  window.matchMedia = ((query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reducedMotion : false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const REVIEW: string[] = ["skills", "review"];
const SKILLS: string[] = ["skills"];

const ROOT: string[] = [];
const ignoreStackChange = () => {};

function Head({ title, back = true }: { title: string; back?: boolean }) {
  return (
    <PanelHeader>
      {back ? <PanelStackBack /> : null}
      <PanelHeaderContent>
        <PanelHeading>
          <PanelTitle render={<h2 />}>{title}</PanelTitle>
        </PanelHeading>
      </PanelHeaderContent>
    </PanelHeader>
  );
}

function Profile({
  initial = ROOT,
  onChange,
  onPanelKeyDown,
}: {
  initial?: string[];
  onChange?: (stack: string[], details: PanelStackChangeDetails) => void;
  onPanelKeyDown?: (key: string) => void;
}) {
  const [stack, setStack] = useState<string[]>(initial);
  const handleChange = useCallback(
    (next: string[], details: PanelStackChangeDetails) => {
      onChange?.(next, details);
      setStack(next);
    },
    [onChange],
  );
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- stands in for the panel's own Escape
    <div onKeyDown={(event) => onPanelKeyDown?.(event.key)}>
      <PanelStack stack={stack} onStackChange={handleChange}>
        <PanelStackPage>
          <Head title="Ada" back={false} />
          <button type="button" onClick={() => setStack(["skills"])}>
            Skills
          </button>
          <button type="button" onClick={() => setStack(["channels"])}>
            Channels
          </button>
        </PanelStackPage>
        <PanelStackPage value="skills">
          <Head title="Skills" />
          <button type="button" onClick={() => setStack(["skills", "review"])}>
            Code review
          </button>
          <input aria-label="Filter skills" />
        </PanelStackPage>
        <PanelStackPage value="review">
          <Head title="Code review" />
        </PanelStackPage>
        <PanelStackPage value="channels">
          <Head title="Channels" />
        </PanelStackPage>
      </PanelStack>
    </div>
  );
}

const pages = () => [...document.querySelectorAll<HTMLElement>('[data-slot="panel-stack-page"]')];
const back = () => within(current()!).getByRole("button", { name: "Back" });
const current = () =>
  document.querySelector<HTMLElement>('[data-slot="panel-stack-page"][data-current]');

test("shows the root alone, then a pushed page over it, the root kept and inert", () => {
  render(<Profile />);
  expect(pages()).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Skills" }));
  expect(pages()).toHaveLength(2);
  expect(current()!.textContent).toContain("Skills");
  const [root] = pages();
  expect(root.hasAttribute("data-below")).toBe(true);
  expect(root.hasAttribute("inert")).toBe(true);
  expect(current()!.hasAttribute("inert")).toBe(false);
});

test("a pushed page with its Back draws no warning; one without it does", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    render(<Profile initial={REVIEW} />);
    expect(back().getAttribute("data-slot")).toBe("panel-action");
    expect(warn).not.toHaveBeenCalled();
    cleanup();
    render(
      <PanelStack stack={SKILLS} onStackChange={ignoreStackChange}>
        <PanelStackPage>
          <Head title="Ada" back={false} />
        </PanelStackPage>
        <PanelStackPage value="skills">
          <Head title="Skills" back={false} />
        </PanelStackPage>
      </PanelStack>,
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no PanelStackBack"));
  } finally {
    warn.mockRestore();
  }
});

test("Back pops one page with reason back", () => {
  const onChange = vi.fn();
  render(<Profile initial={REVIEW} onChange={onChange} />);
  fireEvent.click(back());
  expect(onChange).toHaveBeenCalledWith(["skills"], { reason: "back" });
  expect(current()!.textContent).toContain("Skills");
});

test("Escape pops one page at a time, then leaves the key to the panel", () => {
  const onChange = vi.fn();
  const onPanelKeyDown = vi.fn();
  render(<Profile initial={REVIEW} onChange={onChange} onPanelKeyDown={onPanelKeyDown} />);
  fireEvent.keyDown(back(), { key: "Escape" });
  expect(onChange).toHaveBeenLastCalledWith(["skills"], { reason: "escape" });
  expect(onPanelKeyDown).not.toHaveBeenCalled();
  fireEvent.keyDown(back(), { key: "Escape" });
  expect(onChange).toHaveBeenLastCalledWith([], { reason: "escape" });
  expect(onPanelKeyDown).not.toHaveBeenCalled();
  // On the root, Escape is the panel's: it closes.
  fireEvent.keyDown(screen.getByRole("button", { name: "Skills" }), { key: "Escape" });
  expect(onChange).toHaveBeenCalledTimes(2);
  expect(onPanelKeyDown).toHaveBeenCalledWith("Escape");
});

test("Escape someone else handled, or typed during composition, doesn't pop", () => {
  const onChange = vi.fn();
  render(<Profile initial={SKILLS} onChange={onChange} />);
  const field = screen.getByRole("textbox", { name: "Filter skills" });
  field.addEventListener("keydown", (event) => event.preventDefault());
  fireEvent.keyDown(field, { key: "Escape" });
  fireEvent.keyDown(back(), {
    key: "Escape",
    isComposing: true,
  });
  expect(onChange).not.toHaveBeenCalled();
});

test("held Escape (key repeat) and an IME's Escape in Safari don't pop", () => {
  const onChange = vi.fn();
  render(<Profile initial={REVIEW} onChange={onChange} />);
  fireEvent.keyDown(back(), { key: "Escape", repeat: true });
  fireEvent.keyDown(back(), { key: "Escape", keyCode: 229 });
  expect(onChange).not.toHaveBeenCalled();
});

test("Escape in a popup portaled out of a page is the popup's", () => {
  const onChange = vi.fn();
  function WithPopup() {
    const [stack, setStack] = useState<string[]>(SKILLS);
    const handleChange = useCallback((next: string[]) => {
      onChange(next);
      setStack(next);
    }, []);
    return (
      <PanelStack stack={stack} onStackChange={handleChange}>
        <PanelStackPage />
        <PanelStackPage value="skills">
          <PanelStackBack />
          {createPortal(<input aria-label="Search skills" />, document.body)}
        </PanelStackPage>
      </PanelStack>
    );
  }
  render(<WithPopup />);
  fireEvent.keyDown(screen.getByRole("textbox", { name: "Search skills" }), { key: "Escape" });
  expect(onChange).not.toHaveBeenCalled();
});

test("a second Back before the first one's stack arrives does nothing", () => {
  const onChange = vi.fn();
  // The stack lives in the URL: it changes only later, on popstate.
  render(
    <PanelStack stack={REVIEW} onStackChange={onChange}>
      <PanelStackPage />
      <PanelStackPage value="skills" />
      <PanelStackPage value="review">
        <PanelStackBack />
      </PanelStackPage>
    </PanelStack>,
  );
  fireEvent.click(back());
  fireEvent.click(back());
  fireEvent.keyDown(back(), { key: "Escape" });
  expect(onChange).toHaveBeenCalledTimes(1);
});

test("a pop the caller keeps (it asked first) doesn't block the next Back", () => {
  reducedMotion = true;
  vi.useFakeTimers();
  const onChange = vi.fn();
  render(
    <PanelStack stack={REVIEW} onStackChange={onChange}>
      <PanelStackPage />
      <PanelStackPage value="skills" />
      <PanelStackPage value="review">
        <PanelStackBack />
      </PanelStackPage>
    </PanelStack>,
  );
  fireEvent.click(back());
  act(() => {
    vi.advanceTimersByTime(400);
  });
  fireEvent.click(back());
  expect(onChange).toHaveBeenCalledTimes(2);
});

test("a pop confirmed in a dialog portaled out of the page returns focus to the row", () => {
  function WithConfirm() {
    const [stack, setStack] = useState<string[]>([]);
    const [asking, setAsking] = useState(false);
    // The dialog stays up for its exit animation, holding focus, as the stack pops.
    const confirm = () => setStack([]);
    const ask = useCallback(() => setAsking(true), []);
    return (
      <PanelStack stack={stack} onStackChange={ask}>
        <PanelStackPage>
          <Head title="Ada" back={false} />
          <button type="button" onClick={() => setStack(["role"])}>
            Role
          </button>
        </PanelStackPage>
        <PanelStackPage value="role">
          <Head title="Role" />
          {asking
            ? createPortal(
                <button type="button" onClick={confirm}>
                  Discard
                </button>,
                document.body,
              )
            : null}
        </PanelStackPage>
      </PanelStack>
    );
  }
  render(<WithConfirm />);
  fireEvent.click(screen.getByRole("button", { name: "Role" }));
  fireEvent.click(back());
  const discard = screen.getByRole("button", { name: "Discard" });
  discard.focus();
  fireEvent.click(discard);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Role" }));
});

test("a change from outside the stack leaves focus where it is", () => {
  let setFromUrl: (stack: string[]) => void = () => {};
  function WithComposer() {
    const [stack, setStack] = useState<string[]>(SKILLS);
    useEffect(() => {
      setFromUrl = setStack;
    }, []);
    return (
      <>
        <input aria-label="Message" />
        <PanelStack stack={stack} onStackChange={setStack}>
          <PanelStackPage>
            <Head title="Ada" back={false} />
          </PanelStackPage>
          <PanelStackPage value="skills">
            <Head title="Skills" />
          </PanelStackPage>
        </PanelStack>
      </>
    );
  }
  render(<WithComposer />);
  const composer = screen.getByRole("textbox", { name: "Message" });
  composer.focus();
  // The browser's Back while the person types in the composer.
  act(() => setFromUrl([]));
  expect(document.activeElement).toBe(composer);
  act(() => setFromUrl(["skills"]));
  expect(document.activeElement).toBe(composer);
});

test("a title that is focusable already keeps its own focus ring", () => {
  function ButtonTitle() {
    const [stack, setStack] = useState<string[]>([]);
    return (
      <PanelStack stack={stack} onStackChange={setStack}>
        <PanelStackPage>
          <button type="button" onClick={() => setStack(["a"])}>
            Open
          </button>
        </PanelStackPage>
        <PanelStackPage value="a">
          <PanelStackBack />
          <PanelTitle render={<button type="button" />}>Q3 launch plan</PanelTitle>
        </PanelStackPage>
      </PanelStack>
    );
  }
  render(<ButtonTitle />);
  fireEvent.click(screen.getByRole("button", { name: "Open" }));
  const title = screen.getByRole("button", { name: "Q3 launch plan" });
  expect(document.activeElement).toBe(title);
  expect(title.hasAttribute("tabindex")).toBe(false);
  expect(title.hasAttribute("data-panel-stack-heading")).toBe(false);
});

test("pushing focuses the new page's title; popping gives focus back to the row", () => {
  render(<Profile />);
  const row = screen.getByRole("button", { name: "Skills" });
  row.focus();
  fireEvent.click(row);
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Skills" }));

  const child = screen.getByRole("button", { name: "Code review" });
  fireEvent.click(child);
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Code review" }));

  fireEvent.click(back());
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Code review" }));
  fireEvent.click(back());
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Skills" }));
});

test("the opener is the row clicked even when the click didn't focus it (Safari)", () => {
  render(<Profile />);
  // No focus() first: Safari doesn't focus a button on click.
  fireEvent.click(screen.getByRole("button", { name: "Channels" }));
  fireEvent.click(back());
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Channels" }));
});

test("a page opened directly pops to its parent's title, with no opener to return to", () => {
  render(<Profile initial={REVIEW} />);
  expect(document.activeElement).toBe(document.body);
  fireEvent.click(back());
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Skills" }));
});

test("a newly pushed page opens at the top", () => {
  function Scrolled() {
    const [stack, setStack] = useState<string[]>([]);
    return (
      <PanelStack stack={stack} onStackChange={setStack}>
        <PanelStackPage>
          <button type="button" onClick={() => setStack(["a"])}>
            Open
          </button>
        </PanelStackPage>
        <PanelStackPage value="a">
          <PanelStackBack />
          <div data-slot="panel-scroll-viewport" data-testid="viewport" />
        </PanelStackPage>
      </PanelStack>
    );
  }
  render(<Scrolled />);
  fireEvent.click(screen.getByRole("button", { name: "Open" }));
  const viewport = screen.getByTestId("viewport");
  viewport.scrollTop = 120;
  reducedMotion = false;
  vi.useFakeTimers();
  // Popped, then pushed again while it is still sliding out: the same element comes back.
  fireEvent.click(back());
  fireEvent.click(screen.getByRole("button", { name: "Open" }));
  expect(screen.getByTestId("viewport")).toBe(viewport);
  expect(viewport.scrollTop).toBe(0);
});

test("with motion, a popped page stays and slides out before it leaves", () => {
  reducedMotion = false;
  vi.useFakeTimers();
  render(<Profile initial={SKILLS} />);
  fireEvent.click(back());
  const leaving = document.querySelector('[data-slot="panel-stack-page"][data-exiting]');
  expect(leaving!.textContent).toContain("Skills");
  expect(leaving!.hasAttribute("inert")).toBe(true);
  expect(current()!.textContent).toContain("Ada");
  act(() => {
    vi.advanceTimersByTime(400);
  });
  expect(pages()).toHaveLength(1);
});

test("a page slides out as it was last rendered, not as it was pushed", () => {
  reducedMotion = false;
  vi.useFakeTimers();
  let load: () => void = () => {};
  function Loading() {
    const [stack, setStack] = useState<string[]>([]);
    const [loaded, setLoaded] = useState(false);
    useEffect(() => {
      load = () => setLoaded(true);
    }, []);
    return (
      <PanelStack stack={stack} onStackChange={setStack}>
        <PanelStackPage>
          <button type="button" onClick={() => setStack(["skill"])}>
            Open
          </button>
        </PanelStackPage>
        {stack[0] === "skill" ? (
          <PanelStackPage value="skill">
            <PanelStackBack />
            {loaded ? "Reads a pull request" : "Loading"}
          </PanelStackPage>
        ) : null}
      </PanelStack>
    );
  }
  render(<Loading />);
  fireEvent.click(screen.getByRole("button", { name: "Open" }));
  act(() => load());
  fireEvent.click(back());
  const leaving = document.querySelector('[data-slot="panel-stack-page"][data-exiting]');
  expect(leaving!.textContent).toContain("Reads a pull request");
});

test("with reduced motion, a popped page leaves at once", () => {
  render(<Profile initial={SKILLS} />);
  fireEvent.click(back());
  expect(pages()).toHaveLength(1);
  expect(document.querySelector("[data-exiting]")).toBeNull();
});

test("the stack round-trips through one URL value", () => {
  const stack = ["skills", "skill:code review/2"];
  const value = formatPanelStack(stack);
  expect(value).toBe("skills/skill%3Acode%20review%2F2");
  expect(parsePanelStack(value)).toEqual(stack);
  expect(parsePanelStack(null)).toEqual([]);
  expect(parsePanelStack("")).toEqual([]);
  expect(formatPanelStack([])).toBe("");
});
