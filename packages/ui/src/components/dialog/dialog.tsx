import { cn } from "../../lib/cn";
import { barButtonDesktop } from "../../lib/head-edges";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ArrowLeft, X } from "lucide-react";
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";
import { decisionWidth } from "../../lib/decision-width";
import { PopupSheetReset } from "../../lib/popup-boundary";
import { ScrollArea } from "../scroll-area/scroll-area";
import { ScrollAreaGutters } from "../scroll-area/scroll-area-gutters";
import { useScrollAreaContainer } from "../scroll-area/use-scroll-area-container";
import type { ScrollAreaProps } from "../scroll-area/types";
import { headEdgePull } from "../../lib/head-edges";
import { useHoldsFocusable } from "../../lib/holds-focusable";
import { useOpenAfterMount } from "../../lib/use-open-after-mount";
import { stackedActions, useStackedActions } from "../../lib/stacked-actions";
import { tv } from "../../lib/tv";
import type { StyledProps } from "../../lib/styled-props";
import { helperTextContent, helperTextSlot } from "../../lib/helper-text";
import type { HelperTextSlotProps } from "../../lib/helper-text";
import { useThemeScopeProps } from "../../lib/theme/theme-scope";
import { usePortalContainerProps, usePortalWindow } from "../../lib/portal-container";
import { useStackedOnKind, withOverlayLayer } from "../../lib/overlay-depth";
import { useMobileViewport } from "../../lib/use-mobile-viewport";
import { useSoftKeyboard } from "../../lib/use-soft-keyboard";
import type { SoftKeyboardViewport } from "../../lib/use-soft-keyboard";
import { Button } from "../button/index";
import { TextLink } from "../text-link/index";
import type { TextLinkProps } from "../text-link/index";
import type { ButtonProps } from "../button/index";
import { PanelAction } from "../panel/panel-action";
import type { PanelActionProps } from "../panel/panel-action";
import {
  DialogSheetHeadContext,
  DialogSheetReset,
  DialogSheetSurfaceContext,
  dialogSheet,
  useDialogSheet,
  useInDialogSheetHead,
} from "./dialog-sheet-context";

