import { useCallback, useEffect, useMemo, useState } from "react";
import { frameIndexAt, videoFrameTime, watchPresentedFrame } from "./presented-frame";

/** The speeds a Raft player offers, slowest first. */
export const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2] as const;

const FALLBACK_FRAME_RATE = 30;

/**
 * What changes only on the video's events (play, pause, speed, volume, length, loading), never
 * every frame. The current time is `useVideoTime`'s, so a component that reads it re-renders
 * alone while the video plays.
 */
export type VideoPlaybackState = {
  playing: boolean;
  /** Seconds; `NaN` until the metadata has loaded. */
  duration: number;
  /** Where the buffered range around the current time ends, in seconds. */
  bufferedEnd: number;
  playbackRate: number;
  muted: boolean;
  volume: number;
  pictureInPicture: boolean;
};

export type VideoPlayback = VideoPlaybackState & {
  /** Pass to the `<video>`'s `ref`. */
  ref: (element: HTMLVideoElement | null) => void;
  element: HTMLVideoElement | null;
  /** Whether this browser offers picture in picture for the video. */
  canPictureInPicture: boolean;
  /**
   * The time of the frame on screen, read from the element: for an event handler (the comment's
   * time at a keystroke, the start of a frame step). Playing, the clock; paused, the frame the
   * picture shows (`videoFrameTime`), which can be a frame after the clock's.
   */
  getCurrentTime: () => number;
  /** The frame rate the frame steps and `getCurrentTime` go by: `frameRate`, or the 30 fallback. */
  frameRate: number;
  play: () => void;
  pause: () => void;
  togglePlaying: () => void;
  seek: (seconds: number) => void;
  /** Pause, then go to the middle of the previous (-1) or next (1) frame. */
  stepFrame: (direction: -1 | 1) => void;
  setPlaybackRate: (rate: number) => void;
  /** The next slower (-1) or faster (1) of `playbackRates`. */
  stepPlaybackRate: (direction: -1 | 1) => void;
  toggleMuted: () => void;
  togglePictureInPicture: () => void;
};

export type UseVideoPlaybackOptions = {
  /**
   * The file's frames per second, for a frame step. Browsers don't report it: read it from the
   * file (the server can, when it stores the video) or measure it as it plays, and pass it. 30 is
   * only a fallback: on a 24 or 25 fps video a step from it may repeat the same frame.
   */
  frameRate?: number;
  /** The speeds `stepPlaybackRate` moves through. Defaults to `PLAYBACK_RATES`. */
  playbackRates?: readonly number[];
};

const IDLE: VideoPlaybackState = {
  playing: false,
  duration: Number.NaN,
  bufferedEnd: 0,
  playbackRate: 1,
  muted: false,
  volume: 1,
  pictureInPicture: false,
};

function read(element: HTMLVideoElement): VideoPlaybackState {
  const time = element.currentTime;
  let bufferedEnd = 0;
  for (let index = 0; index < element.buffered.length; index += 1) {
    if (element.buffered.start(index) <= time + 0.5 && element.buffered.end(index) >= time) {
      bufferedEnd = element.buffered.end(index);
    }
  }
  return {
    playing: !element.paused && !element.ended,
    duration: element.duration,
    bufferedEnd,
    playbackRate: element.playbackRate,
    muted: element.muted,
    volume: element.volume,
    pictureInPicture: element.ownerDocument.pictureInPictureElement === element,
  };
}

function same(a: VideoPlaybackState, b: VideoPlaybackState) {
  return (
    a.playing === b.playing &&
    Object.is(a.duration, b.duration) &&
    a.bufferedEnd === b.bufferedEnd &&
    a.playbackRate === b.playbackRate &&
    a.muted === b.muted &&
    a.volume === b.volume &&
    a.pictureInPicture === b.pictureInPicture
  );
}

/**
 * The frame after (1) or before (-1) the one showing at `time`, as the time of its middle: a seek
 * to a frame's edge can land on its neighbour, and a step of `1 / fps` from inside a frame can land
 * in the same one. Pass the time of the frame on screen (`getCurrentTime()`), not `currentTime`.
 */
export function frameStepTime(time: number, frameRate: number, direction: -1 | 1) {
  const frame = frameIndexAt(time, frameRate);
  return Math.max(frame + direction + 0.5, 0.5) / frameRate;
}

/**
 * The time a comment stores for the frame showing at `time`, to the millisecond: the middle of that
 * frame when the frame rate is known, so a seek back to it lands on the same frame and not on a
 * neighbour at its edge; without one, `time` itself. The same frame `frameStepTime` steps from.
 */
export function frameMomentTime(time: number, frameRate?: number | null) {
  if (!Number.isFinite(time)) return 0;
  const moment =
    frameRate && Number.isFinite(frameRate) && frameRate > 0
      ? (frameIndexAt(time, frameRate) + 0.5) / frameRate
      : time;
  return Math.round(Math.max(0, moment) * 1000) / 1000;
}

