import { Button as BaseButton } from "@base-ui/react/button";
import { mergeProps } from "@base-ui/react/merge-props";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { useRender } from "@base-ui/react/use-render";
import { createContext, useCallback, useContext, useMemo } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import type { SlotElementProps } from "../../lib/data-attributes";
import type { StyledProps } from "../../lib/styled-props";
import { formatTimecode } from "../timecode/format-timecode";
import { scrubber as scrubberRecipe } from "./scrubber.recipe";

type ScrubberContextValue = {
  max: number;
  value: number;
  keyStep: number;
  largeKeyStep: number;
  seek: (value: number) => void;
};

const ScrubberContext = createContext<ScrubberContextValue | null>(null);

function useScrubberContext(part: string) {
  const context = useContext(ScrubberContext);
  if (!context) throw new Error(`${part} must be placed inside a Scrubber.`);
  return context;
}

function clamp(value: number, max: number) {
  return Math.min(Math.max(value, 0), max);
}

/** Where a time sits along the bar, as a CSS percentage. */
function position(value: number, max: number) {
  return `${max > 0 ? (clamp(value, max) / max) * 100 : 0}%`;
}

export type ScrubberProps = StyledProps<
  Omit<
    BaseSlider.Root.Props<number>,
    | "value"
    | "defaultValue"
    | "min"
    | "max"
    | "step"
    | "largeStep"
    | "onValueChange"
    | "onValueCommitted"
    | "orientation"
  >
> & {
  /** The time the video is at, in seconds. The scrubber is always controlled by the video. */
  value: number;
  /** The length of the video, in seconds. Before it is known (`NaN`), the bar stays at 0. */
  max: number;
  /** Seek while the bar is dragged, clicked or moved with the keys. */
  onValueChange?: (value: number) => void;
  /** The time the person let go at (end of a drag, a click, a key). */
  onValueCommitted?: (value: number) => void;
  /** Seconds an arrow key moves; Shift and Page Up / Page Down move `largeKeyStep`. */
  keyStep?: number;
  largeKeyStep?: number;
};

/**
 * The progress bar of a video: a slider over its length (Base UI Slider) with the buffered range,
 * and a lane of markers above it for comments or chapters.
 */
export function Scrubber({
  className,
  value,
  max,
  onValueChange,
  onValueCommitted,
  keyStep = 5,
  largeKeyStep = 10,
  children,
  ...props
}: ScrubberProps) {
  const { root } = scrubberRecipe();
  const length = Number.isFinite(max) && max > 0 ? max : 0;
  const current = clamp(Number.isFinite(value) ? value : 0, length);

  const context = useMemo<ScrubberContextValue>(
    () => ({
      max: length,
      value: current,
      keyStep,
      largeKeyStep,
      seek: (next) => {
        const time = clamp(next, length);
        onValueChange?.(time);
        onValueCommitted?.(time);
      },
    }),
    [length, current, keyStep, largeKeyStep, onValueChange, onValueCommitted],
  );

  return (
    <ScrubberContext.Provider value={context}>
      <BaseSlider.Root
        data-slot="scrubber"
        {...props}
        value={current}
        min={0}
        max={length || 1}
        step={0.001}
        disabled={props.disabled || length === 0}
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
        className={root({ className })}
      >
        {children}
      </BaseSlider.Root>
    </ScrubberContext.Provider>
  );
}

export type ScrubberControlProps = StyledProps<BaseSlider.Control.Props>;

/** The bar itself: press or drag anywhere on it to seek. Holds the track and the thumb. */
export function ScrubberControl({ className, children, ...props }: ScrubberControlProps) {
  const { control, track } = scrubberRecipe();
  return (
    <BaseSlider.Control data-slot="scrubber-control" {...props} className={control({ className })}>
      <BaseSlider.Track data-slot="scrubber-track" className={track()}>
        {children}
      </BaseSlider.Track>
    </BaseSlider.Control>
  );
}

export type ScrubberBufferedProps = Omit<useRender.ComponentProps<"div">, "children"> & {
  /** Where the buffered range around the current time ends, in seconds. */
  value: number;
};

