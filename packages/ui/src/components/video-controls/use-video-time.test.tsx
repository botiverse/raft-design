/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it } from "vite-plus/test";
import { act, cleanup, render } from "@testing-library/react";
import { useEffect } from "react";
import { useVideoPlayback } from "./use-video-playback";
import type { VideoPlayback } from "./use-video-playback";
import { useVideoTime } from "./use-video-time";

afterEach(cleanup);

const renders = { player: 0, time: 0 };

// Counted on commit: a component that commits re-rendered.
function Time({ playback }: { playback: Omit<VideoPlayback, "ref"> }) {
  useEffect(() => {
    renders.time += 1;
  });
  return <output>{useVideoTime(playback).toFixed(3)}</output>;
}

function Player() {
  useEffect(() => {
    renders.player += 1;
  });
  const { ref, ...playback } = useVideoPlayback();
  return (
    <>
      <video ref={ref} />
      <Time playback={playback} />
      <span data-testid="rate">{playback.playbackRate}</span>
    </>
  );
}

describe("useVideoPlayback and useVideoTime", () => {
  it("re-render only what shows the time when the time moves", () => {
    const { container, getByTestId } = render(<Player />);
    const video = container.querySelector("video")!;
    const before = { ...renders };

    act(() => {
      video.currentTime = 1.5;
      video.dispatchEvent(new Event("timeupdate"));
    });
    expect(container.querySelector("output")?.textContent).toBe("1.500");
    expect(renders.player).toBe(before.player);
    expect(renders.time).toBeGreaterThan(before.time);

    act(() => {
      video.playbackRate = 2;
      video.dispatchEvent(new Event("ratechange"));
    });
    expect(getByTestId("rate").textContent).toBe("2");
    expect(renders.player).toBeGreaterThan(before.player);

    const settled = renders.player;
    act(() => {
      video.dispatchEvent(new Event("progress"));
    });
    expect(renders.player).toBe(settled);
  });
});

describe("useVideoTime in Safari", () => {
  it("does not loop when every read of currentTime differs", () => {
    // Safari extrapolates a playing video's currentTime from the clock on each read.
    function Drifting() {
      const { ref, ...playback } = useVideoPlayback();
      return (
        <>
          <video
            ref={(element) => {
              if (element) {
                let time = 0;
                Object.defineProperty(element, "currentTime", {
                  configurable: true,
                  get: () => (time += 0.001),
                  set: (value: number) => {
                    time = value;
                  },
                });
              }
              ref(element);
            }}
          />
          <Time playback={playback} />
        </>
      );
    }
    const { container } = render(<Drifting />);
    const video = container.querySelector("video")!;
    const before = renders.time;
    act(() => {
      video.dispatchEvent(new Event("timeupdate"));
    });
    expect(renders.time - before).toBeLessThan(5);
    expect(Number(container.querySelector("output")?.textContent)).toBeGreaterThan(0);
  });
});