const dialog = tv({
  slots: {
    // A centred modal appears and goes without motion (Raft DS: only sheets
    // slide; a dialog is simply there).
    overlay: ["fixed inset-0 z-dialog bg-layer-backdrop"],
    portal: [],
    content: [
      "fixed top-1/2 left-1/2 z-dialog flex w-[calc(100%-2rem)] -translate-1/2 flex-col",
      "max-h-[calc(100dvh-2rem)] outline-none",
      "overflow-clip rounded-dialog bg-layer-popover text-foreground",
      "shadow-float ring-1 ring-line-seam",
    ],
    header: [
      "grid shrink-0 grid-cols-[minmax(0,1fr)_max-content] items-center min-w-0",
      "gap-2 px-(--surface-inset) pt-(--surface-inset)",
      headEdgePull,
    ],
    body: [
      // Native scroll, an allowed exception (scroll-area.md#native-scrolling): callers
      // lay out DialogBody itself (`grid gap-4`); gutters would take its first cell.
      "min-w-0 flex-1 overflow-y-auto",
      "px-(--surface-inset) pt-1.5 pb-(--surface-inset) first:pt-(--surface-inset)",
      "font-sans text-subhead text-foreground",
    ],
    // DialogBody with `unstable_scrollArea`: a ScrollArea with absolute gutters
    // (scroll-area.md#gutters-position). The frame is the dialog's flex child
    // and holds the scrollbars; the body inside it scrolls and stays the
    // caller's to lay out. The body is the frame's first child whatever comes
    // before the frame, so the frame says which top padding the body takes.
    bodyFrame: [
      "min-h-0 min-w-0 flex-1",
      "[--dialog-body-top:--spacing(1.5)] first:[--dialog-body-top:var(--surface-inset)]",
    ],
    bodyScroll: [
      "min-h-0 min-w-0 flex-1",
      "px-(--surface-inset) pt-(--dialog-body-top) pb-(--surface-inset)",
      "font-sans text-subhead text-foreground",
    ],
    // One row at the end, Cancel then commit, on a phone as on a desktop
    // (stdrc, 2026-10-22). It stacks full width only when the row doesn't fit
    // on one line (stackedActions, `data-stacked`): the commit button on top.
    footer: [
      "flex shrink-0 items-center justify-end",
      ...stackedActions,
      "gap-2 px-(--surface-inset) pb-(--surface-inset) first:pt-(--surface-inset) [[data-slot=dialog-header]+&]:pt-(--surface-inset)",
      "*:data-[slot=text-link]:text-footnote",
    ],
    footerNote: [
      "m-0 md:me-2 md:flex-1",
      "text-start font-sans text-footnote text-pretty text-foreground-muted md:whitespace-nowrap",
    ],
    // With a note or a link at the start, the buttons are one group: it sits
    // beside the start item when both fit on the line and wraps under it,
    // still at the end, when they don't. It stacks only when the buttons
    // alone don't fit. The note is never cut and the buttons never leave the
    // padding.
    footerActions: [
      "ms-auto flex shrink-0 items-center justify-end gap-2",
      ...stackedActions,
      "data-stacked:ms-0 data-stacked:w-full",
    ],
    title: ["m-0 min-w-0 text-foreground", "font-sans text-headline font-bold"],
    description: ["m-0", "font-sans text-subhead text-foreground-muted"],
  },
  variants: {
    size: {
      // Chosen by content (dialog.md#variants): sm a decision, at the width of
      // AlertDialog; md a small task; lg content that needs width.
      sm: { content: [decisionWidth] },
      md: { content: ["max-w-md"] },
      lg: { content: ["max-w-160"] },
      // A bigger form edited in one go: a fixed-height frame whose head and
      // commit row stay put while its body scrolls (use the `bar` parts).
      wide: { content: ["max-w-4xl h-[min(760px,calc(100dvh-2rem))]"] },
    },
    // On a desktop and a tablet: centred across, its top edge at
    // --dialog-top (the app sets it when it anchors the card to something it
    // measures) and its bottom 16px clear of the window.
    placement: {
      center: {},
      top: {
        content: [
          "md:top-(--dialog-top,8vh) md:translate-y-0",
          "md:max-h-[calc(100dvh-var(--dialog-top,8vh)-16px)]",
        ],
      },
    },
    // A phone's centred card while the on-screen keyboard is open: its top
    // where the phone's top bar ends, in what the keyboard leaves visible,
    // and its bottom at least 16px above the keyboard.
    keyboard: {
      false: {},
      true: {
        content: [
          "data-soft-keyboard:top-[calc(var(--dialog-visible-top)+env(safe-area-inset-top,0px)+var(--header-height))] data-soft-keyboard:translate-y-0",
          "data-soft-keyboard:max-h-[calc(var(--dialog-visible-height)-env(safe-area-inset-top,0px)-var(--header-height)-16px)]",
        ],
      },
    },
    // Pinned bars for a scrolling dialog: the head a header-height row with a seam
    // under it, the footer a commit row with a seam over it, the body flush
    // so the content lays out its own columns and scrolls inside.
    bar: {
      false: {},
      true: {
        header: [
          "flex h-(--header-height) shrink-0 items-center gap-2 border-b px-(--surface-inset) py-0",
          "border-line-seam pt-0 *:data-[slot=dialog-close]:my-0",
        ],
        body: ["flex min-h-0 flex-1 overflow-hidden p-0", "p-0   first:pt-0 text-foreground"],
        footer: [
          "shrink-0 border-t px-(--surface-inset) py-3",
          "border-line-seam py-3  first:pt-3 [[data-slot=dialog-header]+&]:pt-3",
        ],
      },
    },
    layer: {
      0: { overlay: [], content: [] },
      1: { overlay: ["z-dialog-layer"], content: [] },
    },
    // DialogContent's portal at `layer={1}`: a stacking context of its own at
    // z-dialog-layer, with the scrim, the card and every popup opened from
    // inside (Base UI portals it into this element) ordered in it.
    lifted: {
      false: {},
      true: { portal: ["relative isolate z-dialog-layer"] },
    },
    // Opened from another modal surface (a sheet or a dialog): a lighter scrim
    // of its own, so what is below steps back without going black.
    nested: {
      false: {},
      true: { overlay: ["bg-layer-backdrop-nested"] },
    },
    start: {
      false: {},
      true: { footer: ["flex-wrap justify-between"] },
    },
  },
  defaultVariants: {
    size: "md",
    bar: false,
  },
});

