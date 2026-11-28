import { readFileSync } from "node:fs";
import { describe, expect, test } from "vite-plus/test";
import { appRail } from "../components/app-rail/app-rail.recipe";
import { badge } from "../components/badge/badge";
import { buttonVariants } from "../components/button/button";
import { messageReference } from "../components/message-item/message-reference.recipe";
import { messageReplies } from "../components/message-replies/message-replies.recipe";
import { sidebarItemRecipe } from "../components/sidebar/sidebar-item.recipe";

// design/foundations/shape.md#stroke-widths: a sticker's ink edge follows its
// size. A labeled sticker under 24px tall takes 1px, and in dark mode a 1px
// die-cut edge outside it; larger stickers and unlabeled ones keep 1.5px.
const classes = (value: string) => value.split(/\s+/);

describe("a labeled sticker under 24px tall has a 1px ink edge", () => {
  const smallLabeled: Record<string, string> = {
    "Badge, solid": badge({ appearance: "solid", variant: "accent" }).root(),
    SidebarItemCount: sidebarItemRecipe().sidebarItemCount(),
    SidebarItemIndicator: sidebarItemRecipe().sidebarItemIndicator(),
    AppRailItemBadge: appRail().itemBadge(),
  };
  for (const [name, value] of Object.entries(smallLabeled)) {
    test(name, () => {
      expect(classes(value), name).toEqual(
        expect.arrayContaining([
          "inset-ring",
          "inset-ring-sticker-ink",
          "ring",
          "ring-sticker-edge",
        ]),
      );
      expect(value, name).not.toMatch(/1\.5px/);
    });
  }

  test("the reply summary's new count", () => {
    const value = messageReplies().summary();
    expect(classes(value)).toEqual(
      expect.arrayContaining([
        "[&_strong]:inset-ring",
        "[&_strong]:inset-ring-sticker-ink",
        "[&_strong]:ring",
        "[&_strong]:ring-sticker-edge",
      ]),
    );
    expect(value).not.toMatch(/1\.5px/);
  });

  test("a mention of you: its ink edge inside only", () => {
    const value = messageReference({ variant: "primary" }).root();
    expect(classes(value)).toEqual(
      expect.arrayContaining(["inset-ring", "inset-ring-sticker-ink"]),
    );
    expect(value).not.toMatch(/1\.5px|ring-sticker-edge/);
  });

  test("a step's number", () => {
    const css = readFileSync(new URL("../components/steps/steps.css", import.meta.url), "utf8");
    expect(css).toContain("--r-steps-indicator-border-width: 1px;");
    expect(css).not.toMatch(/--r-steps-indicator-border-width: 1\.5px/);
  });
});

test("a button keeps its 1.5px edge", () => {
  expect(classes(buttonVariants({ variant: "primary" }).root())).toContain("border-[1.5px]");
});
