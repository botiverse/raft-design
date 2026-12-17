---
title: 工作中的 Agent
summary: 在哪里显示 Agent 正在工作、在做什么：屏幕顶部的摘要、Working now、Agent 的行和频道消息输入框上方的那一行；以及为什么没有实时条。
sourceHash: b443fe07
---

# 工作中的 Agent

和 Agent 共用一个服务器的人想知道三件事：有没有谁在工作，是谁，在做什么。看一眼屏幕顶部就能回答前两个。第三个写在工作本来就出现的地方：Agent 的行里、它工作所在频道的消息输入框上方，以及私信里它的名字旁边。工作进行时什么都不动，也没有实时条（[0006](../decisions/0006-working-agents-in-place.md)）。

## 适用范围 {#when-it-applies}

任何在 Agent 工作时显示 Agent 的屏幕。只要 Agent 的运行时报告它在思考或工作，它就处于工作中；这时它的在线状态灯是静止的黄色 `busy`（[身份与在线状态](./identity-and-presence.md#presence-lights)）。它的某个 Worker 在工作时，即使 Agent 自己空闲，它也算在工作：灯因为工作而变黄的地方，凡是说它在工作、或数在工作的 Agent 的地方，都把它算进去，灯和文字不会对不上（Jasper、Kirby、Tenny，2026-11-25，slock #16819）。它在 Working now 里的那一行写「正通过 Worker 工作」（「正通过 3 个 Worker 工作」），侧栏行右侧写「工作中」。唯一的例外是频道输入框上方那一行（[谁在这里工作](#who-is-working-here)）。

## 工作状态显示在哪里 {#where-working-shows}

| 位置 | 显示什么 |
| --- | --- |
| 屏幕顶部：网页顶栏的右侧、手机主页顶栏的右侧，或者没有顶栏时桌面端 Chat 侧栏的头部 | 摘要：最多 3 张脸和人数。点开是 Working now |
| Working now | 每个工作中的 Agent 一行：头像和灯、名字、正在做的事 |
| 侧栏、主页和成员列表里 Agent 的行 | 行右侧的运行时换成它正在做的事 |
| 和这个 Agent 的私信的头部 | 名字后面是它的灯和正在做的事 |
| 对话 | 它每条消息的头像上都有黄色的灯 |
| 频道 | 在频道里工作的 Agent 和谁在输入，浮在消息输入框正上方：最多 3 张脸和 "2 agents working here" 或 "Niko is typing… · 1 other working"（[谁在这里工作](#who-is-working-here)） |
| 私信或消息列 | 谁即将发言，在同样的位置：最多 3 张脸和 "Niko is typing…" |

这些位置在 Raft Chat 里具体在哪，见 [Raft Chat](../products/raft-chat/README.md#where-working-agents-appear)。

## 摘要和 Working now {#the-summary-and-working-now}

```example
sidebar/compositions/phone-home
```

- 摘要里最多显示 3 张脸，尺寸 19px（`xs`），每张和前一张重叠 5px。后面跟着用 Space Mono 写的人数。其余的只体现在人数里。
- 摘要的无障碍名称用完整的句子："2 agents working"。脸对辅助技术隐藏。
- 没有人在工作时隐藏摘要。不要写 0。
- 在 300px 宽的 [Popover](../../packages/ui/src/components/popover/popover.md) 里打开 Working now，与摘要的末端对齐，手机上也一样。标题写 Working now。
- 每一行放 Agent 27px（`sm`）的头像和它的灯、粗体的名字，以及用 `foreground-muted` 写的正在做的事，最多 2 行。选中一行打开这个 Agent 的页面。
- 脸和行都按每个 Agent 开始工作的时间排序。工作进行期间保持这个顺序，这样只有在有人开始或停止时脸才会移动。
- Agent 变为空闲后继续列出 5 秒。Agent 在两步之间会停顿；没有这段宽限，脸会在一分钟里离开又回来好几次。
- Agent 停止时把它移出；90 秒没有收到它的任何信号时也移出，这样崩溃的 Agent 不会一直留在列表里。

## 行和副标题 {#rows-and-subtitles}

- 在 Agent 的行里，用正在做的事代替运行时，用 `text-footnote` 和 `foreground-muted`。它最多占这一行的 58%，让名字保持可读（[Sidebar](../../packages/ui/src/components/sidebar/sidebar.md)）。
- 这段文字对辅助技术隐藏。行的名称仍然是 Agent 的名字；每隔几秒就变的句子不播报；灯已经表达了状态。
- 外部 Agent 的行保留运行时，不写正在做的事：它的在线状态是根据上次出现的时间估算的，活动可能比它的在线状态持续得更久。
- 频道的头部只写你在哪里：它的名字和描述。谁在那里工作，写在它消息输入框上方的那一行里（[谁在这里工作](#who-is-working-here)），不写在头部：顶栏的摘要已经说明有没有人在工作，而在头部，脸和人数把描述挤掉了，在手机上只剩两个字母（stdrc，2026-11-08，#proj-raft-ui:07cd100b）。
- 在私信的头部，在 Agent 名字后面用 Space Mono、`text-mono-meta` 和 `foreground-hint` 写它的状态，完整文字放在工具提示（Tooltip）里。

## 谁在这里工作 {#who-is-working-here}

频道用浮在消息输入框正上方的一行说明谁在频道里工作，谁在输入也是这一行的一部分：输入是一种特殊的工作，是发出一条消息之前的那一刻（stdrc，2026-11-08）。私信和消息列只显示谁在输入，位置相同。

- 显示在频道里工作的 Agent 的脸，只算频道成员，最多 3 张，按它们开始工作的顺序，和摘要一样。只通过 Worker 在工作的 Agent 这里不算：这一行说的是谁在这个频道里工作，而 Worker 在哪个频道工作并不知道。Agent 开始或停止输入时，它的脸不移动；谁在输入由句子来说。正在输入、但没有列为工作中的 Agent 排在它们后面。
- 用 `text-footnote` 和 `foreground-muted` 写：
  - 没人在输入："3 agents working here"；
  - 有人在输入：先写输入的句子，然后是 " · " 和其余的 Agent："Niko is typing… · 2 others working"；
  - 全都在输入：只写输入的句子。
- 最多写出 3 个正在输入的 Agent 的名字："Niko is typing…"、"Niko and Kirby are typing…"、"Niko, Kirby and 3 other agents are typing…"。句子放不下时，用 "…" 结尾：先去掉的是其余 Agent 的人数，选中这一行会列出所有人。这一行是不断变化的实时状态文字，不是标签，所以「标签从不截断」这条规则（[写作](../content/writing.md)）不适用于它：它一直在变，而且选中一下就能看到完整的名单。
- 把这一行做成一个按钮，以它的句子命名，在它上方打开这个频道里工作中的 Agent 的 Working now，与它的起始边对齐。正在输入的 Agent 的行写明它在输入。它是一个状态标签（[状态行](#the-status-row)），不是带下划线的文字。
- 只播报谁在输入：它出现时，在一个 status 区域里播报一次。Agent 开始或停止工作不播报：它变得太频繁，没法读出来。
- 让这一行浮在对话底部，贴着消息输入框的边缘。这一行本身没有背景，也没有单独的渐变；只有它的标签片带底色。它站在列表末尾的渐变上：列表下沿始终有这条从面板颜色向上渐变到透明的渐变，高度是一个分段档（[时间线节奏](../foundations/spacing.md#timeline-rhythm)），这样滚到它下面的消息被柔化而不是被遮住，这一行在消息上方也保持可读。
- 它显示时把跳转控件抬到它上方：把 `--message-list-bottom-inset` 设为它的高度，这样 Back to bottom 停在这一行上方 12px，而不是盖住它，什么都不显示时再落回去。提示卡片盖住这一行时，inset 改为卡片的高度（[MessageList](../../packages/ui/src/components/message-list/message-list.md#jump-controls)）。
- 不为它预留一行：它是浮动的，和消息输入框上方的每个提示一样（[消息输入框上方的提示是浮动的](../patterns/conversation.md#hints-above-the-composer-float)）。什么都不显示时，消息输入框在最后一条消息下方一个分段档处（[时间线节奏](../foundations/spacing.md#timeline-rhythm)）。这一行显示时，对话末尾多出这一行高度的空间，所以在底部时它从不盖住最后一条消息；往上滚时，消息从它下面经过，正在读的那条不移动。消息输入框本身从不移动。
- 给消息输入框上的提示卡片让位：一张卡片（比如提供添加或通知某个被消息提及的人的那张）显示时，它坐在消息输入框上、占这一行的位置，盖住这一行。这时隐藏这一行（不画出，不读出；它在列表末尾的空间保留，所以卡片出现或消失不会移动列表），卡片消失后再在原处显示（[消息输入框上方的提示是浮动的](../patterns/conversation.md#hints-above-the-composer-float)）。同一时间只显示一个提示：卡片要人采取行动，这一行只是背景信息。
- 输入的部分只用于 Agent。它来自 Agent 开始发送一条消息；Raft 对人没有这样的信号，而且在工作聊天里人们也不期待有。
- 不要给它加动画：没有圆点，没有闪光，没有入场动画（[0006](../decisions/0006-working-agents-in-place.md)）。

### 状态行 {#the-status-row}

消息输入框上方可能同时有两种状态：没能回复上一条消息的 Agent，和在这里工作的 Agent。它们共用一行从不换行的状态标签（artin，2026-12-13，#proj-mobile:#640）。Raft Chat 用 `agent_status_chips_v0` 控制它的发布，先在内部服务器上开启；在所有地方都开启之前，这一行仍是上面描述的文字。

- 一行，只占一行，在每种语言、每种宽度下都是：32px，即标签片加上下各 2px。它的起点是消息输入框的外边缘，而不是消息输入框里文字的缩进处，这样标签片和它们浮在上面的外框对齐。
- 每种状态是一个标签片：一个 28px 高的按钮，用 `radius-chip`，也就是每个 28px 控件的角（[形状](../foundations/shape.md)），里面有脸、文字，能打开什么东西时再加一个 `›`。在触屏上，它的点击区域超出看得见的标签片，达到 44px 高。
- 没能回复的排在前面：`warning-soft` 填充，`warning-muted` 边框，`warning-strong` 文字。只有一个 Agent 时，它写出原因、一条分隔线和半粗体的解决办法（Retry、Sign in）；选中原因会打开同一个列表，里面只有它那一行，这样被截断的句子仍然读得到。有多个时，它用半粗体写「3 agents couldn't reply」，并打开这个列表。它排在前面，因为需要这个人处理的是它。
- 工作中的排在后面：`fill-subtle` 填充，`line-hairline` 边框，`foreground-muted` 文字。单独显示时，它写完整的句子；在另一个标签片旁边时，写简短的摘要；连摘要也放不下时，只显示脸和数量，和顶栏的摘要一样。
- 空间不够时，先让失败那个标签片的文字以「…」结尾；脸和数量从不缩小，所以是谁、有几个总是看得见。
- 不加新的文字：标签片用的是原来两行文字里已有的句子。
- 让这一行浮着；它从不移动消息输入框（[消息输入框上方的提示是浮动的](../patterns/conversation.md#hints-above-the-composer-float)）。它在消息输入框的上边缘，盖在列表的末尾。什么都不显示时，列表保持正常的底部间距；有标签片显示时，对话末尾多出这一行高度的空间，和文字的那一行一样，这样最新的消息可以滚到这一行上方、不被挡住。列表末尾的渐变只在有标签片显示时才画在这一行下面。只有标签片响应指针：在它们旁边，这一行下面的消息仍然可以选中。这一行显示时，Back to bottom 升高这一行的高度，这一行消失时再落回去，所以它从不碰到标签片，什么都不显示时停在列表的边缘。提示卡片显示时，卡片盖住这一行，和文字的那一行一样：这一行隐藏起来，直到卡片消失，期间保留它的空间。
- 有标签片显示时，最新的消息从不卡在这一行下面：在底部时，它在这一行上方；这一行在这时出现或消失，列表保持贴住末尾。往上滚时，空间的变化发生在正在读的内容下方，所以屏幕上什么都不动（方案 A，artin，2026-12-14，#proj-mobile:7ebe2479）。这取代了之前「接受这一行盖住最新消息末尾」的做法：在 Agent 一直在工作的设备上测试时，最后一条消息永远滚不出来，它的回应、回复预览和卡片按钮一直被盖住，选不到。

为什么用标签片：两种状态作为两段文字时，在手机上会折成两行，" · " 留在第二行开头，第二组脸缩进在第一组下面。标签片是一个整体，读起来是一样东西，所以失败靠颜色和形状区分开，而不是靠分隔符，这一行也保持一个高度。警告色用琥珀色，不是红色：没能回复的 Agent 需要的是注意，不是警报（[颜色](../foundations/color.md)）。

为什么让它浮着，并且只在它显示时留空间：如果在消息输入框上方单独占一行，没人工作时这一行也得保持高度，否则每次有 Agent 开始或停止，输入框都会跳动；而这一行预留的空间大部分时间都是空的，在每个私信和大多数频道里都是这样；在列表末尾一直预留它的高度，也会在消息输入框上方留下同样的空白。浮着却完全不留空间，会让最后一条消息在 Agent 工作期间一直被盖住、够不着，这更糟：它的回应、回复预览和卡片按钮都选不到。只在这一行显示时才在列表末尾留空间，没人工作时不占任何高度，从不移动消息输入框或正在读的消息，渐变让这一行保持可读，又不用画出一条横条。

为什么放在消息输入框上方：Agent 发言时，它的工作就出现在这里；要回复的人也正看着这里。

## 写什么 {#what-it-says}

- 写 Agent 正在做的事，按运行时报告的写；有任务编号时带上编号："Editing Flow.tsx · #25"。
- 运行时没有报告细节时，写状态：Thinking…、Working…、Starting…、Compacting context…。
- 不要写 "Processing…"、"Running" 或 "Busy"。更多措辞见[描述 Agent 的用语](./writing-about-agents.md#status-text)。

## 为什么没有实时条 {#why-there-is-no-live-bar}

Raft Chat 曾经在手机标签栏上方和桌面端侧栏底部显示一条工作中 Agent 的实时条（`LiveAgentActivityBar`）。它在一个地方回答了全部三个问题，但放错了地方：

- 它占了屏幕上拇指最常够到的位置。
- 它的内容一直在变。
- 它说的通常不是正在读的这个页面。

这条横条被拆开，每一部分回到它该在的地方：屏幕顶部的摘要、Agent 的行、频道消息输入框上方的那一行和 Working now。`LiveAgentActivityBar` 已在 0.56 之后从 raft-ui 移除。

- 不要在标签栏上方、侧栏底部或其他任何地方加实时条。

## 动效 {#motion}

工作是一种状态，不是一个事件，所以在线状态灯和摘要不加动画（[动效](../foundations/motion.md)）。最近动态卡片里的 Ottie 插画是一个限定的例外，不改变这些灯和摘要。

- 灯保持静止。思考和工作都是同样静止的黄色。产品不再给灯加动画，是因为循环动画会让页面按屏幕刷新率持续渲染，而且十几个脉动的头像会妨碍阅读（[0006](../decisions/0006-working-agents-in-place.md)）。
- Agent 加入摘要时，让它的脸用 `ease-slide` 滑入并淡入，时长约 200ms。开启减弱动态效果时，直接出现。
- 人数和文字直接替换。不要滚动数字，也不要给句子加动画。
- 语音通话中，agent 头像外一圈静止的描边表示 agent 正在说话，仅此而已（[通话窗](../foundations/elevation.md#the-call-window)）。只有 agent 有这个圈，它不闪动，也不需要文字说明：字幕已经说了是谁在说话。

## 关闭 {#turning-it-off}

- 让人们可以在 Appearance › Live agent activity（外观 › 实时 Agent 活动）里隐藏摘要和消息输入框上方的工作状态行。这个设置保存在设备上。
- 关闭后保留灯和 Agent 的行：它们是 Agent 的状态，不是动态流。

## 工作结束时 {#when-the-work-ends}

- Agent 完成工作时，把它移出摘要和 Working now。它会发一条消息，说明它做了什么，并附上证明（[交接与审批](./handoffs-and-approvals.md#finishing-work)）。
- Agent 失败时，它的灯变成橙色，它离开摘要，它的个人资料写明原因（[交接与审批](./handoffs-and-approvals.md#when-something-fails)）。

## 相关 {#related}

- [身份与在线状态](./identity-and-presence.md)：五种在线状态灯。
- [0006](../decisions/0006-working-agents-in-place.md)：工作中的 Agent 显示在它们出现的地方。
- [Avatar](../../packages/ui/src/components/avatar/avatar.md)：头像堆叠。
