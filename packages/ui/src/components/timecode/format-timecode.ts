export type TimecodePrecision = "milliseconds" | "seconds";

function wholeMilliseconds(seconds: number) {
  return Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds * 1000) : 0;
}

/**
 * A time in a video as people read it: `m:ss.mmm` (`h:mm:ss.mmm` from an hour), or `m:ss` with
 * `precision: "seconds"`. A time that isn't a number yet (a video still loading reports `NaN`)
 * and a negative one read as 0.
 */
export function formatTimecode(
  seconds: number,
  { precision = "milliseconds" }: { precision?: TimecodePrecision } = {},
) {
  const total = wholeMilliseconds(seconds);
  const ms = total % 1000;
  const totalSeconds = precision === "seconds" ? Math.floor(total / 1000) : (total - ms) / 1000;
  const s = totalSeconds % 60;
  const m = Math.floor(totalSeconds / 60) % 60;
  const h = Math.floor(totalSeconds / 3600);
  const ss = String(s).padStart(2, "0");
  const clock = h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
  return precision === "seconds" ? clock : `${clock}.${String(ms).padStart(3, "0")}`;
}

/** The same time as an ISO 8601 duration, for a `<time dateTime>`: `PT42.567S`. */
export function timecodeDateTime(seconds: number) {
  const total = wholeMilliseconds(seconds);
  const h = Math.floor(total / 3_600_000);
  const m = Math.floor(total / 60_000) % 60;
  const s = (total % 60_000) / 1000;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${s}S`;
}
