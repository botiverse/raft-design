---
title: Video
summary: How people watch, step through and comment on a video in Raft: Raft’s own control bar, times to the millisecond, a comment that takes its time at the first keystroke while the video plays on, drafts sent together, and the keys.
---

# Video

People send videos to be reviewed: a take, a screen recording, an experiment's camera. Reviewing means watching, stopping on a frame, and saying something about that moment. Raft draws its own player for this, the same on the web, in Raft Desktop and on a phone: a control bar under the picture, times to the millisecond, and comments that remember when they are about. People keep watching while they write; the video doesn't stop because someone started typing.

## When it applies

A video file in Raft: in a message, and in the file preview it opens. It doesn't cover an audio file, whose bar is built from the same parts ([Audio](./audio.md)), or a video inside an Artifact's page, which draws its own.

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

## Drafts

A reviewer often goes through a whole take before saying anything: a note at 0:12, another at 0:40, a third at 1:05, then all of them at once. Sent one by one, each note wakes the agent, which starts on the first before the rest arrive. So comments on a video can be saved as drafts and sent together, the way [comments on an Artifact](./comments.md#commenting-on-an-artifact) are, and people never pick between the two before they start (itsdaria18, approved by artin, 2026-12-18, #triage:#921).

- Give the composer two buttons, Send and Save draft. Once there is a draft, Enter saves a draft and ⌘Enter sends, so a batch isn't sent half-written. Either one gives focus back to the video, as Enter does without drafts.
- Where Enter is a new line (for someone who set ⌘Enter to send, and in the expanded composer), it stays one: ⌘Enter still sends, and Save draft is its button only. A key that sometimes types a line and sometimes files a draft loses words.
- Each draft keeps its own time, taken at its first keystroke as any comment's is, its text and its images.
- Show a draft in the comment column in time order among the posted comments, marked "Draft · only you see it", and on the scrubber as an empty marker, only its edge drawn ([ScrubberDraftMarker](../../packages/ui/src/components/scrubber/scrubber.md)), as a draft's pin on an Artifact page is empty. The edge is solid: an 8px square with a dashed edge reads as the full-screen icon. Drafts at the same time keep the order they were made in.
- A draft without a time (its time chip removed with ×) sits at the top of the column, where posted comments without a time sit, and has no marker on the scrubber.
- Clicking a draft puts it back in the composer with its time; Save draft then replaces it. If the composer already holds words, save them first: as a new draft with their own time, or into the draft they are an edit of. Opening a draft never overwrites what someone was typing.
- While there are drafts, show one row just above the composer with Discard and Send N ("Send 2"). Label Send with its count and nothing else. The row goes when there are no drafts, so a video nobody is batching notes on has no extra row.
- Send N sends the drafts with no confirmation, as one batch in time order, drafts without a time first, so whoever they reach is notified once, not once per draft. If it stops partway, what was posted stays posted and leaves the drafts; the rest stay, and the row says "Couldn't send drafts" and keeps Discard, with Retry in Send N's place: one action, not Retry beside a Send that does the same (Jasper, 2026-12-18, slock#19524). Retry sends only what is left and never posts a draft twice.
- Delete a draft from its row without asking; the toast ("Draft deleted") has Undo. A draft with images asks first, because its uploads go with it. Discard asks in place before it throws all the drafts away ([Confirming](./feedback.md#confirming)).
- Keep drafts with the person's account, not the device, so they are there after a reload or on another device. Only their author sees them. Like an Artifact's, they are capped per person and video (50) and deleted after 30 days without a change: a draft nobody returned to in a month is abandoned, not a batch in progress.
- Except on a phone, the text left unsent in the composer is not a saved draft: it stays in the composer, as a message composer's does.
- On a phone there is no Save draft button and no row, as for comments on a document ([On a phone](./comments.md#on-a-phone)): closing the box with words in it saves them as a draft, and the status line says "2 unsent drafts · Send".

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
