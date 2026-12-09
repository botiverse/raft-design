---
title: Timecode
summary: A time in a video in mono figures, to the millisecond (0:42.567), with the video's length after it, for the control bar, a comment and a link to a moment.
status: experimental
aliases: [Time, Timestamp, Current time, Duration]
layer: core
category: data-display
related: [video-controls, scrubber, composer]
---

# Timecode

A timecode is a time in a video, written the way people say it and to the millisecond: `0:42.567`, `1:02:03.004` from an hour. On the control bar it shows the current time and, after a slash in the hint colour, the video's length. People review video frame by frame, and a comment about a frame needs the frame's time, not the second it falls in.

```example
timecode/compositions/preview
```

## When to use

| Situation                                             | Use                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| A time in a video: the control bar, a comment, a link | Timecode                                                     |
| When a message or a comment was sent                  | The message's or the comment's own time (`CommentEntryTime`) |

## Anatomy

- `Timecode`: the mono, tabular line that holds the times. Required. `precision="seconds"` drops the milliseconds where there is no room (a video in a message).
- `TimecodeCurrent`: the time the video is at, a `<time>` with an ISO 8601 duration (`PT42.567S`).
- `TimecodeDuration`: the length, after a `/`, in `foreground-hint`. Optional. A control bar narrower than 640px hides it, so a phone or a narrow column shows the current time only.
- `formatTimecode(seconds, { precision })` writes the same text for the caller's own copy: a tooltip, a menu item, an `aria-label`, a link.

## Behavior

```example
timecode/compositions/time-menu
```

- On the control bar the time is a button that opens a menu: put this time on the comment being written (`T`), copy the time, copy a link to this moment. The menu is the caller's [DropdownMenu](../dropdown-menu/dropdown-menu.md), with `useVideoControlsMenuFocus` so a person typing a comment keeps the caret ([VideoControls](../video-controls/video-controls.md#behavior)).
- The figures are tabular, so a time that changes every frame doesn't shift the buttons after it.
- A time that isn't a number yet (`NaN` while the video loads) and a negative one read as `0:00.000`.

## Content

- Write `m:ss.mmm` below an hour and `h:mm:ss.mmm` from an hour, with no leading zero on the first unit. Use `formatTimecode` rather than writing the format again.
- Say what the time is for in the words around it ("at 0:42.567", "Comment at 0:42.567"); the timecode itself is only figures.

## Accessibility

Timecode is text: a screen reader reads its figures. Where it is a button's only content, give the button an `aria-label` that says what the time is (Current time 0:42.567).
