import { Button as BaseButton } from "@base-ui/react/button";
import type { PopoverRootChangeEventDetails } from "@base-ui/react/popover";
import { Check, ChevronDown, ChevronLeft, ChevronRight, ListFilter, Search } from "lucide-react";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ChangeEvent,
  ComponentPropsWithoutRef,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactNode,
  RefObject,
} from "react";
import { cn } from "../../lib/cn";
import type { DataAttributes } from "../../lib/data-attributes";
import { LIST_POPUP_COLLISION_AVOIDANCE, LIST_POPUP_MAX_HEIGHT } from "../../lib/list-popup";
import { usePhoneMedia } from "../../lib/phone-media";
import { usePortalWindow } from "../../lib/portal-container";
import { tv } from "../../lib/tv";
import { Button } from "../button/index";
import { comboboxListClasses } from "../combobox/combobox";
import {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "../drawer/drawer";
import { DropdownMenuItemCount } from "../dropdown-menu/dropdown-menu";
import {
  FilterChip,
  FilterChipRemove,
  FilterChipRow,
  FilterChipTrigger,
} from "../filter-chip/filter-chip";
import { useInFitToolbar } from "../fit-toolbar/fit-toolbar";
import { FitToolbarPicker } from "../fit-toolbar/fit-toolbar-controls";
import { PickerTriggerButton } from "../picker-trigger-button/picker-trigger-button";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { ScrollAreaGutters } from "../scroll-area/scroll-area-gutters";
import { useScrollAreaContainer } from "../scroll-area/use-scroll-area-container";

/** One value a filter can take: a status, a person, a channel. */
export type FilterOption = {
  value: string;
  /** Its name, as the list and the chip say it. */
  label: string;
  /** An icon or avatar before the name, in the lists only; the chip stays text. */
  leading?: ReactNode;
  /** What a search matches, `label` by default: a person's name and handle. */
  searchText?: string;
};

/** What a list can be filtered by: Status, Assignee, Channel. */
export type FilterField = {
  key: string;
  /** Its name, a noun: Status. */
  label: string;
  /** A 14px icon (16px in the lists), the same in the menu, the sheet and the chip. */
  icon?: ReactNode;
  options: readonly FilterOption[];
  /** One value at a time: choosing one replaces the last. Several by default. */
  single?: boolean;
  /** A search over its values, for a field that can hold many (people, places). */
  search?: { label: string; placeholder: string; emptyLabel: string };
};

/** The values chosen, by field key. A field with none, or missing, is not applied. */
export type FilterMenuValue = Readonly<Record<string, readonly string[]>>;

/** Every word FilterMenu shows or says, in the caller's language. */
export type FilterMenuMessages = {
  /** The button's text: "Filter". */
  button: string;
  /** The button's accessible name while filters apply: (2) => "Filter, 2 applied". */
  buttonApplied: (count: number) => string;
  /** The first level's search: its accessible name and placeholder. */
  search: { label: string; placeholder: string };
  /** The first level's search found nothing: (query) => `No filter matches "x"`. */
  noMatch: (query: string) => string;
  /** A value found by the first level's search, with its field: ("Status", "Done") => "Status: Done". */
  match: (field: string, option: string) => string;
  /**
   * What a field's row says after its name, for a screen reader: how many
   * values it has chosen, and that it opens them (an option can't carry
   * `aria-haspopup`): (0) => "opens values", (2) => "2 chosen, opens values".
   */
  chosen: (count: number) => string;
  /** A chip's words: ("Status", ["In progress", "Done"]) => "Status: In progress, Done". */
  chip: (field: string, options: readonly string[]) => string;
  /** Names a chip's ×: (field) => "Clear Status". */
  removeChip: (field: string) => string;
  /** The button that clears every filter: "Clear all". */
  clearAll: string;
  /** Names the row of chips: "Applied filters". */
  chips: string;
  /** On a phone, the way back from a field's page to the fields: "Back". */
  back: string;
  /** On a phone, closes the sheet: "Done". */
  done: string;
};

type SheetState = { open: boolean; field: string | null; fromChip: boolean };

type FilterMenuContextValue = {
  fields: readonly FilterField[];
  value: FilterMenuValue;
  applied: readonly FilterField[];
  messages: FilterMenuMessages;
  toggle: (field: FilterField, option: string) => void;
  clear: (field: FilterField) => void;
  clearAll: () => void;
  phone: boolean;
  buttonRef: RefObject<HTMLButtonElement | null>;
  openSheet: (field: string | null, fromChip: boolean, returnTo: HTMLElement | null) => void;
};

const FilterMenuContext = createContext<FilterMenuContextValue | null>(null);

function useFilterMenu(part: string) {
  const context = use(FilterMenuContext);
  if (!context) throw new Error(`${part} must be used within FilterMenu.`);
  return context;
}

const chosenOf = (value: FilterMenuValue, field: FilterField) => value[field.key] ?? [];

/** The chosen values' names, in the field's order, as the list shows them. */
const chosenLabels = (value: FilterMenuValue, field: FilterField) => {
  const chosen = chosenOf(value, field);
  return field.options
    .filter((option) => chosen.includes(option.value))
    .map((option) => option.label);
};

/** Case and accents ignored: "jose" finds José, as Base UI's combobox search does. */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();

const matches = (text: string, query: string) => fold(text).includes(fold(query.trim()));

const optionText = (option: FilterOption) => option.searchText ?? option.label;

/** The search keeps the focus while a pointer picks a row. */
const keepFocus = (event: MouseEvent) => event.preventDefault();

/** A key that commits an IME composition, not one meant for the list: Safari sends that Enter with keyCode 229 and isComposing false. */
const composing = (event: KeyboardEvent) =>
  event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229;

export type FilterMenuProps = {
  /** What the list can be filtered by, in the order the menu lists them and the chips follow. */
  fields: readonly FilterField[];
  value: FilterMenuValue;
  onValueChange: (value: FilterMenuValue) => void;
  messages: FilterMenuMessages;
  /** The toolbar that holds `FilterMenuButton`, and `FilterMenuChips` under it. */
  children: ReactNode;
};

/**
 * A list page's filters behind one Filter button (FilterMenuButton) and, while
 * any applies, a row of chips under the toolbar (FilterMenuChips). It renders
 * no element of its own: it holds the fields and their values for the two
 * parts, and on a phone the bottom sheet both of them open.
 */
export function FilterMenu({ fields, value, onValueChange, messages, children }: FilterMenuProps) {
  const phone = usePhoneMedia(usePortalWindow());
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [sheet, setSheet] = useState<SheetState>({ open: false, field: null, fromChip: false });
  const returnRef = useRef<HTMLElement | null>(null);
  // The value each change builds on: the last one sent, until the caller
  // renders a new one. A caller that applies it in a transition or through
  // the URL renders the old value meanwhile, and a second click built on
  // that would drop the first.
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  }, [value]);
  const change = useCallback(
    (next: FilterMenuValue) => {
      latest.current = next;
      onValueChange(next);
    },
    [onValueChange],
  );

  const toggle = useCallback(
    (field: FilterField, option: string) => {
      const current = chosenOf(latest.current, field);
      const next = current.includes(option)
        ? current.filter((each) => each !== option)
        : field.single
          ? [option]
          : [...current, option];
      change({ ...latest.current, [field.key]: next });
    },
    [change],
  );
  const clear = useCallback(
    (field: FilterField) => change({ ...latest.current, [field.key]: [] }),
    [change],
  );
  const clearAll = useCallback(() => change({}), [change]);
  const openSheet = useCallback(
    (field: string | null, fromChip: boolean, returnTo: HTMLElement | null) => {
      returnRef.current = returnTo;
      setSheet({ open: true, field, fromChip });
    },
    [],
  );
  const applied = useMemo(
    () => fields.filter((field) => chosenOf(value, field).length > 0),
    [fields, value],
  );
  const context = useMemo<FilterMenuContextValue>(
    () => ({
      fields,
      value,
      applied,
      messages,
      toggle,
      clear,
      clearAll,
      phone,
      buttonRef,
      openSheet,
    }),
    [fields, value, applied, messages, toggle, clear, clearAll, phone, openSheet],
  );
  return (
    <FilterMenuContext value={context}>
      {children}
      {phone ? <FilterSheet state={sheet} setState={setSheet} returnRef={returnRef} /> : null}
    </FilterMenuContext>
  );
}

