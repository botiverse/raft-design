import { createContext, useContext, useState } from "react";
import type { ReactNode, Ref } from "react";
import { ownerWindow } from "./owner-window";
import { useMergedRef } from "./use-merged-ref";

// `undefined`: no provider, the overlays keep their own default (the body).
const PortalContainerContext = createContext<HTMLElement | null | undefined>(undefined);

// The portal node of the raft-ui overlay this is inside, when that overlay is
// one Base UI nests other portals into (a Base UI `FloatingPortal`: Popover,
// Menu, ContextMenu, Select, Combobox, Dialog, AlertDialog, Drawer, Lightbox,
// NotificationCenter); `undefined` outside every such overlay. An overlay
// opened there passes no container, so Base UI puts it in that overlay's
// portal, as it does with no provider: that portal is already in the
// provider's container, and the nesting keeps the inner one inside the outer
// one (isInsideOverlay, z-order, a press in it is a press inside).
//
// Base UI already carries this node in React context (`PortalContext`'s
// `portalNode`, read by `useFloatingPortalNode` as the parent portal node),
// but neither the context nor a hook reading it is public (`floating-ui-react`
// is not in @base-ui/react's exports, 1.9.0). So raft-ui keeps its own: every
// nesting `…Portal` part passes through usePortalContainerProps (or
// useNestingPortal), which reads the node through the portal's `ref` (Base UI
// forwards it to the portal element) and provides it here. A Tooltip,
// PreviewCard or Toast portal (`FloatingPortalLite`) provides no PortalContext,
// so it provides none here either: the outer value passes through, as in
// Base UI.
const NestedPortalContext = createContext<HTMLElement | null | undefined>(undefined);

export type PortalContainerProviderProps = {
  /**
   * Where every raft-ui overlay under it renders by default: an element of
   * the document they belong in, such as the `body` of a window opened with
   * `window.open`. `null` while that element doesn't exist yet: an overlay
   * opened then waits for it and renders nothing, instead of opening in the
   * wrong document.
   */
  container: HTMLElement | null;
  children?: ReactNode;
};

/**
 * Sets where the raft-ui overlays under it render (popover.md, "Rendering in
 * another window"): Popover, DropdownMenu, ContextMenu, Tooltip, PreviewCard,
 * Select, Combobox, ComboboxSelect, NotificationCenter, Dialog, AlertDialog,
 * Drawer, Lightbox, a ToastProvider's viewport, DragLift and DragRefusalHint.
 * Each still takes a `container` (or `portalProps.container`,
 * `portalContainer`) of its own first; an overlay opened inside another
 * Base UI overlay goes inside that one's portal, as without a provider.
 *
 * For a part of the app rendered into another document (an Electron
 * auxiliary window opened with `window.open("about:blank")` and filled with
 * `createPortal` from the main window's tree): Base UI portals to the global
 * `document.body`, which is the main window's, and the context that would
 * redirect it is private to Base UI. Wrap the subtree you portal into the
 * other document, inside the `createPortal`, and pass an element of that
 * document. It renders no element.
 */
export function PortalContainerProvider({ container, children }: PortalContainerProviderProps) {
  return (
    <PortalContainerContext.Provider value={container}>
      <NestedPortalContext.Provider value={undefined}>{children}</NestedPortalContext.Provider>
    </PortalContainerContext.Provider>
  );
}

/**
 * The container the nearest `PortalContainerProvider` sets: an element,
 * `null` while it doesn't exist yet, and `undefined` with no provider. For a
 * portal of the app's own (`createPortal(node, usePortalContainer() ??
 * document.body)`) that must follow the same rule as raft-ui's overlays.
 */
export function usePortalContainer(): HTMLElement | null | undefined {
  return useContext(PortalContainerContext);
}

/**
 * The window the nearest provider's container is in, or `undefined` with no
 * provider (or no container yet): for the parts of an overlay that read the
 * window rather than an element, such as a media query.
 */
export function usePortalWindow(): (Window & typeof globalThis) | undefined {
  const container = useContext(PortalContainerContext);
  return container ? ownerWindow(container) : undefined;
}

