import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Check, ChevronDown, LoaderCircle, Plus, X } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { usePopupCollision } from "../../lib/frame-insets";
import { LIST_POPUP_COLLISION_AVOIDANCE } from "../../lib/list-popup";
import {
  PopupAnchorCloseProvider,
  usePopupAnchorDismiss,
  usePopupCloseAction,
} from "../../lib/popup-anchor-dismiss";
import { useMergedRef } from "../../lib/use-merged-ref";
import { ownerWindow } from "../../lib/owner-window";
import { usePhoneMedia } from "../../lib/phone-media";
import { useTheme } from "../../lib/theme/use-theme";
import { useThemeScopeProps } from "../../lib/theme/theme-scope";
import {
  InsideNestingPortal,
  useNestingPortal,
  usePortalContainerProps,
  usePortalWindow,
} from "../../lib/portal-container";
import { useOverflowTitle } from "../../lib/use-overflow-title";
import { ScrollAreaGutters } from "../scroll-area/scroll-area-gutters";
import { useScrollAreaContainer } from "../scroll-area/use-scroll-area-container";
import { roomBelowIsShort } from "./combobox-select.list-side";
import { isOptionGroup, normalizeOption, optionKey } from "./combobox-select.options";
import type { OptionRecord } from "./combobox-select.options";
import type {
  ComboboxSelectMessages,
  ComboboxSelectOption,
  ComboboxSelectProps,
  ComboboxSelectSelection,
  ComboboxSelectValue,
} from "./combobox-select.types";
import "./combobox-select.css";

const defaultMessages: ComboboxSelectMessages = {
  clear: "Clear selection",
  toggle: "Toggle options",
  selected: "Selected options",
  chipDescription: "Press Backspace or Delete to remove",
  inputDescription: "From the start of the input, press Left Arrow to focus selected options",
  remove: (label) => `Remove ${label}`,
};

const defaultRenderCreateLabel = (query: string) => `Create “${query}”`;

type ComboboxSelectGroupRecord<Option> = {
  key: string;
  label?: ReactNode;
  items: OptionRecord<Option>[];
};

/** An option's or a chip's text, with its whole value as the title when it is cut off. */
function OverflowText({ children }: { children: ReactNode }) {
  return (
    <span ref={useOverflowTitle<HTMLSpanElement>()} className="r-combobox-select__text">
      {children}
    </span>
  );
}

function recordLabel<Option>(
  record: OptionRecord<Option>,
  renderLabel?: (option: Option) => ReactNode,
) {
  return record.option === undefined
    ? record.label
    : (renderLabel?.(record.option) ?? record.label);
}

function renderOptionContent<Option>({
  record,
  selected,
  renderLabel,
  renderOption,
  renderCreateLabel,
}: {
  record: OptionRecord<Option>;
  selected: boolean;
  renderLabel?: (option: Option) => ReactNode;
  renderOption?: (option: Option, info: { selected: boolean }) => ReactNode;
  renderCreateLabel: (query: string) => ReactNode;
}) {
  if (record.createQuery !== undefined) {
    return (
      <>
        <Plus aria-hidden />
        <OverflowText>{renderCreateLabel(record.label)}</OverflowText>
      </>
    );
  }

  const content =
    record.option === undefined
      ? record.label
      : (renderOption?.(record.option, { selected }) ?? recordLabel(record, renderLabel));

  return (
    <>
      <OverflowText>{content}</OverflowText>
      <BaseCombobox.ItemIndicator className="r-combobox-select__indicator">
        <Check aria-hidden />
      </BaseCombobox.ItemIndicator>
    </>
  );
}

function renderSelectedChip<Option>({
  record,
  index,
  tagLimit,
  strings,
  renderLabel,
  renderTag,
}: {
  record: OptionRecord<Option>;
  index: number;
  tagLimit: number;
  strings: ComboboxSelectMessages;
  renderLabel?: (option: Option) => ReactNode;
  renderTag?: (option: Option) => ReactNode;
}) {
  const label = recordLabel(record, renderLabel);
  const content =
    record.option === undefined ? record.label : (renderTag?.(record.option) ?? label);
  const overflow = index >= tagLimit;

  return (
    <BaseCombobox.Chip
      key={optionKey(record.value)}
      className="r-combobox-select__chip"
      data-overflow={overflow || undefined}
      aria-label={record.label}
      aria-description={strings.chipDescription}
    >
      <OverflowText>{content}</OverflowText>
      <BaseCombobox.ChipRemove
        className="r-combobox-select__remove"
        aria-label={strings.remove(record.label)}
      >
        <X aria-hidden />
      </BaseCombobox.ChipRemove>
    </BaseCombobox.Chip>
  );
}

