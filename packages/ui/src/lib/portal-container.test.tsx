/**
 * @vitest-environment jsdom
 */
/**
 * useOverlayPortalNode (popover.md, "A layer of your own"): the element an
 * overlay opened at this place in the tree renders in. Each case checks the
 * hook against where Base UI actually puts a Popover opened at the same
 * place: the Popover's portal element's parent is the node the hook returns.
 */
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { createPortal } from "react-dom";
import { Dialog, DialogContent, DialogTitle } from "../components/dialog/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "../components/popover/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/tooltip/tooltip";
import { PortalContainerProvider, useOverlayPortalNode } from "./portal-container";

if (typeof window.matchMedia !== "function") {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(cleanup);

const found = new Map<string, HTMLElement | null>();
/** Every value the hook returned, render by render. */
const seen = new Map<string, (HTMLElement | null)[]>();

/** Records what the hook returns here under `name`. */
function Probe({ name }: { name: string }) {
  const node = useOverlayPortalNode();
  found.set(name, node);
  seen.set(name, [...(seen.get(name) ?? []), node]);
  return null;
}

/** A Popover opened here, with the hook asked inside it too: Base UI's answer for this place. */
function Nested({ name }: { name: string }) {
  return (
    <>
      <Probe name={name} />
      <Popover open>
        <PopoverTrigger>{`Open ${name}`}</PopoverTrigger>
        <PopoverContent aria-label={name}>
          <Probe name={`${name} popover`} />
        </PopoverContent>
      </Popover>
    </>
  );
}

/** The portal element of the overlay whose content has `label`. */
function portalOf(label: string): HTMLElement {
  const portal = screen.getByLabelText(label).closest<HTMLElement>("[data-raft-ui-overlay]");
  expect(portal).not.toBeNull();
  return portal!;
}

function OpenDialog({ children }: { children?: React.ReactNode }) {
  return (
    <Dialog open modal={false}>
      <DialogContent aria-label="Dialog">
        <DialogTitle>Dialog</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}

afterEach(() => {
  found.clear();
  seen.clear();
});

test("at the top level it is the document's body, where Base UI puts an overlay opened there", () => {
  render(<Nested name="page" />);
  expect(found.get("page")).toBe(document.body);
  expect(portalOf("page").parentElement).toBe(document.body);
});

test("inside an open dialog it is the dialog's portal element, where a popover opened there goes", () => {
  render(
    <OpenDialog>
      <Nested name="in dialog" />
    </OpenDialog>,
  );
  const dialogPortal = portalOf("Dialog");
  expect(dialogPortal.getAttribute("data-slot")).toBe("dialog-portal");
  expect(found.get("in dialog")).toBe(dialogPortal);
  expect(portalOf("in dialog").parentElement).toBe(dialogPortal);
  // Base UI renders the dialog's content once its portal element is set, and so is the node by then.
  expect(seen.get("in dialog")).not.toContain(null);
  expect(new Set(seen.get("in dialog"))).toEqual(new Set([dialogPortal]));
});

test("inside a popover inside a dialog it is the popover's portal element", () => {
  render(
    <OpenDialog>
      <Nested name="in dialog" />
    </OpenDialog>,
  );
  const popoverPortal = portalOf("in dialog");
  expect(popoverPortal.getAttribute("data-slot")).toBe("popover-portal");
  expect(found.get("in dialog popover")).toBe(popoverPortal);
  expect(popoverPortal.parentElement).toBe(portalOf("Dialog"));
});

test("it follows the React tree, not the DOM: a createPortal out of a dialog's element is still in the dialog", () => {
  function OutOfTheDialog() {
    return createPortal(<Nested name="portaled out" />, document.body);
  }
  render(
    <OpenDialog>
      <OutOfTheDialog />
    </OpenDialog>,
  );
  const dialogPortal = portalOf("Dialog");
  expect(found.get("portaled out")).toBe(dialogPortal);
  // Base UI agrees: the popover opened there goes in the dialog's portal.
  expect(portalOf("portaled out").parentElement).toBe(dialogPortal);
});

test("under PortalContainerProvider it is the provider's container, inside a dialog too", () => {
  const container = document.createElement("div");
  document.body.append(container);
  try {
    render(
      <>
        <PortalContainerProvider container={container}>
          <Nested name="provided" />
        </PortalContainerProvider>
        <OpenDialog>
          <PortalContainerProvider container={container}>
            <Nested name="provided in dialog" />
          </PortalContainerProvider>
        </OpenDialog>
      </>,
    );
    expect(found.get("provided")).toBe(container);
    expect(portalOf("provided").parentElement).toBe(container);
    expect(found.get("provided in dialog")).toBe(container);
    expect(portalOf("provided in dialog").parentElement).toBe(container);
    // Inside an overlay under the provider, it is that overlay's portal again.
    expect(found.get("provided popover")).toBe(portalOf("provided"));
  } finally {
    container.remove();
  }
});

test("under a provider whose container doesn't exist yet it is null, as Base UI waits for it", () => {
  render(
    <PortalContainerProvider container={null}>
      <Probe name="waiting" />
    </PortalContainerProvider>,
  );
  expect(found.has("waiting")).toBe(true);
  expect(found.get("waiting")).toBeNull();
});

test("a tooltip's portal is not a parent, as in Base UI: inside one it is the overlay around it", () => {
  render(
    <>
      <Tooltip open>
        <TooltipTrigger>Page tip</TooltipTrigger>
        <TooltipContent aria-label="Page tip content">
          <Nested name="in tooltip" />
        </TooltipContent>
      </Tooltip>
      <OpenDialog>
        <Tooltip open>
          <TooltipTrigger>Dialog tip</TooltipTrigger>
          <TooltipContent aria-label="Dialog tip content">
            <Nested name="in dialog tooltip" />
          </TooltipContent>
        </Tooltip>
      </OpenDialog>
    </>,
  );
  expect(portalOf("Page tip content").getAttribute("data-slot")).toBe("tooltip-portal");
  expect(found.get("in tooltip")).toBe(document.body);
  expect(portalOf("in tooltip").parentElement).toBe(document.body);

  const dialogPortal = portalOf("Dialog");
  expect(found.get("in dialog tooltip")).toBe(dialogPortal);
  expect(portalOf("in dialog tooltip").parentElement).toBe(dialogPortal);
});

const ref = createRef<HTMLDivElement>();
const portalProps = { ref };

test("a ref given to a nesting portal part still reaches its element", () => {
  render(
    <Dialog open modal={false}>
      <DialogContent aria-label="Dialog" portalProps={portalProps}>
        <DialogTitle>Dialog</DialogTitle>
        <Probe name="with ref" />
      </DialogContent>
    </Dialog>,
  );
  expect(ref.current).toBe(portalOf("Dialog"));
  expect(found.get("with ref")).toBe(ref.current);
});
