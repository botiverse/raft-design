---
title: Video
summary: How people watch, step through and comment on a video in Raft: Raft's own control bar, times to the millisecond, a comment that takes its time at the first keystroke while the video plays on, and the keys.
---

# Video

People send videos to be reviewed: a take, a screen recording, an experiment's camera. Reviewing means watching, stopping on a frame, and saying something about that moment. Raft draws its own player for this, the same on the web, in Raft Desktop and on a phone: a control bar under the picture, times to the millisecond, and comments that remember when they are about. People keep watching while they write; the video doesn't stop because someone started typing.

## When it applies

A video file in Raft: in a message, and in the file preview it opens. It doesn't cover audio, which keeps the native `<audio controls>` ([MessageAttachment](../../packages/ui/src/components/message-attachment/message-attachment.md)), or a video inside an Artifact's page, which draws its own.

## Structure

```example
video-controls/compositions/player
```

- **In the preview:** the picture, then [VideoControls](../../packages/ui/src/components/video-controls/video-controls.md) docked under it: the [Scrubber](../../packages/ui/src/components/scrubber/scrubber.md) with a marker per comment, then play, the previous and next frame, the [Timecode](../../packages/ui/src/components/timecode/timecode.md) and its menu, and at the end speed, volume, picture in picture and full screen. To the right, the comments on the video, and under them the [Composer](../../packages/ui/src/components/composer/composer.md).
- **In a message:** the picture with VideoControls over its bottom (`placement="overlay"`): play, the scrubber, the time, speed, and the button that opens the preview.

## Rules

- Draw Raft's bar, not the browser's. The native bar differs in each browser, has no speed menu or frame step in Raft Desktop, and puts its own menus where Raft can't style or test them.
- Dock the bar under the picture in the preview and keep it shown. A reviewer reads the time and the markers while the video plays; a bar that fades out over the picture hides them and covers the bottom of the frame.
- Write times to the millisecond (`0:42.567`) in the bar, on comments and in links. People comment on frames, and at 30 frames a second a whole second is 30 different frames.
- Offer speeds from 0.25× to 2× in Raft's own menu from a `1×` button; `<` and `>` step through them.
- Step frame by frame with the buttons and `,` `.`. A step pauses the video: a frame is something you look at. Step by the file's own frame rate, read from the file's headers so a step is right before the video has played; a rate measured while it plays comes too late and is capped by the screen (a 120 fps video on a 60 Hz display measures 60). A guessed 30 may repeat the same frame on a 24 or 25 fps video.
- Paused, "the current frame" is the frame on screen. The step starts from it, the time on the bar shows it, and "Comment at" puts it on the comment. The video's clock can sit just short of the frame the picture shows; a reviewer comments on what they see.
- Keep frame steps and comments in the preview. The bar on a message is for watching; reviewing opens the preview.

## Commenting at a time

```example
chat-composer/compositions/composer-anchor
```

- Take the comment's time at its first keystroke, not when it is sent: what the person is writing about is on screen when they start. Show it at the top of the composer as a [ComposerAnchor](../../packages/ui/src/components/composer/composer.md#a-time-or-a-passage-the-message-is-about) (`at 0:42.567`), with × to comment without a time.
- Keep the video playing while the person types. Frame.io and Loom pause it; Raft doesn't, because the person may want to describe what happens next, and the pause is one key away.
- Let the person move the time: clicking the time on the bar (or `T`) opens its menu, whose first item puts the current frame on the comment. The same menu copies the time, or a link that opens the video at it.
- Put a comment's time at the start of its text, as a button that plays from there, and its marker on the scrubber.

## Focus and keys

- While the composer has focus, no video key fires: people type `,` `.` `k` and spaces in comments.
- Esc in the composer returns focus to the video and leaves it playing. In the preview, the first Esc leaves the composer and only the next one closes the preview: the composer's Esc is handled there and goes no further, so a person who meant to stop typing doesn't lose the video.
- Enter sends the comment and returns focus to the video, so the next key steps or pauses again.
- Clicking a button of the bar doesn't take focus from the composer: the caret stays where it was while the person pauses or steps. A menu opened from the bar gives focus back to the composer however it closes, a second click on its button included.
- Outside a text field: Space or K plays and pauses, `,` `.` step a frame, `<` `>` change the speed, M mutes, F goes full screen, T puts the time on the comment. The full table is in [VideoControls](../../packages/ui/src/components/video-controls/video-controls.md#keyboard).

## Wide and narrow

- **From 1024px:** the picture and its bar on the left, the comments in a column on the right.
- **Below 1024px, and on a phone:** one column: the picture, its bar, the comments, the composer. A bar narrower than 640px (its own width, not the window's) shows the current time without the length, and its buttons are 44px by touch. A 320px screen keeps play, the frame steps, the time, speed and full screen; volume is the phone's.
- **Raft Desktop:** full screen takes the whole window.

## Related

- [VideoControls](../../packages/ui/src/components/video-controls/video-controls.md), [Scrubber](../../packages/ui/src/components/scrubber/scrubber.md), [Timecode](../../packages/ui/src/components/timecode/timecode.md): the parts.
- [Comments](./comments.md): comments on a document, in its margin.
- [MessageAttachment](../../packages/ui/src/components/message-attachment/message-attachment.md): files in a message.
