---
title: VideoControls
summary: Raft's own control bar for a video, docked under the picture in a preview and over it in a message, with frame steps, the time to the millisecond, speed, volume, picture in picture and full screen.
status: experimental
aliases: [Video player, Player controls, Media controls, Control bar]
layer: core
category: inputs
related: [scrubber, timecode, dropdown-menu, message-attachment, lightbox, composer]
---

# VideoControls

VideoControls is the control bar of a video in Raft, drawn by Raft instead of the browser: the same bar on the web, in Raft Desktop and on a phone. It holds the [Scrubber](../scrubber/scrubber.md) and a row of buttons: play, the previous and the next frame, the time ([Timecode](../timecode/timecode.md)) and its menu, then speed, volume, picture in picture and full screen. In a file preview it is docked under the picture and always shown; on a video in a message it lies over the bottom of the picture.

```example
video-controls/compositions/docked
```

## When to use

| Situation                                                     | Use                                                                                                                     |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| A video in a file preview, where people review it and comment | VideoControls, docked                                                                                                   |
| A video in a message                                          | VideoControls, `placement="overlay"`                                                                                    |
| An audio file                                                 | Raft's audio bar: the Scrubber and a Timecode, without VideoControls ([Audio](../../../../../design/patterns/audio.md)) |

How the player, the comments and the composer work together is in [Video](../../../../../design/patterns/video.md).

## Anatomy

