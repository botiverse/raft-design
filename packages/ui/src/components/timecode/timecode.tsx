import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { createContext, useContext } from "react";
import type { SlotElementProps } from "../../lib/data-attributes";
import { formatTimecode, timecodeDateTime } from "./format-timecode";
import type { TimecodePrecision } from "./format-timecode";
import { timecode as timecodeRecipe } from "./timecode.recipe";

const TimecodePrecisionContext = createContext<TimecodePrecision>("milliseconds");

export type TimecodeProps = useRender.ComponentProps<"span"> & {
  /**
   * How finely its times read: `m:ss.mmm` (the default), or `m:ss` where there is no room for
   * milliseconds.
   */
  precision?: TimecodePrecision;
};

/** A time in a video, in mono figures that don't shift as they change. */
export function Timecode({
  className,
  render,
  precision = "milliseconds",
  ...props
}: TimecodeProps) {
  const { root } = timecodeRecipe();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "timecode",
    className: root({ className }),
  };

  const element = useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });

  return (
    <TimecodePrecisionContext.Provider value={precision}>
      {element}
    </TimecodePrecisionContext.Provider>
  );
}

export type TimecodeCurrentProps = Omit<useRender.ComponentProps<"time">, "children"> & {
  /** The time, in seconds (a video element's `currentTime`). */
  value: number;
};

/** The time the video is at. */
export function TimecodeCurrent({ className, render, value, ...props }: TimecodeCurrentProps) {
  const precision = useContext(TimecodePrecisionContext);
  const { current } = timecodeRecipe();
  const defaultProps: SlotElementProps<"time"> = {
    "data-slot": "timecode-current",
    dateTime: timecodeDateTime(value),
    className: current({ className }),
    children: formatTimecode(value, { precision }),
  };

  return useRender({
    defaultTagName: "time",
    render,
    props: mergeProps<"time">(defaultProps, props),
  });
}

export type TimecodeDurationProps = Omit<useRender.ComponentProps<"time">, "children"> & {
  /** The length of the video, in seconds (a video element's `duration`). */
  value: number;
};

/** The length of the video, after the current time and a slash, in the hint colour. */
export function TimecodeDuration({ className, render, value, ...props }: TimecodeDurationProps) {
  const precision = useContext(TimecodePrecisionContext);
  const { duration, separator } = timecodeRecipe();
  const defaultProps: SlotElementProps<"time"> = {
    "data-slot": "timecode-duration",
    dateTime: timecodeDateTime(value),
    className: duration({ className }),
    children: (
      <>
        <span aria-hidden className={separator()}>
          {" / "}
        </span>
        {formatTimecode(value, { precision })}
      </>
    ),
  };

  return useRender({
    defaultTagName: "time",
    render,
    props: mergeProps<"time">(defaultProps, props),
  });
}
