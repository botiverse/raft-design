---
title: VideoControls
summary: Raft 自己的视频控制栏，在预览里停靠在画面下方，在消息里盖在画面上，带逐帧步进、精确到毫秒的时间、速度、音量、画中画和全屏。
sourceHash: 8b8faaf2
---

# VideoControls

VideoControls 是 Raft 里视频的控制栏，由 Raft 自己画，而不是由浏览器画：在网页、Raft Desktop 和手机上是同一条控制栏。它包含 [Scrubber](../scrubber/scrubber.md) 和一排按钮：播放、上一帧和下一帧、时间（[Timecode](../timecode/timecode.md)）和它的菜单，然后是速度、音量、画中画和全屏。在文件预览里，它停靠在画面下方，一直显示；在消息里的视频上，它盖在画面底部。

```example
video-controls/compositions/docked
```

## 何时使用 {#when-to-use}

| 情况 | 使用 |
| --- | --- |
| 文件预览里的视频，人们在那里审看并评论 | VideoControls，停靠式 |
| 消息里的视频 | VideoControls，`placement="overlay"` |
| 音频文件 | Raft 的音频控制栏：Scrubber 加 Timecode，不用 VideoControls（[Audio](../../../../../design/patterns/audio.md)） |

播放器、评论和消息输入框怎么配合，见[视频](../../../../../design/patterns/video.md)。

## 结构 {#anatomy}

