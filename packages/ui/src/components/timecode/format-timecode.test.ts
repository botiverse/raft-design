import { describe, expect, it } from "vite-plus/test";
import { formatTimecode, timecodeDateTime } from "./format-timecode";

describe("formatTimecode", () => {
  it("reads m:ss.mmm, to the millisecond", () => {
    expect(formatTimecode(42.567)).toBe("0:42.567");
    expect(formatTimecode(135)).toBe("2:15.000");
    expect(formatTimecode(0.0004)).toBe("0:00.000");
    expect(formatTimecode(59.9996)).toBe("1:00.000");
  });

  it("adds hours from an hour", () => {
    expect(formatTimecode(3723.004)).toBe("1:02:03.004");
  });

  it("drops the milliseconds with precision seconds, without rounding up", () => {
    expect(formatTimecode(42.567, { precision: "seconds" })).toBe("0:42");
    expect(formatTimecode(3599.9, { precision: "seconds" })).toBe("59:59");
  });

  it("reads a time that isn't a number yet, or is negative, as 0", () => {
    expect(formatTimecode(Number.NaN)).toBe("0:00.000");
    expect(formatTimecode(Number.POSITIVE_INFINITY)).toBe("0:00.000");
    expect(formatTimecode(-3)).toBe("0:00.000");
  });
});

describe("timecodeDateTime", () => {
  it("is an ISO 8601 duration", () => {
    expect(timecodeDateTime(42.567)).toBe("PT42.567S");
    expect(timecodeDateTime(3723.004)).toBe("PT1H2M3.004S");
    expect(timecodeDateTime(0)).toBe("PT0S");
  });
});
