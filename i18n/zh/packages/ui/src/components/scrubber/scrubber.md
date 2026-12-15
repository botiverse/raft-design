---
title: Scrubber
summary: 视频的进度条，人们拖动或点击它来跳转；它显示已缓冲的范围，上方还有标出视频上各条评论的标记。
sourceHash: 121496f9
---

# Scrubber

Scrubber 是视频下方的那条进度条，显示视频播放到了哪里，也让人移到想去的地方：拖动滑块、点击进度条上的任意位置，或者用方向键。在已播放的部分后面，它显示视频已经加载了多少；在它上方的一条窄道里，小方块标出人们评论过的时间。

```example
scrubber/compositions/preview
```

## 何时使用 {#when-to-use}

| 情况 | 使用 |
| --- | --- |
| 视频播放到哪里，以及在视频里跳转 | Scrubber，放在 [VideoControls](../video-controls/video-controls.md) 里 |
| 音频播放到哪里，以及在音频里跳转 | Scrubber，放在 Raft 的音频控制栏里（[Audio](../../../../../design/patterns/audio.md)） |
| 一项任务进行到哪一步（上传、转换） | [Progress](../progress/progress.md) |
| 额度用了多少 | [Meter](../meter/meter.md) |

## 结构 {#anatomy}

- `Scrubber`：覆盖视频整个时长的滑块（Base UI Slider）。必需。它由视频控制：`value` 是当前时间，`max` 是时长，单位都是秒。
- `ScrubberMarkers`：进度条上方的窄道，高 10px。可选：没有要标记的东西时就不放，进度条的位置保持不变。
  - `ScrubberMarker`：一个被标记的时间，一个 8px、带墨色边框的 `foreground-muted` 方块。它是一个按钮，由调用方命名并给它一个操作（跳到这条评论、打开它）。`aria-current="true"` 标出正在读的那条评论，用 `info`。
- `ScrubberControl`：人们按下和拖动的进度条。必需。包含：
  - `ScrubberBuffered`：当前时间之后已加载的范围，在 `fill-medium` 的轨道上用 `ink-16`。可选。
  - `ScrubberIndicator`：已播放的部分，用 `info`，带墨色边框。
  - `ScrubberThumb`：播放头上 14px 的纸面色贴纸，也是滑块可获得焦点的输入元素。

## 状态 {#states}

```example
scrubber/compositions/loading
```

- **还不知道时长时**（`max` 是 `NaN`，元数据加载期间）：进度条禁用，停在 0，没有滑块，这样没人能拖到一个还不存在的时间。
- **焦点：** 键盘导航之后，滑块显示焦点环（[状态](../../../../../design/foundations/states.md#focus)）。

## 行为 {#behavior}

- 按下进度条会跳到那里并开始拖动；`onValueChange` 报告途中的每一个时间，`onValueCommitted` 报告人松手时的那个时间。在 `onValueChange` 里让视频跳转，这样画面跟着手走。
- 时间精确到毫秒（`step` 0.001），所以拖动可以落在任何一帧上。方向键移动 `keyStep` 秒（5 秒），按住 Shift，或者按 Page Up / Page Down，移动 `largeKeyStep` 秒（10 秒），Home 和 End 到开头和结尾。
- 按下进度条会把焦点移到它的滑块上，所有滑块都是这样：之后方向键就用来跳转。它周围的按钮不获得焦点（[VideoControls](../video-controls/video-controls.md#behavior)）。
- 在触屏上，进度条的点击区域增高到 34px，每个标记的点击区域增大到 32px，画出来的样子不变。

## 无障碍 {#accessibility}

`Scrubber` 就是 Base UI 的 Slider：滑块是一个带 `aria-valuetext` 的原生 range 输入元素。它的值读作时间（`0:42.567`，[Timecode](../timecode/timecode.md)），除非 `getAriaValueText` 另有规定。

- 给 `ScrubberThumb` 一个 `aria-label`（Seek）。
- 给每个 `ScrubberMarker` 一个说出是谁的评论、在什么时间的 `aria-label`（jason at 0:12.400），并在它的工具提示里用同样的文字。

## 规则 {#rules}

- 进度条横跨整条控制栏，从第一个按钮的图标画到最后一个按钮的图标，让两端对齐（[对齐](../../../../../design/foundations/alignment.md)）。
- 只标记人们能拿来做点什么的时间：评论、章节。标记是一个按钮；装饰性的刻度在 6px 的进度条上只是干扰。
- 播放头在浅色和深色模式下都保持纸面色贴纸：在深色的进度条上，深色的滑块会看不见。