- `VideoControls`：控制栏，一个有名称的组。必需。
- `Scrubber` 及其部件：进度条，控制栏里的第一项。
- `VideoControlsRow`：进度条下方的那一行按钮。它的第一个和最后一个图标按钮按各自的图标内缩向外拉出，这样它们的图标与进度条的两端对齐。
- `VideoControlsButton`：控制栏上无边框的按钮。`size="icon"`（默认）用于带 `aria-label` 的图标；`size="text"` 用于一个短的等宽数值：速度（`1×`）或一个 `Timecode`。
- `VideoControlsSpacer`：把它后面的东西推到这一行的末尾。
- `useVideoPlayback`：把它的 `ref` 取出来给 `<video>`，其余的传下去（`const { ref, ...playback } = useVideoPlayback({ frameRate })`；React 编译器会把某个成员交给了 `ref` 的对象当成 ref）。它提供 `<video>` 不带界面的（headless）状态（是否在播放、时长、已缓冲的范围、速度、音量、画中画）和它的操作（播放、跳转、逐帧步进、把速度调一档）。它只在视频的事件上变化，从不每一帧都变。视频元素仍然是唯一的事实来源；在事件处理函数里，`getCurrentTime()` 读出屏幕上那一帧的时间。
- `useVideoTime(playback)`：当前时间，视频播放时每一帧都读一次；暂停时是屏幕上那一帧的时间，和 `getCurrentTime()` 一样。只在显示它的几个小组件里调用（Scrubber、Timecode），这样只有它们重新渲染（[行为](#behavior)）。
- `useVideoShortcuts`：播放器的按键，作为装着视频的那块区域的 `onKeyDown`（[键盘](#keyboard)）。
- `useVideoControlsMenuFocus`：用于从控制栏打开的菜单，菜单关闭时把焦点还给它原来所在的地方。
- `frameStepTime`、`frameMomentTime`：逐帧步进要去的时间，以及评论为一帧保存的时间（这一帧的中点，精确到毫秒）。两者用同样的方式判断一个时间落在哪一帧，所以步进和评论对正在显示的是哪一帧从不会有分歧。
- `videoFrameTime(element, frameRate)`：屏幕上那一帧的时间，用于自己维护跳转队列、并从队列出发步进的调用方。
- `PLAYBACK_RATES`：各档速度，0.25× 到 2×。

## 变体 {#variants}

| 变体 | 用于 |
| --- | --- |
| `placement="docked"` | 预览：画面下方单独的一条控制栏，在 `layer-canvas` 上，上方有一条 `line-seam`，一直显示。 |
| `placement="overlay"` | 消息里的视频：盖在画面底部，在深色遮罩上，用 `foreground-on-hud`。 |

```example
video-controls/compositions/overlay
```

覆盖式控制栏包含播放、不带标记的进度条、精确到秒的时间、速度，以及一个打开预览的按钮。逐帧步进和评论在预览里。

## 行为 {#behavior}

```example
video-controls/compositions/player
```

- 用鼠标按下或用手指点按 `VideoControlsButton` 不会获得焦点。正在写评论的人可以暂停、逐帧步进或改变速度，然后在光标原来的位置接着输入。键盘仍然可以用 Tab 到达这些按钮。
- 从控制栏打开的菜单（速度、时间的菜单）是一个在它的按钮上方打开的 [DropdownMenu](../dropdown-menu/dropdown-menu.md)。配合 `useVideoControlsMenuFocus`，关闭它会把焦点还给打开前所在的地方（消息输入框）；如果是用键盘打开的，就还给它的按钮；自己移动了焦点的菜单项让焦点留在那里。用鼠标打开时，不管怎么关闭，它都会把焦点还回去：Esc、一个菜单项、点击外部，或者再点一次它的按钮，所以之后 Space 仍然能播放和暂停。
- 视频播放时，时间每一帧都更新，所以毫秒在走。每一帧只有调用了 `useVideoTime` 的部分重新渲染：不要让消息输入框在其中，否则人们对着播放中的视频打字时，较重的消息输入框正好会在这时卡顿。评论要取的时间，在按键的那一刻用 `getCurrentTime()` 读。`useVideoTime` 只在得知时间有变化时才读取元素，两次之间保留读到的值：Safari 每次读取都会推算正在播放的视频的 `currentTime`，而每次渲染都读一次时间，曾经让它一直重新渲染，直到 React 放弃。
- 逐帧步进会暂停视频，并跳到下一帧或上一帧的中点（`frameStepTime`），所以它从不落在刚离开的那一帧上，步进多次也不会漂移。浏览器不报告视频的帧率：传入文件自己的帧率（`frameRate`），从文件头里读出来（容器里写着：MP4 的 `stts`、WebM 的 DefaultDuration），这样第一次步进时就有。只在文件没写的地方，才在视频播放时测量：第一次播放之前什么都量不到，而屏幕呈现帧最多只到它的刷新率（120 fps 的视频在 60 Hz 的显示器上量出来是 60）。30 只是一个兜底值：在 24 或 25 fps 的视频上，用它步进可能会重复同一帧。
- 暂停时，当前帧是屏幕上的那一帧，而不是 `currentTime` 所在的那一帧。暂停的时钟可能停在离一帧的边界差一点的地方，而画面已经显示了那一帧（Mac 上一个 25 fps 的文件差 0.6 ms）；从时钟出发，步进会去到已经在显示的那一帧，评论会取到它前面的那一帧。所以 `useVideoPlayback` 会观察浏览器呈现的帧（`requestVideoFrameCallback` 的 `mediaTime`）；暂停时，`getCurrentTime()`、`useVideoTime` 和逐帧步进读的是画面显示的那一帧。播放时，以及跳转还在进行中时，它们读时钟。播放到结尾时，`useVideoTime` 读的是时长，这样时间和进度条都能走到底；往回步进或评论仍然从最后一帧算起。在浏览器不报告帧的地方，离边界差不到 1 ms（最多一帧的十分之一）的时间，算作边界之后的那一帧。
- 画中画是 Raft 自己的按钮：只在 `canPictureInPicture` 表明浏览器支持时提供它。全屏由调用方负责：在 Raft Desktop 里，它占满整个窗口。
- 控制栏本身比 640px 窄时（这是容器查询，不看窗口：宽桌面上的一个窄列也算），它只显示当前时间、不显示时长，按钮在触屏上是 44px，并排放，没有间隔。在这个宽度下不放音量和画中画（`@max-[40rem]/video-controls:hidden`；手机有自己的音量和画中画），这样 320px 的屏幕放得下播放、逐帧步进、时间、速度和全屏。

### 键盘 {#keyboard}

| 按键 | 作用 |
| --- | --- |
| Space、K | 播放或暂停 |
| `,` `.` | 上一帧、下一帧 |
| `<` `>` | 按 `PLAYBACK_RATES` 调慢、调快 |
| M | 静音 |
| F | 全屏 |
| T | 把当前时间放到评论上 |
| 进度条上的 ← → | 后退、前进 5 秒 |

焦点在文本框、多行文本框或可编辑内容里时，这些按键都不触发，所以视频播放时，人可以在评论里输入 `,` `.` `k` 和空格。焦点在按钮上时，按 Space 会按下这个按钮。带 Cmd、Ctrl 或 Alt 的按键留给 App 和浏览器。

## 无障碍 {#accessibility}

控制栏是一个 `group`；给它一个 `aria-label`（Video controls）。进度条是 Base UI 的 Slider。

- 给每个图标 `VideoControlsButton` 一个说明它现在做什么的 `aria-label`（播放时是 Pause，暂停时是 Play），并在工具提示里写出它的快捷键。
- 用 `aria-pressed` 标出开关类按钮（静音、画中画）。
- 给速度和时间按钮一个带上它们的值的 `aria-label`（Speed 1×、Current time 0:42.567）。

## 规则 {#rules}

- 画 Raft 自己的控制栏，不用浏览器的 `<video controls>`：原生控制栏在每个浏览器里都不一样，在 Raft Desktop 里没有逐帧步进和速度菜单，而且在 macOS 上，那里的原生控件曾让 App 崩溃。
- 视频播放时，停靠式控制栏保持显示。审看的人要看时间和标记；会隐藏的控制栏让他们得移动鼠标才能看到。
- 产品用语（Seek、Speed、Normal、Comment at）留在 App 里；控制栏通过子元素和标签接收它们。
