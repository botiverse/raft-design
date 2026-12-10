/**
 * @vitest-environment jsdom
 *
 * `compact`, an action on a dense status line (Button › Status-line
 * actions): 22px with the chip's radius, 20px at `radius-sticker` with a
 * mouse on a desktop, a `text-caption` label and a 14px icon, and a hit area
 * that reaches 44px on a touch screen. It is its own size, not `xs`: `xs` is
 * a deprecated alias of `md` and must stay 32px.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { Button } from "./button";

afterEach(cleanup);

function classesOf(props: Parameters<typeof Button>[0]) {
  render(<Button {...props}>Retry</Button>);
  return screen.getByRole("button", { name: "Retry" }).className.split(/\s+/);
}

type Resolved = Record<string, Record<string, { $value: Record<string, number> }>>;
const resolved = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../tokens.resolved.json"), "utf8"),
) as Resolved;

describe("Button compact", () => {
  test("is the compact control height at the chip's radius, the sticker's with a mouse on a desktop", () => {
    const names = classesOf({ variant: "outline", size: "compact" });
    expect(names).toEqual(
      expect.arrayContaining([
        "h-control-compact",
        "rounded-chip",
        "md:pointer-fine:rounded-sticker",
        "px-2",
        "text-caption",
        "[&_svg:not([class*='size-'])]:size-3.5",
      ]),
    );
    // None of `md`'s own drawing is left for tailwind-merge to fight over.
    for (const name of ["h-control-small", "rounded-control", "px-3", "text-control"]) {
      expect(names).not.toContain(name);
    }
    expect(names).not.toContain("[&_svg:not([class*='size-'])]:size-4");
    // The height switches once, in the token layer: no breakpoint of its own.
    expect(names.filter((name) => /pointer-[a-z]+:h-/.test(name))).toEqual([]);
  });

  test("the compact control height is the status chip's, 22px and 20px on a desktop", () => {
    expect(resolved.control["height-compact"].$value).toEqual({
      touch: 22,
      fine: 22,
      desktop: 20,
      wideTouch: 22,
    });
  });

  test("its hit area reaches 44px on a touch screen and the control hit inset with a mouse", () => {
    const names = classesOf({ variant: "default", size: "compact" });
    expect(names).toContain("after:absolute");
    expect(names).toContain("after:-inset-y-[calc(11px+1.5px)]");
    expect(names).toContain(
      "md:pointer-fine:after:-inset-y-[calc(var(--control-hit-inset)+1.5px)]",
    );
    expect(names).not.toContain("after:-inset-y-[calc(--spacing(1.5)+1.5px)]");
    // An absolute ::after is placed from the padding box: the 1.5px border twice.
    const height = resolved.control["height-compact"].$value;
    expect(height.touch - 3 + 2 * (11 + 1.5)).toBe(44);
    const desktopInset = resolved.control["hit-inset"].$value.desktop;
    expect(height.desktop - 3 + 2 * (desktopInset + 1.5)).toBe(30);
  });

  test("keeps the variant's look", () => {
    expect(classesOf({ variant: "outline", size: "compact" })).toContain("border-line-strong");
    cleanup();
    expect(classesOf({ variant: "default", size: "compact", disabled: true })).toContain(
      "disabled:bg-fill-muted",
    );
  });

  test("shows the spinner while loading and keeps its focus", () => {
    render(
      <Button variant="outline" size="compact" loading loadingLabel="Checking">
        Recheck
      </Button>,
    );
    const button = screen.getByRole("button", { name: /Recheck/ });
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(button.getAttribute("data-loading")).toBe("true");
    expect(screen.getByLabelText("Checking")).toBeTruthy();
  });

  test("leaves the deprecated `xs` as `md`", () => {
    const names = classesOf({ variant: "outline", size: "xs" });
    expect(names).toContain("h-control-small");
    expect(names).not.toContain("h-control-compact");
  });
});
