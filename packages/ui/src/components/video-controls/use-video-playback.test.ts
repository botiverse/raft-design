import { describe, expect, it } from "vite-plus/test";
import { frameStepTime } from "./use-video-playback";

describe("frameStepTime", () => {
  it("moves to the middle of the next or previous frame", () => {
    expect(frameStepTime(0, 24, 1)).toBeCloseTo(1.5 / 24);
    expect(frameStepTime(10 / 24, 24, 1)).toBeCloseTo(11.5 / 24);
    expect(frameStepTime(10 / 24, 24, -1)).toBeCloseTo(9.5 / 24);
  });

  it("always leaves the frame showing, even from its start at a frame rate below the fallback", () => {
    // 1/30 s from the start of a 24 fps frame stays inside it (a frame lasts 1/24 s).
    let time = 10 / 24;
    for (let step = 1; step <= 50; step += 1) {
      const next = frameStepTime(time, 24, 1);
      expect(Math.floor(next * 24)).toBe(10 + step);
      time = next;
    }
  });

  it("doesn't drift over many steps back and forth", () => {
    let time = 3.2;
    for (let step = 0; step < 100; step += 1) time = frameStepTime(time, 25, 1);
    for (let step = 0; step < 100; step += 1) time = frameStepTime(time, 25, -1);
    expect(time).toBeCloseTo(80.5 / 25);
  });

  it("stops at the first frame", () => {
    expect(frameStepTime(0.01, 30, -1)).toBeCloseTo(0.5 / 30);
  });
});