/**
 * On a phone the list always opens below the field, between the field and the
 * keyboard, as a native autocomplete does, and never flips: which side has more
 * room depends on whether the keyboard happens to be up, so choosing a side made
 * the same field open up one time and down the next.
 */
const PHONE_LIST_COLLISION = { side: "none", align: "shift", fallbackAxisSide: "none" } as const;

type ComboboxSelectFramePositionerProps = BaseCombobox.Positioner.Props & {
  container?: BaseCombobox.Portal.Props["container"];
};

// Inside the portal, so it mounts each time the list opens and reads the frame
// insets then: 8px from each inset, and from the window's edge elsewhere.
function ComboboxSelectFramePositioner({
  collisionBoundary,
  collisionPadding,
  container,
  positionMethod = "fixed",
  ref,
  ...props
}: ComboboxSelectFramePositionerProps) {
  const collision = usePopupCollision(
    collisionPadding,
    collisionBoundary,
    8,
    container,
    undefined,
    props.anchor,
  );
  const dismissRef = usePopupAnchorDismiss(props.anchor, "close-on-hidden");
  const [mergedRef] = useMergedRef(collision.ref, dismissRef, ref);
  return (
    <BaseCombobox.Positioner
      {...collision}
      positionMethod={positionMethod}
      {...props}
      ref={mergedRef}
    />
  );
}

/**
 * Keeps room for the list below the field on a phone: when fewer than three
 * rows fit between the field and the bottom of the visual viewport (the
 * keyboard's top edge while it is up), scrolls the field up to the top of
 * what is visible instead of flipping the list above it.
 */
function keepRoomBelow(field: HTMLElement | null) {
  const view = field?.ownerDocument.defaultView;
  if (!field || !view) return;
  const visual = view.visualViewport;
  const viewport = visual
    ? { top: visual.offsetTop, height: visual.height }
    : { top: 0, height: view.innerHeight };
  if (roomBelowIsShort(field.getBoundingClientRect(), viewport)) {
    // Keep the label above the field in view: room for one line of it.
    if (!field.style.scrollMarginTop) field.style.scrollMarginTop = "2.5rem";
    field.scrollIntoView({ block: "start", inline: "nearest", behavior: "instant" });
  }
}

/** Options-driven composition. The stable compound Combobox API stays unchanged. */
function isItemEqualToValue<Option>(a: OptionRecord<Option>, b: OptionRecord<Option>) {
  return a.createQuery === b.createQuery && a.value === b.value;
}

function itemToStringLabel<Option>(record: OptionRecord<Option>) {
  return record.label;
}

function itemToStringValue<Option>(record: OptionRecord<Option>) {
  return String(record.value);
}

export function ComboboxSelect<
  Option = ComboboxSelectOption,
  Multiple extends boolean | undefined = false,
