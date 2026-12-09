import { useCallback, useEffect, useMemo, useState } from "react";

/** The speeds a Raft player offers, slowest first. */
export const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2] as const;

const DEFAULT_FRAME_RATE = 30;

export type VideoPlaybackState = {
  playing: boolean;
  /** Seconds, read every frame while playing, so a Timecode shows milliseconds that move. */
  currentTime: number;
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
  play: () => void;
  pause: () => void;
  togglePlaying: () => void;
  seek: (seconds: number) => void;
  /** Pause, then move one frame back (-1) or forward (1). */
  stepFrame: (direction: -1 | 1) => void;
  setPlaybackRate: (rate: number) => void;
  /** The next slower (-1) or faster (1) of `playbackRates`. */
  stepPlaybackRate: (direction: -1 | 1) => void;
  toggleMuted: () => void;
  togglePictureInPicture: () => void;
};

export type UseVideoPlaybackOptions = {
  /** Frames per second, for a frame step; browsers don't report it. Defaults to 30. */
  frameRate?: number;
  /** The speeds `stepPlaybackRate` moves through. Defaults to `PLAYBACK_RATES`. */
  playbackRates?: readonly number[];
};

function read(element: HTMLVideoElement | null): VideoPlaybackState {
  if (!element) {
    return {
      playing: false,
      currentTime: 0,
      duration: Number.NaN,
      bufferedEnd: 0,
      playbackRate: 1,
      muted: false,
      volume: 1,
      pictureInPicture: false,
    };
  }
  const time = element.currentTime;
  let bufferedEnd = 0;
  for (let index = 0; index < element.buffered.length; index += 1) {
    if (element.buffered.start(index) <= time + 0.5 && element.buffered.end(index) >= time) {
      bufferedEnd = element.buffered.end(index);
    }
  }
  return {
    playing: !element.paused && !element.ended,
    currentTime: time,
    duration: element.duration,
    bufferedEnd,
    playbackRate: element.playbackRate,
    muted: element.muted,
    volume: element.volume,
    pictureInPicture: element.ownerDocument.pictureInPictureElement === element,
  };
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
  "timeupdate",
  "seeking",
  "seeked",
  "durationchange",
  "loadedmetadata",
  "progress",
  "ratechange",
  "volumechange",
  "enterpictureinpicture",
  "leavepictureinpicture",
] as const;

/**
 * The state of a `<video>` and the actions of a Raft player, without any UI: the caller renders
 * VideoControls from it. The video element stays the source of truth; nothing here keeps a second
 * copy of its time or speed.
 */
export function useVideoPlayback({
  frameRate = DEFAULT_FRAME_RATE,
  playbackRates = PLAYBACK_RATES,
}: UseVideoPlaybackOptions = {}): VideoPlayback {
  const [element, setElement] = useState<HTMLVideoElement | null>(null);
  const [state, setState] = useState<VideoPlaybackState>(() => read(null));

  useEffect(() => {
    if (!element) return undefined;
    let frame = 0;
    const update = () => setState(read(element));
    const tick = () => {
      update();
      frame = element.ownerDocument.defaultView?.requestAnimationFrame(tick) ?? 0;
    };
    const onPlaying = () => {
      element.ownerDocument.defaultView?.cancelAnimationFrame(frame);
      tick();
    };
    const onStopped = () => {
      element.ownerDocument.defaultView?.cancelAnimationFrame(frame);
      update();
    };
    for (const name of EVENTS) element.addEventListener(name, update);
    element.addEventListener("playing", onPlaying);
    element.addEventListener("pause", onStopped);
    element.addEventListener("ended", onStopped);
    update();
    if (!element.paused) onPlaying();
    return () => {
      element.ownerDocument.defaultView?.cancelAnimationFrame(frame);
      for (const name of EVENTS) element.removeEventListener(name, update);
      element.removeEventListener("playing", onPlaying);
      element.removeEventListener("pause", onStopped);
      element.removeEventListener("ended", onStopped);
    };
  }, [element]);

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
      setState(read(element));
    },
    [element],
  );
  const stepFrame = useCallback(
    (direction: -1 | 1) => {
      if (!element) return;
      element.pause();
      seek(element.currentTime + direction / frameRate);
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
      ...state,
      ref: setElement,
      element,
      canPictureInPicture,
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
