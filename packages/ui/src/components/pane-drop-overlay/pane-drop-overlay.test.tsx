/**
 * @vitest-environment jsdom
 */
/* oxlint-disable react-perf/jsx-no-new-function-as-prop, react-perf/jsx-no-new-array-as-prop, react-perf/jsx-no-new-object-as-prop --
   each scene renders once, written inline as a caller would. */
import { afterEach, describe, expect, test } from "vite-plus/test";
import { cleanup, render } from "@testing-library/react";
import { PaneDropOverlay, paneDropArea, paneDropZone } from "./pane-drop-overlay";

afterEach(cleanup);

const RECT = { left: 100, top: 50, width: 400, height: 200 };

describe("paneDropZone", () => {
  test("is the nearest edge within 25% of the pane, else the middle", () => {
    expect(paneDropZone(RECT, 120, 150)).toBe("left");
    expect(paneDropZone(RECT, 480, 150)).toBe("right");
    expect(paneDropZone(RECT, 300, 60)).toBe("top");
    expect(paneDropZone(RECT, 300, 240)).toBe("bottom");
    expect(paneDropZone(RECT, 300, 150)).toBe("center");
    // Just inside the 25% line, and just past it.
    expect(paneDropZone(RECT, 199, 150)).toBe("left");
    expect(paneDropZone(RECT, 201, 150)).toBe("center");
  });

  test("takes the tab bar as part of the pane: its top quarter is the top edge", () => {
    expect(paneDropZone(RECT, 300, 51)).toBe("top");
  });
});

describe("paneDropArea", () => {
  test("is the half of the pane at an edge, the whole pane in the middle", () => {
    expect(paneDropArea(RECT, "left")).toEqual({ left: 100, top: 50, width: 200, height: 200 });
    expect(paneDropArea(RECT, "right")).toEqual({ left: 300, top: 50, width: 200, height: 200 });
    expect(paneDropArea(RECT, "top")).toEqual({ left: 100, top: 50, width: 400, height: 100 });
    expect(paneDropArea(RECT, "bottom")).toEqual({ left: 100, top: 150, width: 400, height: 100 });
    expect(paneDropArea(RECT, "center")).toEqual(RECT);
  });
});

describe("PaneDropOverlay", () => {
  const overlay = () => document.querySelector<HTMLElement>("[data-slot=pane-drop-overlay]")!;

  test("shades the zone's area with the drop place and says its words, hidden from assistive technology", () => {
    render(<PaneDropOverlay rect={RECT} zone="right" portal={false} />);
    expect(overlay().getAttribute("aria-hidden")).toBe("true");
    expect(overlay().dataset.zone).toBe("right");
    expect(overlay().style.left).toBe("300px");
    expect(overlay().style.width).toBe("200px");
    expect(overlay().querySelector("[data-slot=drop-placeholder]")).not.toBeNull();
    expect(overlay().textContent).toBe("Split right");
  });

  test("says the caller's words in place of the zone's, and takes translations", () => {
    render(
      <PaneDropOverlay
        rect={RECT}
        zone="right"
        label="Split right of the conversation"
        portal={false}
      />,
    );
    expect(overlay().textContent).toBe("Split right of the conversation");
    cleanup();
    render(
      <PaneDropOverlay
        rect={RECT}
        zone="center"
        messages={{ center: "放进这一格" }}
        portal={false}
      />,
    );
    expect(overlay().textContent).toBe("放进这一格");
  });

  test("renders in document.body by default, fixed above the page", () => {
    const { container } = render(<PaneDropOverlay rect={RECT} zone="top" />);
    expect(container.querySelector("[data-slot=pane-drop-overlay]")).toBeNull();
    expect(overlay().parentElement).toBe(document.body);
    expect(overlay().className).toContain("fixed");
  });
});
