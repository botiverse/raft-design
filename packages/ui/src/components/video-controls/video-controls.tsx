import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { createContext, useCallback, useContext } from "react";
import type { MouseEvent } from "react";
import type { SlotElementProps } from "../../lib/data-attributes";
import { Button } from "../button/button";
import type { ButtonProps } from "../button/button";
import { videoControls as videoControlsRecipe } from "./video-controls.recipe";

export type VideoControlsPlacement = "docked" | "overlay";

const VideoControlsPlacementContext = createContext<VideoControlsPlacement>("docked");

export type VideoControlsProps = useRender.ComponentProps<"div"> & {
  /**
   * `docked`: a bar of its own under the picture, always shown (a full preview). `overlay`: over the
   * bottom of the picture on a dark scrim, in light type (a video in a message). The caller
   * positions the picture `relative` for an overlay.
   */
  placement?: VideoControlsPlacement;
};

/**
 * The controls of a video: a Scrubber over a row of buttons. A group; give it a name
 * (`aria-label`).
 */
export function VideoControls({
  className,
  render,
  placement = "docked",
  ...props
}: VideoControlsProps) {
  const { root } = videoControlsRecipe({ placement });
  const defaultProps: SlotElementProps<"div"> = {
    role: "group",
    "data-slot": "video-controls",
    "data-placement": placement,
    className: root({ className }),
  };

  const element = useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });

  return (
    <VideoControlsPlacementContext.Provider value={placement}>
      {element}
    </VideoControlsPlacementContext.Provider>
  );
}

export type VideoControlsRowProps = useRender.ComponentProps<"div">;

/** The line of buttons under the scrubber. */
export function VideoControlsRow({ className, render, ...props }: VideoControlsRowProps) {
  const { row } = videoControlsRecipe();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "video-controls-row",
    className: row({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type VideoControlsSpacerProps = useRender.ComponentProps<"div">;

/** Pushes what follows it to the end of the row (speed, volume, full screen). */
export function VideoControlsSpacer({ className, render, ...props }: VideoControlsSpacerProps) {
  const { spacer } = videoControlsRecipe();
  const defaultProps: SlotElementProps<"div"> = {
    "aria-hidden": true,
    "data-slot": "video-controls-spacer",
    className: spacer({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type VideoControlsButtonProps = Omit<ButtonProps, "className" | "size" | "variant"> & {
  className?: string;
  /** `icon` (the default): an icon alone, named by `aria-label`. `text`: a short value in mono, such as the speed (`1×`) or a Timecode. */
  size?: "icon" | "text";
};

/**
 * A button of the bar. A press with the mouse or a tap leaves focus where it was, so a person
 * typing a comment keeps the caret in the composer while they pause or step the video; the keyboard
 * still reaches it with Tab.
 */
export function VideoControlsButton({
  className,
  size = "icon",
  onMouseDown,
  ...props
}: VideoControlsButtonProps) {
  const placement = useContext(VideoControlsPlacementContext);
  const { button } = videoControlsRecipe({ placement, size });
  const handleMouseDown = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onMouseDown?.(event as Parameters<NonNullable<typeof onMouseDown>>[0]);
      if (!event.defaultPrevented) event.preventDefault();
    },
    [onMouseDown],
  );

  return (
    <Button
      type="button"
      variant="ghost"
      size={size === "icon" ? "icon-md" : "md"}
      {...props}
      onMouseDown={handleMouseDown}
      className={button({ className })}
    />
  );
}
