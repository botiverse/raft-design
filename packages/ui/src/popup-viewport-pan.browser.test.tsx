import "./components/select/select.test.css";
/**
 * Popups while the iOS keyboard pans the page (design/foundations/elevation.md#popups).
 * Chromium doesn't pan the visual viewport, so iOS Safari is stood in for: the
 * visual viewport is shorter and panned down the page, and
 * getBoundingClientRect() is measured from its top, while a fixed box is still
 * laid out from the layout viewport's. Not a check on a real iPhone.
 *
 * Run: `cd packages/ui && pnpm exec vp test --run --browser.enabled --browser.headless src/popup-viewport-pan.browser.test.tsx`
 */
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { ThemeProvider } from "./lib/theme/theme-provider";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "./components/combobox";
import { ComboboxSelect } from "./components/combobox-select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/dropdown-menu";
import {
  NotificationCenter,
  NotificationCenterPopup,
  NotificationCenterTrigger,
} from "./components/notification-center";
import { Popover, PopoverContent, PopoverTrigger } from "./components/popover";
import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from "./components/preview-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./components/tooltip";

const it = test.skipIf(typeof window === "undefined");

const PAN = 160;
const VISIBLE = 240;
let pan = 0;
let viewport: EventTarget & {
  offsetTop: number;
  offsetLeft: number;
  width: number;
  height: number;
};

beforeEach(() => {
  if (typeof window === "undefined") return;
  pan = 0;
  viewport = Object.assign(new EventTarget(), {
    offsetTop: 0,
    offsetLeft: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  });
  vi.stubGlobal("visualViewport", viewport);
  const supports = CSS.supports.bind(CSS);
  vi.spyOn(CSS, "supports").mockImplementation(
    ((property: string, value?: string) =>
      property === "-webkit-backdrop-filter" ||
      (value === undefined
        ? supports(property)
        : supports(property, value))) as typeof CSS.supports,
  );
  // oxlint-disable-next-line typescript/unbound-method -- called with the element below
  const measure = Element.prototype.getBoundingClientRect;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const box = measure.call(this);
    return new DOMRect(box.x, box.y - pan, box.width, box.height);
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function moveViewport(up: boolean) {
  pan = up ? PAN : 0;
  viewport.offsetTop = pan;
  viewport.height = up ? VISIBLE : window.innerHeight;
}

function setKeyboard(up: boolean) {
  moveViewport(up);
  viewport.dispatchEvent(new Event("resize"));
  viewport.dispatchEvent(new Event("scroll"));
}

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 300)));

// The app's shell: fixed to the visible area, clipping, a bar at its bottom
// that can be scrolled out of it.
function Shell({ up, children }: { up: boolean; children: ReactNode }) {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <div
          data-testid="shell"
          style={{
            position: "fixed",
            left: 0,
            width: 320,
            top: up ? PAN : 0,
            height: up ? VISIBLE : "100%",
            overflow: "hidden auto",
          }}
        >
          <div style={{ height: "calc(100% - 60px)" }} />
          <div style={{ height: 60, padding: 8 }}>{children}</div>
          <div style={{ height: 1000 }} />
        </div>
      </TooltipProvider>
    </ThemeProvider>
  );
}

/** Scrolls the bar out of the shell, over its top edge. */
function scrollAnchorOut() {
  const shell = document.querySelector<HTMLElement>('[data-testid="shell"]')!;
  shell.scrollTop = shell.clientHeight + 100;
}

type OnOpenChange = (open: boolean) => void;
type Subject = {
  slot: string;
  closes: boolean;
  element: (onOpenChange: OnOpenChange) => ReactElement;
};

const button = <button type="button">Open</button>;
const NAMES = ["Alpha"];
const OPTIONS = [{ value: "a", label: "Alpha" }];

