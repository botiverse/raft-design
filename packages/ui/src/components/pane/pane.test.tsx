/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeAll, describe, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { DropdownMenuItem } from "../dropdown-menu/index";
import { PanelAction } from "../panel/index";
import { PaneBody, PaneRoot, PaneToolRow } from "./pane";

afterEach(cleanup);

beforeAll(() => {
  window.matchMedia ??= ((query: string) =>
    ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }) as unknown as MediaQueryList) as typeof window.matchMedia;
});

describe("Pane", () => {
  test("PaneRoot marks the focused pane", () => {
    render(
      <>
        <PaneRoot focused data-testid="one">
          <PaneBody>One</PaneBody>
        </PaneRoot>
        <PaneRoot data-testid="two">
          <PaneBody>Two</PaneBody>
        </PaneRoot>
      </>,
    );
    expect(screen.getByTestId("one").hasAttribute("data-focused")).toBe(true);
    expect(screen.getByTestId("two").hasAttribute("data-focused")).toBe(false);
    expect(document.querySelectorAll("[data-slot=pane-body]")).toHaveLength(2);
  });

  test("PaneToolRow is a toolbar named by its label, with the object's ⋯ after it", () => {
    render(
      <PaneToolRow label="Document tools" menu={<DropdownMenuItem>Rename</DropdownMenuItem>}>
        <PanelAction aria-label="Comments">C</PanelAction>
      </PaneToolRow>,
    );
    const toolbar = screen.getByRole("toolbar", { name: "Document tools" });
    const more = screen.getByRole("button", { name: "More actions" });
    expect(toolbar.contains(more)).toBe(false);
    expect(more.getAttribute("aria-haspopup")).toBe("menu");
  });

  test("PaneToolRow has no ⋯ without a menu, and names it as told", () => {
    render(
      <PaneToolRow label="Page tools">
        <PanelAction aria-label="Reload">R</PanelAction>
      </PaneToolRow>,
    );
    expect(screen.queryByRole("button", { name: "More actions" })).toBeNull();
    cleanup();
    render(
      <PaneToolRow
        label="Task tools"
        menuLabel="Task actions"
        menu={<DropdownMenuItem>Follow</DropdownMenuItem>}
      >
        <PanelAction aria-label="Status">S</PanelAction>
      </PaneToolRow>,
    );
    expect(screen.getByRole("button", { name: "Task actions" })).not.toBeNull();
  });
});
