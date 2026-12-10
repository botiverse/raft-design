import { useCallback, useSyncExternalStore } from "react";
import { videoFrameTime, watchPresentedFrame } from "./presented-frame";
import type { VideoPlayback } from "./use-video-playback";

const TIME_EVENTS = ["timeupdate", "seeking", "seeked", "loadedmetadata", "emptied"] as const;

/** The frame rate `useVideoTime` falls back to, as `useVideoPlayback` does. */
const FALLBACK_FRAME_RATE = 30;

/**
 * The video's current time in seconds, read every frame while it plays and on every seek; paused,
 * the time of the frame the picture shows, the same `getCurrentTime()` reads. Call it in the small
 * components that show the time (the Scrubber, the Timecode), not in the one that holds the
 * composer: each frame re-renders the component that calls it.
 */
export function useVideoTime(
  playback: Pick<VideoPlayback, "element"> & Partial<Pick<VideoPlayback, "frameRate">>,
) {
  const { element, frameRate = FALLBACK_FRAME_RATE } = playback;

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!element) return () => {};
      const view = element.ownerDocument.defaultView;
      let frame = 0;
      const tick = () => {
        onChange();
        frame = view?.requestAnimationFrame(tick) ?? 0;
      };
      const start = () => {
        view?.cancelAnimationFrame(frame);
        tick();
      };
      const stop = () => {
        view?.cancelAnimationFrame(frame);
        onChange();
      };
      for (const name of TIME_EVENTS) element.addEventListener(name, onChange);
      element.addEventListener("play", start);
      element.addEventListener("playing", start);
      element.addEventListener("pause", stop);
      element.addEventListener("ended", stop);
      if (!element.paused) start();
      // Paused, the picture can show its frame after the seek has landed.
      const unwatch = watchPresentedFrame(element, onChange);
      return () => {
        unwatch();
        view?.cancelAnimationFrame(frame);
        for (const name of TIME_EVENTS) element.removeEventListener(name, onChange);
        element.removeEventListener("play", start);
        element.removeEventListener("playing", start);
        element.removeEventListener("pause", stop);
        element.removeEventListener("ended", stop);
      };
    },
    [element],
  );

  const getSnapshot = useCallback(
    // Played to the end, the length: the last frame's start would leave the time and the scrubber
    // a frame short of the end. A step or a comment still goes from the last frame (getCurrentTime).
    () => {
      if (!element) return 0;
      return element.ended ? element.currentTime : videoFrameTime(element, frameRate);
    },
    [element, frameRate],
  );

  return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