export type DialogProps = BaseDialog.Root.Props;

export function Dialog({ open, defaultOpen, onOpenChange, children, ...props }: DialogProps) {
  // A phone sheet mounted open slides up too (dialog.md#on-a-phone).
  const openProps = useOpenAfterMount({ open, defaultOpen, onOpenChange });
  return (
    <BaseDialog.Root data-slot="dialog" {...openProps} {...props}>
      {withOverlayLayer("dialog", props.modal !== false, children)}
    </BaseDialog.Root>
  );
}

export type DialogTriggerProps = BaseDialog.Trigger.Props;

export function DialogTrigger(props: DialogTriggerProps) {
  return <BaseDialog.Trigger data-slot="dialog-trigger" {...props} />;
}

export type DialogPortalProps = BaseDialog.Portal.Props;

export function DialogPortal(props: DialogPortalProps) {
  return (
    <BaseDialog.Portal
      data-slot="dialog-portal"
      data-raft-ui-overlay=""
      {...useThemeScopeProps(usePortalContainerProps(props, true))}
    />
  );
}

export type DialogOverlayProps = StyledProps<BaseDialog.Backdrop.Props> & {
  layer?: 0 | 1;
};

export function DialogOverlay({ className, layer, ...props }: DialogOverlayProps) {
  // Always rendered: Base UI skips the backdrop of a nested dialog, and a
  // top-level one renders it anyway. Nested, it takes the lighter scrim.
  const nested = useStackedOnKind() != null;
  const { overlay } = dialog({ layer, nested });
  return (
    <BaseDialog.Backdrop
      data-slot="dialog-overlay"
      data-nested={nested ? "" : undefined}
      forceRender
      className={overlay({ className })}
      {...props}
    />
  );
}

// The size of the DialogContent around a part, for the parts whose rules
// depend on it (DialogFooterNote is for lg and wide dialogs only). Undefined
// outside DialogContent and when a className sets the width instead.
const DialogSizeContext = createContext<DialogContentProps["size"]>(undefined);

export type DialogContentProps = StyledProps<BaseDialog.Popup.Props> & {
  portalProps?: DialogPortalProps;
  overlay?: false | DialogOverlayProps;
  size?: "sm" | "md" | "lg" | "wide";
  layer?: 0 | 1;
  /**
   * Where the card sits in the window. `"center"` (the default): in the
   * middle. `"top"`: centred across, its top edge at `var(--dialog-top, 8vh)`,
   * and never taller than the window less that top and 16px, so it never runs
   * past the window's bottom; its width is still `size`'s. To anchor the card
   * to something on the page (search under the top bar's field), measure it
   * and set `--dialog-top` in `style`. Desktop and tablet only: below 768px
   * every centred dialog sits in the middle and moves up only while the
   * on-screen keyboard is open (dialog.md, "On a phone").
   */
  placement?: "center" | "top";
};

