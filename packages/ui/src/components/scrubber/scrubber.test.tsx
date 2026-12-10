/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  Scrubber,
  ScrubberBuffered,
  ScrubberControl,
  ScrubberIndicator,
  ScrubberMarker,
  ScrubberMarkers,
  ScrubberThumb,
} from "./scrubber";

afterEach(cleanup);

function renderScrubber(props: {
  value?: number;
  max?: number;
  onValueChange?: (value: number) => void;
}) {
  return render(
    <Scrubber
      value={props.value ?? 42.567}
      max={props.max ?? 135}
      onValueChange={props.onValueChange}
    >
      <ScrubberMarkers>
        <ScrubberMarker value={27} aria-label="Comment at 0:27.000" />
      </ScrubberMarkers>
      <ScrubberControl>
        <ScrubberBuffered value={67.5} />
        <ScrubberIndicator />
        <ScrubberThumb aria-label="Seek" />
      </ScrubberControl>
    </Scrubber>,
  );
}

describe("Scrubber", () => {
  it("is a slider over the video's length that reads its value as a time", () => {
    renderScrubber({});
    const slider = screen.getByRole("slider", { name: "Seek" });
    expect((slider as HTMLInputElement).max).toBe("135");
    expect(slider.getAttribute("aria-valuetext")).toBe("0:42.567");
  });

  it("places markers and the buffered range by time", () => {
    const { container } = renderScrubber({});
    const marker = screen.getByRole("button", { name: "Comment at 0:27.000" });
    expect(marker.style.left).toBe("20%");
    const buffered = container.querySelector<HTMLElement>("[data-slot=scrubber-buffered]");
    expect(buffered?.style.width).toBe("50%");
  });

  it("moves 5 seconds with an arrow key and 10 with Shift, within the length", () => {
    const onValueChange = vi.fn();
    renderScrubber({ value: 132, onValueChange });
    const slider = screen.getByRole("slider", { name: "Seek" });
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenLastCalledWith(127);
    fireEvent.keyDown(slider, { key: "ArrowLeft", shiftKey: true });
    expect(onValueChange).toHaveBeenLastCalledWith(122);
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(135);
  });

  it("is disabled at 0 until the length is known", () => {
    renderScrubber({ value: 3, max: Number.NaN });
    const slider = screen.getByRole("slider", { name: "Seek" });
    expect(slider.hasAttribute("disabled")).toBe(true);
    expect((slider as HTMLInputElement).value).toBe("0");
  });
});
