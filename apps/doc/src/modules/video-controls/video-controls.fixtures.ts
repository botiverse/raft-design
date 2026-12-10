/** A still of the video in the static examples: a 16:9 picture that stands in for the playing frame. */
export const VIDEO_FRAME_SRC = "/message-fixtures/video-frame.svg";

/** A 12-second, 30 fps clip for the live player (13 KB): a square crossing the frame. */
export const VIDEO_CLIP_SRC = "/message-fixtures/video-clip.webm";

export const VIDEO_DURATION = 135;

export const VIDEO_COMMENTS = [
  {
    id: "c1",
    author: "jason",
    time: 12.4,
    body: "The light changes here; step through the next six frames.",
  },
  {
    id: "c2",
    author: "yoana-li",
    time: 31.067,
    body: "Focus drifts from this frame on. Is the camera moving?",
  },
  { id: "c3", author: "jason", time: 108.233, body: "Second cut. Same timing as take 05." },
] as const;