// The element is the source of truth: these write to it outside the hook's render scope.
function setCurrentTime(element: HTMLVideoElement, seconds: number) {
  element.currentTime = seconds;
}
function setRate(element: HTMLVideoElement, rate: number) {
  element.playbackRate = rate;
}
function setMuted(element: HTMLVideoElement, muted: boolean) {
  element.muted = muted;
}

const EVENTS = [
  "play",
  "playing",
  "pause",
  "ended",
  "durationchange",
  "loadedmetadata",
  "progress",
  "seeked",
  "ratechange",
  "volumechange",
  "enterpictureinpicture",
  "leavepictureinpicture",
] as const;

/**
 * The state of a `<video>` and the actions of a Raft player, without any UI: the caller renders
 * VideoControls from it. It changes on the video's events only; the time that moves every frame is
 * `useVideoTime(playback)`, for the Scrubber and the Timecode alone. The video element stays the
 * source of truth.
 */
export function useVideoPlayback({
  frameRate = FALLBACK_FRAME_RATE,
  playbackRates = PLAYBACK_RATES,
}: UseVideoPlaybackOptions = {}): VideoPlayback {
  const [element, setElement] = useState<HTMLVideoElement | null>(null);
  const [state, setState] = useState<VideoPlaybackState>(IDLE);

  useEffect(() => {
    if (!element) return undefined;
    // Compared here, not in a setState updater: an updater that returns the same state can
    // still render the component once before React bails out.
    let last: VideoPlaybackState | null = null;
    const update = () => {
      const next = read(element);
      if (last && same(last, next)) return;
      last = next;
      setState(next);
    };
    for (const name of EVENTS) element.addEventListener(name, update);
    update();
    return () => {
      for (const name of EVENTS) element.removeEventListener(name, update);
    };
  }, [element]);
  // The frame the picture shows, for the time read while paused (getCurrentTime, useVideoTime).
  useEffect(() => (element ? watchPresentedFrame(element) : undefined), [element]);

  const getCurrentTime = useCallback(
    () => (element ? videoFrameTime(element, frameRate) : 0),
    [element, frameRate],
  );
  const play = useCallback(() => {
    void element?.play().catch(() => {});
  }, [element]);
  const pause = useCallback(() => element?.pause(), [element]);
  const togglePlaying = useCallback(() => {
    if (!element) return;
    if (element.paused || element.ended) void element.play().catch(() => {});
    else element.pause();
  }, [element]);
  const seek = useCallback(
    (seconds: number) => {
      if (!element) return;
      const end = Number.isFinite(element.duration) ? element.duration : seconds;
      setCurrentTime(element, Math.min(Math.max(seconds, 0), end));
    },
    [element],
  );
  const stepFrame = useCallback(
    (direction: -1 | 1) => {
      if (!element) return;
      element.pause();
      seek(frameStepTime(videoFrameTime(element, frameRate), frameRate, direction));
    },
    [element, frameRate, seek],
  );
  const setPlaybackRate = useCallback(
    (rate: number) => {
      if (element) setRate(element, rate);
    },
    [element],
  );
  const stepPlaybackRate = useCallback(
    (direction: -1 | 1) => {
      if (!element) return;
      const rates = [...playbackRates].sort((a, b) => a - b);
      const current = element.playbackRate;
      const next =
        direction > 0
          ? rates.find((rate) => rate > current)
          : [...rates].reverse().find((rate) => rate < current);
      if (next !== undefined) setRate(element, next);
    },
    [element, playbackRates],
  );
  const toggleMuted = useCallback(() => {
    if (element) setMuted(element, !element.muted);
  }, [element]);
  const canPictureInPicture = Boolean(
    element?.ownerDocument.pictureInPictureEnabled && !element.disablePictureInPicture,
  );
  const togglePictureInPicture = useCallback(() => {
    if (!element) return;
    const document = element.ownerDocument;
    if (document.pictureInPictureElement === element)
      void document.exitPictureInPicture().catch(() => {});
    else if (document.pictureInPictureEnabled)
      void element.requestPictureInPicture().catch(() => {});
  }, [element]);

  return useMemo(
    () => ({
      ...(element ? state : IDLE),
      ref: setElement,
      element,
      canPictureInPicture,
      getCurrentTime,
      frameRate,
      play,
      pause,
      togglePlaying,
      seek,
      stepFrame,
      setPlaybackRate,
      stepPlaybackRate,
      toggleMuted,
      togglePictureInPicture,
    }),
    [
      state,
      element,
      canPictureInPicture,
      getCurrentTime,
      frameRate,
      play,
      pause,
      togglePlaying,
      seek,
      stepFrame,
      setPlaybackRate,
      stepPlaybackRate,
      toggleMuted,
      togglePictureInPicture,
    ],
  );
}
