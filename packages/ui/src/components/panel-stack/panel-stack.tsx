import { ArrowLeft } from "lucide-react";
import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ComponentPropsWithRef,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  ReactNode,
  TransitionEvent,
} from "react";
import { ownerDocument, ownerWindow } from "../../lib/owner-window";
import { useMergedRef } from "../../lib/use-merged-ref";
import { PanelAction } from "../panel/panel-action";
import type { PanelActionProps } from "../panel/panel-action";
import { PANEL_STACK_SLIDE_MS, panelStack } from "./panel-stack.recipe";

/** What asked for the stack to change: the head's Back, or Escape. */
export type PanelStackChangeReason = "back" | "escape";

export type PanelStackChangeDetails = {
  reason: PanelStackChangeReason;
};

export type PanelStackProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  /**
   * The pages pushed over the root, first to last, by their `value`: `[]` shows
   * the root, `["skills", "skill:review"]` a skill inside Skills. At most 2
   * (panel-stack.md, Rules).
   */
  stack: readonly string[];
  /**
   * Called with the stack one page shorter when the person goes back with the
   * pushed page's Back or Escape. Set your state to it, or, where the stack
   * lives in the URL, go back in the history and let the URL set it.
   */
  onStackChange: (stack: string[], details: PanelStackChangeDetails) => void;
  /** The `PanelStackPage`s: the root (no `value`) and the pages that can be pushed. */
  children?: ReactNode;
};

export type PanelStackPageProps = ComponentPropsWithRef<"div"> & {
  /** The page's entry in `stack`. Leave it out on the root page. */
  value?: string;
};

export type PanelStackBackProps = PanelActionProps;

type StackContextValue = {
  pop: (reason: PanelStackChangeReason) => void;
};

const PanelStackContext = createContext<StackContextValue | null>(null);

type Entry = {
  key: string;
  depth: number;
  value: string | undefined;
  element: ReactElement<PanelStackPageProps>;
};

type Exiting = Entry & { exiting: true };

const PAGE = '[data-slot="panel-stack-page"]';
// Back keeps PanelAction's `data-slot="panel-action"`, which the header's edge
// insets select, so it is found by an attribute of its own.
const BACK = "[data-panel-stack-back]";
/** How long a second Back or Escape waits for the first one's stack: a double tap, not a second decision. */
const PENDING_POP_MS = 300;
const HEADING = '[data-slot="panel-title"], h1, h2, h3, h4, h5, h6';
const OPENER =
  'button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [role="button"], [role="link"], [role="menuitem"], [role="option"], [role="tab"]';

function pageKey(depth: number, value: string | undefined) {
  return depth === 0 ? "root" : `${depth}:${value}`;
}

function collectPages(
  children: ReactNode,
  pages: Map<string | undefined, ReactElement<PanelStackPageProps>> = new Map(),
) {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) {
      collectPages((child.props as { children?: ReactNode }).children, pages);
    } else if (child.type === PanelStackPage) {
      const element = child as ReactElement<PanelStackPageProps>;
      pages.set(element.props.value, element);
    }
  });
  return pages;
}

function commonDepth(a: readonly string[], b: readonly string[]) {
  let depth = 0;
  while (depth < a.length && depth < b.length && a[depth] === b[depth]) depth += 1;
  return depth;
}

function sameStack(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && commonDepth(a, b) === a.length;
}