export function DialogContent({
  className,
  children,
  portalProps,
  overlay,
  size,
  layer,
  placement,
  ...props
}: DialogContentProps) {
  const top = placement === "top";
  // A phone sheet has its own keyboard box: only a centred card lifts.
  const sheetSurface = useContext(DialogSheetSurfaceContext);
  const [keyboard, setKeyboard] = useState<SoftKeyboardViewport | null>(null);
  const raised = !sheetSurface && keyboard != null;
  // At `layer={1}` the portal is lifted, not the scrim and the card in it: a
  // popup opened from the card (a select list, a menu) is portaled into the
  // same element at z-popup (50), and under a card at z-dialog-layer (60) it
  // was drawn behind the card and its scrim.
  const lifted = layer === 1;
  const { content, portal } = dialog({ size, placement, lifted, keyboard: raised || undefined });

  // The scrim's own `layer` goes with the card's: inside the lifted portal a
  // scrim at z-dialog-layer would cover the card at z-dialog.
  const { layer: overlayLayer, ...overlayRest } = typeof overlay === "object" ? overlay : {};
  const overlayProps = lifted ? overlayRest : { layer: overlayLayer, ...overlayRest };
  const portalClassName = portalProps?.className;
  const liftedPortalClassName =
    typeof portalClassName === "function"
      ? (state: BaseDialog.Portal.State) => portal({ className: portalClassName(state) })
      : portal({ className: portalClassName });

  return (
    <DialogPortal
      {...portalProps}
      data-layer={lifted ? 1 : undefined}
      className={lifted ? liftedPortalClassName : portalClassName}
    >
      {overlay === false ? null : <DialogOverlay {...overlayProps} />}
      <BaseDialog.Popup
        data-slot="dialog-content"
        data-placement={top ? "top" : undefined}
        data-soft-keyboard={raised ? "" : undefined}
        className={content({ className })}
        {...props}
        {...(raised ? { style: withVisibleArea(props.style, keyboard) } : null)}
      >
        {sheetSurface ? null : <SoftKeyboardWatch onChange={setKeyboard} />}
        <DialogSizeContext.Provider
          value={size ?? (/(^|\s)max-w-/.test(className ?? "") ? undefined : "md")}
        >
          <DialogSheetReset>{children}</DialogSheetReset>
        </DialogSizeContext.Provider>
      </BaseDialog.Popup>
    </DialogPortal>
  );
}

/**
 * Reports the on-screen keyboard on a phone to a centred dialog, which moves
 * up while it is open (dialog.md, "On a phone"). Rendered inside the popup,
 * so it listens only while the dialog is open, and only below 768px.
 */
function SoftKeyboardWatch({
  onChange,
}: {
  onChange: (keyboard: SoftKeyboardViewport | null) => void;
}) {
  // The window the dialog renders in: another one's under PortalContainerProvider.
  const view = usePortalWindow();
  const keyboard = useSoftKeyboard(useMobileViewport(view), view);
  useEffect(() => {
    onChange(keyboard);
  }, [keyboard, onChange]);
  useEffect(() => () => onChange(null), [onChange]);
  return null;
}

/** The popup's style with the area the keyboard leaves visible, for its CSS. */
function withVisibleArea(style: CSSProperties | undefined, keyboard: SoftKeyboardViewport) {
  return {
    ...style,
    "--dialog-visible-top": `${keyboard.top}px`,
    "--dialog-visible-height": `${keyboard.height}px`,
  } as CSSProperties;
}

export type DialogCloseProps = BaseDialog.Close.Props &
  Pick<ButtonProps, "variant" | "size"> & {
    className?: string;
    children?: ReactNode;
  };

export function DialogClose({
  className,
  variant,
  size,
  children,
  render,
  "aria-label": ariaLabel,
  ...props
}: DialogCloseProps) {
  const inSheetHead = useInDialogSheetHead();
  if (render) {
    return (
      <BaseDialog.Close data-slot="dialog-close" render={render} aria-label={ariaLabel} {...props}>
        {children}
      </BaseDialog.Close>
    );
  }

  if (inSheetHead) {
    // A phone sheet's head is a pushed page's head: × is its leading action.
    return (
      <BaseDialog.Close
        data-slot="dialog-close"
        render={<PanelAction aria-label={ariaLabel ?? "Close"} className={className} />}
        {...props}
      >
        {children ?? <X />}
      </BaseDialog.Close>
    );
  }

  return (
    <BaseDialog.Close
      data-slot="dialog-close"
      render={
        <Button
          variant={variant ?? "ghost"}
          size={size ?? "icon-md"}
          aria-label={ariaLabel ?? "Close"}
          className={cn("-my-1.5", size ? undefined : barButtonDesktop, className)}
        />
      }
      {...props}
    >
      {children ?? <X className="size-4.5" />}
    </BaseDialog.Close>
  );
}

