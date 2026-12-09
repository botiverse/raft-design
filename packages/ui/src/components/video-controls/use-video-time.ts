import { useCallback, useSyncExternalStore } from "react";
import type { VideoPlayback } from "./use-video-playback";

const TIME_EVENTS = ["timeupdate", "seeking", "seeked", "loadedmetadata", "emptied"] as const;

/**
 * The video's current time in seconds, read every frame while it plays and on every seek. Call it
 * in the small components that show the time (the Scrubber, the Timecode), not in the one that
 * holds the composer: each frame re-renders the component that calls it.
 */
export function useVideoTime(playback: Pick<VideoPlayback, "element">) {
  const { element } = playback;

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
      return () => {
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

  const getSnapshot = useCallback(() => element?.currentTime ?? 0, [element]);

  return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
