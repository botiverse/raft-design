import { afterEach, describe, expect, test } from "vite-plus/test";
import { act, cleanup, render } from "@testing-library/react";
import { useCallback, useEffect } from "react";
import { frameMomentTime, useVideoPlayback } from "./use-video-playback";
import type { VideoPlayback } from "./use-video-playback";
import { useVideoTime } from "./use-video-time";

// Real Chromium (#365): paused, a 25 fps video's clock sat just short of a frame's edge while the
// picture already showed the frame after it. The first `.` then stepped to the frame already on
// screen, and "Comment at" stored the frame before it. The picture's frame
// (requestVideoFrameCallback's mediaTime) is the time Raft reads when paused.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const FPS = 25;
const EDGE = 26 / FPS;
// 3 ms short of the edge: more than a clock's rounding, so only the picture tells which frame it is.
const CLOCK = EDGE - 0.003;

type FrameCallback = (now: number, metadata: { mediaTime: number }) => void;

/** A paused <video> whose clock and presented frames the test sets. */
function fakeVideo(video: HTMLVideoElement) {
  const fake = { time: CLOCK, writes: [] as number[], callbacks: [] as FrameCallback[] };
  Object.defineProperty(video, "currentTime", {
    configurable: true,
    get: () => fake.time,
    set: (value: number) => {
      fake.writes.push(value);
    },
  });
  Object.defineProperty(video, "duration", { configurable: true, get: () => 10 });
  Object.assign(video, {
    requestVideoFrameCallback: (callback: FrameCallback) => fake.callbacks.push(callback),
    cancelVideoFrameCallback: () => {},
  });
  return fake;
}

function present(fake: ReturnType<typeof fakeVideo>, mediaTime: number) {
  const callbacks = fake.callbacks.splice(0);
  for (const callback of callbacks) callback(performance.now(), { mediaTime });
}

function Time({ playback }: { playback: Omit<VideoPlayback, "ref"> }) {
  return <output>{useVideoTime(playback).toFixed(3)}</output>;
}

function setup() {
  const held: { playback?: Omit<VideoPlayback, "ref">; fake?: ReturnType<typeof fakeVideo> } = {};
  function Player() {
    const { ref, ...playback } = useVideoPlayback({ frameRate: FPS });
    useEffect(() => {
      held.playback = playback;
    });
    const setVideo = useCallback(
      (node: HTMLVideoElement | null) => {
        if (node && !held.fake) held.fake = fakeVideo(node);
        ref(node);
      },
      [ref],
    );
    return (
      <>
        <video ref={setVideo} muted />
        <Time playback={playback} />
      </>
    );
  }
  const view = render(<Player />);
  return { view, held: held as Required<typeof held> };
}

describe("paused, the time is the frame the picture shows", () => {
  it("steps from the frame on screen, not the one the clock is in", () => {
    const { held } = setup();
    act(() => present(held.fake, EDGE));

    act(() => held.playback.stepFrame(1));
    // Frame 26 is on screen: the next is 27, not 26 again.
    expect(held.fake.writes.at(-1)).toBeCloseTo(27.5 / FPS);
  });

  it("puts the frame on screen on the comment, and shows its time", () => {
    const { held, view } = setup();
    act(() => present(held.fake, EDGE));

    expect(frameMomentTime(held.playback.getCurrentTime(), FPS)).toBe(1.06);
    expect(view.container.querySelector("output")?.textContent).toBe("1.040");
  });

  it("shows the length once played to the end", () => {
    const { held, view } = setup();
    const video = held.playback.element!;
    act(() => {
      held.fake.time = 10;
      Object.defineProperty(video, "ended", { configurable: true, get: () => true });
      present(held.fake, 9.96);
      video.dispatchEvent(new Event("ended"));
    });
    expect(view.container.querySelector("output")?.textContent).toBe("10.000");
    // The last frame either way.
    expect(frameMomentTime(held.playback.getCurrentTime(), FPS)).toBe(9.98);
  });

  it("goes by the clock while a seek is on its way", () => {
    const { held } = setup();
    act(() => present(held.fake, EDGE));
    act(() => {
      held.fake.time = 2.02;
      held.fake.writes.length = 0;
      const video = held.playback.element!;
      video.dispatchEvent(new Event("seeking"));
    });
    // The frame shown before the seek is forgotten until the new one is presented.
    expect(frameMomentTime(held.playback.getCurrentTime(), FPS)).toBe(2.02);
  });
});
