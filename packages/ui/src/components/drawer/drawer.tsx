import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { X } from "lucide-react";
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import { cn } from "../../lib/cn";
import { useHoldsFocusable } from "../../lib/holds-focusable";
import { PopupSheetContext, PopupSheetReset } from "../../lib/popup-boundary";
import type { PopupSheet } from "../../lib/popup-boundary";
import type { StyledProps } from "../../lib/styled-props";
import { helperTextSlot } from "../../lib/helper-text";
import type { HelperTextSlotProps } from "../../lib/helper-text";
import { useThemeScopeProps } from "../../lib/theme/theme-scope";
import { usePortalContainerProps } from "../../lib/portal-container";
import { Button } from "../button/index";
import { DialogSheetReset } from "../dialog/dialog-sheet-context";
import { ScrollAreaGutters } from "../scroll-area/scroll-area-gutters";
import { useScrollAreaContainer } from "../scroll-area/use-scroll-area-container";
import type { ButtonProps } from "../button/index";
import { drawer } from "./drawer.recipe";
import { useStackedOnKind, withOverlayLayer } from "../../lib/overlay-depth";

type DrawerConfig = {
  hasSnapPoints: boolean;
  modal: DrawerPrimitive.Root.Props["modal"];
  swipeAxis: "x" | "y";
  swipeDirection: NonNullable<DrawerPrimitive.Root.Props["swipeDirection"]>;
};

const DrawerConfigContext = createContext<DrawerConfig | null>(null);

function useDrawerConfig() {
  const context = useContext(DrawerConfigContext);

  if (!context) {
    throw new Error("Drawer parts must be used within Drawer.");
  }

  return context;
}

export type DrawerProps = DrawerPrimitive.Root.Props;

/**
 * Base UI plays a drawer's enter transition only when `open` turns true after
 * its root mounted (its `animateInitialOpen` isn't exposed). A drawer that
 * mounts open would show at once, with no slide-in and no scrim fade, and with
 * snap points at Full until its snap point applies (#proj-frontend:#121). So
 * the root mounts closed and opens in a layout effect: one commit later,
 * before the first paint, as a drawer opened after it mounted.
 */
function useOpenAfterMount({
  open,
  defaultOpen,
  onOpenChange,
}: Pick<DrawerProps, "open" | "defaultOpen" | "onOpenChange">) {
  const [held, setHeld] = useState(() => (open ?? defaultOpen) === true);
  // `defaultOpen` can't reach Base UI, which would open at mount, so a drawer
  // mounted with it keeps its open state here and passes it as `open`, until
  // the caller passes an `open` of its own.
  const [ownsOpen] = useState(() => open === undefined && defaultOpen === true);
  const [ownOpen, setOwnOpen] = useState(true);
  const handleOpenChange = useCallback<NonNullable<DrawerProps["onOpenChange"]>>(
    (nextOpen, eventDetails) => {
      onOpenChange?.(nextOpen, eventDetails);
      if (!eventDetails.isCanceled) setOwnOpen(nextOpen);
    },
    [onOpenChange],
  );

  // oxlint-disable-next-line react/set-state-in-effect -- the second commit is the point: it turns `open` true after mount
  useLayoutEffect(() => setHeld(false), []);

  if (ownsOpen && open === undefined) {
    return { open: !held && ownOpen, defaultOpen: undefined, onOpenChange: handleOpenChange };
  }
  return { open: held ? false : open, defaultOpen, onOpenChange };
}

export function Drawer({
  modal = true,
  snapPoints,
  swipeDirection = "down",
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: DrawerProps) {
  const openProps = useOpenAfterMount({ open, defaultOpen, onOpenChange });
  const hasSnapPoints = snapPoints != null && snapPoints.length > 0;
  const swipeAxis: DrawerConfig["swipeAxis"] =
    swipeDirection === "down" || swipeDirection === "up" ? "y" : "x";
  const contextValue = useMemo(
    () => ({ hasSnapPoints, modal, swipeAxis, swipeDirection }),
    [hasSnapPoints, modal, swipeAxis, swipeDirection],
  );

  return (
    <DrawerConfigContext.Provider value={contextValue}>
      <DrawerPrimitive.Root
        modal={modal}
        snapPoints={snapPoints}
        swipeDirection={swipeDirection}
        {...openProps}
        {...props}
      >
        {withOverlayLayer("drawer", modal === true, children)}
      </DrawerPrimitive.Root>
    </DrawerConfigContext.Provider>
  );
}

export type DrawerTriggerProps = DrawerPrimitive.Trigger.Props;

export function DrawerTrigger(props: DrawerTriggerProps) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

export type DrawerPortalProps = DrawerPrimitive.Portal.Props;

export function DrawerPortal(props: DrawerPortalProps) {
  return (
    <DrawerPrimitive.Portal
      data-slot="drawer-portal"
      data-raft-ui-overlay=""
      {...useThemeScopeProps(usePortalContainerProps(props, true))}
    />
  );
}

export type DrawerOverlayProps = StyledProps<DrawerPrimitive.Backdrop.Props>;

export function DrawerOverlay({ className, ...props }: DrawerOverlayProps) {
  const { hasSnapPoints } = useDrawerConfig();
  // A sheet opened from a dialog draws its own, lighter scrim over the dialog.
  // A sheet opened from a sheet keeps Base UI's nesting instead: no scrim of
  // its own, and the sheet below steps back (Elevation › Stacked overlays).
  const nested = useStackedOnKind() === "dialog";
  const { overlay } = drawer({ snapPoints: hasSnapPoints, nested });

  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-overlay"
      data-nested={nested ? "" : undefined}
      forceRender={nested}
      className={overlay({ className })}
      {...props}
    />
  );
}

