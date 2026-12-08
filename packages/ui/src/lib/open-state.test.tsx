/**
 * @vitest-environment jsdom
 *
 * A trigger's open state (design/foundations/states.md#open): while what it
 * opened floats over the page (a popover, a menu, a dialog, a sheet) it holds
 * its press tier. The `open-popup` variant reads the trigger's own ARIA,
 * aria-haspopup (dialog, menu or true) with aria-expanded="true". This pins
 * both ends of that contract: Base UI's triggers set exactly those attributes
 * from the popup's real state, the variant selects exactly them, and Button,
 * PanelAction and AppRailItem carry the look, so a trigger gets its open state
 * with no prop of its own.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { AppRailItem } from "../components/app-rail/app-rail";
import { Button } from "../components/button/button";
import { PanelAction } from "../components/panel/panel-action";
import { PickerTriggerButton } from "../components/picker-trigger-button/picker-trigger-button";
import { Popover, PopoverContent, PopoverTrigger } from "../components/popover/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/dropdown-menu/dropdown-menu";

afterEach(cleanup);

const classes = (element: Element) => element.className.split(/\s+/);
const styles = readFileSync(join(import.meta.dirname, "../styles.css"), "utf8");

test("open-popup selects the trigger's own aria-haspopup and aria-expanded, not a field's listbox", () => {
  expect(styles).toContain(
    '@custom-variant open-popup (&:is([aria-haspopup="dialog"], [aria-haspopup="menu"], [aria-haspopup="true"])[aria-expanded="true"]);',
  );
});

describe("Base UI marks the trigger", () => {
  test("of a popover, only while it is open", () => {
    const tree = (open: boolean) => (
      <Popover open={open}>
        <PopoverTrigger render={<Button variant="ghost" />}>Followers</PopoverTrigger>
        <PopoverContent>List</PopoverContent>
      </Popover>
    );
    const { rerender } = render(tree(false));
    const trigger = screen.getByRole("button", { name: "Followers" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    rerender(tree(true));
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  test("of a menu, while it is open", () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger render={<PanelAction aria-label="More" />} />
        <DropdownMenuContent>
          <DropdownMenuItem>Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const trigger = screen.getByRole("button", { name: "More" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });
});

describe("an open trigger holds its press tier", () => {
  test.each([
    ["ghost", "open-popup:bg-fill-medium"],
    ["outline", "open-popup:overlay-medium"],
    ["default", "open-popup:overlay-medium"],
    ["primary", "open-popup:overlay-sticker-medium"],
    ["on-frame", "open-popup:bg-fill-frame-medium"],
  ] as const)("a %s Button", (variant, tier) => {
    render(<Button variant={variant}>Open</Button>);
    const names = classes(screen.getByRole("button"));
    expect(names).toContain(tier);
    expect(names).not.toContain("open-popup:bg-selected");
  });

  test("a PanelAction", () => {
    render(<PanelAction aria-label="More" />);
    expect(classes(screen.getByRole("button"))).toContain("open-popup:bg-fill-medium");
  });

  test("a filter's PickerTriggerButton, whose list is a listbox", () => {
    render(<PickerTriggerButton>Status</PickerTriggerButton>);
    expect(classes(screen.getByRole("button"))).toContain("aria-expanded:bg-fill-medium");
  });

  test("a rail item that isn't the selected place", () => {
    render(<AppRailItem aria-label="Help" />);
    expect(classes(screen.getByRole("button", { name: "Help" }))).toContain(
      "not-data-[selected=true]:open-popup:bg-fill-frame-medium",
    );
  });
});

test("a pressed toggle (a side panel shown) is the yellow sticker on a Button too", () => {
  render(<Button variant="ghost">Bold</Button>);
  expect(classes(screen.getByRole("button"))).toEqual(
    expect.arrayContaining(["aria-pressed:bg-selected", "aria-pressed:border-sticker-ink"]),
  );
});
