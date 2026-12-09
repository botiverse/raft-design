import { tv } from "../../lib/tv";

export const timecode = tv({
  slots: {
    root: ["inline-flex items-baseline whitespace-pre", "font-mono text-mono-meta tabular-nums"],
    current: [],
    duration: ["text-foreground-hint"],
    separator: [],
  },
});
