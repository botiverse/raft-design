---
title: 震感
summary: Raft 的 App 什么时候震、用 4 档震感里的哪一档、在哪一帧震，以及在 iOS、Android 和网页上永远不震的时刻。
sourceHash: f3f6bef6
---

# 震感

Raft 里的一次震动只表示一件事：某件事生效了。长按被识别、操作成功、手势越过了触发点，或者拖动挪了一格。普通点按、发送、滚动和导航都不震，所以人们感到震动时可以相信它。每次震动都是 4 档之一，用平台自己的反馈，在画面定在新状态的那一帧播放。

移动 App 通过 `RaftHaptics` 播放这几档。网页只在 Android 浏览器上播放 2 处 `threshold`（[平台](#platforms)）。这些规则来自移动 App 的震感方案，Artea 于 2026-12-02 批准（#proj-mobile:#467，#proj-mobile:bed33cf8），沿用了 artin 为 `RaftHaptics` 定下的克制（#proj-mobile:#50）。

## 原则 {#principles}

- **只在一件事生效的那一下震。** 一次震动表示「打开了」「成了」「越过触发点了」或「挪了一格」。每次点按都震，震动就成了噪音，真正要紧的那一下反而没人注意。
- **4 档，不加别的。** 每次震动都是 `longPress`、`threshold`、`tick` 或 `result`（[四档](#the-four-tiers)）。新的场景按意思从中挑一档；不要加第五档，也不要自己定震动模式。
- **在画面定下来的那一帧。** 震动和展示新状态的动画落在同一帧，绝不晚到手指松开时（[时机](#timing)）。
- **用平台的反馈。** 每一档都用系统自带的反馈 API 播放，绝不用自定义的震动模式，这样 Raft 摸起来和手机上其他地方一样，关掉了触感反馈的人也什么都感觉不到（[平台](#platforms)）。
- **画面上也总会说一遍。** 震动重复的是画面上已经显示的东西；它从不单独传达信息（[无障碍](#accessibility)）。

## 四档 {#the-four-tiers}

| 档位 | 意思 | 例子 |
| --- | --- | --- |
| `longPress` | 长按被识别，有东西被拿起或打开。 | 一条消息的菜单打开；一项被拿起来排序。 |
| `threshold` | 手势越过触发点。 | 一行侧滑过了执行操作的位置；下拉过了刷新的位置；按住听写时，录音开始和结束。 |
| `tick` | 拖动挪了一格或一档。另外还有已定的 3 种点按：iOS 上的开关、回应，以及把任务勾为完成。 | 排序时一项越过下一格；分档滑块吸附到下一档；滚轮选择器转到下一项。 |
| `result` | 一个看不到结果、或结果稍后才回来的操作成功或失败：`result(true)` 或 `result(false)`。 | 复制到剪贴板；手指离开后服务器拒绝了一条消息。 |

- 在手势越过触发点的那一帧播放 `threshold`，而不是手指松开时：手指得在松开之前就知道松开会不会执行。
- 每越过一次只播放一次 `threshold`，手指在线上来回移动时不要一直震。在移动 App 里，手势在触发点周围留一小段死区（迟滞），只有明显退出死区才会解除。手势可以收回时（例如 Android 上的下拉、一行的侧滑），解除之后再次越过会重新就绪，再播放一次 `threshold`。手势会锁定时（例如 iOS 上的下拉，[导航](../patterns/navigation.md#refreshing)），只播放一次。在网页上，下拉和侧滑就在线本身就绪和解除（[PullToRefresh](../../packages/ui/src/components/pull-to-refresh/pull-to-refresh.md#on-android)）。
- 拖动每进入一格或一档播放一次 `tick`，格与格之间和松手时都不震。拖得太快、一帧里越过好几格时只播放 1 次，以免便宜的马达把它们糊成一长串震动。
- `tick` 用于拖动，点按只在 [Raft 在哪里震](#where-raft-vibrates) 里已定的 3 种情况下用。其他只能点按的离散控件，例如倍速按钮，属于普通点按，不震：新值立刻就显示在画面上。
- 只在结果在人看着的地方看不到、或在手指离开后才回来时播放 `result`：剪贴板在画面上什么都不改变，稍后才回来的拒绝找到的是一个在看别处的人。点完立刻在按钮旁边显示的错误，人还看着它，不震。

## 时机 {#timing}

震动和让画面定下来的动画落在同一帧，手和眼睛感到的是同一件事。

- 在组件文档和本页的表格里写明那一帧（[Raft 在哪里震](#where-raft-vibrates)）：菜单出现的那一帧、侧滑按钮铺满整行的那一帧、表情 pill 弹起的那一帧。
- 对于从服务器回来的结果，那一帧是显示结果的那一帧，不是发起请求的那次点按。
- 开启减弱动态效果时，在新状态出现的那一帧播放：动画关掉了，震动仍然保留。
- 在 iOS 上，连续手势（下拉、侧滑、拖动、滑块）开始时就预热反馈生成器，这样第一下 `threshold` 或 `tick` 不会迟到。

## Raft 在哪里震 {#where-raft-vibrates}

这张表列出 Raft 震的每一个地方。表里没有的界面不震；要加一处，就在这里加一行，写明档位和那一帧。

| 组件或界面 | 档位 | 那一帧 |
| --- | --- | --- |
| 复制：长按复制（`RaftCopyable`），或菜单里的 Copy | `result(true)` | 「Copied」出现 |
| 长按一条消息、一行会话、服务器标签或一个徽标 | `longPress` | 菜单、底部面板或工具提示出现。在菜单里选一项不再震，Copy 除外 |
| 给列表或标签栏里的地方排序（[拖放](../patterns/drag-and-drop.md)） | 拿起时 `longPress`，之后 `tick` | 拿起：拿起的副本出现。tick：这一项越过下一项的中线，其他项开始挪动。放下不震 |
| 一行侧滑过 60%：向左是 Done，向右是 Read 或 Unread（[响应式布局](../patterns/responsive.md#touch-screens)） | `threshold` | 过了 60%，Done 按钮开始铺满整行，或者 Read、Unread 按钮开始跟着行的边缘走 |
| 下拉刷新（[导航](../patterns/navigation.md#refreshing)） | `threshold` | 指示器变为就绪 |
| 分档滑块（带档位的 `RaftSlider`） | `tick` | 滑块圆钮吸附到下一档。连续滑块（例如音量、视频进度）不震 |
| 滚轮选择器（`RaftChoicePicker`） | `tick` | 高亮落到下一项 |
| 开关（`RaftSwitch`），仅 iOS | `tick` | 圆钮开始移动。Android 上开关不震（[开关](#switches)） |
| 点一个回应 | `tick` | 表情 pill 弹起的第一帧（Artea，2026-12-02，#proj-mobile:bed33cf8） |
| 完成任务（[完成任务](../patterns/tasks.md#completing-a-task)）：它的复选框，或手机上状态菜单里的 Done（手机上没有复选框） | `tick` | 标题划掉动画的第一帧；从菜单选时，在菜单收起、任务行变成已完成的那一帧。选其他状态不震（Artea，2026-12-02；菜单：Kirby，2026-12-02，#proj-mobile:bed33cf8） |
| 提交 Action Card（[MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md)） | `result(true)` | 服务器确认、卡片变成已提交的那一帧，不是点下去时。失败时按「手指离开后被拒绝的操作」那一行（Artea，2026-12-02，#proj-mobile:bed33cf8） |
| 按住听写 | `threshold` | 录音开始、波形出现时，以及录音结束、波形停下时：听写时眼睛不在按钮上，所以得让手知道（Artea，2026-12-02，#proj-mobile:bed33cf8）。两种听写方式都从按下就开始录音（按住不到 350ms 就松手，会进入锁定的连续听写），所以开始那一下在按下的那一帧，和波形一起出现；进入锁定时不再震。结束那一下在录音停下的那一帧：按住后松手，或锁定后再点一下停止。每次录音开始、结束各震一次，切换方式不震（Kirby，2026-12-02）。滑进取消或锁定区时，在该区变色的那一帧播放 `threshold` |
| 手指离开后被拒绝的操作：消息没能发出、没有权限、额度已满，或服务器拒绝了一个设置表单 | `result(false)` | 错误出现。点完立刻在按钮旁边显示的错误不震 |
| 服务器确认了 Agent 的迁移 | `result(true)` | 确认出现 |

### 开关 {#switches}

开关跟着各平台自己的开关走。iOS 上系统开关拨动时会轻震一下，天天用它的人会觉得不震的开关是假的，所以 Raft 的开关在 iOS 上播放 `tick`。Android 上 Material 的开关不震，Raft 的也不震。复选框和单选按钮在两个平台上都不震：新状态立刻就显示在画面上。把任务勾为完成是唯一会震的复选框，因为它结束了一件工作；在手机的状态菜单里选 Done 是同一件事，所以也一样震（Kirby，2026-11-29；Artea，2026-12-02，#proj-mobile:bed33cf8）。

## 永远不震 {#never-vibrate}

- 普通点按按钮、行和链接（[Raft 在哪里震](#where-raft-vibrates) 里已定的 3 种点按除外）；发送消息；滚动页面或列表；切换标签。这些是人们做得最多的事，结果都在画面上。
- 从边缘侧滑返回，以及其他任何导航。系统自己的侧滑返回不震，而且它是人们用得最多的手势之一。
- 底部面板在几个高度之间吸附。面板的高度就在画面上，系统的面板也不震。
- 只能点按的离散控件，例如倍速按钮。
- 菜单项，Copy 除外。收藏、标为未读等都在原地或轻提示里显示结果。
- 输入过程中的表单校验。失败震动绝不能催促或责怪还在打字的人；只有稍后才被拒绝的提交播放 `result(false)`。
- App 在前台时收到新消息。引起注意是通知的事，正在阅读的人不该被打断。
- 所有平台上的复选框和单选按钮，以及 Android 上的开关（[开关](#switches)）。

## 平台 {#platforms}

| 档位 | iOS | Android |
| --- | --- | --- |
| `longPress` | `UIImpactFeedbackGenerator`，`.medium` | `HapticFeedbackConstants.LONG_PRESS` |
| `threshold` | `UIImpactFeedbackGenerator`，`.light` | API 34 起用 `GESTURE_THRESHOLD_ACTIVATE`；更低版本用 `CONTEXT_CLICK` |
| `tick` | `UISelectionFeedbackGenerator` | API 34 起用 `SEGMENT_TICK`；更低版本用 `CLOCK_TICK` |
| `result` | `UINotificationFeedbackGenerator`，`.success` 或 `.error` | API 30 起用 `CONFIRM` 或 `REJECT`；更低版本用 `CONTEXT_CLICK` 或 `LONG_PRESS` |

- 在移动 App 里调用 `RaftHaptics`，绝不直接调用平台 API，这样每个页面播放同一档的方式都一样。
- 一行的侧滑和下拉刷新的 `threshold` 由设计系统的手势组件播放，而不是由各个页面播放，这样用到它们的新页面震起来也一样。
- 桌面 App 永远不震。
- 在网页上，只有 Android 浏览器能震，网页也只播放它已有的 2 处 `threshold`：下拉刷新越过阈值（[PullToRefresh](../../packages/ui/src/components/pull-to-refresh/pull-to-refresh.md#on-android)），以及一行侧滑过 60%（[响应式布局](../patterns/responsive.md#touch-screens)）。两处都是 10ms 的震动，`navigator.vibrate(10)`。网页上不要再加别的。

## 无障碍 {#accessibility}

- 尊重系统设置。在 App 里，在手机上关掉了触感反馈的人感觉不到 Raft 的任何震动：上面的平台 API 遵循这个设置，所以绝不要绕过它。在网页上由浏览器决定，页面读不到这个设置。
- 绝不让震动单独传达信息。[Raft 在哪里震](#where-raft-vibrates) 里的每一次震动，重复的都是画面上显示的东西：打开的菜单、就绪的指示器、「Copied」、错误。什么都感觉不到的人（设备没有马达，或关掉了触感反馈）不会错过任何东西（[无障碍](./accessibility.md#principles)）。

## 相关 {#related}

- [动效](./motion.md)：震动所落在的那些动画。
- [导航](../patterns/navigation.md#refreshing)：各平台上的下拉刷新。
- [响应式布局](../patterns/responsive.md#touch-screens)：侧滑一行露出它的操作。
- [拖放](../patterns/drag-and-drop.md)：拿起和排序。
- [无障碍](./accessibility.md)：意思从不只靠一种感官。
