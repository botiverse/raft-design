// The list-page controls of a FitToolbar: FitToolbarButton,
// FitToolbarSplitButton, FitToolbarPicker and FitToolbarSearch. They live
// apart from the toolbar itself (fit-toolbar.tsx) so a page that uses only
// the toolbar, its groups and its More (slock web's composer, on its first
// screen) doesn't bundle them and what they need (ButtonSplit,
// PickerTriggerButton, InputGroup). The same exports, from index.ts.
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cloneElement, useCallback, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, Plus, Search, X } from "lucide-react";
import type { CSSProperties, FocusEvent as ReactFocusEvent, ReactElement, ReactNode } from "react";
import { isHTMLElement, isNode, ownerWindow } from "../../lib/owner-window";
import { useMergedRef } from "../../lib/use-merged-ref";
import { Button } from "../button/button";
import type { ButtonProps } from "../button/button";
import { ButtonSplit, ButtonSplitMain, ButtonSplitMenu } from "../button/button-split";
import type { ButtonSplitMainProps } from "../button/button-split";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../input-group/input-group";
import type { InputGroupInputProps } from "../input-group/input-group";
import { PickerTriggerButton } from "../picker-trigger-button/picker-trigger-button";
import type { PickerTriggerButtonProps } from "../picker-trigger-button/picker-trigger-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip";
import { BREAK, useFitItem } from "./fit-toolbar";
import { fitToolbar } from "./fit-toolbar.recipe";

export type FitToolbarButtonProps = Omit<ButtonProps, "children" | "size"> & {
  /** Its icon, which stays when its label gives way. A button with a `label` step needs one (or a `collapsedIcon`). */
  icon?: ReactNode;
  /**
   * An icon shown only once its label has given way (the `label` step), in
   * place of `icon`: a button that reads as text while it has room ("Clear
   * filters") and as an icon (×) once it hasn't.
   */
  collapsedIcon?: ReactNode;
  /** Its label: its accessible name and, once it has given way, its tooltip. */
  children: ReactNode;
  /** When its label gives way (the `label` step). */
  labelOrder?: number;
  /**
   * When it shows as + alone, its icon and label gone (the `plus` step): for
   * the primary action, after the groups have wrapped.
   */
  plusOrder?: number;
  /** When it moves into More (the `more` step). */
  moreOrder?: number;
  /** What it is in More's menu. */
  moreItem?: ReactNode;
};

/**
 * A toolbar button that can give way: an `md` Button (ghost unless you say)
 * with an icon and a label, an icon square with its label as a tooltip from
 * `labelOrder` on, a + square with its label as a tooltip from `plusOrder`
 * on, and hidden from `moreOrder` on.
 */
export function FitToolbarButton({
  icon,
  collapsedIcon,
  children,
  labelOrder,
  plusOrder,
  moreOrder,
  moreItem,
  variant = "ghost",
  className,
  ...props
}: FitToolbarButtonProps) {
  const {
    button,
    label,
    icon: iconSlot,
    plus,
    fullIcon,
    collapsedIcon: collapsedSlot,
  } = fitToolbar();
  const item = useFitItem({ label: labelOrder, more: moreOrder, plus: plusOrder, moreItem });
  const icons =
    collapsedIcon === undefined ? (
      icon
    ) : (
      <>
        {icon === undefined ? null : (
          <span data-slot="fit-toolbar-button-full-icon" className={fullIcon()}>
            {icon}
          </span>
        )}
        <span data-slot="fit-toolbar-button-collapsed-icon" className={collapsedSlot()}>
          {collapsedIcon}
        </span>
      </>
    );

  return (
    <Tooltip disabled={!item.taken("label") && !item.taken("plus")}>
      <TooltipTrigger
        data-slot="button"
        render={
          <BaseToolbar.Button
            render={
              <Button
                variant={variant}
                size="md"
                className={button({ className })}
                data-fit-needs-icon=""
                {...item.props}
                {...props}
              />
            }
          />
        }
      >
        {plusOrder === undefined ? (
          icons
        ) : (
          <>
            <span data-slot="fit-toolbar-button-icon" className={iconSlot()}>
              {icons}
            </span>
            <Plus data-slot="fit-toolbar-button-plus" aria-hidden className={plus()} />
          </>
        )}
        <span data-slot="fit-toolbar-button-label" className={label()}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </Tooltip>
  );
}