export type DialogSheetBackProps = PanelActionProps;

/**
 * Back, in a later step of a flow drawn as a phone sheet: it takes the head's
 * start in place of × (stdrc, 2026-10-22). The sheet is a stack of steps, and
 * Back undoes one, as on a pushed page; Esc still closes. Put it in
 * `DialogHeader` beside the `DialogClose`, from the second step on; it draws
 * nothing outside a sheet, where Back stays in the footer. Its icon is
 * `arrow-left`, as every Back (Alignment, "The ends of a header").
 */
export function DialogSheetBack({
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: DialogSheetBackProps) {
  const inSheetHead = useInDialogSheetHead();
  if (!inSheetHead) return null;
  return (
    <PanelAction
      activateOnTouchEnd
      data-slot="dialog-sheet-back"
      aria-label={ariaLabel ?? "Back"}
      className={className}
      {...props}
    >
      {children ?? <ArrowLeft />}
    </PanelAction>
  );
}

export type DialogHeaderProps = ComponentPropsWithRef<"div"> & {
  /** A pinned bar of a scrolling (`size="wide"`) dialog. */
  bar?: boolean;
};

export function DialogHeader({ className, bar = false, children, ...props }: DialogHeaderProps) {
  const { sheet, setCommitSlot } = useDialogSheet();
  // A phone sheet: × at the start, the title, then the slot DialogCommit
  // moves the commit button into. The leading action goes first in the DOM,
  // so every browser reads and tabs the head in the order it is seen: a
  // DialogSheetBack when the step has one (it stands in for ×), or the
  // DialogClose. Only direct children are found.
  const items = sheet ? Children.toArray(children) : [];
  const backs = items.filter((item) => isValidElement(item) && item.type === DialogSheetBack);
  const closes = items.filter((item) => isValidElement(item) && item.type === DialogClose);
  const missingLeading = sheet && backs.length === 0 && closes.length === 0;
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !missingLeading) return;
    console.warn(
      "raft-ui: a DialogHeader drawn as a phone sheet has no DialogClose (or DialogSheetBack) as a direct child, so the sheet has no × at the start of its head. Put DialogClose directly in DialogHeader, not inside a Tooltip, a Fragment or a component of your own.",
    );
  }, [missingLeading]);
  if (sheet) {
    const rest = items.filter((item) => !backs.includes(item) && !closes.includes(item));
    const head = dialogSheet();
    return (
      <div
        data-slot="dialog-header"
        data-sheet=""
        className={dialog({ bar: false }).header({ className: cn(head.header(), className) })}
        {...props}
      >
        <DialogSheetHeadContext.Provider value>
          {/* A popup on a head button isn't held under the head. */}
          <PopupSheetReset>
            {backs.length > 0 ? backs : closes}
            {rest}
          </PopupSheetReset>
        </DialogSheetHeadContext.Provider>
        <div ref={setCommitSlot} data-slot="dialog-commit-slot" className={head.commitSlot()} />
      </div>
    );
  }
  const { header } = dialog({ bar });
  return (
    <div data-slot="dialog-header" className={header({ className })} {...props}>
      {children}
    </div>
  );
}

