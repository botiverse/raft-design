import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { PopupSheetReset } from "./popup-boundary";

/**
 * A modal surface: a centred dialog (Dialog, AlertDialog, or an app's own
 * modal) or a sheet (Drawer).
 */
export type OverlayLayerKind = "dialog" | "drawer";

// The modal surfaces open around a component, outermost first. Each modal
// Dialog, AlertDialog and Drawer root adds itself for everything under it,
// matching Base UI, which treats any dialog under another dialog's root as
// nested (and draws no backdrop for it). A portal keeps the context.
const OverlayStackContext = createContext<readonly OverlayLayerKind[]>([]);

// The surface a part is inside: its kind, and whether it is modal. The scrim
// reads it to join the open order below.
const OverlaySelfContext = createContext<{ kind: OverlayLayerKind; modal: boolean } | null>(null);

// The modal surfaces open in the document, in the order they opened. Each
// modal surface's scrim adds itself while it is mounted, wherever its React
// tree is, so a surface opened over another from outside that one's tree (a
// confirmation an app's dialog host opens over a dialog) still knows it is
// stacked. Popovers, menus and toasts never join: they draw no scrim.
// raft-ui's modal roots (Dialog, AlertDialog, Drawer, Lightbox) open one
// commit after a mount with `open` true (lib/use-open-after-mount), so ones
// mounted open together still join in tree order. A modal of an app's own that
// joins here and opens at mount joins before them.
type OpenEntry = { kind: OverlayLayerKind };
let openOrder: readonly OpenEntry[] = [];
const openOrderListeners = new Set<() => void>();
const EMPTY: readonly OpenEntry[] = [];

function setOpenOrder(next: readonly OpenEntry[]) {
  openOrder = next;
  for (const listener of openOrderListeners) listener();
}

function subscribeOpenOrder(listener: () => void) {
  openOrderListeners.add(listener);
  return () => openOrderListeners.delete(listener);
}

export type OverlayLayerProviderProps = {
  /**
   * What the surface is. Use `"dialog"` for an app's own modal, whatever it
   * looks like: `"drawer"` is for a Base UI Drawer, which nests under another
   * drawer by itself and only draws its own scrim over a `"dialog"`.
   */
  kind: OverlayLayerKind;
  /** Whether it dims what is under it. A non-modal surface adds nothing. */
  modal: boolean;
  children?: ReactNode;
};

/**
 * Adds a modal surface to the stack for everything under it. raft-ui's own
 * roots use this one: a root also holds its trigger, which is still in the
 * surface it is written in, so it must not start outside that sheet as
 * `OverlayLayerProvider` does.
 */
export function OverlayLayer({ kind, modal, children }: OverlayLayerProviderProps) {
  const stack = useContext(OverlayStackContext);
  const value = useMemo(() => (modal ? [...stack, kind] : stack), [stack, kind, modal]);
  const self = useMemo(() => ({ kind, modal }), [kind, modal]);
  return (
    <OverlayStackContext.Provider value={value}>
      <OverlaySelfContext.Provider value={self}>{children}</OverlaySelfContext.Provider>
    </OverlayStackContext.Provider>
  );
}

/**
 * Tells everything under it that a modal surface is open, so a raft-ui
 * Dialog, AlertDialog or Drawer opened from inside draws the lighter nested
 * scrim (design/foundations/elevation.md#stacked-overlays). raft-ui's own
 * roots add one by themselves; an app's own modal (its own backdrop, Esc and
 * focus) wraps its scrim and its content in one to join the stack, and reads
 * `useParentOverlayKind` inside it to pick its own scrim. Modal overlays only:
 * a non-modal one passes `modal={false}`, adds nothing, and must not call
 * `useParentOverlayKind` (it would read the layer below as its own).
 *
 * It is a surface of its own, modal or not, so what is inside starts outside
 * any sheet around it: a popup opened in it isn't held inside a sheet it was
 * opened from (dialog.md, "Popups in a sheet"). A sheet of the app's own puts
 * its `SheetPopupBoundary` inside this provider.
 */
export function OverlayLayerProvider({ kind, modal, children }: OverlayLayerProviderProps) {
  return (
    <OverlayLayer kind={kind} modal={modal}>
      <PopupSheetReset>{children}</PopupSheetReset>
    </OverlayLayer>
  );
}

/**
 * The modal surface this overlay's own surface was opened from, or null when
 * it is the first. Call it inside the surface's own `OverlayLayerProvider`
 * (for raft-ui's overlays, inside their root): the last entry is the surface
 * itself and the one before it is its parent. Not null means the surface is
 * stacked over another and draws `layer-backdrop-nested` instead of
 * `layer-backdrop`. Modal overlays only: under `modal={false}` nothing is
 * added, so the last entry is the parent and this returns the wrong layer. It reads React context, so it sees the surfaces whose
 * tree this one is rendered in, portals included; one opened from outside
 * that tree is not stacked on it here.
 */
export function useParentOverlayKind(): OverlayLayerKind | null {
  const stack = useContext(OverlayStackContext);
  return stack.length >= 2 ? stack[stack.length - 2] : null;
}

/**
 * The modal surface a scrim's own surface is stacked on, or null when nothing
 * modal is open under it: the one its React tree was opened from, else the
 * one opened just before it in the document. For the scrim parts of raft-ui's
 * overlays (Dialog, AlertDialog, Drawer, Lightbox), which call it while
 * mounted, i.e. while their surface is open. A modal surface's scrim joins the
 * open order and leaves it when it unmounts, so when the surface under it
 * closes first, the one above goes back to the plain scrim
 * (design/foundations/elevation.md#stacked-overlays). Server rendering and a
 * test without a document see no open order.
 */
export function useStackedOnKind(): OverlayLayerKind | null {
  const fromTree = useParentOverlayKind();
  const self = useContext(OverlaySelfContext);
  const [entry] = useState<OpenEntry | null>(() => (self?.modal ? { kind: self.kind } : null));
  useLayoutEffect(() => {
    if (!entry) return;
    setOpenOrder([...openOrder, entry]);
    return () => setOpenOrder(openOrder.filter((e) => e !== entry));
  }, [entry]);
  const order = useSyncExternalStore(
    subscribeOpenOrder,
    () => openOrder,
    () => EMPTY,
  );
  if (fromTree) return fromTree;
  const index = entry ? order.indexOf(entry) : -1;
  return index > 0 ? order[index - 1].kind : null;
}

/**
 * Wraps a dialog or drawer root's children in its layer. Base UI lets those
 * children be a render function (`({ payload }) => …`), so keep that shape.
 */
export function withOverlayLayer<Args extends unknown[]>(
  kind: OverlayLayerKind,
  modal: boolean,
  children: ReactNode | ((...args: Args) => ReactNode),
): ReactNode | ((...args: Args) => ReactNode) {
  if (typeof children === "function") {
    return (...args: Args) => (
      <OverlayLayer kind={kind} modal={modal}>
        {children(...args)}
      </OverlayLayer>
    );
  }
  return (
    <OverlayLayer kind={kind} modal={modal}>
      {children}
    </OverlayLayer>
  );
}