export type FitToolbarSplitButtonProps = Omit<ButtonSplitMainProps, "children" | "size"> & {
  /** Its icon, which stays when its label gives way (the `label` step). */
  icon?: ReactNode;
  /** The main part's label: its accessible name and, once it has given way, its tooltip. */
  children: ReactNode;
  /**
   * The name of the pair, a `role="group"`, in the page's language ("New
   * agent"): not the main part's name ([Button › Split buttons](../button/button.md#split-buttons)).
   */
  groupLabel: string;
  /** The menu part's accessible name and tooltip ("More ways to create an agent"). */
  menuLabel: string;
  /**
   * The menu's trigger, which opens the menu of the other ways:
   * `<DropdownMenuTrigger />`. It renders it as the split's ▾, a toolbar button.
   */
  menuTrigger: ReactElement<{ render?: unknown }>;
  /** When the main part shows its icon alone (the `label` step); needs an `icon`. */
  labelOrder?: number;
  /**
   * When the main part shows as + alone, its icon and label gone (the `plus`
   * step): for the primary action, after the groups have wrapped. The ▾ stays.
   */
  plusOrder?: number;
  /** Disables both parts, as on `ButtonSplit`. */
  disabled?: boolean;
};

/**
 * A split button (Button › Split buttons) as one toolbar item: the main
 * action and its ▾, which opens a menu of other ways to the same result
 * (Create agent and its ▾). The pair takes its steps as a whole: from
 * `labelOrder` on the main part shows its icon alone, from `plusOrder` on +
 * alone, its label kept as its accessible name and tooltip, while the ▾
 * stays beside it. It never moves into More: a menu item can't hold a menu of
 * its own, and the primary action stays on the toolbar. Both parts are
 * toolbar buttons: one Tab stop for the toolbar, the arrow keys reaching the
 * main part, then the ▾. Props other than these go on the main part.
 */
export function FitToolbarSplitButton({
  icon,
  children,
  groupLabel,
  menuLabel,
  menuTrigger,
  labelOrder,
  plusOrder,
  disabled = false,
  variant = "default",
  className,
  ...props
}: FitToolbarSplitButtonProps) {
  const { split, splitMain, label, icon: iconSlot, plus } = fitToolbar();
  // With no icon there is nothing to show once the label is gone: the pair
  // refuses its `label` step (its ▾ is no icon of the action).
  const item = useFitItem({
    label: icon === undefined ? undefined : labelOrder,
    plus: plusOrder,
  });
  const ownTrigger = cloneElement(menuTrigger, {
    render: <ButtonSplitMenu variant={variant} size="md" aria-label={menuLabel} />,
  });

  return (
    <ButtonSplit
      aria-label={groupLabel}
      disabled={disabled}
      data-fit-split=""
      className={split()}
      {...item.props}
    >
      <Tooltip disabled={!item.taken("label") && !item.taken("plus")}>
        <TooltipTrigger
          data-slot="button"
          render={
            <BaseToolbar.Button
              render={
                <ButtonSplitMain
                  variant={variant}
                  size="md"
                  className={splitMain({ className })}
                  {...props}
                />
              }
            />
          }
        >
          {plusOrder === undefined ? (
            icon
          ) : (
            <>
              <span data-slot="fit-toolbar-button-icon" className={iconSlot()}>
                {icon}
              </span>
              <Plus data-slot="fit-toolbar-button-plus" aria-hidden className={plus()} />
            </>
          )}
          <span data-slot="fit-toolbar-button-label" className={label()}>
            {children}
          </span>
        </TooltipTrigger>
        <TooltipContent>{children}</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger data-slot="button" render={<BaseToolbar.Button render={ownTrigger} />} />
        <TooltipContent>{menuLabel}</TooltipContent>
      </Tooltip>
    </ButtonSplit>
  );
}

export type FitToolbarPickerProps = Omit<PickerTriggerButtonProps, "children" | "render"> & {
  /**
   * The picker's trigger, which opens its popup: `<PopoverTrigger />`,
   * `<DropdownMenuTrigger />` or a Base UI `Menu.Trigger`. The picker renders
   * it as a toolbar button, so the page nests nothing itself.
   */
  trigger: ReactElement<{ render?: unknown }>;
  /** Its icon, which stays when its label gives way. */
  icon: ReactNode;
  /** Its label ("Assignee"): part of its accessible name and, once it has given way, its tooltip. */
  children: ReactNode;
  /**
   * What is chosen: the value ("In progress", "Kirby") or a count (`1`). It
   * stays in view when the label gives way, and follows the label in the
   * accessible name. A count (a number, or a string of digits) is set in Space
   * Mono, as machine-written text; any other value keeps the label's font.
   */
  value?: ReactNode;
  /** When its label gives way (the `label` step). */
  labelOrder?: number;
  /** When it moves into More (the `more` step). */
  moreOrder?: number;
  /** What it is in More's menu. */
  moreItem?: ReactNode;
};

