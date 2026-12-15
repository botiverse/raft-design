---
title: Audio
summary: How an audio file plays in a message: one line on the file's card, built from the parts of the video bar (play, the Scrubber, the Timecode), with no volume of its own.
---

# Audio

People send audio files: a voice memo, a jingle for a demo, a take to review. In a message the file is a card with its name and download, and under them a bar to play it right there. Raft draws that bar itself, from the same parts as the [video](./video.md) bar, so audio and video look and behave alike, the same on the web, in Raft Desktop and on a phone.

## When it applies

An audio file attached to a message. It doesn't cover the sound of a video, which plays with the video's own bar ([VideoControls](../../packages/ui/src/components/video-controls/video-controls.md)).

## Structure

- **The card:** the file's type icon, its name and "Audio file", and the download at the end ([MessageAttachment](../../packages/ui/src/components/message-attachment/message-attachment.md)).
- **The bar**, one line on a `fill-muted` well under the name:
  - play and pause: a ghost icon button (`icon-md`), named for what it does now (Play audio, Pause audio);
  - the [Scrubber](../../packages/ui/src/components/scrubber/scrubber.md), filling the line: the played part, the buffered range and the paper thumb, without markers;
  - the [Timecode](../../packages/ui/src/components/timecode/timecode.md) to the second (`precision="seconds"`): the current time, then the length after a slash in the hint colour (`0:47 / 3:12`).

The bar is composed from those parts, not from `VideoControls`: its root is a video's (a scrim over the picture, or a docked bar under it), and an audio card has no picture.

## Rules

- Draw Raft's bar, not the browser's `<audio controls>`. The native bar differs in every browser, and its menu has crashed Raft Desktop on macOS. Keep the `<audio>` element hidden and drive it from the bar.
- Keep the bar on one line at every width. The time is mono and tabular and never wraps: a time on two lines reads as two values. Give the Scrubber the room that's left; on a phone it is shorter, not on a line of its own.
- Show the length at every width. The video bar drops it below 640px to make room for its buttons; the audio bar has one button, and with no picture the length is what people read to know how long the sound is.
- Leave volume out, as on the video bar in a message: the device's volume is the one people use, and a phone's is in its buttons. If people need it, add a mute button (`aria-pressed`) at the end of the line, not a slider.
- Use the Scrubber's thumb and colours as they are. A square or outlined thumb, a framed play button or a second colour for progress makes audio look like a different player from video.
- Keep it playing while the message scrolls out of view in a long conversation; scrolled back, the bar picks up where the sound is.
- Play one sound at a time. Starting another audio or video (in a message or in the preview) pauses the one playing, here or out of view.
- Give the play button a finger's target by touch, as the video bar's buttons have: `icon-md` is drawn 32px there and its hit area reaches 44px ([Button](../../packages/ui/src/components/button/button.md)). Don't make it a bigger button: the line keeps the height of the well.

## Keys

The play button and the Scrubber's thumb take focus with Tab, in that order. A press on the play button takes focus too, unlike the video bar's buttons, which leave it where it was because the video around them has keys of its own (Space, K). The audio bar has no keys around it, so Space and Enter on the focused button are how the keyboard pauses it again. On the thumb, ← → move 5 seconds, Shift 10, Home and End go to the start and the end ([Scrubber](../../packages/ui/src/components/scrubber/scrubber.md#behavior)).

## Related

- [Video](./video.md): the video player, whose parts this bar shares.
- [Scrubber](../../packages/ui/src/components/scrubber/scrubber.md), [Timecode](../../packages/ui/src/components/timecode/timecode.md): the parts.
- [MessageAttachment](../../packages/ui/src/components/message-attachment/message-attachment.md): files in a message.