/** How far the video has loaded past the current time, behind the indicator. */
export function ScrubberBuffered({
  className,
  render,
  style,
  value,
  ...props
}: ScrubberBufferedProps) {
  const { max } = useScrubberContext("ScrubberBuffered");
  const { buffered } = scrubberRecipe();
  const defaultProps: SlotElementProps<"div"> = {
    "aria-hidden": true,
    "data-slot": "scrubber-buffered",
    className: buffered({ className }),
    style: { ...style, width: position(value, max) },
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type ScrubberIndicatorProps = StyledProps<BaseSlider.Indicator.Props>;

/** The played part of the bar, from the start to the thumb. */
export function ScrubberIndicator({ className, ...props }: ScrubberIndicatorProps) {
  const { indicator } = scrubberRecipe();
  return (
    <BaseSlider.Indicator
      data-slot="scrubber-indicator"
      {...props}
      className={indicator({ className })}
    />
  );
}

export type ScrubberThumbProps = StyledProps<BaseSlider.Thumb.Props>;

function timeValueText(_formatted: string, value: number) {
  return formatTimecode(value);
}

const KEY_DIRECTION: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  PageUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageDown: -1,
};

/**
 * The handle, and the slider's focusable input. Give it the accessible name (`aria-label`); its
 * value reads as the time (`m:ss.mmm`) unless `getAriaValueText` says otherwise. The arrow keys
 * move `keyStep` seconds, with Shift or Page Up / Page Down `largeKeyStep`; Home and End go to the
 * start and the end.
 */
export function ScrubberThumb({
  className,
  getAriaValueText,
  onKeyDown,
  ...props
}: ScrubberThumbProps) {
  const { value, keyStep, largeKeyStep, seek } = useScrubberContext("ScrubberThumb");
  const { thumb } = scrubberRecipe();
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      const direction = KEY_DIRECTION[event.key];
      if (event.defaultPrevented || direction === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      const large = event.shiftKey || event.key === "PageUp" || event.key === "PageDown";
      seek(value + direction * (large ? largeKeyStep : keyStep));
    },
    [onKeyDown, value, keyStep, largeKeyStep, seek],
  );

  return (
    <BaseSlider.Thumb
      data-slot="scrubber-thumb"
      getAriaValueText={getAriaValueText ?? timeValueText}
      {...props}
      onKeyDown={handleKeyDown}
      className={thumb({ className })}
    />
  );
}

export type ScrubberMarkersProps = useRender.ComponentProps<"div">;

/** The lane above the bar that holds the markers. Leave it out when there are none. */
export function ScrubberMarkers({ className, render, ...props }: ScrubberMarkersProps) {
  const { markers } = scrubberRecipe();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "scrubber-markers",
    className: markers({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type ScrubberMarkerProps = useRender.ComponentProps<"button"> & {
  /** The time it marks, in seconds. */
  value: number;
};

/**
 * One marked time (a comment, a chapter): a small square above the bar at its time. It is a button;
 * the caller names it (`aria-label`, usually with the time) and says what pressing it does (seek
 * there, open the comment). `aria-current="true"` marks the one being read, in the info colour.
 */
export function ScrubberMarker({ className, render, style, value, ...props }: ScrubberMarkerProps) {
  const { max } = useScrubberContext("ScrubberMarker");
  const { marker } = scrubberRecipe();
  const defaultProps: SlotElementProps<"button"> = {
    type: "button",
    "data-slot": "scrubber-marker",
    className: marker({ className }),
    style: { ...style, left: position(value, max) } as CSSProperties,
  };

  return useRender({
    render: render ?? <BaseButton />,
    props: mergeProps<"button">(defaultProps, props),
  });
}

export type ScrubberDraftMarkerProps = ScrubberMarkerProps;

/**
 * A marked time that only its author sees yet (a comment saved as a draft): the same square as
 * `ScrubberMarker`, empty: only its edge is drawn. It is a button like the marker; `aria-current="true"` draws
 * its edge in the info colour.
 */
export function ScrubberDraftMarker({
  className,
  render,
  style,
  value,
  ...props
}: ScrubberDraftMarkerProps) {
  const { max } = useScrubberContext("ScrubberDraftMarker");
  const { draftMarker } = scrubberRecipe();
  const defaultProps: SlotElementProps<"button"> = {
    type: "button",
    "data-slot": "scrubber-draft-marker",
    className: draftMarker({ className }),
    style: { ...style, left: position(value, max) } as CSSProperties,
  };

  return useRender({
    render: render ?? <BaseButton />,
    props: mergeProps<"button">(defaultProps, props),
  });
}