/** A count: a number, or a string of digits. Space Mono is for machine-written text only. */
const isCount = (node: ReactNode) =>
  typeof node === "number" || (typeof node === "string" && /^\d+$/.test(node.trim()));

const text = (node: ReactNode) =>
  typeof node === "string" || typeof node === "number" ? String(node) : undefined;

/**
 * A picker's trigger as one toolbar item (a filter: Assignee, Channel): a
 * PickerTriggerButton with an icon, a label, what is chosen and a chevron,
 * filled `info-soft` once a value is chosen, as an applied filter is
 * (Select › Filters). From `labelOrder` on its label gives way, while its
 * icon, what is chosen and the chevron stay ("# ⌄", "👤 1 ⌄"); its label
 * stays its accessible name, read before the value ("Assignee 1"), and shows
 * as its tooltip.
 */
export function FitToolbarPicker({
  trigger,
  icon,
  children,
  value,
  labelOrder,
  moreOrder,
  moreItem,
  className,
  ...props
}: FitToolbarPickerProps) {
  const { picker, label, pickerValue, chevron } = fitToolbar({ count: isCount(value) });
  const item = useFitItem({ label: labelOrder, more: moreOrder, moreItem });
  const hasValue = value !== undefined && value !== null && value !== false && value !== "";
  // The name says what the picker is, then what is chosen. Given whole when
  // both are text, so it never depends on how the spans are read together.
  const name =
    text(children) !== undefined && (!hasValue || text(value) !== undefined)
      ? [text(children), hasValue ? text(value) : undefined].filter(Boolean).join(" ")
      : undefined;
  const ownTrigger = cloneElement(trigger, {
    render: (
      <PickerTriggerButton
        className={picker({ className })}
        aria-label={name}
        data-has-value={hasValue ? "" : undefined}
        data-fit-needs-icon=""
        {...item.props}
        {...props}
      />
    ),
  });

  return (
    <Tooltip disabled={!item.taken("label")}>
      <TooltipTrigger data-slot="button" render={<BaseToolbar.Button render={ownTrigger} />}>
        {icon}
        <span data-slot="fit-toolbar-picker-label" className={label()}>
          {children}
          {hasValue && name === undefined ? " " : null}
        </span>
        {hasValue ? (
          <span data-slot="fit-toolbar-picker-value" className={pickerValue()}>
            {value}
          </span>
        ) : null}
        <span
          data-slot="fit-toolbar-picker-chevron"
          data-picker-trigger-indicator=""
          aria-hidden
          className={chevron()}
        >
          <ChevronDown />
        </span>
      </TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </Tooltip>
  );
}

const COVERED = "data-fit-search-covered";

/** How many FitToolbarSearch fields each toolbar root holds (`data-fit-search`). */
const searchesByRoot = new WeakMap<HTMLElement, number>();

/**
 * While a collapsed search is open in the scope's place, the first line's
 * items before it (the scope) are under it: hidden (their room kept, so the
 * toolbar measures the same) and `inert`, so neither the pointer, the arrow
 * keys nor assistive technology reach what can't be seen. The items after it
 * (More, the primary action) and the wrapped lines stay as they are.
 */
function coverScope(root: HTMLElement, search: HTMLElement) {
  const covered: HTMLElement[] = [];
  for (const child of Array.from(root.children)) {
    if (!isHTMLElement(child)) continue;
    if (child === search || child.contains(search)) break;
    if (child.hasAttribute(BREAK)) continue;
    if ((Number(getComputedStyle(child).order) || 0) > 0) continue;
    if (child.hasAttribute("inert")) continue;
    child.setAttribute(COVERED, "");
    child.setAttribute("inert", "");
    child.style.visibility = "hidden";
    covered.push(child);
  }
  return () => {
    for (const child of covered) {
      if (!child.hasAttribute(COVERED)) continue;
      child.removeAttribute(COVERED);
      child.removeAttribute("inert");
      child.style.removeProperty("visibility");
    }
  };
}