>({
  options,
  multiple,
  value,
  defaultValue,
  onValueChange,
  labelField = "label" as keyof Option,
  valueField = "value" as keyof Option,
  disabledField = "disabled" as keyof Option,
  fallbackOption,
  filterable = true,
  filter,
  remote = false,
  onSearch,
  loading = false,
  create = false,
  creatable,
  onCreate,
  clearable = false,
  showArrow = true,
  clearFilterAfterSelect = true,
  onClear,
  maxTagCount,
  size = "md",
  status,
  placeholder = "Select an option",
  renderLabel,
  renderOption,
  renderTag,
  renderCreateLabel = defaultRenderCreateLabel,
  emptyContent = "No options found",
  loadingContent = "Loading…",
  messages,
  listMaxHeight,
  inputProps,
  portalProps,
  positionerProps,
  popupProps,
  className,
  style,
  id: idProp,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  inputValue,
  defaultInputValue,
  onInputValueChange,
  disabled,
  readOnly,
  autoHighlight = true,
  onOpenChange,
  ...rootProps
}: ComboboxSelectProps<Option, Multiple>) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const { resolvedMode } = useTheme();
  // The list is this portal's JSX child, so it is marked as inside it here.
  const scopedPortalProps = useThemeScopeProps(usePortalContainerProps(portalProps ?? {}, false));
  const [portalNode, setPortalElement] = useNestingPortal(portalProps?.ref);
  const strings = { ...defaultMessages, ...messages };
  const [uncontrolledValue, setUncontrolledValue] = useState<
    ComboboxSelectValue | ComboboxSelectValue[] | null
  >(defaultValue ?? (multiple ? [] : null));
  const selectedValue = value === undefined ? uncontrolledValue : value;
  const selectedKeys = useMemo(
    () =>
      (Array.isArray(selectedValue)
        ? selectedValue
        : selectedValue == null
          ? []
          : [selectedValue]) as ComboboxSelectValue[],
    [selectedValue],
  );
  const [query, setQuery] = useState(String(defaultInputValue ?? ""));
  const [createdOptions, setCreatedOptions] = useState<Option[]>([]);
  const collator = useMemo(
    () => new Intl.Collator(undefined, { sensitivity: "base", usage: "search" }),
    [],
  );
  const normalized = useMemo(() => {
    const normalize = (option: Option) =>
      normalizeOption(option, labelField, valueField, disabledField);
    const groups: ComboboxSelectGroupRecord<Option>[] = [];
    options.forEach((option, index) => {
      if (isOptionGroup(option)) {
        groups.push({
          key: `group:${optionKey(option.key)}`,
          label: option.label,
          items: option.children.map(normalize),
        });
      } else {
        groups.push({ key: `option:${index}`, items: [normalize(option)] });
      }
    });
    const records = new Map(
      groups.flatMap((group) => group.items.map((record) => [record.value, record] as const)),
    );
    const created = createdOptions.map(normalize).filter((record) => !records.has(record.value));
    created.forEach((record) => records.set(record.value, record));
    if (created.length) groups.push({ key: "created", items: created });
    return { groups, records };
  }, [options, createdOptions, labelField, valueField, disabledField]);

  // Keep only selected records between result windows. This also handles controlled
  // initial values and externally changed options without retaining every search result.
  const [retained, setRetained] = useState<Map<ComboboxSelectValue, OptionRecord<Option>>>(
    () => new Map(),
  );
  const selected = useMemo((): OptionRecord<Option>[] => {
    return selectedKeys.map(
      (key) =>
        normalized.records.get(key) ??
        retained.get(key) ??
        (fallbackOption
          ? normalizeOption(fallbackOption(key), labelField, valueField, disabledField)
          : { value: key, label: String(key), disabled: false }),
    );
  }, [selectedKeys, normalized, retained, fallbackOption, labelField, valueField, disabledField]);
  if (
    retained.size !== selected.length ||
    !selected.every((record) => retained.get(record.value) === record)
  ) {
    setRetained(new Map(selected.map((record) => [record.value, record])));
  }

  const search = String(inputValue ?? query).trim();
  const canCreate =
    (create || creatable) &&
    filterable &&
    !loading &&
    search !== "" &&
    ![...normalized.records.values(), ...selected].some(
      (record) => record.label.trim().toLocaleLowerCase() === search.toLocaleLowerCase(),
    );
  const items = useMemo(() => {
    if (!canCreate) return normalized.groups;
    const candidate: OptionRecord<Option> = {
      value: search,
      label: search,
      disabled: false,
      createQuery: search,
    };
    return [...normalized.groups, { key: "create", items: [candidate] }];
  }, [canCreate, normalized.groups, search]);
  const css = `r-combobox-select r-combobox-select--${size}${resolvedMode === "dark" ? " r-combobox-select--dark" : ""}`;
  const tagLimit = maxTagCount === undefined ? Infinity : Math.max(0, Math.floor(maxTagCount));
  const inputClassName = [
    "r-combobox-select__input",
    typeof inputProps?.className === "string" ? inputProps.className : null,
  ]
    .filter(Boolean)
    .join(" ");
  // On a phone the list opens on the side picked as it opens and keeps it, and
  // gets shorter instead of flipping as the keyboard comes up.
  const phone = usePhoneMedia(usePortalWindow());
  const controlClassName = [
    css,
    "r-combobox-select__control has-focus-visible:shadow-focus",
    phone ? "r-combobox-select__control--phone" : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const positionerClassName = [
    "r-combobox-select__positioner",
    typeof positionerProps?.className === "string" ? positionerProps.className : null,
  ]
    .filter(Boolean)
    .join(" ");
  const popupClassName = [
    css,
    "r-combobox-select__popup",
    phone ? "r-combobox-select__popup--anchored" : null,
    typeof popupProps?.className === "string" ? popupProps.className : null,
  ]
    .filter(Boolean)
    .join(" ");
  const inputRef = useOverflowTitle(ref ?? inputProps?.ref, inputProps?.title);
  const inputLabel = ariaLabel ?? inputProps?.["aria-label"];
  const inputLabelledBy = ariaLabelledBy ?? inputProps?.["aria-labelledby"];
  const inputDescribedBy = ariaDescribedBy ?? inputProps?.["aria-describedby"];
  const inputInvalid = ariaInvalid ?? (status === "error" ? true : inputProps?.["aria-invalid"]);
  const inputDescription =
    multiple && selected.length ? strings.inputDescription : inputProps?.["aria-description"];
  const inputPlaceholder = multiple && selected.length ? "" : placeholder;
  const inputReadOnly = readOnly || !filterable;
  const controlValue = multiple ? selected : (selected[0] ?? null);

  const handleValueChange = useCallback(
    (
      next: OptionRecord<Option> | OptionRecord<Option>[] | null,
      details: BaseCombobox.Root.ChangeEventDetails,
    ) => {
      const nextRecords = next === null ? [] : Array.isArray(next) ? next : [next];
      const createRecord = nextRecords.find((record) => record.createQuery !== undefined);
      let newOption: Option | undefined;
      let resolved = nextRecords;
      if (createRecord) {
        const created = onCreate
          ? onCreate(createRecord.label)
          : ({ [labelField]: createRecord.label, [valueField]: createRecord.label } as Option);
        if (created === null) {
          details.cancel();
          return;
        }
        const record = normalizeOption(created, labelField, valueField, disabledField);
        if (record.disabled) {
          details.cancel();
          return;
        }
        newOption = created;
        const existing = normalized.records.get(record.value) ?? retained.get(record.value);
        resolved = nextRecords.map((item) => (item === createRecord ? (existing ?? record) : item));
        resolved = [...new Map(resolved.map((item) => [item.value, item])).values()];
      }
      const nextValue = multiple
        ? resolved.map((record) => record.value)
        : (resolved[0]?.value ?? null);
      const nextOptions = multiple
        ? resolved.map((record) => record.option)
        : (resolved[0]?.option ?? null);
      onValueChange?.(
        nextValue as ComboboxSelectSelection<Multiple>,
        nextOptions as Multiple extends true ? (Option | undefined)[] : Option | undefined | null,
        details,
      );
      if (details.isCanceled) return;
      if (newOption !== undefined) setCreatedOptions((previous) => [...previous, newOption]);
      setRetained(new Map(resolved.map((record) => [record.value, record])));
      if (value === undefined) setUncontrolledValue(nextValue);
      if (details.reason === "clear-press") onClear?.();
    },
    [
      multiple,
      onCreate,
      labelField,
      valueField,
      disabledField,
      normalized.records,
      retained,
      onValueChange,
      value,
      onClear,
    ],
  );

  const handleInputValueChange = useCallback(
    (next: string, details: BaseCombobox.Root.ChangeEventDetails) => {
      onInputValueChange?.(next, details);
      if (details.isCanceled) return;
      const shouldKeepQuery =
        details.reason === "input-change" ||
        (details.reason === "item-press" && !clearFilterAfterSelect);
      setQuery(shouldKeepQuery ? next : "");
      if (details.reason === "input-change" || details.reason === "clear-press") onSearch?.(next);
    },
    [onInputValueChange, clearFilterAfterSelect, onSearch],
  );

  const filterOptions = useCallback(
    (record: OptionRecord<Option>, pattern: string) => {
      if (record.createQuery !== undefined) return true;
      if (remote || !filterable || filter === false) return true;
      return record.option !== undefined && typeof filter === "function"
        ? filter(pattern, record.option)
        : collator.compare(record.label.slice(0, pattern.length), pattern) === 0 ||
            record.label.toLocaleLowerCase().includes(pattern.toLocaleLowerCase());
    },
    [remote, filterable, filter, collator],
  );

  const selectedChips = selected.map((record, index) =>
    renderSelectedChip({ record, index, tagLimit, strings, renderLabel, renderTag }),
  );
  const overflowCount = selected.length > tagLimit ? selected.length - tagLimit : 0;
  const overflowTitle = selected
    .slice(tagLimit)
    .map((record) => record.label)
    .join(", ");
  const overflow = overflowCount ? (
    <span className="r-combobox-select__overflow" title={overflowTitle}>
      +{overflowCount}
    </span>
  ) : null;

  function renderRecord(record: OptionRecord<Option>) {
    const itemKey = record.createQuery !== undefined ? "create" : optionKey(record.value);
    const isSelected = selected.some((item) => item.value === record.value);
    const content = renderOptionContent({
      record,
      selected: isSelected,
      renderLabel,
      renderOption,
      renderCreateLabel,
    });

    return (
      <BaseCombobox.Item
        key={itemKey}
        value={record}
        disabled={record.disabled || loading}
        className="r-combobox-select__option"
      >
        {content}
      </BaseCombobox.Item>
    );
  }

  function renderGroup(group: ComboboxSelectGroupRecord<Option>) {
    const groupLabel =
      group.label == null ? null : (
        <BaseCombobox.GroupLabel className="r-combobox-select__group-label">
          {group.label}
        </BaseCombobox.GroupLabel>
      );

    return (
      <BaseCombobox.Group key={group.key} items={group.items}>
        {groupLabel}
        <BaseCombobox.Collection>{renderRecord}</BaseCombobox.Collection>
      </BaseCombobox.Group>
    );
  }

  const input = (
    <BaseCombobox.Input
      {...inputProps}
      ref={inputRef}
      id={id}
      data-slot="combobox-select-input"
      className={inputClassName}
      aria-label={inputLabel}
      aria-labelledby={inputLabelledBy}
      aria-describedby={inputDescribedBy}
      aria-invalid={inputInvalid}
      aria-description={inputDescription}
      placeholder={inputPlaceholder}
      readOnly={inputReadOnly}
    />
  );
  const controlContent = multiple ? (
    <BaseCombobox.Chips className="r-combobox-select__chips" aria-label={strings.selected}>
      {selectedChips}
      {overflow}
      {input}
    </BaseCombobox.Chips>
  ) : (
    input
  );
  const loadingMessage = loading ? (
    <div className="r-combobox-select__message">{loadingContent}</div>
  ) : null;
  const emptyMessage = !loading ? (
    <div className="r-combobox-select__message">{emptyContent}</div>
  ) : null;
  const loadingIndicator = loading ? (
    <LoaderCircle className="r-combobox-select__spinner" aria-hidden />
  ) : null;
  const clearAction = clearable ? (
    <BaseCombobox.Clear className="r-combobox-select__action" aria-label={strings.clear}>
      <X aria-hidden />
    </BaseCombobox.Clear>
  ) : null;
  const triggerAction = showArrow ? (
    <BaseCombobox.Trigger className="r-combobox-select__action" aria-label={strings.toggle}>
      <ChevronDown aria-hidden />
    </BaseCombobox.Trigger>
  ) : null;
  const actions = (
    <span className="r-combobox-select__actions">
      {loadingIndicator}
      {clearAction}
      {triggerAction}
    </span>
  );
  const valueChange = handleValueChange as never;

  const listHeight = typeof listMaxHeight === "number" ? `${listMaxHeight}px` : listMaxHeight;
  const fieldRef = useRef<HTMLDivElement>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const effectivePhoneOpen = rootProps.open ?? phoneOpen;
  const handleOpenChange = useCallback(
    (next: boolean, details: BaseCombobox.Root.OpenChangeEventDetails) => {
      onOpenChange?.(next, details);
      if (phone && !details.isCanceled) setPhoneOpen(next);
    },
    [onOpenChange, phone],
  );
  // While the list is open on a phone, the keyboard and the address bar change
  // the visual viewport: only the list's height follows (it is capped to the
  // room below), and the field moves only if that room drops under three rows.
  useEffect(() => {
    if (!phone || !effectivePhoneOpen) return;
    const field = fieldRef.current;
    // The field's own window: another window's under PortalContainerProvider,
    // whose frames keep running while the page's window is hidden.
    const view = ownerWindow(field);
    const visual = field?.ownerDocument.defaultView?.visualViewport;
    let frame = 0;
    const check = () => {
      view.cancelAnimationFrame(frame);
      frame = view.requestAnimationFrame(() => keepRoomBelow(field));
    };
    check();
    visual?.addEventListener("resize", check);
    return () => {
      view.cancelAnimationFrame(frame);
      visual?.removeEventListener("resize", check);
    };
  }, [phone, effectivePhoneOpen]);
  const popupPropsStyle = popupProps?.style;
  const popupStyle = useMemo((): BaseCombobox.Popup.Props["style"] => {
    if (listHeight === undefined) return popupPropsStyle;
    return (state) =>
      ({
        ...(typeof popupPropsStyle === "function" ? popupPropsStyle(state) : popupPropsStyle),
        "--combobox-select-list-max-height": listHeight,
      }) as CSSProperties;
  }, [listHeight, popupPropsStyle]);

  const {
    actionsRef: mergedActionsRef,
    close,
    closeAsOutsidePress,
    onOpenChange: handleRootOpenChange,
  } = usePopupCloseAction<BaseCombobox.Root.Actions, BaseCombobox.Root.OpenChangeEventDetails>(
    undefined,
    handleOpenChange,
  );

  return (
    <PopupAnchorCloseProvider close={close} closeAsOutsidePress={closeAsOutsidePress}>
      <BaseCombobox.Root<OptionRecord<Option>, Multiple>
        {...rootProps}
        actionsRef={mergedActionsRef}
        onOpenChange={handleRootOpenChange}
        id={id}
        multiple={multiple}
        disabled={disabled}
        readOnly={readOnly}
        items={items as never}
        value={controlValue as never}
        onValueChange={valueChange}
        inputValue={inputValue}
        defaultInputValue={defaultInputValue}
        onInputValueChange={handleInputValueChange}
        filter={filterOptions}
        itemToStringLabel={itemToStringLabel}
        itemToStringValue={itemToStringValue}
        isItemEqualToValue={isItemEqualToValue}
        autoHighlight={autoHighlight}
      >
        <BaseCombobox.InputGroup
          ref={fieldRef}
          data-slot="combobox-select"
          data-status={status}
          className={controlClassName}
          style={style}
        >
          {controlContent}
          {actions}
        </BaseCombobox.InputGroup>
        <BaseCombobox.Portal data-raft-ui-overlay="" {...scopedPortalProps} ref={setPortalElement}>
          <InsideNestingPortal node={portalNode}>
            <ComboboxSelectFramePositioner
              sideOffset={4}
              align="start"
              {...(phone
                ? { side: "bottom", collisionAvoidance: PHONE_LIST_COLLISION }
                : { collisionAvoidance: LIST_POPUP_COLLISION_AVOIDANCE })}
              {...positionerProps}
              container={portalProps?.container}
              className={positionerClassName}
            >
              <BaseCombobox.Popup
                initialFocus={false}
                finalFocus={false}
                {...popupProps}
                style={popupStyle}
                data-slot="combobox-select-popup"
                className={popupClassName}
              >
                <BaseCombobox.Status>{loadingMessage}</BaseCombobox.Status>
                <ComboboxSelectList loading={loading}>{renderGroup}</ComboboxSelectList>
                <BaseCombobox.Empty>{emptyMessage}</BaseCombobox.Empty>
              </BaseCombobox.Popup>
            </ComboboxSelectFramePositioner>
          </InsideNestingPortal>
        </BaseCombobox.Portal>
      </BaseCombobox.Root>
    </PopupAnchorCloseProvider>
  );
}

/**
 * The scrolling list, a ScrollArea container with absolute gutters: the
 * overlay scrollbar lies on a frame around it, since Base UI owns the list's
 * children (a function of each group). The list is never a Tab stop: focus
 * stays in the input, as Base UI manages it.
 */
function ComboboxSelectList({
  children,
  loading,
}: {
  children: BaseCombobox.List.Props["children"];
  loading: boolean;
}) {
  const { containerProps, frameProps, guttersProps } = useScrollAreaContainer<HTMLDivElement>({
    guttersPosition: "absolute",
    overscroll: "contain",
  });
  return (
    <div {...frameProps} className={`${frameProps.className} r-combobox-select__list-frame`}>
      <BaseCombobox.List
        {...containerProps}
        tabIndex={-1}
        className={`${containerProps.className} r-combobox-select__list`}
        aria-busy={loading}
      >
        {children}
      </BaseCombobox.List>
      <ScrollAreaGutters {...guttersProps} />
    </div>
  );
}
