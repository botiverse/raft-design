/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ComposerAnchor, ComposerAnchorRemove } from "../composer/composer-anchor";
import { VideoControls, VideoControlsButton, VideoControlsRow } from "./video-controls";

afterEach(cleanup);

describe("VideoControls", () => {
  it("is a named group, docked unless placed over the picture", () => {
    render(
      <>
        <VideoControls aria-label="Video controls" />
        <VideoControls aria-label="Inline controls" placement="overlay" />
      </>,
    );
    expect(screen.getByRole("group", { name: "Video controls" }).dataset.placement).toBe("docked");
    expect(screen.getByRole("group", { name: "Inline controls" }).dataset.placement).toBe(
      "overlay",
    );
  });

  it("presses a button without taking focus from the composer", () => {
    const onClick = vi.fn();
    render(
      <>
        <textarea aria-label="Comment" />
        <VideoControls aria-label="Video controls">
          <VideoControlsRow>
            <VideoControlsButton aria-label="Pause" onClick={onClick} />
          </VideoControlsRow>
        </VideoControls>
      </>,
    );
    const button = screen.getByRole("button", { name: "Pause" });
    expect(fireEvent.mouseDown(button)).toBe(false);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("ComposerAnchor", () => {
  it("removes without taking the caret from the input", () => {
    const onClick = vi.fn();
    render(
      <ComposerAnchor>
        at 0:42.567
        <ComposerAnchorRemove aria-label="Comment without a time" onClick={onClick} />
      </ComposerAnchor>,
    );
    const remove = screen.getByRole("button", { name: "Comment without a time" });
    expect(fireEvent.mouseDown(remove)).toBe(false);
    fireEvent.click(remove);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