/**
 * The most `FitToolbarSearch`'s measured least width may be, in px: its icon
 * and its whole placeholder, or this, whichever is smaller. A longer
 * placeholder is cut with an ellipsis instead of collapsing the field to its
 * button, since it is only a hint and goes once the person types (Jasper,
 * 2026-11-10, #proj-raft-ui:f9756e85). 120px is the icon, the side padding
 * and "Search…", the same at every width: at 160px, slock's Members › Agents
 * at 375px left "Agents ▾" under 160px and the search collapsed (Jasper,
 * 2026-11-10). A smaller measured width still wins; an explicit `minWidth`
 * isn't capped.
 */
export const FIT_SEARCH_MAX_LEAST = 120;

type SearchKeyEvent = Parameters<NonNullable<InputGroupInputProps["onKeyDown"]>>[0];

const ELLIPSIS = "…";
/** Scripts written without spaces between words, which may be cut between any two characters. */
const NO_SPACES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/**
 * Where a placeholder may be cut, as indices into it, shortest first: after
 * a word followed by a space or punctuation (Intl.Segmenter's words, or the
 * spaces without it), and between any two characters of a script written
 * without spaces (Chinese, Japanese).
 */
function placeholderCuts(text: string): { words: number[]; chars: number[] } {
  const words = new Set<number>();
  const chars: number[] = [];
  const Segmenter = typeof Intl === "undefined" ? undefined : Intl.Segmenter;
  if (Segmenter) {
    const parts = Array.from(new Segmenter(undefined, { granularity: "word" }).segment(text));
    parts.forEach((part, i) => {
      const next = parts[i + 1];
      if (part.isWordLike && next && !next.isWordLike) words.add(next.index);
    });
  } else {
    for (const space of text.matchAll(/\S\s/g)) words.add(space.index + 1);
  }
  const graphemes = Segmenter
    ? Array.from(new Segmenter(undefined, { granularity: "grapheme" }).segment(text), (g) => ({
        index: g.index,
        text: g.segment,
      }))
    : Array.from(text).reduce<{ index: number; text: string }[]>((all, ch) => {
        const last = all.at(-1);
        all.push({ index: last ? last.index + last.text.length : 0, text: ch });
        return all;
      }, []);
  graphemes.forEach((g, i) => {
    if (i === 0) return;
    const before = graphemes[i - 1]!.text;
    if (NO_SPACES.test(before) && NO_SPACES.test(g.text)) words.add(g.index);
    chars.push(g.index);
  });
  return { words: [...words].sort((a, b) => a - b), chars };
}

/**
 * The placeholder the field shows in `room` px: the whole one when it fits,
 * else its longest prefix that ends at a cut and, trailing spaces trimmed,
 * fits with "…" after it ("Search…", never "Search …"). A cut between
 * characters is only for a first word too long for the room. `width` reads a
 * text's width in the field's font.
 */