- `VideoControls`: the bar, a named group. Required.
- `Scrubber` with its parts: the progress bar, first in the bar.
- `VideoControlsRow`: the line of buttons under the scrubber. Its first and last icon buttons are pulled out by their icon inset, so their icons line up with the ends of the scrubber.
- `VideoControlsButton`: a frameless button of the bar. `size="icon"` (the default) for an icon with an `aria-label`; `size="text"` for a short mono value, the speed (`1×`) or a `Timecode`.
- `VideoControlsSpacer`: pushes what follows it to the end of the row.
- `useVideoPlayback`: take its `ref` out for the `<video>` and pass the rest around (`const { ref, ...playback } = useVideoPlayback({ frameRate })`; React's compiler treats an object whose member went to a `ref` as a ref). The headless state of the `<video>` (playing, length, buffered range, speed, volume, picture in picture) and its actions (play, seek, step a frame, step the speed). It changes on the video's events only, never every frame. The video element stays the source of truth; `getCurrentTime()` reads the time of the frame on screen in an event handler.
- `useVideoTime(playback)`: the current time, read every frame while the video plays; paused, the time of the frame on screen, as `getCurrentTime()`. Call it only in the small components that show it (the Scrubber, the Timecode), so they re-render alone ([Behavior](#behavior)).
- `useVideoShortcuts`: the player's keys as an `onKeyDown` for the region that holds the video ([Keyboard](#keyboard)).
- `useVideoControlsMenuFocus`: for a menu opened from the bar, gives focus back to where it was when the menu closes.
- `frameStepTime`, `frameMomentTime`: the time a frame step goes to, and the time a comment stores for a frame (its middle, to the millisecond). Both take the frame a time falls in the same way, so a step and a comment never disagree on which frame is showing.
- `videoFrameTime(element, frameRate)`: the time of the frame on screen, for a caller that keeps its own seek queue and steps from it.
- `PLAYBACK_RATES`: the speeds, 0.25× to 2×.

## Variants

| Variant               | Use for                                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| `placement="docked"`  | A preview: a bar of its own under the picture on `layer-canvas`, with a `line-seam` above it, always shown. |
| `placement="overlay"` | A video in a message: over the bottom of the picture on a dark scrim, in `foreground-on-hud`.               |

```example
video-controls/compositions/overlay
```

The overlay bar holds play, the scrubber without markers, the time to the second, speed and a button that opens the preview. Frame steps and comments are in the preview.

## Behavior

```example
video-controls/compositions/player
```

- A press with the mouse or a tap on a `VideoControlsButton` doesn't take focus. A person writing a comment can pause, step a frame or change the speed and keep typing where the caret was. The keyboard still reaches the buttons with Tab.
- A menu opened from the bar (speed, the time's menu) is a [DropdownMenu](../dropdown-menu/dropdown-menu.md) that opens above its button. With `useVideoControlsMenuFocus`, closing it returns focus to where it was before it opened (the composer), or to its button when it was opened from the keyboard; an item that moved focus itself keeps it there. Opened with the mouse, it gives focus back however it closes: Esc, an item, a click outside, or a second click on its button, so Space still plays and pauses afterwards.
- The time updates every frame while the video plays, so its milliseconds move. Only what calls `useVideoTime` re-renders each frame: keep the composer out of it, or a heavy composer stutters exactly while people type over a playing video. Read the time a comment takes with `getCurrentTime()` at the keystroke. `useVideoTime` reads the element only when it hears of a change and keeps the value in between: Safari extrapolates a playing video's `currentTime` on every read, and a time read at each render re-rendered until React gave up.
- A frame step pauses the video and goes to the middle of the next or previous frame (`frameStepTime`), so it never lands on the frame it left or drifts over many steps. Browsers don't report a video's frame rate: pass the file's own (`frameRate`), read from the file's headers (its container says it: MP4 `stts`, WebM DefaultDuration) so it is there from the first step. Measure it as the video plays only where the file doesn't say: nothing is measured before the first play, and a screen presents at most its refresh rate (a 120 fps video on a 60 Hz display measures 60). 30 is only a fallback: on a 24 or 25 fps video a step from it may repeat the same frame.
- Paused, the current frame is the one on screen, not the one `currentTime` falls in. A paused clock can sit just short of a frame's edge while the picture already shows that frame (0.6 ms on a 25 fps file on a Mac); a step from the clock went to the frame already showing, and a comment took the frame before it. So `useVideoPlayback` watches the frames the browser presents (`requestVideoFrameCallback`'s `mediaTime`), and paused, `getCurrentTime()`, `useVideoTime` and the frame steps read the frame the picture shows. Playing, and while a seek is on its way, they read the clock. Played to the end, `useVideoTime` reads the length, so the time and the scrubber reach the end; a step back or a comment still goes from the last frame. Where the browser doesn't report frames, a time up to 1 ms (at most a tenth of a frame) short of an edge counts as the frame after it.
- Picture in picture is Raft's own button: offer it only where `canPictureInPicture` says the browser has it. Full screen is the caller's: in Raft Desktop it takes the whole window.
- When the bar itself is narrower than 640px (a container query, not the window: a narrow column on a wide desktop counts too), it shows the current time without the length, and its buttons are 44px by touch, side by side with no gap. Leave volume and picture in picture out at that width (`@max-[40rem]/video-controls:hidden`; a phone has its own), so a 320px screen holds play, the frame steps, the time, speed and full screen.

### Keyboard

| Key                 | Does                                     |
| ------------------- | ---------------------------------------- |
| Space, K            | Play or pause                            |
| `,` `.`             | The previous frame, the next frame       |
| `<` `>`             | Slower, faster, through `PLAYBACK_RATES` |
| M                   | Mute                                     |
| F                   | Full screen                              |
| T                   | Put the current time on the comment      |
| ← → on the scrubber | 5 seconds back, forward                  |

No key fires from a text field, a textarea or editable content, so a person can type `,` `.` `k` and spaces in a comment while the video plays. Space on a focused button presses the button. A key with Cmd, Ctrl or Alt is left to the app and the browser.

## Accessibility

The bar is a `group`; give it an `aria-label` (Video controls). The scrubber is Base UI's Slider.

- Give every icon `VideoControlsButton` an `aria-label` that says what it does now (Pause while playing, Play while paused), and its shortcut in a tooltip.
- Mark toggles with `aria-pressed` (mute, picture in picture).
- Give the speed and time buttons an `aria-label` with their value (Speed 1×, Current time 0:42.567).

## Rules

- Draw Raft's own bar instead of the browser's `<video controls>`: the native bar differs in every browser, has no frame step or speed menu in Raft Desktop, and the native controls there have crashed the app on macOS.
- Keep the docked bar shown while the video plays. Reviewers watch the time and the markers; a bar that hides makes them move the mouse to read them.
- Keep product words (Seek, Speed, Normal, Comment at) in the app; the bar takes them as children and labels.