function DrawerSwipeHandle() {
  const { swipeAxis, swipeDirection } = useDrawerConfig();
  const { swipeHandle } = drawer({ side: swipeDirection, axis: swipeAxis });

  return <div data-slot="drawer-swipe-handle" aria-hidden="true" className={swipeHandle()} />;
}

export type DrawerContentProps = StyledProps<DrawerPrimitive.Popup.Props> & {
  portalProps?: DrawerPortalProps;
};

export function DrawerContent({ className, children, portalProps, ...props }: DrawerContentProps) {
  const { hasSnapPoints, modal, swipeAxis, swipeDirection } = useDrawerConfig();
  const { content, popup, viewport } = drawer({
    side: swipeDirection,
    axis: swipeAxis,
    snapPoints: hasSnapPoints,
  });

  // A popup opened in the drawer stays in it, under its head (drawer.md#behavior).
  const [surface, setSurface] = useState<HTMLDivElement | null>(null);
  const popupSheet = useMemo<PopupSheet | undefined>(
    () =>
      surface
        ? {
            head: () => surface.querySelector('[data-slot="drawer-header"]'),
            surface: () => surface,
          }
        : undefined,
    [surface],
  );

  return (
    <DrawerPortal {...portalProps}>
      {modal === true ? <DrawerOverlay /> : null}
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        className={cn(viewport(), modal === true && "pointer-events-auto")}
      >
        <DrawerPrimitive.Popup data-slot="drawer-popup" className={popup({ className })} {...props}>
          {/* Every bottom sheet has a grab handle (Rules), not only one with
              snap points: a content-sized sheet keeps its height and draws
              the handle above its header. Other edges show it with snap points. */}
          {hasSnapPoints || swipeDirection === "down" ? <DrawerSwipeHandle /> : null}
          <DrawerPrimitive.Content
            ref={setSurface}
            data-slot="drawer-content"
            className={content()}
          >
            <DialogSheetReset>
              <PopupSheetContext.Provider value={popupSheet}>{children}</PopupSheetContext.Provider>
            </DialogSheetReset>
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  );
}

export type DrawerCloseProps = StyledProps<DrawerPrimitive.Close.Props> &
  Pick<ButtonProps, "variant" | "size">;

export function DrawerClose({
  className,
  variant,
  size,
  children,
  render,
  "aria-label": ariaLabel,
  ...props
}: DrawerCloseProps) {
  const { close, closeButton, closeIcon } = drawer();

  if (render) {
    return (
      <DrawerPrimitive.Close
        data-slot="drawer-close"
        className={className}
        render={render}
        aria-label={ariaLabel}
        {...props}
      >
        {children}
      </DrawerPrimitive.Close>
    );
  }

  return (
    <DrawerPrimitive.Close
      data-slot="drawer-close"
      render={
        <Button
          variant={variant ?? "ghost"}
          size={size ?? "icon-lg"}
          aria-label={ariaLabel ?? "Close"}
          className={size ? undefined : closeButton()}
        />
      }
      className={close({ className })}
      {...props}
    >
      {children ?? <X className={closeIcon()} />}
    </DrawerPrimitive.Close>
  );
}

export type DrawerHeaderProps = useRender.ComponentProps<"div">;

export function DrawerHeader({ className, render, children, ...props }: DrawerHeaderProps) {
  const { hasSnapPoints, swipeAxis, swipeDirection } = useDrawerConfig();
  const { header } = drawer({
    side: swipeDirection,
    axis: swipeAxis,
    snapPoints: hasSnapPoints,
  });
  const defaultProps: useRender.ElementProps<"div"> = {
    className: header({ className }),
    // A popup on a head button isn't held under the head (drawer.md#behavior).
    children: <PopupSheetReset>{children}</PopupSheetReset>,
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
    state: { slot: "drawer-header" },
  });
}

export type DrawerFooterProps = useRender.ComponentProps<"div">;

export function DrawerFooter({ className, render, ...props }: DrawerFooterProps) {
  const { swipeAxis } = useDrawerConfig();
  const { footer } = drawer({ axis: swipeAxis });
  const defaultProps: useRender.ElementProps<"div"> = { className: footer({ className }) };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
    state: { slot: "drawer-footer" },
  });
}