function fitPlaceholder(text: string, room: number, width: (text: string) => number): string {
  if (width(text) <= room) return text;
  const { words, chars } = placeholderCuts(text);
  const longest = (cuts: number[]) => {
    // Binary search: a longer prefix is never narrower.
    let found: string | null = null;
    let low = 0;
    let high = cuts.length - 1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      const shown = text.slice(0, cuts[mid]).trimEnd();
      if (shown !== "" && width(shown + ELLIPSIS) <= room) {
        found = shown + ELLIPSIS;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return found;
  };
  return longest(words) ?? longest(chars) ?? (width(ELLIPSIS) <= room ? ELLIPSIS : "");
}

export type FitToolbarSearchProps = Omit<
  InputGroupInputProps,
  "className" | "value" | "defaultValue" | "onValueChange" | "aria-label" | "render"
> & {
  /** Its accessible name ("Search tasks"): the field's and, once it is an icon, the button's, and the button's tooltip. */
  "aria-label": string;
  /** The text, when the page holds it. */
  value?: string;
  /** The text it starts with, when it holds its own. */
  defaultValue?: string;
  /** Called with the new text as the person types, clears it or presses Esc. */
  onValueChange?: (value: string) => void;
  /**
   * The least it may be, in px, before the toolbar gives way. By default it
   * is measured: what its search icon and its whole placeholder (or, with
   * none, its `aria-label`) take, in the field's own font, so the empty field
   * shows what it is for, up to `FIT_SEARCH_MAX_LEAST` (120px): a longer
   * placeholder ends in an ellipsis. A number given here isn't capped.
   */
  minWidth?: number;
  /**
   * When it shows as a search icon button at the start of its line instead
   * of the field (the `collapse` step): the toolbar's last step. Without it,
   * it never collapses.
   */
  collapseOrder?: number;
  /** The icon at the field's start and on the button: a search icon by default. */
  icon?: ReactNode;
  /** The clear button's accessible name ("Clear search"): with it, the field has one at its end once it has text. */
  clearLabel?: string;
  /** For the field's box (the InputGroup). */
  className?: string;
  style?: CSSProperties;
};

/**
 * The search field of a list's toolbar: it fills the rest of its line and
 * keeps at least the room its icon and its whole placeholder take, up to
 * 120px (measured, or `minWidth`), so the toolbar's other steps come before
 * it is squeezed. From `collapseOrder` on it is a search icon button at the
 * start of the line, which opens the field in the scope's place, More and the
 * primary action kept at the line's end; the
 * field closes once it is empty and loses focus, or on Esc. A search with
 * text stays open. Put it straight in the FitToolbar, between its groups.
 */
export function FitToolbarSearch({
  "aria-label": label,
  value,
  defaultValue = "",
  onValueChange,
  minWidth,
  collapseOrder,
  icon = <Search />,
  clearLabel,
  className,
  style,
  onKeyDown,
  disabled,
  placeholder: hint,
  ref,
  ...props
}: FitToolbarSearchProps) {
  const { search, searchButton, searchSpacer, searchField, searchInput, searchSizer } =
    fitToolbar();
  const item = useFitItem({ collapse: collapseOrder });
  const collapsed = item.taken("collapse");
  const [own, setOwn] = useState(defaultValue);
  const text = value ?? own;
  // Open while the person opened it or focus is in the field, and always
  // while it has text. Focus on its button alone doesn't open it: the button
  // goes inert once the field is open, which would blur it before its click.
  const [opened, setOpened] = useState(false);
  const open = collapsed && (opened || text !== "");

  const wrapper = useRef<HTMLDivElement | null>(null);
  const field = useRef<HTMLDivElement | null>(null);
  const spacer = useRef<HTMLSpanElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const [setInput] = useMergedRef<HTMLInputElement>(input, ref);
  const sizer = useRef<HTMLDivElement | null>(null);
  const sizerText = useRef<HTMLSpanElement | null>(null);
  const probe = useRef<HTMLSpanElement | null>(null);
  const focusOnOpen = useRef(false);
  const focusButtonOnClose = useRef(false);

  // The toolbar holds a search: its scrolling group keeps its items' width
  // beside it (`data-fit-search` on the root, which styles what is inside it).
  useLayoutEffect(() => {
    const root = wrapper.current?.closest<HTMLElement>("[data-slot=fit-toolbar]");
    if (!root) return;
    // Counted, not queried: when React runs this cleanup the field's own
    // node is still in the DOM, so a query would always find it.
    const count = (searchesByRoot.get(root) ?? 0) + 1;
    searchesByRoot.set(root, count);
    root.setAttribute("data-fit-search", "");
    return () => {
      const left = (searchesByRoot.get(root) ?? 1) - 1;
      if (left > 0) {
        searchesByRoot.set(root, left);
      } else {
        searchesByRoot.delete(root);
        root.removeAttribute("data-fit-search");
      }
    };
  }, []);

  // The least the empty field needs to show what it is for: its icon and
  // its whole placeholder, measured in the input's own font by a hidden copy
  // of the field, never guessed from a count of characters. Kept in state and
  // measured again only when the copy changes size: a font arriving, the
  // placeholder changing with the language. A width measured once is a fixed
  // threshold, so the field and its button never flip back and forth.
  // Capped at FIT_SEARCH_MAX_LEAST: a placeholder longer than that is cut
  // with an ellipsis rather than the field collapsing to its button.
  const [measured, setMeasured] = useState<number | null>(null);
  const placeholder = typeof hint === "string" ? hint : label;
  useLayoutEffect(() => {
    const copy = sizer.current;
    const words = sizerText.current;
    const real = input.current;
    if (!copy || !words || !real || minWidth !== undefined) return;
    const read = () => {
      const style = getComputedStyle(real);
      words.style.font = style.font;
      words.style.letterSpacing = style.letterSpacing;
      words.style.paddingInlineEnd = style.paddingInlineEnd;
      const whole = Math.ceil(copy.getBoundingClientRect().width);
      if (whole <= 0) return;
      const width = Math.min(whole, FIT_SEARCH_MAX_LEAST);
      wrapper.current?.style.setProperty("--fit-search-min", `${width}px`);
      setMeasured(width);
    };
    read();
    const view = ownerWindow(copy);
    const resize =
      typeof view.ResizeObserver === "undefined" ? null : new view.ResizeObserver(read);
    resize?.observe(copy);
    const fonts = view.document.fonts;
    fonts?.addEventListener?.("loadingdone", read);
    return () => {
      resize?.disconnect();
      fonts?.removeEventListener?.("loadingdone", read);
    };
  }, [minWidth, placeholder, icon]);
  const least = minWidth ?? measured;

  // The placeholder the field shows: the whole one when it fits, else cut
  // after its last word that fits, with "…" right after it ("Search…").
  // CSS text-overflow cuts after a space and leaves "Search …", which reads
  // as a typo (Jasper, 2026-11-10, #proj-raft-ui:f9756e85). Measured in the
  // input's own font, in the room its content box has, again a frame after
  // the input changes size and when a font arrives; widths are cached per
  // font. The input's accessible name stays its whole `aria-label`.
  const [shownHint, setShownHint] = useState<string | undefined>(undefined);
  useLayoutEffect(() => {
    const real = input.current;
    const ruler = probe.current;
    if (typeof hint !== "string" || !real || !ruler) {
      setShownHint(undefined);
      return;
    }
    const widths = new Map<string, number>();
    let frame = 0;
    const fit = () => {
      frame = 0;
      const style = getComputedStyle(real);
      const room =
        real.getBoundingClientRect().width -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        parseFloat(style.borderLeftWidth) -
        parseFloat(style.borderRightWidth);
      // Hidden (collapsed to its button): keep what it showed.
      if (room <= 0) return;
      const font = `${style.font}|${style.letterSpacing}`;
      ruler.style.font = style.font;
      ruler.style.letterSpacing = style.letterSpacing;
      const width = (text: string) => {
        const key = `${font}\n${text}`;
        let w = widths.get(key);
        if (w === undefined) {
          ruler.textContent = text;
          w = ruler.getBoundingClientRect().width;
          widths.set(key, w);
        }
        return w;
      };
      setShownHint(fitPlaceholder(hint, room, width));
    };
    // The input's own window: another window's frames run while the page's are stopped.
    const view = ownerWindow(real);
    const later = () => {
      if (frame === 0) frame = view.requestAnimationFrame(fit);
    };
    const refit = () => {
      widths.clear();
      later();
    };
    fit();
    const resize =
      typeof view.ResizeObserver === "undefined" ? null : new view.ResizeObserver(later);
    resize?.observe(real);
    const fonts = view.document.fonts;
    fonts?.addEventListener?.("loadingdone", refit);
    return () => {
      if (frame !== 0) view.cancelAnimationFrame(frame);
      resize?.disconnect();
      fonts?.removeEventListener?.("loadingdone", refit);
    };
  }, [hint]);

  const change = useCallback(
    (next: string) => {
      setOwn(next);
      onValueChange?.(next);
    },
    [onValueChange],
  );

  // Open: in the scope's place, from the toolbar's start to the end of its
  // spacer, so More and the primary action stay at the line's end, reachable
  // (Jasper, 2026-11-10, #1159); centered on the line the button and its
  // spacer hold; out of the row's flow, so the toolbar measures the same open
  // or closed.
  useLayoutEffect(() => {
    const box = field.current;
    const line = spacer.current;
    const root = wrapper.current?.closest<HTMLElement>("[data-slot=fit-toolbar]");
    if (!box || !line || !root || !open) return;
    const place = () => {
      const style = getComputedStyle(root);
      const edge = root.getBoundingClientRect();
      const slot = line.getBoundingClientRect();
      const end =
        style.direction === "rtl"
          ? slot.left - edge.left - parseFloat(style.borderLeftWidth)
          : edge.right - parseFloat(style.borderRightWidth) - slot.right;
      box.style.insetInlineStart = style.paddingInlineStart;
      box.style.insetInlineEnd = `${end}px`;
      box.style.top = `${line.offsetTop + (line.offsetHeight - box.offsetHeight) / 2}px`;
    };
    place();
    const uncover = coverScope(root, wrapper.current!);
    const view = ownerWindow(root);
    const resize =
      typeof view.ResizeObserver === "undefined" ? null : new view.ResizeObserver(place);
    resize?.observe(root);
    resize?.observe(line);
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      input.current?.focus();
    }
    return () => {
      resize?.disconnect();
      uncover();
      for (const side of ["inset-inline-start", "inset-inline-end", "top"]) {
        box.style.removeProperty(side);
      }
    };
  }, [open]);

  // Back to its button once it has closed: the button is inert while the
  // field is open, so it can take focus only after the field has gone.
  useLayoutEffect(() => {
    if (open || !focusButtonOnClose.current) return;
    focusButtonOnClose.current = false;
    if (collapsed) button.current?.focus();
  });

  const close = useCallback(() => {
    setOpened(false);
    focusOnOpen.current = false;
  }, []);

  const handleFocus = useCallback(() => setOpened(true), []);
  // Leaving the field closes it; one with text stays open all the same.
  const handleBlur = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      const to = event.relatedTarget;
      if (isNode(to) && field.current?.contains(to)) return;
      close();
    },
    [close],
  );

  const handleKeyDown = useCallback(
    (event: SearchKeyEvent) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.key !== "Escape") return;
      // Esc while an input method composes (Chinese, Japanese) ends the
      // composition: it is the IME's, not the field's.
      if (event.nativeEvent.isComposing) return;
      // Esc empties the field first, focus kept in it; a second Esc closes an
      // open field back to its button. A field that isn't collapsed lets the
      // second Esc go on to the page.
      if (text === "" && !collapsed) return;
      event.preventDefault();
      event.stopPropagation();
      if (text !== "") {
        change("");
        return;
      }
      focusButtonOnClose.current = true;
      close();
    },
    [change, close, collapsed, onKeyDown, text],
  );

  const clear = useCallback(() => {
    change("");
    input.current?.focus();
  }, [change]);

  const openField = useCallback(() => {
    focusOnOpen.current = true;
    setOpened(true);
  }, []);

  return (
    <div
      ref={wrapper}
      data-slot="fit-toolbar-search"
      className={search()}
      style={least === null ? undefined : ({ "--fit-search-min": `${least}px` } as CSSProperties)}
      {...item.props}
    >
      <div aria-hidden inert data-slot="fit-toolbar-search-sizer" className={searchSizer()}>
        <InputGroup ref={sizer} size="md" className="w-max">
          <InputGroupAddon>{icon}</InputGroupAddon>
          <span ref={sizerText} className="whitespace-pre">
            {placeholder}
          </span>
        </InputGroup>
        <span ref={probe} className="absolute whitespace-pre" />
      </div>
      <Tooltip disabled={!collapsed || open}>
        <TooltipTrigger
          data-slot="button"
          render={
            <BaseToolbar.Button
              ref={button}
              disabled={disabled}
              render={
                <Button
                  variant="ghost"
                  size="icon-md"
                  aria-label={label}
                  data-fit-search-button=""
                  inert={open || undefined}
                  className={searchButton()}
                  onClick={openField}
                />
              }
            />
          }
        >
          {icon}
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
      <span
        ref={spacer}
        aria-hidden
        data-slot="fit-toolbar-search-spacer"
        className={searchSpacer()}
      />
      <InputGroup
        ref={field}
        size="md"
        data-fit-search-field=""
        data-open={open ? "" : undefined}
        data-invalid={props["data-invalid"] ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={searchField({ className })}
        style={style}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        <InputGroupAddon>{icon}</InputGroupAddon>
        <BaseToolbar.Input
          render={
            <InputGroupInput
              ref={setInput}
              type="search"
              aria-label={label}
              className={searchInput()}
              disabled={disabled}
              {...props}
              placeholder={shownHint ?? hint}
              value={text}
              onValueChange={change}
              onKeyDown={handleKeyDown}
            />
          }
        />
        {clearLabel !== undefined && text !== "" ? (
          <InputGroupAddon align="inline-end">
            <BaseToolbar.Button
              render={
                <Button variant="ghost" size="icon-md" aria-label={clearLabel} onClick={clear}>
                  <X />
                </Button>
              }
            />
          </InputGroupAddon>
        ) : null}
      </InputGroup>
    </div>
  );
}
