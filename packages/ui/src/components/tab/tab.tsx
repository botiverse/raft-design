import { ChevronDown, KeyRound, X } from "lucide-react";
import { cloneElement, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import type {
  ComponentPropsWithRef,
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  TouchEvent as ReactTouchEvent,
} from "react";
import type { DataAttributes } from "../../lib/data-attributes";
import { useLocated } from "../../lib/located";
import type { LocatedRequest } from "../../lib/located";
import { TOUCH_DRAG_HOLD_MS, TOUCH_DRAG_TOLERANCE_PX } from "../../lib/touch-drag";
import { useMergedRef } from "../../lib/use-merged-ref";
import { Badge } from "../badge/index";
import { Button } from "../button/index";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "../context-menu/index";
import { SiteDomain } from "../site-domain/index";
import { Status } from "../status/index";
import { useTabBar } from "../tab-bar/tab-bar-context";
import { TabsLabel, TabsTab } from "../tabs/index";
import { tab } from "./tab.recipe";

/** Where a tab's title and icon come from. Never the page: what a page calls itself is only `pageTitle`. */
export type TabSource = "app" | "site" | "object";

/**
 * The words a Tab says and is read by. The defaults are English; pass your
 * translations.
 */
export type TabMessages = {
  /** Added to a pinned tab's name. */
  pinned: string;
  /** Added to the name of a tab with a count of new things. */
  unread: (count: number) => string;
  /** Added to the name of a tab with an uncountable new thing (a new version). */
  unreadDot: string;
  /** Added to the name of a tab whose page waits to sign in. */
  waitingSignIn: string;
  /** The × button's name. */
  close: (name: string) => string;
  /** The ⌄ button's name: it opens the tab's menu. */
  menuButton: string;
  /** The menu's name. */
  menu: (name: string) => string;
  /** The badge before an http site's domain. */
  notSecure: string;
};

export const DEFAULT_TAB_MESSAGES: TabMessages = {
  pinned: "pinned",
  unread: (count) => `${count} new`,
  unreadDot: "new",
  waitingSignIn: "waiting to sign in",
  close: (name) => `Close ${name}`,
  menuButton: "Tab actions",
  menu: (name) => `Tab menu: ${name}`,
  notSecure: "Not secure",
};

export type TabNameParts = {
  title: string;
  prefix?: string;
  pageTitle?: string;
  source: TabSource;
  pinned?: boolean;
  unread?: number;
  unreadDot?: boolean;
  waitingSignIn?: boolean;
};

/** The name a tab is read by and shows in its tooltip: its reference and title, then its states. */
export function tabAccessibleName(parts: TabNameParts, messages?: Partial<TabMessages>) {
  const m = { ...DEFAULT_TAB_MESSAGES, ...messages };
  let name = parts.prefix ? `${parts.prefix} ${parts.title}`.trim() : parts.title;
  if (parts.source === "site" && parts.pageTitle) name += ` — ${parts.pageTitle}`;
  const states: string[] = [];
  if (parts.pinned) states.push(m.pinned);
  if (parts.unread) states.push(m.unread(parts.unread));
  else if (parts.unreadDot) states.push(m.unreadDot);
  if (parts.waitingSignIn) states.push(m.waitingSignIn);
  return [name, ...states].join(", ");
}

/** A task reference split for a narrow tab: the place (gives way first) and the number (always stays). */
export function splitTabReference(prefix: string): [place: string, number: string] {
  const at = prefix.lastIndexOf(":#");
  return at > 0 ? [prefix.slice(0, at + 1), prefix.slice(at + 1)] : ["", prefix];
}

export type TabProps = Omit<ComponentPropsWithRef<"span">, "title" | "children"> &
  DataAttributes & {
    /** The tab's value in its `Tabs` (the tab's id). It is in front when it is its TabBar's `value`. */
    value: string;
    /**
     * `app`: the App's registered name and icon; `site`: the domain, drawn
     * with SiteDomain; `object`: the app's own object (a document, a task, a
     * file). A page never names its own tab: what it calls itself goes in
     * `pageTitle`.
     */
    source: TabSource;
    /** 16px. The App's registered icon, a globe for a site, the object's icon. */
    icon: ReactNode;
    /** The App's name, the site's host (`URL.host`), or the object's title. */
    title: string;
    /**
     * Before the title, in the regular weight: a task's reference
     * (`#launch-week:#25`). In a narrow tab the place gives way first; the
     * number and the start of the title always stay.
     */
    prefix?: string;
    /** A `site` over http: Not secure before the domain. */
    insecure?: boolean;
    /** What a `site`'s page calls itself: after the domain, muted, on the front tab only, where there is room. */
    pageTitle?: string;
    /** Pinned: first in the bar, its icon only, no ⌄ and no ×. */
    pinned?: boolean;
    /** New things that can be counted (new replies, new comments): a count after the title. */
    unread?: number;
    /** A new thing that can't be counted (a new version): an attention dot after the title. */
    unreadDot?: boolean;
    /** The page asked to sign in while hidden: a key after the title until the tab is shown. */
    waitingSignIn?: boolean;
    /** The tab a drag came from: it stays in place at 40%. */
    dragging?: boolean;
    /** Px the tab slides right while a drop opens a gap before it (`TAB_DROP_GAP`). */
    shift?: number;
    /**
     * A squeezed pane's tab shown after the bar's own (the bar's `squeezed`):
     * no × or menu, left out of the fit, dimmed while the bar's pane is
     * maximized. Never the front tab.
     */
    squeezed?: boolean;
    /**
     * A new value each time the tab is opened again and shown in place of a
     * second copy: the located highlight, once (states.md#located).
     */
    located?: LocatedRequest;
    /**
     * Closes the tab, given its `value`: the ×, Delete or Backspace on the
     * focused tab, and a middle click. Not on a pinned tab. One handler can
     * serve every tab of a bar.
     */
    onClose?: (value: string) => void;
    /**
     * The tab's menu: `ContextMenu` items for what is done to the tab and its
     * pane, led by a page's own actions. It opens from the ⌄ beside the front
     * tab's ×, on right-click, on Shift+F10 or the context-menu key while the
     * tab has focus, and on a touch screen when a 500ms hold ends without
     * moving (a hold that moves is a drag).
     */
    menu?: ReactNode;
    /** Read once as the menu closes: true when the item chosen moved focus on (a dialog); otherwise focus returns to the tab. */
    menuHandsFocus?: () => boolean;
    messages?: Partial<TabMessages>;
  };

/** A touch event as Base UI's merged handlers see it: the caller's handler can stop Base UI's own. */
type TouchHoldEvent = ReactTouchEvent & { preventBaseUIHandler?: () => void };

type TouchHold = { x: number; y: number; at: number; held: boolean; moved: boolean; timer: number };

/**
 * A touch on a tab: hold still 500ms, then move = a drag (the drag sensor's
 * own hold); hold 500ms and lift without moving = the menu; move before
 * 500ms = a scroll. It takes over the menu's own long press, which opens
 * while the finger is still down, so a drag would start as well.
 */
function useTouchHold(openMenu: () => void) {
  const hold = useRef<TouchHold | null>(null);
  const lastTouch = useRef(0);
  const clear = () => {
    if (hold.current) window.clearTimeout(hold.current.timer);
    hold.current = null;
  };
  useEffect(() => clear, []);
  return {
    onTouchStart(event: TouchHoldEvent) {
      // The menu's own long press would open it while the finger is still down.
      event.preventBaseUIHandler?.();
      lastTouch.current = Date.now();
      clear();
      if (event.touches.length !== 1) return;
      const touch = event.touches[0]!;
      const current: TouchHold = {
        x: touch.clientX,
        y: touch.clientY,
        at: Date.now(),
        held: false,
        moved: false,
        timer: 0,
      };
      current.timer = window.setTimeout(() => {
        if (hold.current === current) current.held = true;
      }, TOUCH_DRAG_HOLD_MS);
      hold.current = current;
    },
    onTouchMove(event: TouchHoldEvent) {
      event.preventBaseUIHandler?.();
      const current = hold.current;
      const touch = event.touches[0];
      if (!current || !touch) return;
      const far =
        Math.abs(touch.clientX - current.x) > TOUCH_DRAG_TOLERANCE_PX ||
        Math.abs(touch.clientY - current.y) > TOUCH_DRAG_TOLERANCE_PX;
      if (!far) return;
      // Before the hold: a scroll. After it: a drag, which the drag sensor takes. Either way, no menu.
      if (current.held) current.moved = true;
      else clear();
    },
    onTouchEnd(event: TouchHoldEvent) {
      event.preventBaseUIHandler?.();
      lastTouch.current = Date.now();
      const current = hold.current;
      clear();
      if (!current || current.moved) return;
      if (!current.held && Date.now() - current.at < TOUCH_DRAG_HOLD_MS) return;
      // No mouse events after this touch: the compatibility mousedown would
      // count as a press outside the menu just opened, and close it.
      if (event.cancelable) event.preventDefault();
      openMenu();
    },
    onTouchCancel(event: TouchHoldEvent) {
      event.preventBaseUIHandler?.();
      clear();
    },
    /** The browser's own long-press menu during a touch: swallowed, the menu opens on lift instead. */
    swallowContextMenu(event: ReactMouseEvent & { preventBaseUIHandler?: () => void }) {
      if ((event.nativeEvent as MouseEvent & { fromTab?: boolean }).fromTab) return;
      if (hold.current || Date.now() - lastTouch.current < 900) {
        event.preventDefault();
        event.preventBaseUIHandler?.();
      }
    },
  };
}

/** Keeps a press on the ⌄ or the × from reaching the tab (its drag, its selection). */
function stopPropagation(event: { stopPropagation: () => void }) {
  event.stopPropagation();
}

/** Opens the menu of a ContextMenu trigger at a point: from the ⌄, Shift+F10, or a touch hold. */
function openContextMenuAt(element: HTMLElement, x: number, y: number) {
  const event = new MouseEvent("contextmenu", {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    button: 2,
  }) as MouseEvent & { fromTab?: boolean };
  event.fromTab = true;
  element.dispatchEvent(event);
}

/**
 * One tab of a pane's TabBar, built on `TabsTab` inside the bar's `Tabs` ›
 * `TabsList` (roving focus, arrow keys, `role="tab"`). It says what the object
 * is, its icon and title, and holds none of the object's actions. TabBar sets
 * its width, and says whether it is in front (the bar's `value`) and how much
 * it shows (the bar's `density`).
 */
export function Tab(props: TabProps) {
  const {
    value,
    source,
    icon,
    title,
    prefix,
    insecure,
    pageTitle,
    pinned = false,
    unread,
    unreadDot,
    waitingSignIn,
    dragging,
    shift,
    squeezed,
    located,
    onClose,
    menu: menuProp,
    menuHandsFocus,
    messages,
    className,
    style,
    ref,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onTouchCancel,
    onContextMenu,
    onMouseDown,
    onAuxClick,
    id,
    "aria-controls": ariaControls,
    "aria-describedby": ariaDescribedBy,
    ...slotProps
  } = props;
  const m = { ...DEFAULT_TAB_MESSAGES, ...messages };
  const name = tabAccessibleName(props, messages);
  const slotRef = useRef<HTMLSpanElement | null>(null);
  const [setSlotRef] = useMergedRef<HTMLSpanElement>(slotRef, ref);
  const isLocated = useLocated(located);
  // The bar says which tab is in front (its `value`) and how much the tabs say (its `density`).
  const bar = useTabBar();
  const front = !squeezed && bar?.value === value;
  const compact = bar?.density === "compact";

  // All tabs lists this tab even when a wrapper hides its props from the bar's children.
  const registry = bar?.registry;
  const label = prefix ? `${prefix} ${title}`.trim() : title;
  useLayoutEffect(() => {
    if (!registry || squeezed) return;
    const item = { value, label, icon, unread, unreadDot };
    registry.set(value, item);
    return () => {
      if (registry.get(value) === item) registry.delete(value);
    };
  });

  // A compact bar's background tabs say their title alone; a pinned tab is its icon alone.
  const titleOnly = compact && !front && !pinned;
  const canClose = !!onClose && !pinned && !squeezed;
  const menu = squeezed ? undefined : menuProp;
  // The menu's visible way in: a ⌄ beside the front tab's ×. Background tabs have none.
  const menuButton = !!menu && front && !pinned;
  const styles = tab({
    front,
    titleOnly,
    pinned,
    menuButton,
    hasPrefix: !!prefix,
    hasTitle: !!title,
  });

  /** Opens the menu under the tab; from the keyboard its first item takes the highlight. */
  const openMenu = useCallback((fromKeyboard: boolean) => {
    const element = slotRef.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    openContextMenuAt(element, box.left + 4, box.bottom - 2);
    if (!fromKeyboard) return;
    requestAnimationFrame(() => {
      const popup = element.ownerDocument.querySelector<HTMLElement>(
        "[data-slot=context-menu-content][data-open]",
      );
      popup?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });
  }, []);
  const touch = useTouchHold(() => openMenu(false));

  const hasMenu = !!menu;
  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      if ((event.key === "Delete" || event.key === "Backspace") && canClose) {
        event.preventDefault();
        onClose?.(value);
      }
      if (hasMenu && (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) {
        event.preventDefault();
        event.stopPropagation();
        openMenu(true);
      }
    },
    [canClose, onClose, value, hasMenu, openMenu],
  );
  const onMenuButtonClick = useCallback(
    (event: ReactMouseEvent) => {
      event.stopPropagation();
      openMenu(false);
    },
    [openMenu],
  );
  const onCloseClick = useCallback(
    (event: ReactMouseEvent) => {
      event.stopPropagation();
      onClose?.(value);
    },
    [onClose, value],
  );
  const finalFocus = useCallback(
    () =>
      menuHandsFocus?.()
        ? false
        : (slotRef.current?.querySelector<HTMLElement>("[role=tab]") ?? true),
    [menuHandsFocus],
  );

  // A tab's id and its links to a panel go on the `role="tab"` element, not the wrapper.
  // Only what is given: an explicit undefined would replace Base UI's own id.
  const tabElementProps: Record<string, string> = {};
  if (id !== undefined) tabElementProps.id = id;
  if (ariaControls !== undefined) tabElementProps["aria-controls"] = ariaControls;
  if (ariaDescribedBy !== undefined) tabElementProps["aria-describedby"] = ariaDescribedBy;

  const [place, number] = prefix ? splitTabReference(prefix) : ["", ""];
  const slotStyle: CSSProperties = {
    ...style,
    transform: shift ? `translateX(${shift}px)` : style?.transform,
  };

  const slot = (
    <span
      {...slotProps}
      ref={setSlotRef}
      data-slot="tab"
      data-tab-value={value}
      data-source={source}
      data-front={front ? "" : undefined}
      data-pinned={pinned ? "" : undefined}
      data-fit={pinned || front ? undefined : titleOnly ? "title" : ""}
      data-squeezed={squeezed ? "" : undefined}
      data-drag-origin={dragging ? "" : undefined}
      style={slotStyle}
      className={styles.slot({ className })}
      onTouchStart={(event) => {
        onTouchStart?.(event);
        if (menu) touch.onTouchStart(event);
      }}
      onTouchMove={(event) => {
        onTouchMove?.(event);
        if (menu) touch.onTouchMove(event);
      }}
      onTouchEnd={(event) => {
        onTouchEnd?.(event);
        if (menu) touch.onTouchEnd(event);
      }}
      onTouchCancel={(event) => {
        onTouchCancel?.(event);
        touch.onTouchCancel(event);
      }}
      onContextMenu={(event) => {
        onContextMenu?.(event);
        if (menu) touch.swallowContextMenu(event);
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        // A middle press would start the browser's autoscroll.
        if (event.button === 1 && canClose) event.preventDefault();
      }}
      onAuxClick={(event) => {
        onAuxClick?.(event);
        if (event.button === 1 && canClose) {
          event.preventDefault();
          onClose?.(value);
        }
      }}
    />
  );

  const body = (
    <>
      <TabsTab
        value={value}
        {...tabElementProps}
        title={name}
        aria-label={name}
        data-located={isLocated ? "" : undefined}
        className={styles.button()}
        onKeyDown={onKeyDown}
      >
        {titleOnly ? null : (
          <span data-tab-icon="" className={styles.icon()}>
            {icon}
          </span>
        )}
        {pinned ? null : (
          <TabsLabel className={styles.label()}>
            {source === "site" ? (
              <>
                {insecure && !titleOnly ? (
                  <Badge appearance="soft" variant="warning" className={styles.notSecure()}>
                    {m.notSecure}
                  </Badge>
                ) : null}
                <SiteDomain host={title} className={styles.title()} />
                {pageTitle && front ? (
                  <span className={styles.pageTitle()}>{pageTitle}</span>
                ) : null}
              </>
            ) : (
              <span className={styles.reference()}>
                {prefix ? (
                  <>
                    {place ? (
                      <span data-tab-reference-place="" className={styles.place()}>
                        {place}
                      </span>
                    ) : null}
                    <span className={styles.number()}>{number}</span>
                  </>
                ) : null}
                {title ? <span className={styles.title()}>{title}</span> : null}
              </span>
            )}
          </TabsLabel>
        )}
        {waitingSignIn ? <KeyRound aria-hidden className={styles.signIn()} /> : null}
        {unread && !pinned ? (
          <Badge aria-hidden variant="accent" data-tab-count="" className={styles.count()}>
            {unread}
          </Badge>
        ) : unreadDot && !pinned ? (
          <Status aria-hidden variant="accent" size="sm" data-tab-dot="" className={styles.dot()} />
        ) : null}
      </TabsTab>
      {pinned || titleOnly || squeezed || (!canClose && !menuButton) ? null : (
        <span className={styles.actions()}>
          {menuButton ? (
            <Button
              variant="ghost"
              size="icon-sm"
              tabIndex={-1}
              aria-label={m.menuButton}
              aria-haspopup="menu"
              data-tab-menu-button=""
              className={styles.menuButton()}
              onPointerDown={stopPropagation}
              onClick={onMenuButtonClick}
            >
              <ChevronDown className="size-3.5" aria-hidden />
            </Button>
          ) : null}
          {canClose ? (
            <button
              type="button"
              tabIndex={-1}
              aria-label={m.close(name)}
              data-tab-close=""
              className={styles.close()}
              onPointerDown={stopPropagation}
              onClick={onCloseClick}
            >
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
        </span>
      )}
    </>
  );

  if (!menu) return cloneElement(slot, undefined, body);
  return (
    <ContextMenu>
      <ContextMenuTrigger render={slot}>{body}</ContextMenuTrigger>
      <ContextMenuContent
        aria-label={m.menu(name)}
        className={styles.menu()}
        finalFocus={finalFocus}
      >
        {menu}
      </ContextMenuContent>
    </ContextMenu>
  );
}
