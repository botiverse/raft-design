---
title: Timecode
summary: 视频里的一个时间，用等宽数字写到毫秒（0:42.567），后面跟着视频的时长，用于控制栏、评论和指向某一刻的链接。
sourceHash: 95e82959
---

# Timecode

时间码（Timecode）是视频里的一个时间，按人们平常说时间的方式写，精确到毫秒：`0:42.567`，满一小时起写成 `1:02:03.004`。在控制栏上，它显示当前时间，以及提示色的斜杠后面视频的时长。人们逐帧审看视频，针对某一帧的评论需要这一帧的时间，而不是它所在的那一秒。

```example
timecode/compositions/preview
```

## 何时使用 {#when-to-use}

| 情况 | 使用 |
| --- | --- |
| 视频里的一个时间：控制栏、评论、链接 | Timecode |
| 消息或评论是什么时候发出的 | 消息或评论自己的时间（`CommentEntryTime`） |

## 结构 {#anatomy}

- `Timecode`：放时间的那一行，用等宽字体，数字等宽。必需。`precision="seconds"` 在放不下的地方（消息里的视频）去掉毫秒。
- `TimecodeCurrent`：视频当前所在的时间，一个带 ISO 8601 时长（`PT42.567S`）的 `<time>`。
- `TimecodeDuration`：时长，跟在一个 `/` 后面，用 `foreground-hint`。可选。比 640px 窄的控制栏会隐藏它，所以手机或一个窄列只显示当前时间。
- `formatTimecode(seconds, { precision })` 为调用方自己的文案写出同样的文字：工具提示、菜单项、`aria-label`、链接。

## 行为 {#behavior}

```example
timecode/compositions/time-menu
```

- 在控制栏上，时间是一个按钮，打开一个菜单：把这个时间放到正在写的评论上（`T`）、复制时间、复制这一刻的链接。菜单是调用方的 [DropdownMenu](../dropdown-menu/dropdown-menu.md)，配上 `useVideoControlsMenuFocus`，这样正在写评论的人不会丢掉光标（[VideoControls](../video-controls/video-controls.md#behavior)）。
- 数字等宽，所以每一帧都在变的时间不会让它后面的按钮移动。
- 还不是数字的时间（视频加载时的 `NaN`）和负的时间都读作 `0:00.000`。

## 内容 {#content}

- 不到一小时写成 `m:ss.mmm`，满一小时写成 `h:mm:ss.mmm`，第一个单位不补前导零。用 `formatTimecode`，不要自己再写一遍这个格式。
- 在时间周围的文字里说明这个时间是做什么的（「at 0:42.567」「Comment at 0:42.567」）；时间码本身只有数字。

## 无障碍 {#accessibility}

Timecode 是文字：读屏软件读出它的数字。它是一个按钮唯一的内容时，给这个按钮一个说明这个时间是什么的 `aria-label`（Current time 0:42.567）。
