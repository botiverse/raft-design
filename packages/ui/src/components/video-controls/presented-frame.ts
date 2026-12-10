// The frame a `<video>` shows, as the browser reports it: `requestVideoFrameCallback` gives each
// presented frame's own media time. Paused, `currentTime` can sit just before a frame's edge while
// the picture already shows that frame (a 25 fps file on a Mac: 0.6 ms short of it, #365), so the
// time Raft reads when paused comes from the picture, not the clock.

type FrameMetadata = { mediaTime: number };
type FrameCallbackVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (callback: (now: number, metadata: FrameMetadata) => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

type Watch = {
  /** The media time of the last frame shown; null while a seek is on its way and before the first. */
  mediaTime: number | null;
  listeners: Set<() => void>;
  stop: () => void;
};

// One watch per element, shared by every hook that reads it (the player, each time display).
const watches = new WeakMap<HTMLVideoElement, Watch>();

/** Whether this browser reports the frames a video presents. */
export function canWatchPresentedFrames(element: HTMLVideoElement) {
  return typeof (element as FrameCallbackVideo).requestVideoFrameCallback === "function";
}

function start(element: HTMLVideoElement): Watch {
  const video = element as FrameCallbackVideo;
  const watch: Watch = { mediaTime: null, listeners: new Set(), stop: () => {} };
  const notify = () => {
    for (const listener of watch.listeners) listener();
  };
  // A frame is what the picture shows only once the seek that replaces it has landed and shown its own.
  const forget = () => {
    if (watch.mediaTime === null) return;
    watch.mediaTime = null;
    notify();
  };
  if (!canWatchPresentedFrames(video)) return watch;
  let handle = 0;
  const onFrame = (_now: number, metadata: FrameMetadata) => {
    handle = video.requestVideoFrameCallback!(onFrame);
    if (video.seeking || !Number.isFinite(metadata.mediaTime)) return;
    watch.mediaTime = metadata.mediaTime;
    // Playing, the time moves every frame anyway (useVideoTime reads it each animation frame).
    if (video.paused) notify();
  };
  handle = video.requestVideoFrameCallback!(onFrame);
  const events = ["seeking", "emptied", "loadstart"] as const;
  for (const name of events) video.addEventListener(name, forget);
  watch.stop = () => {
    video.cancelVideoFrameCallback?.(handle);
    for (const name of events) video.removeEventListener(name, forget);
  };
  return watch;
}

/**
 * Watch the frames `element` presents until the returned function is called; `onChange` hears when
 * the frame shown while paused changes. Every caller shares one watch per element.
 */
export function watchPresentedFrame(element: HTMLVideoElement, onChange: () => void = () => {}) {
  let watch = watches.get(element);
  if (!watch) {
    watch = start(element);
    watches.set(element, watch);
  }
  const current = watch;
  current.listeners.add(onChange);
  return () => {
    current.listeners.delete(onChange);
    if (current.listeners.size > 0) return;
    current.stop();
    if (watches.get(element) === current) watches.delete(element);
  };
}

/** The media time of the frame `element` shows now, when watched and known; else null. */
export function presentedFrameTime(element: HTMLVideoElement): number | null {
  return watches.get(element)?.mediaTime ?? null;
}

/**
 * How far before a frame's edge a time still counts as that frame: 1 ms, at most a tenth of a frame.
 * A paused clock lands this short of the frame it shows (time stamps rounded in the file and the
 * decoder: 0.6 ms on a 25 fps file); more, and a time really just before an edge would count as the
 * next frame.
 */
export function frameTolerance(frameRate: number) {
  return Math.min(0.1, 0.001 * frameRate);
}

/** The index of the frame showing at `time` (frame 0 starts at 0), allowing `frameTolerance`. */
export function frameIndexAt(time: number, frameRate: number) {
  return Math.floor(time * frameRate + frameTolerance(frameRate));
}

/**
 * The time of the frame on screen, paused: `currentTime` when it falls inside that frame, else the
 * frame's start. The frame is the one the picture shows (`presented`, its media time) when known, else
 * the one `currentTime` falls in with `frameTolerance`, so a clock 0.6 ms short of an edge reads as
 * the frame after it either way.
 */
export function shownTime(
  currentTime: number,
  presented: number | null,
  frameRate: number,
): number {
  if (!Number.isFinite(currentTime) || !(frameRate > 0)) return currentTime;
  const frame = frameIndexAt(presented ?? currentTime, frameRate);
  if (frameIndexAt(currentTime, frameRate) === frame && currentTime * frameRate >= frame) {
    return currentTime;
  }
  // To the microsecond: frame / frameRate can be a hair under the edge in floating point.
  return Math.round((frame / frameRate) * 1e6) / 1e6;
}

/** `shownTime` of `element` now. */
export function videoFrameTime(element: HTMLVideoElement, frameRate: number) {
  const time = element.currentTime;
  if (!element.paused || element.seeking) return time;
  return shownTime(time, presentedFrameTime(element), frameRate);
}
