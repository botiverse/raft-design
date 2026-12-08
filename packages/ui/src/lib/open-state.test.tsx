/**
 * @vitest-environment jsdom
 *
 * A trigger's open state (design/foundations/states.md#open) is drawn by two
 * custom variants that read the trigger's own ARIA: `open-popover` on
 * aria-haspopup="dialog" + aria-expanded="true", `open-menu` on
 * aria-haspopup="menu" + aria-expanded="true". This pins both ends of that
 * contract: Base UI's triggers set exactly those attributes from the popup's
 * real state, the variants select exactly them, and Button and PanelAction
 * carry the looks, so a trigger gets its open state with no prop of its own.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { Button } from "../components/button/button";
import { PanelAction } from "../components/panel/panel-action";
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

describe("the open variants", () => {
  test("select the trigger's own aria-haspopup and aria-expanded", () => {
    expect(styles).toContain(
      '@custom-variant open-popover (&[aria-haspopup="dialog"][aria-expanded="true"]);',
    );
    expect(styles).toContain(
      '@custom-variant open-menu (&[aria-haspopup="menu"][aria-expanded="true"]);',
    );
  });
});

describe("a popover's trigger", () => {
  test("is marked open by Base UI only while the popover is open", () => {
    const { rerender } = render(
      <Popover open={false}>
        <PopoverTrigger render={<Button variant="ghost" />}>Followers</PopoverTrigger>
        <PopoverContent>List</PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Followers" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    rerender(
      <Popover open>
        <PopoverTrigger render={<Button variant="ghost" />}>Followers</PopoverTrigger>
        <PopoverContent>List</PopoverContent>
      </Popover>,
    );
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  test.each(["ghost", "outline", "default"] as const)(
    "a %s Button carries the yellow sticker for open-popover",
    (variant) => {
      render(<Button variant={variant}>Followers</Button>);
      expect(classes(screen.getByRole("button"))).toEqual(
        expect.arrayContaining([
          "open-popover:bg-selected",
          "open-popover:border-sticker-ink",
          "open-popover:text-sticker-ink",
          "open-popover:ring-sticker-edge",
          "aria-pressed:bg-selected",
        ]),
      );
    },
  );

  test("an on-frame Button carries the frame's selection for open-popover", () => {
    render(<Button variant="on-frame">Server</Button>);
    expect(classes(screen.getByRole("button"))).toEqual(
      expect.arrayContaining([
        "open-popover:bg-layer-frame-active",
        "open-popover:border-line-frame-active",
        "open-menu:bg-fill-frame-medium",
      ]),
    );
  });

  test("a PanelAction carries the yellow sticker for open-popover", () => {
    render(<PanelAction aria-label="Share" />);
    expect(classes(screen.getByRole("button"))).toEqual(
      expect.arrayContaining(["open-popover:bg-selected", "open-menu:bg-fill-medium"]),
    );
  });
});

describe("a menu's trigger", () => {
  test("is marked open by Base UI while the menu is open", () => {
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

  test("a color sticker holds its press tier for either popup", () => {
    render(<Button variant="primary">Create</Button>);
    expect(classes(screen.getByRole("button"))).toEqual(
      expect.arrayContaining([
        "open-popover:overlay-sticker-medium",
        "open-menu:overlay-sticker-medium",
      ]),
    );
  });
});