const SUBJECTS: Record<string, Subject> = {
  Popover: {
    slot: "popover-content",
    closes: true,
    element: (onOpenChange) => (
      <Popover defaultOpen onOpenChange={onOpenChange}>
        <PopoverTrigger render={button} />
        <PopoverContent side="top">Release to send</PopoverContent>
      </Popover>
    ),
  },
  DropdownMenu: {
    slot: "dropdown-menu-content",
    closes: true,
    element: (onOpenChange) => (
      <DropdownMenu defaultOpen modal={false} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger render={button} />
        <DropdownMenuContent side="top">
          <DropdownMenuItem>Copy</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  Select: {
    slot: "select-content",
    closes: true,
    element: (onOpenChange) => (
      <Select defaultOpen modal={false} defaultValue="a" onOpenChange={onOpenChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent side="top">
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>
    ),
  },
  Combobox: {
    slot: "combobox-content",
    closes: true,
    element: (onOpenChange) => (
      <Combobox defaultOpen items={NAMES} onOpenChange={onOpenChange}>
        <ComboboxInput />
        <ComboboxContent side="top">
          <ComboboxList>
            <ComboboxItem value="Alpha">Alpha</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    ),
  },
  ComboboxSelect: {
    slot: "combobox-select-popup",
    closes: true,
    element: (onOpenChange) => (
      <ComboboxSelect
        defaultOpen
        options={OPTIONS}
        defaultValue="a"
        placeholder="Pick"
        onOpenChange={onOpenChange}
      />
    ),
  },
  NotificationCenter: {
    slot: "notification-center-popup",
    closes: true,
    element: (onOpenChange) => (
      <NotificationCenter defaultOpen onOpenChange={onOpenChange}>
        <NotificationCenterTrigger render={button} />
        <NotificationCenterPopup>Nothing new</NotificationCenterPopup>
      </NotificationCenter>
    ),
  },
  Tooltip: {
    slot: "tooltip-content",
    closes: false,
    element: (onOpenChange) => (
      <Tooltip defaultOpen onOpenChange={onOpenChange}>
        <TooltipTrigger render={button} />
        <TooltipContent>Dictate</TooltipContent>
      </Tooltip>
    ),
  },
  PreviewCard: {
    slot: "preview-card-content",
    closes: false,
    element: (onOpenChange) => (
      <PreviewCard defaultOpen onOpenChange={onOpenChange}>
        <PreviewCardTrigger render={button} />
        <PreviewCardContent side="top">Chouju</PreviewCardContent>
      </PreviewCard>
    ),
  },
};

const popupOf = ({ slot }: Subject) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

function expectShown(subject: Subject, onOpenChange: OnOpenChange) {
  expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything());
  const popup = popupOf(subject);
  expect(popup).not.toBeNull();
  expect(getComputedStyle(popup!).visibility).toBe("visible");
}

/** Closed, or for a popup that only hides, hidden and still open. */
function expectAway(subject: Subject, onOpenChange: OnOpenChange) {
  if (subject.closes) {
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    return;
  }
  expect(onOpenChange).not.toHaveBeenCalled();
  expect(getComputedStyle(popupOf(subject)!).visibility).toBe("hidden");
}

for (const [name, subject] of Object.entries(SUBJECTS)) {
  it(`${name} shows when it opens while the keyboard pans the page`, async () => {
    const onOpenChange = vi.fn<OnOpenChange>();
    setKeyboard(true);
    render(<Shell up>{subject.element(onOpenChange)}</Shell>);
    await settle();
    expectShown(subject, onOpenChange);
  });

  it(`${name} stays as the keyboard comes up and goes down`, async () => {
    const onOpenChange = vi.fn<OnOpenChange>();
    const element = subject.element(onOpenChange);
    const { rerender } = render(<Shell up={false}>{element}</Shell>);
    await settle();
    expectShown(subject, onOpenChange);
    for (const up of [true, false]) {
      act(() => setKeyboard(up));
      rerender(<Shell up={up}>{element}</Shell>);
      // Hidden for a moment, or closed, is as wrong as hidden for good.
      for (let frame = 0; frame < 10; frame += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one frame after another
        await act(() => new Promise((resolve) => requestAnimationFrame(resolve)));
        expectShown(subject, onOpenChange);
      }
    }
  });

  it(`${name} ${subject.closes ? "closes" : "hides"} when its anchor scrolls out of view with no pan`, async () => {
    const onOpenChange = vi.fn<OnOpenChange>();
    render(<Shell up={false}>{subject.element(onOpenChange)}</Shell>);
    await settle();
    expectShown(subject, onOpenChange);
    scrollAnchorOut();
    await waitFor(() => expectAway(subject, onOpenChange));
  });

  it(`${name} ${subject.closes ? "closes" : "hides"} when the pan ends if its anchor scrolled out of view meanwhile`, async () => {
    const onOpenChange = vi.fn<OnOpenChange>();
    const element = subject.element(onOpenChange);
    setKeyboard(true);
    const { rerender } = render(<Shell up>{element}</Shell>);
    await settle();
    scrollAnchorOut();
    await settle();
    expectShown(subject, onOpenChange);
    act(() => setKeyboard(false));
    rerender(<Shell up={false}>{element}</Shell>);
    scrollAnchorOut();
    await waitFor(() => expectAway(subject, onOpenChange));
  });
}

it("a menu isn't closed by a placement between the pan and its event", async () => {
  const subject = SUBJECTS.DropdownMenu!;
  const onOpenChange = vi.fn<OnOpenChange>();
  const element = subject.element(onOpenChange);
  const { rerender } = render(<Shell up={false}>{element}</Shell>);
  await settle();
  moveViewport(true);
  rerender(<Shell up>{element}</Shell>);
  await settle();
  act(() => setKeyboard(true));
  await settle();
  expectShown(subject, onOpenChange);
});

it("a menu closes while the page is panned when its trigger leaves the page", async () => {
  const onOpenChange = vi.fn<OnOpenChange>();
  const menu = (trigger: boolean) => (
    <DropdownMenu defaultOpen modal={false} onOpenChange={onOpenChange}>
      {trigger && <DropdownMenuTrigger render={button} />}
      <DropdownMenuContent side="right">
        <DropdownMenuItem>Copy</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  setKeyboard(true);
  const { rerender } = render(<Shell up>{menu(true)}</Shell>);
  await settle();
  expect(onOpenChange).not.toHaveBeenCalled();
  rerender(<Shell up>{menu(false)}</Shell>);
  await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything()));
});