export type DialogBodyProps = ComponentPropsWithRef<"div"> & {
  /** A pinned bar of a scrolling (`size="wide"`) dialog. */
  bar?: boolean;
  /**
   * Scroll the body in a ScrollArea, with raft-ui's scrollbar in place of the
   * platform's. A frame (`data-slot="dialog-body-frame"`) is rendered around
   * the body and holds the scrollbars; the body keeps its slot, `className`,
   * `ref`, native props and children, so a layout written on it
   * (`grid gap-4`) is unchanged. It becomes the default in a later minor
   * release: delete the prop then. A `bar` body ignores it.
   */
  unstable_scrollArea?: boolean;
  /**
   * With `unstable_scrollArea`, the class of the frame around the body: the
   * classes that size the body in the dialog (`max-h-*`, `h-*`, `flex-*`) go
   * here, not in `className`. Ignored without `unstable_scrollArea`.
   */
  wrapperClassName?: string;
};

export function DialogBody({
  className,
  bar = false,
  unstable_scrollArea: scrollArea = false,
  wrapperClassName,
  children,
  ...props
}: DialogBodyProps) {
  const { sheet, setBodyEndSlot } = useDialogSheet();
  const { body } = dialog({ bar });
  // In a sheet a wide dialog's body scrolls as one, on the same margin: its
  // DialogNav is hidden below 768px and its sections follow one another.
  const sheetBody = sheet ? cn(bar && dialogSheet().barBody(), dialogSheet().body()) : undefined;
  if (scrollArea && !bar) {
    return (
      <DialogBodyScrollArea className={className} wrapperClassName={wrapperClassName} {...props}>
        {children}
      </DialogBodyScrollArea>
    );
  }
  return (
    <div
      data-slot="dialog-body"
      className={body({ className: sheetBody ? cn(sheetBody, className) : className })}
      {...props}
    >
      {children}
      {sheet ? (
        // The footer is hidden in a sheet: its note or link moves here.
        <div
          ref={setBodyEndSlot}
          data-slot="dialog-sheet-body-end"
          className={dialogSheet().bodyEnd()}
        />
      ) : null}
    </div>
  );
}

/**
 * DialogBody as a ScrollArea with absolute gutters: nothing is put inside the
 * body, so its own grid or flex layout holds only the caller's children.
 */
function DialogBodyScrollArea({
  className,
  wrapperClassName,
  children,
  ref,
  tabIndex,
  ...props
}: Omit<DialogBodyProps, "bar" | "unstable_scrollArea">) {
  const { sheet, setBodyEndSlot } = useDialogSheet();
  const { bodyFrame, bodyScroll } = dialog();
  const [body, setBody] = useState<HTMLDivElement | null>(null);
  const setRef = useCallback(
    (element: HTMLDivElement | null) => {
      setBody(element);
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    },
    [ref],
  );
  const holdsFocusable = useHoldsFocusable(body);
  const { containerProps, frameProps, guttersProps } = useScrollAreaContainer<HTMLDivElement>({
    containerRef: setRef,
    guttersPosition: "absolute",
    // As the native body, whose `overflow-y: auto` makes the other axis `auto` too: a child
    // wider than the body (a table, a line that doesn't wrap) is scrolled to, not cut off.
    orientation: "both",
    // As PanelScrollViewport: the scroll stops at the body's end, and a Mac
    // trackpad or iOS still bounces it.
    overscroll: "contain",
  });
  return (
    <div
      {...frameProps}
      data-slot="dialog-body-frame"
      className={bodyFrame({ className: cn(frameProps.className, wrapperClassName) })}
    >
      <div
        data-slot="dialog-body"
        {...containerProps}
        {...props}
        // A Tab stop only while it overflows (the hook's `tabIndex`) and holds
        // nothing that takes focus, as a native scroller is in Chromium (the
        // only browser this was checked in): a form adds no stop before its first field, and a long text
        // that is only read can be scrolled with the keyboard.
        tabIndex={tabIndex ?? (holdsFocusable ? -1 : containerProps.tabIndex)}
        className={bodyScroll({
          className: cn(containerProps.className, sheet && dialogSheet().body(), className),
        })}
      >
        {children}
        {sheet ? (
          // The footer is hidden in a sheet: its note or link moves here.
          <div
            ref={setBodyEndSlot}
            data-slot="dialog-sheet-body-end"
            className={dialogSheet().bodyEnd()}
          />
        ) : null}
      </div>
      <ScrollAreaGutters {...guttersProps} />
    </div>
  );
}