function prefersReducedMotion(node: Node | null) {
  const win = ownerWindow(node);
  if (typeof win.matchMedia !== "function") return true;
  return win.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function focusHeading(page: HTMLElement) {
  const heading = page.querySelector<HTMLElement>(HEADING);
  const target = heading ?? page;
  // Only a title made focusable here draws no ring: one that was focusable
  // already (a title that is a button) keeps its own.
  if (!target.hasAttribute("tabindex") && !target.matches(OPENER)) {
    target.setAttribute("tabindex", "-1");
    target.setAttribute("data-panel-stack-heading", "");
  }
  target.focus({ preventScroll: true });
}

/**
 * Pages inside one panel: a root page and up to 2 pages pushed over it, each
 * with its own head, body and, on the root only, footer. The caller owns the
 * stack (`stack`, `onStackChange`), so the app can keep it in the URL and the
 * browser's Back pops one page. A pushed page slides in from the end over its
 * parent with `ease-slide`, and out again when popped (no motion with reduced
 * motion); the parent stays mounted under it, so its scroll position is
 * where the person left it. Pushing focuses the new page's title; popping
 * gives focus back to what opened the page. Escape pops one page while focus
 * is inside the stack, before the panel's own Escape closes it (panel.md,
 * Rules).
 */
export function PanelStack({
  stack,
  onStackChange,
  children,
  className,
  onKeyDown,
  onFocus,
  onBlur,
  ref,
  ...props
}: PanelStackProps) {
  const { root } = panelStack();
  const rootRef = useRef<HTMLDivElement>(null);
  const [setRef] = useMergedRef<HTMLDivElement>(rootRef, ref);
  const pages = collectPages(children);

  const live: Entry[] = [];
  const rootElement = pages.get(undefined);
  if (rootElement) live.push({ key: "root", depth: 0, value: undefined, element: rootElement });
  stack.forEach((value, index) => {
    const element = pages.get(value);
    if (element) live.push({ key: pageKey(index + 1, value), depth: index + 1, value, element });
  });

  // The pages popped or replaced since the last change stay until their slide
  // out ends. Derived while rendering, so the popped page never leaves for a
  // frame (and never remounts, losing its scroll) before it starts to slide.
  // It slides out as it was last rendered: `committed` holds the pages of
  // the last commit, so a page whose data arrived after it was pushed doesn't
  // go back to its loading state as it leaves.
  const committed = useRef<Entry[]>(live);
  useLayoutEffect(() => {
    committed.current = live;
  });
  const [previousStack, setPreviousStack] = useState<readonly string[]>(stack);
  const [exiting, setExiting] = useState<Exiting[]>([]);
  if (!sameStack(previousStack, stack)) {
    const kept = commonDepth(previousStack, stack);
    const liveKeys = new Set(live.map((entry) => entry.key));
    // oxlint-disable-next-line react/refs -- the pages of the last commit, read once when the stack changes
    const leaving = committed.current
      .filter((entry) => entry.depth > kept && !liveKeys.has(entry.key))
      .map((entry) => ({ ...entry, exiting: true as const }));
    setExiting((current) => [
      ...current.filter(
        (entry) => !liveKeys.has(entry.key) && !leaving.some((l) => l.key === entry.key),
      ),
      ...leaving,
    ]);
    setPreviousStack(stack);
  }

  const removeExiting = useCallback((key: string) => {
    setExiting((current) => current.filter((entry) => entry.key !== key));
  }, []);

  // Without motion there is no slide to wait for; otherwise a timer stands in
  // for a transitionend that never comes (a page hidden, a tab in the background).
  useLayoutEffect(() => {
    if (exiting.length === 0) return;
    if (prefersReducedMotion(rootRef.current)) {
      // oxlint-disable-next-line react/set-state-in-effect -- reduced motion is read from the window at commit: the popped page goes before the first paint
      setExiting([]);
      return;
    }
    const win = ownerWindow(rootRef.current);
    const timer = win.setTimeout(() => setExiting([]), PANEL_STACK_SLIDE_MS + 100);
    return () => win.clearTimeout(timer);
  }, [exiting]);

  // A page pushed after the stack first renders slides in; a page that is
  // there from the start (a link opened directly) doesn't.
  const [animated, setAnimated] = useState(false);
  // oxlint-disable-next-line react/set-state-in-effect -- the second commit is the point: pages mounted from then on slide in
  useEffect(() => setAnimated(true), []);

  // What the person last pressed or focused in the stack: the row that opens
  // the next page. A click doesn't focus a button in Safari, so focus alone
  // would miss it.
  const lastActivated = useRef<HTMLElement | null>(null);
  // A pop asked for and not here yet: where the stack lives in the URL it
  // comes back with `popstate`, and a second Back or Escape before then (a
  // double tap) would go back in the history twice. Cleared when the stack
  // changes, or after PENDING_POP_MS if the caller kept the page (it asked
  // first, and the person stayed), so their next Back works.
  const pendingPop = useRef<{ win: Window; id: number } | null>(null);
  const clearPendingPop = useCallback(() => {
    if (pendingPop.current) pendingPop.current.win.clearTimeout(pendingPop.current.id);
    pendingPop.current = null;
  }, []);
  // Whether focus is in the stack, by the React tree: a menu or a dialog
  // portaled out of a page counts, so a push from a menu item or a pop
  // confirmed in a dialog still moves focus with the pages.
  const focusWithin = useRef(false);
  const handleFocus = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      focusWithin.current = true;
      onFocus?.(event);
    },
    [onFocus],
  );
  const handleBlur = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      focusWithin.current = false;
      onBlur?.(event);
    },
    [onBlur],
  );
  const openers = useRef(new Map<number, HTMLElement>());
  const noteActivated = useCallback((event: { target: EventTarget | null }) => {
    const target = event.target as HTMLElement | null;
    const opener = target?.closest?.<HTMLElement>(OPENER);
    if (opener) lastActivated.current = opener;
  }, []);
  useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    node.addEventListener("focusin", noteActivated, true);
    node.addEventListener("click", noteActivated, true);
    return () => {
      node.removeEventListener("focusin", noteActivated, true);
      node.removeEventListener("click", noteActivated, true);
    };
  }, [noteActivated]);

  const shownStack = useRef(stack);
  useLayoutEffect(() => {
    const before = shownStack.current;
    shownStack.current = stack;
    const node = rootRef.current;
    if (!node || sameStack(before, stack)) return;
    clearPendingPop();
    const current = node.querySelector<HTMLElement>(`${PAGE}[data-current]`);
    if (!current) return;
    const kept = commonDepth(before, stack);
    for (const depth of openers.current.keys()) {
      if (depth > stack.length) openers.current.delete(depth);
    }
    // Focus moves with the pages only when it was in the stack (or lost): a
    // change from elsewhere, such as the browser's Back while the person types
    // in the composer, leaves it where it is. The panel isn't modal.
    const active = ownerDocument(node).activeElement;
    const moveFocus =
      focusWithin.current ||
      !active ||
      active === ownerDocument(node).body ||
      node.contains(active);
    if (stack.length > kept) {
      const opener = lastActivated.current;
      const openerDepth = opener?.closest(PAGE)?.getAttribute("data-depth");
      if (opener?.isConnected && node.contains(opener) && openerDepth === String(kept)) {
        openers.current.set(kept, opener);
      }
      for (const viewport of current.querySelectorAll<HTMLElement>(
        '[data-slot="panel-scroll-viewport"]',
      )) {
        viewport.scrollTop = 0;
      }
      if (moveFocus) focusHeading(current);
      return;
    }
    const opener = openers.current.get(stack.length);
    openers.current.delete(stack.length);
    if (!moveFocus) return;
    if (opener?.isConnected && current.contains(opener)) {
      opener.focus({ preventScroll: true });
      if (ownerDocument(node).activeElement === opener) return;
    }
    focusHeading(current);
  }, [stack, clearPendingPop]);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" || stack.length <= 2) return;
    console.warn(
      `raft-ui: a PanelStack shows ${stack.length} pages over its root. Keep it to 2, a section and one item in it (panel-stack.md, Rules).`,
    );
  }, [stack.length]);

  const missing = stack.filter((value) => !pages.has(value)).join(", ");
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !missing) return;
    console.warn(
      `raft-ui: a PanelStack's stack names ${missing}, and no PanelStackPage child has that value. Pass each page as a direct child of PanelStack (or in a fragment), not inside a component of your own.`,
    );
  }, [missing]);

  const pop = useCallback(
    (reason: PanelStackChangeReason) => {
      if (stack.length === 0) return;
      if (pendingPop.current) return;
      const win = ownerWindow(rootRef.current);
      pendingPop.current = { win, id: win.setTimeout(clearPendingPop, PENDING_POP_MS) };
      onStackChange(stack.slice(0, -1), { reason });
    },
    [stack, onStackChange, clearPendingPop],
  );
  useEffect(() => clearPendingPop, [clearPendingPop]);
  const context = useMemo(() => ({ pop }), [pop]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        event.repeat ||
        // An Escape that ends an IME composition; Safari ends it first, so
        // only its keyCode (229) says so.
        event.nativeEvent.isComposing ||
        event.keyCode === 229 ||
        stack.length === 0 ||
        // A menu or a popover portaled out of a page takes its own Escape.
        !event.currentTarget.contains(event.target as Node)
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      pop("escape");
    },
    [onKeyDown, stack.length, pop],
  );

  const handleTransitionEnd = useCallback(
    (event: TransitionEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (event.propertyName !== "translate" || !target.matches?.(`${PAGE}[data-exiting]`)) return;
      const key = target.getAttribute("data-key");
      if (key) removeExiting(key);
    },
    [removeExiting],
  );

  const topKey = live.at(-1)?.key;
  const entries: (Entry | Exiting)[] = [...live, ...exiting].sort(
    (a, b) => a.depth - b.depth || Number("exiting" in b) - Number("exiting" in a),
  );

  return (
    <PanelStackContext.Provider value={context}>
      <div
        {...props}
        ref={setRef}
        data-slot="panel-stack"
        className={root({ className })}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onTransitionEnd={handleTransitionEnd}
      >
        {entries.map((entry) => {
          const isExiting = "exiting" in entry;
          const current = !isExiting && entry.key === topKey;
          return (
            <PageSlot
              key={entry.key}
              entryKey={entry.key}
              depth={entry.depth}
              element={isExiting ? (pages.get(entry.value) ?? entry.element) : entry.element}
              current={current}
              exiting={isExiting}
              enter={animated && entry.depth > 0}
            />
          );
        })}
      </div>
    </PanelStackContext.Provider>
  );
}

