---
title: Scrubber
summary: The progress bar of a video, which people drag or click to seek, with the buffered range and markers above it for the comments on the video.
status: experimental
aliases: [Seek bar, Progress bar, Timeline, Playhead]
layer: core
category: inputs
related: [video-controls, timecode, progress, comment]
---

# Scrubber

The scrubber is the bar under a video that shows where it is and lets people move there: drag the thumb, click anywhere on the bar, or use the arrow keys. Behind the played part it shows how far the video has loaded, and above it a lane of small squares marks the times people commented on.

```example
scrubber/compositions/preview
```

## When to use

| Situation                                        | Use                                                                              |
| ------------------------------------------------ | -------------------------------------------------------------------------------- |
| Where a video is, and seeking in it              | Scrubber, in [VideoControls](../video-controls/video-controls.md)                |
| Where an audio file is, and seeking in it        | Scrubber, in Raft's audio bar ([Audio](../../../../../design/patterns/audio.md)) |
| How far a task has got (an upload, a conversion) | [Progress](../progress/progress.md)                                              |
| How much of an allowance is used                 | [Meter](../meter/meter.md)                                                       |

## Anatomy

- `Scrubber`: the slider over the video's length (Base UI Slider). Required. It is controlled by the video: `value` is the current time and `max` the length, both in seconds.
- `ScrubberMarkers`: the lane above the bar, 10px tall. Optional: leave it out when there is nothing to mark, and the bar keeps its place.
  - `ScrubberMarker`: one marked time, an 8px `foreground-muted` square with an ink edge. It is a button the caller names and gives an action (seek to the comment, open it). `aria-current="true"` marks the comment being read, in `info`.
  - `ScrubberDraftMarker`: a time only its author sees yet, such as a comment saved as a draft: the same 8px square, empty, with a solid 1.5px `foreground-muted` edge. A button like `ScrubberMarker`, with the same hit area; `aria-current="true"` draws its edge in `info`. Empty is how a draft is drawn wherever it is marked. Its edge is solid, not dashed like a draft's pin on a page: at 8px a dashed edge breaks into four corners and reads as the full-screen icon ([Video](../../../../../design/patterns/video.md#drafts), [Comments](../../../../../design/patterns/comments.md#commenting-on-an-artifact)).
- `ScrubberControl`: the bar people press and drag. Required. Holds:
  - `ScrubberBuffered`: the loaded range ahead of the current time, `ink-16` over the `fill-medium` track. Optional.
  - `ScrubberIndicator`: the played part, `info` with an ink edge.
  - `ScrubberThumb`: the 14px paper sticker on the playhead, and the slider's focusable input.

## States

```example
scrubber/compositions/loading
```

- **Before the length is known** (`max` is `NaN`, while the metadata loads): the bar is disabled at 0 with no thumb, so nobody drags to a time that doesn't exist yet.
- **Focus:** the thumb takes the focus ring after keyboard navigation ([States](../../../../../design/foundations/states.md#focus)).

## Behavior

- Pressing the bar seeks there and starts a drag; `onValueChange` reports every time on the way, `onValueCommitted` the one the person let go at. Seek the video in `onValueChange`, so the picture follows the hand.
- Times are kept to the millisecond (`step` 0.001), so a drag lands on any frame. The arrow keys move `keyStep` seconds (5), Shift or Page Up / Page Down `largeKeyStep` (10), Home and End the start and the end.
- Pressing the bar moves focus to its thumb, as every slider does: the arrow keys then seek. The buttons around it don't take focus ([VideoControls](../video-controls/video-controls.md#behavior)).
- On a touch screen the bar's hit area grows to 34px tall and each marker's to 32px, without changing what is drawn.

## Accessibility

`Scrubber` is Base UI's Slider: the thumb is a native range input with `aria-valuetext`. Its value reads as the time (`0:42.567`, [Timecode](../timecode/timecode.md)) unless `getAriaValueText` says otherwise.

- Give `ScrubberThumb` an `aria-label` (Seek).
- Give each `ScrubberMarker` an `aria-label` that says whose comment and when (jason at 0:12.400), and the same text in its tooltip.
- Give each `ScrubberDraftMarker` an `aria-label` that says it is a draft and when (Your draft at 0:40.100).

## Rules

- Draw the bar across the whole control bar, from the first button's icon to the last one's, so the two edges line up ([Alignment](../../../../../design/foundations/alignment.md)).
- Mark only times people can do something with: comments, chapters. A marker is a button; a decorative tick is noise on a 6px bar.
- Keep the playhead a paper sticker in light and dark mode: on a dark bar a dark thumb disappears.