export type DialogFooterProps = ComponentPropsWithRef<"div"> & {
  /** A pinned bar of a scrolling (`size="wide"`) dialog. */
  bar?: boolean;
};

export function DialogFooter({
  className,
  bar = false,
  hidden,
  children,
  ref,
  ...props
}: DialogFooterProps) {
  // A phone sheet has no footer: × is Cancel and the commit sits in the head.
  // The footer still renders, hidden, so DialogCommit can move into the head;
  // its note or link moves to the end of the body, the link as a full-width
  // Button (sheetBodyEndItem). While hidden the footer has no width, so
  // useStackedActions measures nothing.
  const { sheet, bodyEndSlot } = useDialogSheet();
  const items = Children.toArray(children);
  // The quiet item at the start: a note anywhere in the footer, or a TextLink
  // written first. The buttons after it become one group.
  const start =
    items.find(
      (item) =>
        isValidElement<DialogFooterNoteProps>(item) &&
        item.type === DialogFooterNote &&
        hasNoteContent(helperTextContent(item.props.children)),
    ) ?? (isValidElement(items[0]) && items[0].type === TextLink ? items[0] : undefined);
  const [stacked, rowRef] = useStackedActions<HTMLDivElement>(
    start == null ? ref : undefined,
    start != null,
  );
  const { footer, footerActions } = dialog({ bar, start: start != null });
  const stackedProps = stacked ? { "data-stacked": "" } : {};
  if (start == null) {
    return (
      <div
        data-slot="dialog-footer"
        ref={rowRef}
        className={footer({ className })}
        hidden={sheet || hidden}
        {...stackedProps}
        {...props}
      >
        {children}
      </div>
    );
  }
  return (
    <>
      {sheet && bodyEndSlot ? createPortal(sheetBodyEndItem(start), bodyEndSlot) : null}
      <div
        data-slot="dialog-footer"
        ref={ref}
        className={footer({ className })}
        hidden={sheet || hidden}
        {...props}
      >
        {sheet ? null : start}
        <div
          data-slot="dialog-footer-actions"
          ref={rowRef}
          className={footerActions()}
          {...stackedProps}
        >
          {items.filter((item) => item !== start)}
        </div>
      </div>
    </>
  );
}

/**
 * The footer's start item at the end of a phone sheet's body. A note stays
 * muted footnote text. A link becomes a full-width outline Button (`default`,
 * `md`: 32px, a 44px hit area): it is now the only thing at the end of the
 * body a finger must hit, which a TextLink, with no box and no hover underline
 * on touch, can't be (text-link.md, Behavior; dialog.md, The sheet). Its own
 * props go with it, its `render` (a real link) and handlers included; its
 * variant and class were for text and are left out.
 */
function sheetBodyEndItem(start: ReactNode) {
  if (!isValidElement<TextLinkProps>(start) || start.type !== TextLink) return start;
  const {
    variant: _variant,
    className: _className,
    nativeButton: _nativeButton,
    render,
    ...props
  } = start.props;
  return (
    <Button
      {...(props as ButtonProps)}
      render={render as ButtonProps["render"]}
      variant="default"
      size="md"
      className={dialogSheet().bodyEndLink()}
    />
  );
}

export type DialogFooterNoteProps = HelperTextSlotProps<ComponentPropsWithRef<"p">>;

/**
 * Whether a note has anything to show: not only null, false or "", but also
 * whitespace and an empty array (`{items.map(...)}` of nothing). Numbers,
 * 0 included, and elements count.
 */
function hasNoteContent(children: ReactNode) {
  return Children.toArray(children).some(
    (child) => typeof child !== "string" || child.trim() !== "",
  );
}