/**
 * The container to give a Base UI portal: the caller's own when it passes one
 * (`null` included, Base UI's "wait"), else nothing inside another raft-ui
 * overlay's portal (Base UI nests it there), else the provider's, else
 * nothing (Base UI's default, the body).
 */
export function useResolvedPortalContainer<Container>(
  container: Container | undefined,
): Container | HTMLElement | null | undefined {
  const provided = useContext(PortalContainerContext);
  const nested = useContext(NestedPortalContext);
  if (container !== undefined) return container;
  if (nested !== undefined) return undefined;
  return provided;
}

/**
 * Where an overlay opened here would render, decided from React context as
 * Base UI decides it for a `FloatingPortal` with no `container`: inside a
 * raft-ui overlay that nests other portals (every one but Tooltip,
 * PreviewCard and Toast), that overlay's portal node; else the nearest
 * `PortalContainerProvider`'s container (`null` while it doesn't exist yet);
 * else `document.body` (`null` with no document, as on the server).
 *
 * For a layer of the app's own that must stack with raft-ui's overlays, such
 * as an invisible click-outside backdrop: `createPortal(layer,
 * useOverlayPortalNode())` puts it in the same parent as a raft-ui popup
 * opened at the same place, so DOM order stacks the two as Base UI stacks its
 * own (popover.md, "A layer of your own"). It follows the React tree, not the DOM: a
 * `createPortal` out of a dialog's element is still inside the dialog, and a
 * Tooltip's portal is not a parent. A Base UI portal rendered without raft-ui
 * (`@base-ui/react` used directly) is not seen.
 */
export function useOverlayPortalNode(): HTMLElement | null {
  const nested = useContext(NestedPortalContext);
  const provided = useContext(PortalContainerContext);
  if (nested !== undefined) return nested;
  if (provided !== undefined) return provided;
  return typeof document === "undefined" ? null : document.body;
}

/**
 * Marks its children as inside a raft-ui overlay's Base UI `FloatingPortal`
 * whose portal element is `node` (useNestingPortal's), for a part that
 * renders `<Base….Portal>` with JSX children of its own rather than through
 * usePortalContainerProps' `children`.
 */
export function InsideNestingPortal({
  node,
  children,
}: {
  node: HTMLElement | null;
  children?: ReactNode;
}) {
  return <NestedPortalContext.Provider value={node}>{children}</NestedPortalContext.Provider>;
}

/**
 * The portal element of a Base UI `FloatingPortal`, for InsideNestingPortal:
 * `[node, setElement]`, where `setElement` goes on the `<Base….Portal>` as its
 * `ref` (merged with the caller's own), which Base UI forwards to the element
 * it portals the children into. Base UI sets its own state from that ref and
 * this sets `node` in the same commit, so the children, rendered only once
 * Base UI has the element, never see `node` as `null`.
 */
export function useNestingPortal(
  callerRef?: Ref<HTMLDivElement>,
): [node: HTMLElement | null, setElement: (element: HTMLDivElement | null) => void] {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [setElement] = useMergedRef<HTMLDivElement>(callerRef, setNode);
  return [node, setElement];
}

type PortalProps = { container?: unknown; children?: ReactNode; ref?: Ref<HTMLDivElement> };

/**
 * A raft-ui `…Portal` part's props with the container resolved
 * (useResolvedPortalContainer). `nests`: the part is a Base UI
 * `FloatingPortal`, which other portals nest into (every overlay but Tooltip,
 * PreviewCard and Toast, whose `FloatingPortalLite` doesn't), so its children
 * are marked as inside it, with its portal element (useNestingPortal, the
 * caller's `ref` still set). Without a provider the container stays as the
 * caller passed it and nothing is rendered differently.
 */
export function usePortalContainerProps<Props extends PortalProps>(
  props: Props,
  nests: boolean,
): Props {
  const container = useResolvedPortalContainer(props.container) as Props["container"];
  const [nestingNode, setNestingElement] = useNestingPortal(props.ref);
  const withContainer = container === props.container ? props : { ...props, container };
  if (!nests) return withContainer;
  return {
    ...withContainer,
    ref: setNestingElement,
    children: <InsideNestingPortal node={nestingNode}>{props.children}</InsideNestingPortal>,
  };
}
