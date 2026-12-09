import { afterEach, describe, expect, test } from "vite-plus/test";
import { cleanup, render, waitFor } from "@testing-library/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu/dropdown-menu";
import { useVideoControlsMenuFocus } from "./use-video-controls-menu-focus";
import { VideoControls, VideoControlsButton, VideoControlsRow } from "./video-controls";

// Real Chromium clicks (video-controls.md#behavior): a menu opened from the bar
// with the mouse gives focus back to the composer however it closes. Closing it
// with a second click on its own button left focus on the button, so Space then
// opened the menu again instead of playing (Windows desktop, #363).

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

function BarMenu({ label }: { label: string }) {
  const focus = useVideoControlsMenuFocus();
  return (
    <>
      <textarea aria-label="Comment" data-testid="composer" />
      <VideoControls aria-label="Video controls">
        <VideoControlsRow>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              {...focus.triggerProps}
              data-testid="trigger"
              render={<VideoControlsButton size="text" />}
            >
              {label}
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" finalFocus={focus.finalFocus}>
              <DropdownMenuItem>Copy time</DropdownMenuItem>
              <DropdownMenuItem>Copy link</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </VideoControlsRow>
      </VideoControls>
    </>
  );
}

const frames = async (count = 3) => {
  for (let i = 0; i < count; i += 1) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
};

// The speed menu and the time's menu are the same shape: a bar button that
// opens a DropdownMenu with this hook.
describe.each(["1×", "0:42.567"])("the %s menu", (label) => {
  it("gives focus back to the composer when its button is clicked again", async () => {
    const { page, userEvent } = await import("vite-plus/test/browser/context");
    render(<BarMenu label={label} />);
    const composer = document.querySelector<HTMLTextAreaElement>("[data-testid='composer']")!;
    const trigger = page.getByTestId("trigger");

    await userEvent.click(page.getByTestId("composer"));
    expect(document.activeElement).toBe(composer);

    await trigger.click();
    await waitFor(() => expect(document.querySelector("[role='menu']")).not.toBeNull());

    await trigger.click();
    await waitFor(() => expect(document.querySelector("[role='menu']")).toBeNull());
    await frames();

    expect(document.activeElement).toBe(composer);
  });

  it("gives focus back to the composer when the menu closes with Escape", async () => {
    const { page, userEvent } = await import("vite-plus/test/browser/context");
    render(<BarMenu label={label} />);
    const composer = document.querySelector<HTMLTextAreaElement>("[data-testid='composer']")!;

    await userEvent.click(page.getByTestId("composer"));
    await page.getByTestId("trigger").click();
    await waitFor(() => expect(document.querySelector("[role='menu']")).not.toBeNull());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(document.querySelector("[role='menu']")).toBeNull());
    await frames();

    expect(document.activeElement).toBe(composer);
  });

  it("returns focus to its button when opened from the keyboard", async () => {
    const { userEvent } = await import("vite-plus/test/browser/context");
    render(<BarMenu label={label} />);
    const trigger = document.querySelector<HTMLElement>("[data-testid='trigger']")!;

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(document.querySelector("[role='menu']")).not.toBeNull());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(document.querySelector("[role='menu']")).toBeNull());
    await frames();

    expect(document.activeElement).toBe(trigger);
  });
});