/**
 * One short line at the start of `DialogFooter` that says what the commit
 * button will do ("You'll be billed $8 per member each month"). Muted footnote
 * text, start-aligned and never cut. Only in a `lg` or `wide` dialog, and at
 * most 40 characters: on a desktop it is one line beside the buttons and never
 * wraps; on a phone it goes above the buttons when they don't fit beside it,
 * and may wrap to 2 lines. In a phone sheet, which has no footer, it moves
 * to the end of the body. Longer copy belongs in the body. A footer holds a note or a `TextLink`,
 * never both.
 */
export function DialogFooterNote({ className, children, ...props }: DialogFooterNoteProps) {
  const { footerNote } = dialog();
  const size = useContext(DialogSizeContext);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (size === "sm" || size === "md") {
      console.warn(
        `raft-ui: a DialogFooterNote is in a size="${size}" dialog. A footer note fits beside the buttons only in a size="lg" or size="wide" dialog; put the sentence in DialogBody instead.`,
      );
    }
  }, [size]);
  // An empty note draws nothing, not an empty line.
  if (!hasNoteContent(helperTextContent(children))) return null;
  return (
    <p
      data-slot="dialog-footer-note"
      className={footerNote({ className })}
      {...props}
      {...helperTextSlot("DialogFooterNote", children)}
    />
  );
}

export type DialogTitleProps = StyledProps<BaseDialog.Title.Props>;

export function DialogTitle({ className, ...props }: DialogTitleProps) {
  const inSheetHead = useInDialogSheetHead();
  const { title } = dialog();
  const classes = inSheetHead ? cn(dialogSheet().title(), className) : className;
  return (
    <BaseDialog.Title
      data-slot="dialog-title"
      className={title({ className: classes })}
      {...props}
    />
  );
}

export type DialogDescriptionProps = HelperTextSlotProps<StyledProps<BaseDialog.Description.Props>>;

export function DialogDescription({ className, children, ...props }: DialogDescriptionProps) {
  const { description } = dialog();
  return (
    <BaseDialog.Description
      data-slot="dialog-description"
      className={description({ className })}
      {...props}
      {...helperTextSlot("DialogDescription", children)}
    />
  );
}

const dialogSurface = tv({
  slots: {
    root: [
      "flex min-w-0 flex-col outline-none",
      "overflow-clip rounded-dialog bg-layer-popover text-foreground",
      "shadow-float ring-1 ring-line-seam",
    ],
  },
});

export type DialogSurfaceProps = useRender.ComponentProps<"div">;

/**
 * The dialog's frame — the popover layer, the dialog radius, the seam ring
 * and the float shadow — for a centred modal whose lifecycle the app owns
 * (its own backdrop, Escape and focus handling). It neither positions nor
 * animates itself: the host centres it, and a centred modal has no motion.
 * DialogContent draws the same frame for a Base UI dialog.
 */
export function DialogSurface({ className, render, children, ...props }: DialogSurfaceProps) {
  const { root } = dialogSurface();
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      { "data-slot": "dialog-surface", className: root({ className }) } as never,
      props,
      { children: <DialogSheetReset>{children}</DialogSheetReset> },
    ),
  });
}

const dialogNav = tv({
  slots: {
    root: [
      // A wide dialog's section list: a 208px column of sidebar rows beside
      // the scrolling body, a seam between them; a phone has no room for it.
      // A ScrollArea: its rows are laid out in its content element.
      "shrink-0",
      "w-52 border-r border-line-seam py-2 max-md:hidden",
    ],
    content: ["flex flex-col gap-0.5"],
  },
});

export type DialogNavProps = Omit<ScrollAreaProps, "contentClassName">;

/** The section list of a wide (`size="wide"`) dialog, inside a `bar` body: a
 *  `<nav>` that is a ScrollArea, its rows in the area's content element. */
export function DialogNav({ className, render, ...props }: DialogNavProps) {
  const { root, content } = dialogNav();
  return (
    <ScrollArea
      data-slot="dialog-nav"
      overscroll="contain"
      // No Tab stop of its own: every row takes focus and scrolls into view.
      tabIndex={-1}
      {...props}
      render={render ?? <nav />}
      className={root({ className })}
      contentClassName={content()}
    />
  );
}