type PageSlotProps = {
  entryKey: string;
  depth: number;
  element: ReactElement<PanelStackPageProps>;
  current: boolean;
  exiting: boolean;
  enter: boolean;
};

const PageSlotContext = createContext<Omit<PageSlotProps, "element"> | null>(null);

function PageSlot({ element, ...slot }: PageSlotProps) {
  return <PageSlotContext.Provider value={slot}>{element}</PageSlotContext.Provider>;
}

/**
 * One page of a `PanelStack`: the root (no `value`), or a page pushed over it.
 * Put a page's `PanelHeader`, `PanelBody` and, on the root only, its
 * `PanelFooter` in it. A pushed page's head starts with `PanelStackBack`,
 * then the page's own title as its heading.
 */
export function PanelStackPage({ className, children, ref, ...props }: PanelStackPageProps) {
  const { page } = panelStack();
  const slot = useContext(PageSlotContext);
  const pageRef = useRef<HTMLDivElement>(null);
  const [setRef] = useMergedRef<HTMLDivElement>(pageRef, ref);
  const depth = slot?.depth ?? 0;
  const isCurrent = slot?.current ?? false;
  // Whether it slides in is settled when it mounts: a page there from the
  // stack's first render (a link opened directly) never gets the starting
  // style, however soon after the stack starts animating.
  const [enter] = useState(() => slot?.enter ?? false);
  const below = slot ? !slot.current && !slot.exiting : false;

  useEffect(() => {
    if (process.env.NODE_ENV === "production" || depth === 0 || !isCurrent) return;
    if (pageRef.current?.querySelector(BACK)) return;
    console.warn(
      "raft-ui: a pushed PanelStackPage has no PanelStackBack. Start its PanelHeader with PanelStackBack, then the page's own title (panel-stack.md, Anatomy).",
    );
  }, [depth, isCurrent]);

  const { value: _value, ...rest } = props;
  return (
    <div
      {...rest}
      ref={setRef}
      data-slot="panel-stack-page"
      data-key={slot?.entryKey}
      data-depth={depth}
      data-current={slot?.current ? "" : undefined}
      data-below={below ? "" : undefined}
      data-exiting={slot?.exiting ? "" : undefined}
      data-enter={enter ? "" : undefined}
      inert={below || slot?.exiting ? true : undefined}
      className={page({ className })}
    >
      {children}
    </div>
  );
}