const filterMenu = tv({
  slots: {
    popup: [LIST_POPUP_MAX_HEIGHT, "w-60"],
    valuesPopup: [LIST_POPUP_MAX_HEIGHT, "w-64"],
    pane: ["flex min-h-0 flex-1 flex-col"],
    searchIcon: ["text-foreground-hint"],
    // A ScrollArea with absolute gutters, as ComboboxList: the frame fills
    // the pane under its search, and the list (the container) fills the frame.
    listFrame: ["min-h-0 flex-1"],
    list: ["min-h-0 flex-1 outline-none"],
    rowText: ["min-w-0 flex-1 truncate"],
    rowLead: ["flex shrink-0 items-center text-foreground-muted"],
    chevron: ["shrink-0 text-foreground-hint"],
    check: ["size-3.5 shrink-0 stroke-[1.5]"],
    sheetBack: ["-ms-2"],
    sheetHead: ["flex min-h-8 min-w-0 items-center justify-between gap-2"],
    sheetTitle: ["flex min-h-8 min-w-0 items-center gap-1"],
    // Focused only by script (on open, after Clear all): no ring.
    sheetTitleText: ["outline-none"],
    sheetBody: ["flex min-h-0 flex-col px-2 pb-2"],
    sheetRows: ["flex flex-col py-1"],
    sheetRow: [
      "flex w-full items-center text-left outline-none",
      "min-h-11 gap-2.5 rounded-chip px-3 py-2",
      "font-sans text-body font-medium text-foreground",
      "active:bg-fill-medium focus-visible:keyboard:inset-ring-2 focus-visible:keyboard:inset-ring-foreground",
      "[&_svg:not([class*='size-'])]:size-4.5 [&_svg]:shrink-0",
    ],
    // In the sheet a value is a 44px row, a tap target of its own.
    sheetOption: ["min-h-11"],
    // A chip's icon, hidden from screen readers in a span of its own: sized
    // as the chip sizes an icon of its own (filter-chip.tsx), and never shrunk
    // by the trigger's room for its words.
    chipIcon: [
      "flex shrink-0 items-center",
      "[&>svg]:pointer-events-none [&>svg]:shrink-0",
      "[&>svg:not([class*='size-'])]:size-3.5 [&>svg:not([class*='stroke-'])]:stroke-2",
    ],
    sheetRowValue: ["min-w-0 max-w-[50%] truncate text-callout font-normal text-foreground-hint"],
  },
});

