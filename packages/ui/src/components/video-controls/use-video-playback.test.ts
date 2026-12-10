import { describe, expect, it } from "vite-plus/test";
import { shownTime } from "./presented-frame";
import { frameMomentTime, frameStepTime } from "./use-video-playback";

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

// A paused clock 0.6 ms short of a frame's edge while the picture already shows that frame (a 25 fps
// file on a Mac, #365): without the picture to go by, the step and the comment's time take the frame
// after the edge, not the one before it.
describe("a clock just short of a frame's edge", () => {
  const edge = 26 / 25;
  const clock = edge - 0.0006;

  it("steps from the frame after the edge", () => {
    expect(frameStepTime(clock, 25, 1)).toBeCloseTo(27.5 / 25);
    expect(frameStepTime(clock, 25, -1)).toBeCloseTo(25.5 / 25);
  });

  it("stores the moment of the frame after the edge", () => {
    expect(frameMomentTime(clock, 25)).toBe(1.06);
  });

  it("shows the time of the frame after the edge", () => {
    expect(shownTime(clock, null, 25)).toBe(edge);
  });

  it("still counts a time 2 ms short of the edge as the frame before it", () => {
    expect(frameMomentTime(edge - 0.002, 25)).toBe(1.02);
    expect(shownTime(edge - 0.002, null, 25)).toBe(edge - 0.002);
  });
});

describe("shownTime", () => {
  it("is the clock when the picture shows the clock's frame", () => {
    expect(shownTime(1.05, 1.04, 25)).toBe(1.05);
  });

  it("is the start of the frame the picture shows when the clock is in another", () => {
    // Behind the picture, and ahead of it (paused between two presented frames).
    expect(shownTime(1.037, 1.04, 25)).toBe(1.04);
    expect(shownTime(1.085, 1.04, 25)).toBe(1.04);
  });
});

describe("frameMomentTime", () => {
  it("is the middle of the frame, to the millisecond", () => {
    expect(frameMomentTime(1.05, 25)).toBe(1.06);
  });

  it("is the time itself, to the millisecond, without a frame rate", () => {
    expect(frameMomentTime(1.23456, null)).toBe(1.235);
  });
});