export type DrawerBodyProps = useRender.ComponentProps<"div"> & {
  /**
   * In a drawer from a side, scroll the body in a ScrollArea, with raft-ui's
   * scrollbar in place of the platform's. A frame
   * (`data-slot="drawer-body-frame"`) is rendered around the body and holds
   * the scrollbars; the body keeps its slot, `className`, `ref`, native
   * props, `render` and children, so a layout written on it (`gap-4`) is
   * unchanged. It becomes the default in a later minor release: delete the
   * prop then. A bottom or top sheet ignores it: its body is as without it.
   */
  unstable_scrollArea?: boolean;
  /**
   * With `unstable_scrollArea`, the class of the frame around the body: the
   * classes that size the body in the drawer (`max-h-*`, `h-*`, `flex-*`) go
   * here, not in `className`. Ignored without `unstable_scrollArea`, and in a
   * bottom or top sheet.
   */
  wrapperClassName?: string;
};

export function DrawerBody({
  className,
  render,
  unstable_scrollArea: scrollArea = false,
  wrapperClassName,
  ...props
}: DrawerBodyProps) {
  const { swipeAxis } = useDrawerConfig();
  if (scrollArea && swipeAxis === "x") {
    return (
      <DrawerBodyScrollArea
        className={className}
        render={render}
        wrapperClassName={wrapperClassName}
        {...props}
      />
    );
  }
  return (
    <DrawerBodyNative className={className} render={render} swipeAxis={swipeAxis} {...props} />
  );
}

function DrawerBodyNative({
  className,
  render,
  swipeAxis,
  ...props
}: useRender.ComponentProps<"div"> & { swipeAxis: DrawerConfig["swipeAxis"] }) {
  const { hasSnapPoints } = useDrawerConfig();
  const { body } = drawer({ axis: swipeAxis, snapPoints: hasSnapPoints });
  const defaultProps: useRender.ElementProps<"div"> = { className: body({ className }) };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
    state: { slot: "drawer-body" },
  });
}

/**
 * A side drawer's DrawerBody as a ScrollArea with absolute gutters: nothing is
 * put inside the body, so its flex column holds only the caller's children.
 */
function DrawerBodyScrollArea({
  className,
  render,
  wrapperClassName,
  ref,
  tabIndex,
  ...props
}: Omit<DrawerBodyProps, "unstable_scrollArea">) {
  const { bodyFrame, bodyScroll } = drawer();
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
    // As DialogBody and the native body: a child wider than the body is scrolled to, not cut off.
    orientation: "both",
    // As DialogBody and PanelScrollViewport: the scroll stops at the body's
    // end, and a Mac trackpad or iOS still bounces it.
    overscroll: "contain",
  });
  const defaultProps: useRender.ElementProps<"div"> = {
    className: bodyScroll({ className: cn(containerProps.className, className) }),
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    ref: containerProps.ref,
    props: {
      ...mergeProps<"div">(defaultProps, props),
      // A Tab stop only while it overflows (the hook's `tabIndex`) and holds
      // nothing that takes focus, as DialogBody (lib/holds-focusable).
      tabIndex: tabIndex ?? (holdsFocusable ? -1 : containerProps.tabIndex),
    },
    state: { slot: "drawer-body" },
  });

  return (
    <div
      {...frameProps}
      data-slot="drawer-body-frame"
      className={bodyFrame({ className: cn(frameProps.className, wrapperClassName) })}
    >
      {element}
      <ScrollAreaGutters {...guttersProps} />
    </div>
  );
}

export type DrawerActionsProps = useRender.ComponentProps<"div">;

export function DrawerActions({ className, render, children, ...props }: DrawerActionsProps) {
  const swipeAxis = useContext(DrawerConfigContext)?.swipeAxis;
  const { actions } = drawer({ axis: swipeAxis });
  // Stacked full width unless the drawer comes from a side: `data-stacked`
  // gives a ghost Cancel its frame there, as in a stacked dialog footer.
  const defaultProps: useRender.ElementProps<"div"> & { "data-stacked"?: "" } = {
    className: actions({ className }),
    "data-stacked": swipeAxis === "x" ? undefined : "",
    children,
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
    state: { slot: "drawer-actions" },
  });
}

export type DrawerTitleProps = StyledProps<DrawerPrimitive.Title.Props>;

export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  const { swipeAxis } = useDrawerConfig();
  const { title } = drawer({ axis: swipeAxis });

  return (
    <DrawerPrimitive.Title data-slot="drawer-title" className={title({ className })} {...props} />
  );
}

export type DrawerDescriptionProps = HelperTextSlotProps<
  StyledProps<DrawerPrimitive.Description.Props>
>;

export function DrawerDescription({ className, children, ...props }: DrawerDescriptionProps) {
  const { swipeAxis } = useDrawerConfig();
  const { description } = drawer({ axis: swipeAxis });

  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={description({ className })}
      {...props}
      {...helperTextSlot("DrawerDescription", children)}
    />
  );
}