type Row =
  | { kind: "field"; key: string; field: FilterField }
  | { kind: "option"; key: string; field: FilterField; option: FilterOption };

/** Arrow keys over a list whose focus stays in a search field or on the list (aria-activedescendant). */
function useActiveRow(count: number, initial: 0 | -1 = 0) {
  const [active, setActive] = useState<number>(initial);
  const last = Math.max(0, count - 1);
  const clamped = count === 0 || active < 0 ? -1 : Math.min(active, last);
  const move = useCallback(
    (step: 1 | -1) =>
      setActive((index) => {
        if (count === 0) return 0;
        if (index < 0) return step === 1 ? 0 : count - 1;
        const from = Math.min(index, count - 1);
        return (from + step + count) % count;
      }),
    [count],
  );
  return { active: clamped, setActive, move };
}

function useScrollActiveIntoView(listRef: RefObject<HTMLElement | null>, id: string | undefined) {
  useLayoutEffect(() => {
    if (!id) return;
    const row = listRef.current?.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`);
    row?.scrollIntoView?.({ block: "nearest" });
  }, [listRef, id]);
}

/**
 * A level's list: a listbox that scrolls in a ScrollArea with absolute
 * gutters (scroll-area.md#native-scrolling), as ComboboxList does, so the
 * rows stay the list's own children.
 */
function ListBox({
  listRef,
  ...props
}: Omit<ComponentPropsWithoutRef<"div">, "className" | "style"> & {
  listRef: RefObject<HTMLDivElement | null>;
}) {
  const classes = comboboxListClasses();
  const { listFrame, list } = filterMenu();
  const { containerProps, frameProps, guttersProps } = useScrollAreaContainer<HTMLDivElement>({
    containerRef: listRef,
    guttersPosition: "absolute",
    overscroll: "contain",
  });
  return (
    <div
      {...frameProps}
      data-slot="filter-menu-list-frame"
      className={listFrame({ className: frameProps.className })}
    >
      <div
        role="listbox"
        data-slot="filter-menu-list"
        {...containerProps}
        {...props}
        className={cn(containerProps.className, list(), classes.list, "max-h-none")}
      />
      <ScrollAreaGutters {...guttersProps} />
    </div>
  );
}

function SearchRow({
  inputRef,
  value,
  onChange,
  label,
  placeholder,
  listId,
  activeId,
  onKeyDown,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  label: string;
  placeholder: string;
  listId: string;
  activeId: string | undefined;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) {
  const classes = comboboxListClasses();
  const { searchIcon } = filterMenu();
  return (
    <div data-slot="filter-menu-search" className={classes.inputGroup}>
      <Search aria-hidden className={searchIcon()} />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded
        aria-autocomplete="list"
        aria-controls={listId}
        aria-activedescendant={activeId}
        aria-label={label}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className={classes.input}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}

function OptionRow({
  index,
  id,
  selected,
  highlighted,
  onPick,
  onHighlight,
  leading,
  className,
  children,
}: {
  index: number;
  id: string;
  selected: boolean;
  highlighted: boolean;
  onPick: (index: number) => void;
  onHighlight: (index: number) => void;
  leading?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const classes = comboboxListClasses();
  const { rowText, rowLead, check } = filterMenu();
  const pick = useCallback(() => onPick(index), [onPick, index]);
  // A mouse moves the highlight; a tap only chooses.
  const highlight = useCallback(
    (event: PointerEvent) => {
      if (event.pointerType === "mouse") onHighlight(index);
    },
    [onHighlight, index],
  );
  return (
    <div
      id={id}
      role="option"
      aria-selected={selected}
      data-slot="filter-menu-option"
      data-selected={selected ? "" : undefined}
      data-highlighted={highlighted ? "" : undefined}
      className={cn(classes.item, className)}
      onMouseDown={keepFocus}
      onClick={pick}
      onPointerMove={highlight}
    >
      {leading ? (
        <span aria-hidden className={rowLead()}>
          {leading}
        </span>
      ) : null}
      <span className={rowText()}>{children}</span>
      {selected ? (
        <span className={classes.itemIndicator}>
          <Check aria-hidden className={check()} />
        </span>
      ) : null}
    </div>
  );
}

/**
 * One field's values: a search when the field has one, then the list, a check
 * on each chosen value. The focus stays in the search, or on the list when
 * there is none; the arrow keys move the highlight and Enter (Space on the
 * list) chooses. The list stays open while people choose.
 */
function ValuePane({
  field,
  searchRef,
  listRef: listRefProp,
  paneRef,
  onBack,
  inSheet = false,
  className,
}: {
  field: FilterField;
  searchRef?: RefObject<HTMLInputElement | null>;
  listRef?: RefObject<HTMLDivElement | null>;
  paneRef?: RefObject<HTMLDivElement | null>;
  /** Back a level: Esc, or ← from an empty search or the list. */
  onBack?: () => void;
  /** In the phone's sheet: 44px rows, and nothing highlighted until a key moves it. */
  inSheet?: boolean;
  className?: string;
}) {
  const { value, toggle } = useFilterMenu("ValuePane");
  const chosen = chosenOf(value, field);
  const [query, setQuery] = useState("");
  const rows = useMemo(
    () =>
      field.search && query.trim()
        ? field.options.filter((option) => matches(optionText(option), query))
        : field.options,
    [field, query],
  );
  const { active, setActive, move } = useActiveRow(rows.length, inSheet ? -1 : 0);
  const baseId = useId();
  const listId = `${baseId}-list`;
  const activeId = active >= 0 ? `${baseId}-option-${active}` : undefined;
  const ownListRef = useRef<HTMLDivElement>(null);
  const listRef = listRefProp ?? ownListRef;
  const ownSearchRef = useRef<HTMLInputElement>(null);
  useScrollActiveIntoView(listRef, activeId);
  const classes = comboboxListClasses();
  const { pane, sheetOption } = filterMenu();

  const handleKey = useCallback(
    (event: KeyboardEvent<HTMLElement>, inSearch: boolean) => {
      if (composing(event)) return;
      const row = active >= 0 ? rows[active] : undefined;
      switch (event.key) {
        case "ArrowDown":
        case "ArrowUp":
          event.preventDefault();
          move(event.key === "ArrowDown" ? 1 : -1);
          return;
        case "Home":
        case "End":
          if (inSearch) return;
          event.preventDefault();
          setActive(event.key === "Home" ? 0 : rows.length - 1);
          return;
        case "Enter":
          if (!row) return;
          event.preventDefault();
          toggle(field, row.value);
          return;
        case " ":
          if (inSearch || !row) return;
          event.preventDefault();
          toggle(field, row.value);
          return;
        case "ArrowLeft":
          if (!onBack || (inSearch && query !== "")) return;
          event.preventDefault();
          onBack();
          return;
        case "Escape":
          if (!onBack) return;
          event.preventDefault();
          event.stopPropagation();
          onBack();
      }
    },
    [active, rows, move, setActive, toggle, field, onBack, query],
  );
  const onSearchKey = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => handleKey(event, true),
    [handleKey],
  );
  const onListKey = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => handleKey(event, false),
    [handleKey],
  );
  const onQuery = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      setQuery(next);
      // Enter takes the first match.
      setActive(next.trim() || !inSheet ? 0 : -1);
    },
    [inSheet, setActive],
  );
  const pick = useCallback(
    (index: number) => {
      const option = rows[index];
      if (!option) return;
      if (!inSheet) setActive(index);
      toggle(field, option.value);
    },
    [rows, inSheet, setActive, toggle, field],
  );

  return (
    <div ref={paneRef} data-slot="filter-menu-values" className={cn(pane(), className)}>
      {field.search ? (
        <SearchRow
          inputRef={searchRef ?? ownSearchRef}
          value={query}
          onChange={onQuery}
          label={field.search.label}
          placeholder={field.search.placeholder}
          listId={listId}
          activeId={activeId}
          onKeyDown={onSearchKey}
        />
      ) : null}
      <ListBox
        listRef={listRef}
        id={listId}
        aria-label={field.label}
        aria-multiselectable={field.single ? undefined : true}
        // Without a search the list itself takes the focus and the keys.
        tabIndex={field.search ? -1 : 0}
        aria-activedescendant={field.search ? undefined : activeId}
        onKeyDown={field.search ? undefined : onListKey}
      >
        {rows.map((option, index) => (
          <OptionRow
            key={option.value}
            index={index}
            id={`${baseId}-option-${index}`}
            selected={chosen.includes(option.value)}
            highlighted={index === active}
            onPick={pick}
            onHighlight={setActive}
            leading={option.leading}
            className={inSheet ? sheetOption() : undefined}
          >
            {option.label}
          </OptionRow>
        ))}
      </ListBox>
      {field.search && rows.length === 0 ? (
        <div data-slot="filter-menu-empty" className={classes.empty}>
          {field.search.emptyLabel}
        </div>
      ) : null}
    </div>
  );
}

/** Where a field's values open beside the first level: as a submenu does (lib/list-popup.ts SUBMENU_POSITION). */
const SIDE_POSITION = { side: "inline-end", sideOffset: 4, alignOffset: -4 } as const;
/** It flips to the other side of the row where there is no room, never above or below it. */
const SIDE_COLLISION = { side: "flip", align: "shift", fallbackAxisSide: "none" } as const;

/** How long a pointer rests on a field before its values open beside it, as a submenu's delay. */
const HOVER_OPEN_DELAY = 100;

type OpenField = { key: string; by: "pointer" | "keyboard" | "hover"; anchor: HTMLElement };

function FieldRow({
  index,
  id,
  field,
  count,
  highlighted,
  expanded,
  onPick,
  onHover,
  onLeave,
  rowRefs,
}: {
  index: number;
  id: string;
  field: FilterField;
  count: number;
  highlighted: boolean;
  expanded: boolean;
  onPick: (index: number) => void;
  onHover: (index: number, pointerType: string) => void;
  onLeave: () => void;
  rowRefs: RefObject<Map<string, HTMLDivElement>>;
}) {
  const { messages } = useFilterMenu("FilterMenuButton");
  const classes = comboboxListClasses();
  const { rowText, rowLead, chevron } = filterMenu();
  const ref = useCallback(
    (element: HTMLDivElement | null) => {
      if (element) rowRefs.current.set(field.key, element);
      else rowRefs.current.delete(field.key);
    },
    [rowRefs, field.key],
  );
  const pick = useCallback(() => onPick(index), [onPick, index]);
  const hover = useCallback(
    (event: PointerEvent) => onHover(index, event.pointerType),
    [onHover, index],
  );
  return (
    <div
      ref={ref}
      id={id}
      role="option"
      aria-selected={false}
      data-slot="filter-menu-field"
      data-highlighted={highlighted || expanded ? "" : undefined}
      data-popup-open={expanded ? "" : undefined}
      className={classes.item}
      onMouseDown={keepFocus}
      onClick={pick}
      onPointerMove={hover}
      onPointerLeave={onLeave}
    >
      {field.icon ? (
        <span aria-hidden className={rowLead()}>
          {field.icon}
        </span>
      ) : null}
      <span className={rowText()}>{field.label}</span>
      {count > 0 ? <DropdownMenuItemCount aria-hidden>{count}</DropdownMenuItemCount> : null}
      <span className="sr-only">{messages.chosen(count)}</span>
      <ChevronRight aria-hidden className={chevron()} />
    </div>
  );
}

/**
 * The first level: a search, then the fields, each opening its values beside
 * it. Typing searches the values of every field at once ("done" → "Status:
 * Done"), which then toggle in place.
 */
function FieldsPane({ searchRef }: { searchRef: RefObject<HTMLInputElement | null> }) {
  const { fields, value, messages, toggle } = useFilterMenu("FilterMenuButton");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<OpenField | null>(null);
  const baseId = useId();
  const listId = `${baseId}-list`;
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const valuesSearchRef = useRef<HTMLInputElement>(null);
  const valuesListRef = useRef<HTMLDivElement>(null);
  const valuesPaneRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const classes = comboboxListClasses();
  const { valuesPopup } = filterMenu();

  const rows = useMemo<Row[]>(() => {
    if (!query.trim()) {
      return fields.map((field) => ({ kind: "field", key: field.key, field }));
    }
    return fields.flatMap((field) =>
      field.options
        .filter(
          (option) =>
            matches(optionText(option), query) ||
            matches(`${field.label} ${optionText(option)}`, query),
        )
        .map<Row>((option) => ({
          kind: "option",
          key: JSON.stringify([field.key, option.value]),
          field,
          option,
        })),
    );
  }, [fields, query]);
  const { active, setActive, move } = useActiveRow(rows.length);
  const activeRow = active >= 0 ? rows[active] : undefined;
  // Ids by position: a caller's keys and values may hold spaces, which an id can't.
  const rowId = (index: number) => `${baseId}-row-${index}`;
  const activeId = activeRow ? rowId(active) : undefined;
  useScrollActiveIntoView(listRef, activeId);

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const openField = useCallback(
    (key: string, by: OpenField["by"]) => {
      clearTimeout(hoverTimer.current);
      const anchor = rowRefs.current.get(key);
      if (!anchor) return;
      // A pointer resting on another field swaps the pane the focus is in:
      // the focus goes back to the first level's search first, as ← takes
      // it, rather than to the page with the pane that held it.
      if (by === "hover" && valuesPaneRef.current?.contains(anchor.ownerDocument.activeElement)) {
        searchRef.current?.focus();
      }
      setOpen({ key, by, anchor });
    },
    [searchRef],
  );
  // The values' popup is one Popover whose pane changes with the field, and
  // its initialFocus applies only as it opens: a field opened by key or click
  // while another's values (or its own, opened by a resting pointer) are
  // already open takes the focus into its pane here.
  useLayoutEffect(() => {
    if (!open || open.by === "hover") return;
    (valuesSearchRef.current ?? valuesListRef.current)?.focus();
  }, [open]);
  const back = useCallback(() => {
    setOpen(null);
    searchRef.current?.focus();
  }, [searchRef]);
  const onQuery = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      setQuery(next);
      setActive(0);
      setOpen(null);
    },
    [setActive],
  );
  const pick = useCallback(
    (index: number, by: OpenField["by"]) => {
      const row = rows[index];
      if (!row) return;
      setActive(index);
      if (row.kind === "field") openField(row.field.key, by);
      else toggle(row.field, row.option.value);
    },
    [rows, setActive, openField, toggle],
  );
  const pickByPointer = useCallback((index: number) => pick(index, "pointer"), [pick]);
  const hover = useCallback(
    (index: number, pointerType: string) => {
      const row = rows[index];
      setActive(index);
      if (row?.kind !== "field" || pointerType !== "mouse" || open?.key === row.field.key) return;
      clearTimeout(hoverTimer.current);
      hoverTimer.current = setTimeout(() => openField(row.field.key, "hover"), HOVER_OPEN_DELAY);
    },
    [rows, setActive, open, openField],
  );
  const leave = useCallback(() => clearTimeout(hoverTimer.current), []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (composing(event)) return;
      // A key takes over from a pointer resting on a field.
      clearTimeout(hoverTimer.current);
      switch (event.key) {
        case "ArrowDown":
        case "ArrowUp":
          event.preventDefault();
          move(event.key === "ArrowDown" ? 1 : -1);
          return;
        case "Enter":
          if (active < 0) return;
          event.preventDefault();
          pick(active, "keyboard");
          return;
        case "ArrowRight": {
          const input = event.currentTarget;
          if (activeRow?.kind !== "field" || input.selectionStart !== input.value.length) return;
          event.preventDefault();
          openField(activeRow.field.key, "keyboard");
        }
      }
    },
    [move, active, activeRow, pick, openField],
  );
  const onValuesOpenChange = useCallback(
    (next: boolean, details: PopoverRootChangeEventDetails) => {
      if (next) return;
      if (details.reason === "escape-key") back();
      else setOpen(null);
    },
    [back],
  );

  const openFieldDef = open ? fields.find((field) => field.key === open.key) : undefined;

  return (
    <>
      <SearchRow
        inputRef={searchRef}
        value={query}
        onChange={onQuery}
        label={messages.search.label}
        placeholder={messages.search.placeholder}
        listId={listId}
        activeId={activeId}
        onKeyDown={onKeyDown}
      />
      <ListBox
        listRef={listRef}
        id={listId}
        aria-label={messages.button}
        // Found values: several can be chosen while any of them is a field of several's.
        aria-multiselectable={
          rows.some((row) => row.kind === "option" && !row.field.single) ? true : undefined
        }
        tabIndex={-1}
      >
        {rows.map((row, index) =>
          row.kind === "field" ? (
            <FieldRow
              key={row.key}
              index={index}
              id={rowId(index)}
              field={row.field}
              count={chosenOf(value, row.field).length}
              highlighted={index === active}
              expanded={open?.key === row.field.key}
              onPick={pickByPointer}
              onHover={hover}
              onLeave={leave}
              rowRefs={rowRefs}
            />
          ) : (
            <OptionRow
              key={row.key}
              index={index}
              id={rowId(index)}
              selected={chosenOf(value, row.field).includes(row.option.value)}
              highlighted={index === active}
              onPick={pickByPointer}
              onHighlight={setActive}
              leading={row.field.icon}
            >
              {messages.match(row.field.label, row.option.label)}
            </OptionRow>
          ),
        )}
      </ListBox>
      {query.trim() && rows.length === 0 ? (
        <div data-slot="filter-menu-empty" className={classes.empty}>
          {messages.noMatch(query.trim())}
        </div>
      ) : null}
      {open && openFieldDef ? (
        <Popover open onOpenChange={onValuesOpenChange}>
          <PopoverContent
            anchor={open.anchor}
            {...SIDE_POSITION}
            collisionAvoidance={SIDE_COLLISION}
            initialFocus={
              open.by === "hover" ? false : openFieldDef.search ? valuesSearchRef : valuesListRef
            }
            finalFocus={false}
            className={valuesPopup()}
            data-slot="filter-menu-values-popup"
          >
            <ValuePane
              key={openFieldDef.key}
              field={openFieldDef}
              searchRef={valuesSearchRef}
              listRef={valuesListRef}
              paneRef={valuesPaneRef}
              onBack={back}
            />
          </PopoverContent>
        </Popover>
      ) : null}
    </>
  );
}

export type FilterMenuButtonProps = DataAttributes & {
  className?: string;
  /** In a FitToolbar: when its label gives way to its icon (the `label` step). */
  labelOrder?: number;
  /** The menu is open (desktop): uncontrolled by default. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * The Filter button: it always says Filter and never fills; its accessible
 * name adds how many filters apply. With a mouse it opens the two-level menu,
 * on a phone the bottom sheet. With one field it opens that field's values
 * straight away.
 */
export function FilterMenuButton({
  className,
  labelOrder,
  open: openProp,
  onOpenChange,
  ...props
}: FilterMenuButtonProps) {
  const { fields, applied, messages, phone, buttonRef, openSheet } =
    useFilterMenu("FilterMenuButton");
  const inFitToolbar = useInFitToolbar();
  const [ownOpen, setOwnOpen] = useState(false);
  const open = openProp ?? ownOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const only = fields.length === 1 ? fields[0] : undefined;
  const name = applied.length > 0 ? messages.buttonApplied(applied.length) : undefined;
  const { popup, valuesPopup } = filterMenu();
  const openOnPhone = useCallback(
    () => openSheet(only ? only.key : null, false, buttonRef.current),
    [openSheet, only, buttonRef],
  );

  const icon = <ListFilter aria-hidden data-icon="inline-start" />;
  const button = inFitToolbar ? (
    <FitToolbarPicker
      ref={buttonRef}
      trigger={phone ? <BaseButton onClick={openOnPhone} /> : <PopoverTrigger />}
      icon={icon}
      labelOrder={labelOrder}
      aria-label={name}
      className={className}
      data-slot="filter-menu-button"
      {...props}
    >
      {messages.button}
    </FitToolbarPicker>
  ) : (
    <PickerTriggerButton
      ref={buttonRef}
      render={phone ? undefined : <PopoverTrigger />}
      onClick={phone ? openOnPhone : undefined}
      aria-label={name}
      className={className}
      data-slot="filter-menu-button"
      {...props}
    >
      {icon}
      {messages.button}
      <span data-picker-trigger-indicator="" aria-hidden="true">
        <ChevronDown />
      </span>
    </PickerTriggerButton>
  );

  if (phone) return button;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      {button}
      <PopoverContent
        align="start"
        collisionAvoidance={LIST_POPUP_COLLISION_AVOIDANCE}
        initialFocus={only && !only.search ? listRef : searchRef}
        className={only ? valuesPopup() : popup()}
        data-slot="filter-menu-popup"
      >
        {only ? (
          <ValuePane field={only} searchRef={searchRef} listRef={listRef} />
        ) : (
          <FieldsPane searchRef={searchRef} />
        )}
      </PopoverContent>
    </Popover>
  );
}

function SheetFieldRow({ field, onOpen }: { field: FilterField; onOpen: (key: string) => void }) {
  const { value } = useFilterMenu("FilterSheet");
  const s = filterMenu();
  const labels = chosenLabels(value, field);
  const open = useCallback(() => onOpen(field.key), [onOpen, field.key]);
  return (
    <button
      type="button"
      data-slot="filter-menu-sheet-field"
      data-field={field.key}
      className={s.sheetRow()}
      onClick={open}
    >
      {field.icon ? (
        <span aria-hidden className={s.rowLead()}>
          {field.icon}
        </span>
      ) : null}
      <span className={s.rowText()}>{field.label}</span>
      {labels.length > 0 ? <span className={s.sheetRowValue()}>{labels.join(", ")}</span> : null}
      <ChevronRight aria-hidden className={s.chevron()} />
    </button>
  );
}

/**
 * On a phone, the Filter button and a chip open a bottom sheet: the fields,
 * each with what it has chosen, then a field's values as a page pushed in the
 * same sheet, with Back. A chip opens its field's page alone, without Back.
 * Choices apply as they are made; Done closes the sheet.
 */
function FilterSheet({
  state,
  setState,
  returnRef,
}: {
  state: SheetState;
  setState: (next: SheetState | ((current: SheetState) => SheetState)) => void;
  returnRef: RefObject<HTMLElement | null>;
}) {
  const { fields, applied, messages, clearAll, buttonRef } = useFilterMenu("FilterSheet");
  const field = state.field ? fields.find((each) => each.key === state.field) : undefined;
  const canGoBack = Boolean(field) && !state.fromChip && fields.length > 1;
  const s = filterMenu();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  // The page on show, undefined while the sheet is closed.
  const shown = useRef<string | null | undefined>(undefined);

  // A page that replaces another takes the focus with it: a field's page to
  // its Back (or its title), the fields back to the row that was opened.
  useLayoutEffect(() => {
    if (!state.open) {
      shown.current = undefined;
      return;
    }
    const previous = shown.current;
    shown.current = state.field;
    if (previous === undefined || previous === state.field) return;
    const row = previous
      ? rowsRef.current?.querySelector<HTMLElement>(`[data-field="${CSS.escape(previous)}"]`)
      : null;
    (state.field ? (backRef.current ?? titleRef.current) : (row ?? titleRef.current))?.focus();
  }, [state.open, state.field]);

  // Back to what opened the sheet, or to the Filter button once that chip has gone.
  const finalFocus = useCallback(() => {
    const opener = returnRef.current;
    return opener?.isConnected ? opener : (buttonRef.current ?? true);
  }, [returnRef, buttonRef]);
  const close = useCallback(() => setState((current) => ({ ...current, open: false })), [setState]);
  const onOpenChange = useCallback(
    (open: boolean) => setState((current) => ({ ...current, open })),
    [setState],
  );
  const showField = useCallback(
    (key: string) => setState((current) => ({ ...current, field: key })),
    [setState],
  );
  const showFields = useCallback(
    () => setState((current) => ({ ...current, field: null })),
    [setState],
  );
  // Clear all goes away with the filters: the title keeps the focus.
  const onClearAll = useCallback(() => {
    titleRef.current?.focus();
    clearAll();
  }, [clearAll]);
  return (
    <Drawer open={state.open} onOpenChange={onOpenChange} swipeDirection="down">
      {/* The title takes the focus on open: a screen reader enters the sheet,
          and no search field brings the keyboard up over the list. */}
      <DrawerContent data-slot="filter-menu-sheet" finalFocus={finalFocus} initialFocus={titleRef}>
        <DrawerHeader>
          {field ? (
            <div className={s.sheetTitle()}>
              {canGoBack ? (
                <Button
                  ref={backRef}
                  variant="ghost"
                  size="icon-md"
                  aria-label={messages.back}
                  className={s.sheetBack()}
                  onClick={showFields}
                >
                  <ChevronLeft aria-hidden />
                </Button>
              ) : null}
              <DrawerTitle ref={titleRef} tabIndex={-1} className={s.sheetTitleText()}>
                {field.label}
              </DrawerTitle>
            </div>
          ) : (
            <div className={s.sheetHead()}>
              <DrawerTitle ref={titleRef} tabIndex={-1} className={s.sheetTitleText()}>
                {messages.button}
              </DrawerTitle>
              {applied.length > 0 ? (
                <Button variant="ghost" size="md" onClick={onClearAll}>
                  {messages.clearAll}
                </Button>
              ) : null}
            </div>
          )}
        </DrawerHeader>
        <DrawerBody>
          {field ? (
            <ValuePane key={field.key} field={field} inSheet className={s.sheetBody()} />
          ) : (
            <div ref={rowsRef} className={s.sheetRows()}>
              {fields.map((each) => (
                <SheetFieldRow key={each.key} field={each} onOpen={showField} />
              ))}
            </div>
          )}
        </DrawerBody>
        <DrawerFooter>
          <DrawerActions>
            <Button variant="primary" size="lg" onClick={close}>
              {messages.done}
            </Button>
          </DrawerActions>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export type FilterMenuChipsProps = DataAttributes & { className?: string };

/** Where the focus goes once chips are gone: a field's chip, or the Filter button. */
type FocusTarget = { field: string } | "button";

/** A focus to hand on once the caller has taken these chips away. */
type PendingFocus = { target: FocusTarget; removed: readonly string[] };

/**
 * The applied filters as chips, a line of their own under the toolbar: one
 * chip per field, "Status: In progress, Done", in the fields' order. A chip's
 * words open its values to change them; its × clears it; Clear all ends the
 * line. Renders nothing while no filter applies.
 */
export function FilterMenuChips({ className, ...props }: FilterMenuChipsProps) {
  const { fields, applied, messages, clearAll, buttonRef } = useFilterMenu("FilterMenuChips");
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<PendingFocus | null>(null);
  // The chip whose values are open stays while its last value is unticked,
  // so the list doesn't vanish under the pointer; it goes once the list closes.
  const [held, setHeld] = useState<string | null>(null);
  const chips = useMemo(
    () => fields.filter((field) => field.key === held || applied.includes(field)),
    [fields, applied, held],
  );
  const keys = chips.map((field) => field.key).join("\u0000");

  // After a × or Clear all takes chips away, the focus goes to the chip that
  // took the removed one's place, else the one before it, else the Filter
  // button. The next change of chips spends it either way: if the caller kept
  // the chip it was for, the focus stays where it is, and the chip can't take
  // it later.
  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (pending === null) return;
    pendingFocus.current = null;
    const shown = keys.split("\u0000");
    if (pending.removed.some((key) => shown.includes(key))) return;
    const { target } = pending;
    const element = target === "button" ? buttonRef.current : triggers.current.get(target.field);
    (element ?? buttonRef.current)?.focus();
  }, [keys, buttonRef]);

  const onRemoved = useCallback(
    (key: string) => {
      const index = chips.findIndex((field) => field.key === key);
      const next = chips[index + 1] ?? chips[index - 1];
      pendingFocus.current = { target: next ? { field: next.key } : "button", removed: [key] };
    },
    [chips],
  );
  const onChipOpenChange = useCallback(
    (key: string, open: boolean, emptied: boolean) => {
      if (open) {
        setHeld(key);
        return;
      }
      if (emptied) onRemoved(key);
      setHeld((current) => (current === key ? null : current));
    },
    [onRemoved],
  );
  const onClearAll = useCallback(() => {
    pendingFocus.current = { target: "button", removed: chips.map((field) => field.key) };
    clearAll();
  }, [clearAll, chips]);

  if (chips.length === 0) return null;
  return (
    <FilterChipRow
      aria-label={messages.chips}
      className={className}
      data-slot="filter-menu-chips"
      {...props}
      end={
        <Button variant="ghost" size="md" onClick={onClearAll}>
          {messages.clearAll}
        </Button>
      }
    >
      {chips.map((field) => (
        <AppliedChip
          key={field.key}
          field={field}
          triggers={triggers}
          onRemoved={onRemoved}
          onOpenChange={onChipOpenChange}
        />
      ))}
    </FilterChipRow>
  );
}

function AppliedChip({
  field,
  triggers,
  onRemoved,
  onOpenChange,
}: {
  field: FilterField;
  triggers: RefObject<Map<string, HTMLButtonElement>>;
  onRemoved: (key: string) => void;
  onOpenChange: (key: string, open: boolean, emptied: boolean) => void;
}) {
  const { value, messages, clear, phone, openSheet } = useFilterMenu("FilterMenuChips");
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { valuesPopup, chipIcon } = filterMenu();
  const labels = chosenLabels(value, field);
  // A chip held open with nothing chosen says only its field.
  const text = labels.length > 0 ? messages.chip(field.label, labels) : field.label;
  const triggerRef = useCallback(
    (element: HTMLButtonElement | null) => {
      if (element) triggers.current.set(field.key, element);
      else triggers.current.delete(field.key);
    },
    [triggers, field.key],
  );
  const openOnPhone = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => openSheet(field.key, true, event.currentTarget),
    [openSheet, field.key],
  );
  const changeOpen = useCallback(
    (next: boolean) => {
      setOpen(next);
      onOpenChange(field.key, next, labels.length === 0);
    },
    [onOpenChange, field.key, labels.length],
  );
  const remove = useCallback(() => {
    onRemoved(field.key);
    clear(field);
  }, [onRemoved, clear, field]);
  const content = (
    <>
      {field.icon ? (
        <span aria-hidden className={chipIcon()}>
          {field.icon}
        </span>
      ) : null}
      <span>{text}</span>
    </>
  );
  return (
    <FilterChip data-slot="filter-menu-chip" data-field={field.key} title={text}>
      {phone ? (
        <FilterChipTrigger ref={triggerRef} aria-haspopup="dialog" onClick={openOnPhone}>
          {content}
        </FilterChipTrigger>
      ) : (
        <Popover open={open} onOpenChange={changeOpen}>
          <PopoverTrigger render={<FilterChipTrigger ref={triggerRef} />}>{content}</PopoverTrigger>
          <PopoverContent
            align="start"
            collisionAvoidance={LIST_POPUP_COLLISION_AVOIDANCE}
            initialFocus={field.search ? searchRef : listRef}
            className={valuesPopup()}
            data-slot="filter-menu-chip-popup"
          >
            <ValuePane field={field} searchRef={searchRef} listRef={listRef} />
          </PopoverContent>
        </Popover>
      )}
      <FilterChipRemove aria-label={messages.removeChip(field.label)} onClick={remove} />
    </FilterChip>
  );
}