/**
 * Back, first in a pushed page's `PanelHeader`: pops one page. An
 * `arrow-left` `PanelAction` named "Back", that goes back when the finger
 * lifts (navigation.md, "Switching on finger lift"); never a chevron
 * (panel.md, "Phone top bars").
 */
export function PanelStackBack({
  children,
  onClick,
  "aria-label": ariaLabel,
  ...props
}: PanelStackBackProps) {
  const context = useContext(PanelStackContext);
  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event as Parameters<NonNullable<PanelStackBackProps["onClick"]>>[0]);
      if (event.defaultPrevented) return;
      context?.pop("back");
    },
    [onClick, context],
  );
  return (
    <PanelAction
      activateOnTouchEnd
      {...props}
      data-panel-stack-back=""
      aria-label={ariaLabel ?? "Back"}
      onClick={handleClick}
    >
      {children ?? <ArrowLeft />}
    </PanelAction>
  );
}

/**
 * The stack as one URL value, for an app that keeps it in a search param or
 * a path: `["skills", "skill:review"]` → `"skills/skill%3Areview"`.
 */
export function formatPanelStack(stack: readonly string[]): string {
  return stack.map((value) => encodeURIComponent(value)).join("/");
}

/** The stack back from `formatPanelStack`'s value; `[]` for none. */
export function parsePanelStack(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split("/")
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });
}
