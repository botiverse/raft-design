---
title: InboxItem
summary: 在别处发生、需要这个人看到的事情所对应的一行（提及、审批、交接）；未读时带提醒圆点，所需的操作就在这一行里。
sourceHash: 155ef50c
---

# InboxItem

InboxItem 是在别处发生、需要这个人看到的一件事：有人提及了他，有 Agent 在等他审批，有工作交接给了他。未读的条目标题加粗，并带一个粉色提醒圆点；它需要的操作就放在这一行里。它是 [ActivityInbox](../activity-inbox/activity-inbox.md) 中的行。

```example
activity/compositions/activity-preview
```

## 何时使用 {#when-to-use}

| 情况 | 用 |
| --- | --- |
| 别处发生了需要这个人看到的事情 | InboxItem，放在动态里（[ActivityInbox](../activity-inbox/activity-inbox.md)） |
| 整个服务器的状态：某台计算机离线、配额快满了 | 通知（[NotificationCenter](../notification-center/notification-center.md)） |
| 这个人所做操作的结果 | [Toast](../toast/toast.md) |
| 在对话框或表单中，操作前需要阅读的内容 | [Banner](../banner/banner.md) |
| 列表中的频道、私信或成员 | 侧栏的行（[Sidebar](../sidebar/sidebar.md)） |

哪种消息放在哪里，见[选择组件](../../../../../design/components/overview.md#telling-people-something)。

## 结构 {#anatomy}

- `InboxItem`：这一行。必需。
- `InboxItemTrigger`：覆盖整行、用来打开条目的隐形按钮。必需。
- `InboxItemSelection`：用于多选条目的 [Checkbox](../checkbox/checkbox.md)。可选。
- `InboxItemLeading`：文字前面 35px（头像列，`avatar-column-size`） 的前置视觉元素：人或 Agent 的头像，或者一个 [IconTile](../icon-tile/icon-tile.md)，里面放频道的图标，或消息列、任务的标记。可选。
  - `InboxItemLeadingBadge`：头像或图块右下角的徽标，里面放一个图标：频道里的消息列或任务，放频道自己的图标；私信里的消息列，放 `ThreadIcon`（[Icons](../../../../icons/src/icons.md)），任务则放 Lucide 的 `list-todo`。只用在消息列或任务的行上（[前置图像](#the-leading-image)）。可选；实验性，来自 `@botiverse/raft-ui/wip`。
- `InboxItemContent`：文字列。必需。
  - `InboxItemContext`：事情发生在哪里：频道、任务、计算机。
  - `InboxItemHeading` 加 `InboxItemTitle`：发生了什么，前面可以带一个 14px 的图标。
    - `InboxItemTimestamp`：时间，放在标题之后，用在带 `InboxItemLine` 的紧凑行里。可选。它在那里能接收鼠标指针，所以不用再包一层就能作为工具提示的触发元素，点击它仍然会打开条目。设了 `reveal="hover"` 时，用鼠标的情况下，它静止时隐藏，在这一行被悬停，或它或这一行里的控件持有键盘焦点时，在同一个位置显示；在触屏上没有悬停，它静止时就显示。
  - `InboxItemSubtitle`：第二行上下文，比如 "Thread in #launch-week"。
  - `InboxItemBody` 或 `InboxItemMessage`：摘录，以 `InboxItemSender` 开头。
    - `InboxItemLocation`：消息列或任务在哪里，"#launch-week ·"，用 `foreground-hint`，放在 `InboxItemBody` 的开头、`InboxItemSender` 之前。可选；实验性，来自 `@botiverse/raft-ui/wip`。
  - `InboxItemLine`：没有末尾列的紧凑行里摘录的那一行：摘录占满空间，后面是 `InboxItemMarks`。这一行因为它才进入这种布局，两行都占满整个宽度。在手机上，以及从 md 起列表窄于 380px 时，摘录最多占两行（[变体](#variants)）：这一行测量它的标记，摘录的第一行在标记前结束。可选；实验性，来自 `@botiverse/raft-ui/wip`。
  - `InboxItemMetadata`：任务、回复和提及的标签片。
  - `InboxItemHoverTarget`：包住带工具提示的徽标，让鼠标指针能触到它（其余文字会让指针穿透到触发按钮上）。点击它仍然会打开条目。
  - `InboxItemActions`：放在内容的最后，用在带 `InboxItemLine` 的紧凑行里。设了 `reveal="hover"` 时，它在这一行里垂直居中，`InboxItemContent` 让两行都在它前面结束，留出 `--inbox-item-actions-room`（用鼠标时 40px，触屏上 44px）：够放一个按钮。要放更多，在这一行上设这个变量。
- `InboxItemTrailing`：`InboxItemTimestamp`、`InboxItemActions`，以及未读时的提醒圆点。带 `InboxItemLine` 的紧凑行里不用它。
  - `InboxItemMarks`：摘录那一行末尾的标记：提及、已静音、未读数。在带 `InboxItemLine` 的紧凑行里放进 `InboxItemLine`。可选。
    - `InboxItemStatus`：任务的状态，放在标记里。接收 `status`，它的文字作为 `children`。在带 `InboxItemLine` 的行里，行宽不到 360px，或者文字会让消息剩下的空间太少时（[规则](#rules)），它显示状态的像素点，文字放进工具提示；为此，它在这一行的文字、子元素、类名或宽度变化时测量这一行。给它一个 `id`，就能在触发按钮的 `aria-labelledby` 里引用这段文字。可选；实验性，来自 `@botiverse/raft-ui/wip`。
      - `InboxItemStatusWord` 和 `InboxItemStatusPixel`：`InboxItemStatus` 的两半，即带文字的标签片和像素点，用于光有文字和一个重复这段文字的工具提示还不够的状态：文字上要有它自己的工具提示，屏幕上的文字旁边要给读屏软件一个更长的名称，或者要有它自己的 `id` 或 data 属性。用它们代替 `InboxItemStatus`，总是成对使用，两者都放在 `InboxItemLine` 的 `InboxItemMarks` 里。测量这一行的是像素点：没有像素点的文字永远不会被测量，所以不论它让消息剩下多少空间，它都保留文字；在行宽不到 360px 的行里，它隐藏起来，也没有东西顶替它的位置。用 `aria-label` 给像素点命名。两者都可以作为 `TooltipTrigger` 的 `render`，也都接收自己的 `render`：给文字设 `<InboxItemHoverTarget />`，让它能接收鼠标指针，像素点默认就能。不论 props 或 `render` 怎么写，文字的类名和 `data-inbox-item-status-word`，以及像素点的类名、`role="img"` 和 `data-slot="inbox-item-status-pixel"` 都保持不变。可选；实验性，来自 `@botiverse/raft-ui/wip`。
- `InboxItemListGroup`：一天或一组的标题和它的行，直接放在列表的列里。粘性标题不会离开它的父元素，所以每天一个分组时，下一天的标题会把上一天的推出去。可选；实验性，来自 `@botiverse/raft-ui/wip`。
  - `InboxItemListHeading`：分组的标题，默认是 `h3`。要让它在行滚动时留在视野里，由列表把它设为粘性并给它列表的表面。可选；实验性，来自 `@botiverse/raft-ui/wip`。
- `InboxItemSkeleton`，放在 `InboxItemSkeletonList` 里：列表加载时代替 `InboxItem` 的行（[加载中](#loading)）。`line` 对应带 `InboxItemLine` 的紧凑行。可选；实验性，来自 `@botiverse/raft-ui/wip`。

### 前置图像 {#the-leading-image}

前置图像显示这一行是什么。频道或私信用它自己开头。频道里的消息列或任务用它自己的标记开头，它所在的频道移到角上的徽标里：这一行先读作一个消息列或任务，同时仍说明它在哪一类频道里。私信里的消息列保留对方的脸，角上是消息列标记（cindyz、stdrc，2026-10-30；网页和 App 里都一样）：

| 行 | 前置图像 | 徽标 | 第二行 |
| --- | --- | --- | --- |
| 频道 | 频道的 IconTile，用这个频道自己的图标 | 无 | 最新消息："Avery: …" |
| 私信 | 对方（人或 Agent）的头像；Agent 的头像带在线状态灯 | 无 | 最新消息 |
| 频道里的消息列 | 放 `ThreadIcon` 的 IconTile | 频道自己的图标 | "#launch-week · Mira: …" |
| 频道里的任务 | 放 Lucide 的 `list-todo` 的 IconTile | 频道自己的图标 | "#launch-week:#46 · Mira: …" |
| 私信里的消息列 | 对方（人或 Agent）的头像，没有在线状态灯 | `ThreadIcon`（任务：`list-todo`） | "Lagoon: …"，不带 "@Lagoon ·" |

```example
inbox-item/compositions/thread-rows
```

- **频道显示它自己的图标**，和侧栏、频道顶栏取自同一个来源，所以一个频道在每个界面上看起来都一样（cindyz，2026-11-10）。这个图标说明谁能读这个频道：`hash` 表示服务器里的人，私密锁（ricons 的 `PrivateIcon`）表示只有频道成员，`users-round` 表示服务器以外的人也能读（每个联合频道都包括在内），连接了聊天应用的频道用那个应用的标志，在公开页面上可读的频道用 `globe`（[Raft Chat 频道](../../../../../design/products/raft-chat/channel.md#rules)）。它在频道自己那一行的图块上，也在它的消息列和任务那些行的徽标里。在联合频道或私有频道上画一个普通的 `#`，等于说它是普通频道，频道本身那一行和它的消息列、任务那些行都一样。
- **频道里的消息列或任务用它自己的标记开头**：`ThreadIcon` 或 Lucide 的 `list-todo`，也就是产品其他地方表示消息列和任务的同一套标记，放在频道那一行所用的同一种 IconTile 里。频道的图标移到徽标里，用徽标的尺寸；只把两者对调，永远不要加第三个标记或新的尺寸。
- **在私信里，显示脸，而不是频道的形状。** 私信里的消息列上任何地方出现 `#`，都等于说这个消息列在某个频道里。头像说明对话是和谁进行的，而且正是这个人在那个私信里已经熟悉的面孔，所以它仍是前置图像，消息列标记放进徽标。
- **徽标在图块上和在头像上一样**：同样的尺寸，放在同一个角；只有里面的图标不同。
- **在头像上，徽标占用在线状态灯的那个角。** 一个角只放一个标记（[Avatar](../avatar/avatar.md#the-status-corner)）。这一行讲的是消息列，不是 Agent 现在的状态，所以徽标优先，消息列的行不显示在线状态灯。在线状态灯留在私信自己的那一行上。
- **第二行不重复前置图像。** 在私信里，头像已经说明了对方是谁，"@Lagoon · Lagoon: …" 会把名字说两遍；这一行直接以最新消息开头。图块不会说出它是哪个频道，所以频道里的消息列在前面保留 "#channel ·"。
- **读屏软件仍然能听到消息列在哪里。** 这一行触发按钮的 `aria-label` 保留对话的名称（"Thread in a direct message with Lagoon: …"），即使屏幕上已经没有 "@Lagoon ·"，看不到头像的人也知道这个消息列属于哪个私信。
- **私信加载完成之前，用放着 `DirectMessageIcon` 的 `IconTile` 开头，徽标里放 `ThreadIcon`**，永远不用 `#` 图块或 `#` 徽标：这一行不能声称自己在某个频道里，哪怕只有一瞬间。
- **消息列跟随它所在对话的设置。** 已静音私信里的消息列也是静音的，和已静音频道里的消息列一样。

## 变体 {#variants}

| 变体 | 用于 |
| --- | --- |
| 默认 | 需要阅读的条目：标题和摘录各最多 2 行，带元数据标签片 |
| `density="compact"` | 对话列表：标题和最新消息各一行（在手机上，或列表窄于 380px 时，消息最多两行），旁边是 `InboxItemLeading` |

在 `density="compact"` 中，用 `InboxItemLine` 搭的行（行布局）里，时间放在标题那一行的末尾，`InboxItemMarks` 放在最新消息那一行的末尾，各自只在自己那一行占位（[列表行里的时间](../../../../../design/patterns/lists.md#times-in-list-rows)）。仍在用 `InboxItemTrailing` 的行，在改用行布局之前，时间和标记仍放在那一列里，各自位于一行旁边。那里的未读数已经说明这一行未读，所以 `data-unread` 只让标题加粗，没有提醒圆点。已静音的对话不加 `data-unread`，并用一个静音标记代替它的未读数。

在行布局里，最新消息可以占两行，第二行末尾是省略号，行随之高出这一行。在手机上，即 md（768px，行的内边距也在这里变）以下，不论多宽都可以，和 App 里手机上的 Activity 行一样（artin，2025-11-25，手机上的 Activity 行（方案 A，#proj-mobile:#372；示意图 https://app.raft.build/artifacts/LXfuG4PkKh33uSKTxomPEk））。从 md 起，只有列表比它默认的 380px 窄时才可以；从 380px 起它保持一行，所以桌面上的列表不会变长（[宽屏和窄屏](../../../../../design/patterns/lists.md#wide-and-narrow)）。时间留在标题那一行，标记留在消息第一行的末尾；消息的第二行占满内容的整个宽度。从 md 起，行按它自己的宽度判断，用容器查询，而不是窗口的宽度：380px 的列表里，行在内边距以内是 380 − 2 × (8 + 12) = 340px，桌面上用鼠标时是 380 − 2 × (8 + 8) = 348px。在每种密度下，开头的头像或图块都顶部对齐，顶边对齐标题那一行的顶边，而不是在整行里居中：在三行高的行里，居中的头像会落在标题和消息之间（artin，Jasper，2026-12-16，#proj-raft-ui:#371）。仍在用 `InboxItemTrailing` 的行，消息保持一行。

```example
activity/compositions/activity-conversation-list
```

## 状态 {#states}

| 状态 | 外观 |
| --- | --- |
| 未读（`InboxItem` 上的 `data-unread`） | 标题用 `foreground`、字重 700，右侧一个粉色提醒圆点 |
| 已读 | 标题用 `foreground-muted`、字重 600；没有圆点 |
| `active` | 在列表旁边打开的条目：内缩形状上的 `fill-cell-selected`（浅色模式下是 `info-soft`，深色模式下是更重的青色） |
| 菜单打开 | `InboxItem` 上有 `data-popup-open`，或者从其中某个按钮打开了菜单：内缩形状上的 `fill-cell-hover`，与悬停时的填充相同；`active` 的条目保持它的填充（[悬停和按下](../../../../../design/foundations/states.md#hover-and-press)） |
| `disabled` | 没有悬停，没有按下；触发按钮不能按 |

### 加载中 {#loading}

列表加载时，在 `InboxItemSkeletonList` 里显示 `InboxItemSkeleton` 行。每一行都是用加载后那一行的部件搭成的 `InboxItem`，每一行文字的位置换成一根横条，所以它有加载后那一行的内边距和行高，条目到达时什么都不会移动（[反馈](../../../../../design/patterns/feedback.md#empty-loading-and-failed)）。让它和它代表的行形状一致：有上下文行就设 `context`，有头像或图块就设 `leading`，`density` 也一样。列表等待超过 1 秒后才显示这些行，在那之前是空的：列表骨架屏只用于慢的加载，所以它默认会等待（[反馈](../../../../../design/patterns/feedback.md#empty-loading-and-failed)）。传 `delay={0}` 可以立刻显示它们。列表加载时，给条目到达后仍然留着的区域（比如面板或视口）加上 `aria-busy`。

```example
activity/compositions/loading-activity
```

```example
activity/compositions/loading-conversation-list
```

## 行为 {#behavior}

- 触发按钮覆盖整行。行内的按钮位于它上方，每个都可以单独按下。
- 条目之间不画线。条目是列表单元格（[列表](../../../../../design/patterns/lists.md)）：它占满列表的整个宽度，它的悬停、按下、菜单打开和 `active` 填充、被定位的高亮和焦点环，都在同一个圆角形状上，这个形状和条目一样高，两侧各内缩 8px。把条目直接放进它的滚动容器（`ActivityInboxViewport`），不加左右内边距：滚动容器是一列，间隔 2px，顶部和底部各留 8px，所以两个有填充的条目之间露出 2px，第一个和最后一个条目离两端 8px。放在其他容器里的列表是一个 `flex flex-col gap-0.5 py-2` 的列。
- 内容和形状之间留内边距：在形状里，起始端和末端各 12px，即离列表边缘 20px（桌面上用鼠标时在形状里 8px，离边缘 16px）；不论用什么指针、窗口多宽，顶部和底部都是 8px（`list-row-inset`，和 App 共用），和搜索结果一样；触屏上条目还至少高 56px（`list-row-min-height`）（[列表](../../../../../design/patterns/lists.md#rules)）。以前窄窗口用鼠标时是 12px，那是断点的意外，不是决定（Kirby，2026-11-23，#proj-raft-ui:#293）。头像或图块和选择复选框从形状的内侧起始处开始；时间、标记（静音标记、计数、@ 贴纸）、提醒圆点，以及悬停时显示的 Mark as Done，结束在形状的内侧末端，所以不论悬停、按下、`active` 还是有焦点，它们都不会碰到形状。不要从外部设置条目的左右内边距，也不要从外部移动它的形状（`before:right-*`）；长标题或长预览在内边距处截断。
- 按下时立即显示按下的填充，触屏上和用鼠标时一样。
- 使用鼠标时，只在这一行被悬停、持有焦点、处于 `active` 或打开了菜单时才显示 Mark as Done：给 `InboxItemActions` 设 `reveal="hover"`。每一行都显示按钮的列表看起来像一堵按钮墙，而这一行本身才是主要目标。操作显示时，在行布局（`InboxItemLine`）里，时间和标记向左移开、给它们腾出位置，并且仍然看得见；提醒圆点让开（[列表](../../../../../design/patterns/lists.md#times-in-list-rows)）；仍在用 `InboxItemTrailing` 的行，在改用行布局之前，时间、标记和圆点淡出让开。
- 在触屏上，Mark as Done 在静止时就显示，并且也放进长按菜单里；滑动手势可以作为额外的快捷方式，但永远不能取代它（[响应式布局](../../../../../design/patterns/responsive.md#touch-screens)）。`reveal="hover"` 会这样处理：在触屏上按钮静止时就显示，`InboxItemTrailing` 的其余内容移开，给它腾出位置。
- 在触屏上，不论宽度，动态里的行静止时不显示它：Mark as Done 是向左滑动露出的第一个按钮，也是长按菜单里的一项（stdrc，2026-10-23，针对手机；artin，2026-11-30，#proj-mobile:#481；网页跟进（Kirby，#proj-raft-ui:295d143e），针对所有触屏宽度），所以在那里不要把 `InboxItemActions` 放进这一行，但要为读屏软件保留这个按钮，在视觉上隐藏（`sr-only`），放在行的末尾。读屏软件没法滑动一行，网页也没有办法给一行配上它自己的操作；作为隐藏的按钮，它就是这一行之后的下一个元素。按它所在的行给它命名（「Mark #launch-week as Done」），这样朗读列表时不会一直重复同一个名字；它获得键盘焦点时要显示出来（`focus-visible:not-sr-only`），这样在接了键盘的触屏设备上按 Tab，焦点永远不会落在看不见的东西上。这一行末尾静止时什么都没有，时间和标记就结束在内容的边缘。它和用鼠标悬停时显示的是同一个按钮，按下去效果也一样。滑动露出的按钮（Done 用实心的 `success` 加墨色，这一行的其他操作用 `fill-muted`）、滑动的距离（滑过按钮宽度的一半就打开，滑过 60% 就是 Done）、Android 上的触感反馈和 8 秒的 Undo 见[响应式布局](../../../../../design/patterns/responsive.md#touch-screens)。raft-ui 还没有可滑动的行；在那之前，由产品在这一行外面画出滑动。

- 在行布局（`InboxItemLine`）里，时间只在 `InboxItemContent` 的第一行占位，标记只在它们所在的那一行占位；其余的行都占满整个宽度（[列表行里的时间](../../../../../design/patterns/lists.md#times-in-list-rows)）。一列内容放在好几行旁边，会从每一行都拿走它最宽部分的宽度，这让手机上本来就窄的行更容易换行、变得更高。悬停操作显示时，它们在这一行里垂直居中，旁边的行给它们让出位置。

- `data-unread` 同时打开加粗标题和提醒圆点。在默认密度下，圆点是辨认未读条目的方式；保留它。在 `density="compact"` 中，`InboxItemMarks` 里的未读数代替了它，所以不显示圆点。
- 文字会让鼠标指针穿透到触发按钮上，所以文字里的徽标得不到悬停。把带工具提示的徽标包在 `InboxItemHoverTarget` 里。
- 在触屏上（`pointer: coarse`，任何宽度），`InboxItemActions` 里的每个操作保持 44px 的点击区域，操作之间相隔 12px，让点击区域不重叠；使用鼠标时，它们保持 32px，相隔 2px。

```example
activity/compositions/activity-hover-actions
```

## 内容 {#content}

- 上下文行写事情发生的地方：#launch-week · task #25。
- 标题写谁做了什么，用队友口吻的动词："Martin needs your OK"、"Bugen handed off #25"（[写作](../../../../../design/content/writing.md#voice)）。
- 摘录最多 2 行。
- 在频道里的消息列或任务的行上，第二行以频道开头，放在 `InboxItemLocation` 里："#launch-week · Martin: …"。只有在产品的行里显示任务编号时，才用任务的地址（"#launch-week:#46 · Martin: …"）；在开启了 task v2 对话的服务器上，Raft Chat 的动态不显示任务编号（[Raft Chat](../../../../../design/products/raft-chat/README.md#the-bell-and-activity)）。徽标说明的是频道的类型，不是它的名字。在私信里，以最新消息开头："Bugen: …"（[前置图像](#the-leading-image)）。

## 无障碍 {#accessibility}

- 各部分通过 Base UI 的 `useRender` 渲染原生元素。`InboxItemTrigger` 是原生的 `button`；设了 `disabled` 时，它会带上 `aria-disabled` 并忽略点击。
- 给触发按钮一个说明条目的无障碍名称：`aria-label="Open Martin needs your OK"`。在打开的那个条目的触发按钮上设 `aria-current`。
- 给选择复选框和每个只有图标的操作命名：`aria-label="Select activity item"`、`aria-label="Mark as Done"`。
- 设了 `reveal="hover"` 的操作在隐藏时仍留在 Tab 键顺序中，焦点一到达这一行或它们本身就会显示。
- 从键盘发起的跳转落在某个条目上时（比如用 Back 回到打开这个条目的那个列表），把焦点移到它的 `InboxItemTrigger`，而不是这一行（[被定位](../../../../../design/foundations/states.md#located)）：触发按钮本来就是一个能获得焦点、带有条目名称的按钮，这一行会在它周围画出内嵌的环，所以这一行不需要自己的 `tabIndex`。
- 提醒圆点用 CSS 绘制，不会被朗读。在触发按钮的名称里写上 "unread"，或者加一个视觉上隐藏的词。
- 设了 `reveal="hover"` 的 `InboxItemTimestamp` 隐藏时不会被朗读。在触发按钮的名称里说出时间。
- 状态只显示像素点时，`InboxItemStatus` 的文字不在屏幕上。把它的 `id` 加进触发按钮的 `aria-labelledby`：标签会读出它直接引用的隐藏元素。
- 用 `InboxItemStatusWord` 和 `InboxItemStatusPixel` 时，如果文字需要给读屏软件一个更长的名称，把屏幕上的短名称放在一个 `aria-hidden` 的 span 里，把长名称放在它后面一个视觉上隐藏的 span 里。在像素点的 `aria-label` 里给它同样的长名称。
- `InboxItemLeadingBadge` 对辅助技术隐藏，图块里的图标也是。在触发按钮的名称里写上 "thread" 或 "task" 以及它在哪里：`aria-label="Open thread in #launch-week"`、`aria-label="Open thread with Lagoon"`。
- `InboxItemSkeleton` 对辅助技术隐藏。`InboxItemSkeletonList` 不带 `aria-busy`：条目到达时它就消失了，读屏软件永远听不到它加载完。列表加载时，把 `aria-busy` 加在一直留着的容器上，比如 `ActivityInboxPanel`。

## 规则 {#rules}

- 行内的操作永远不用粉色：一个列表里可能同时有好几个等着这个人处理的条目（[Button](../button/button.md)）。
- 悬停才出现的操作（设了 `reveal="hover"` 的 `InboxItemActions`）用幽灵按钮，在这一行的高度上垂直居中，而不是对齐第一行；静止时就显示的操作仍用墨色描边的小按钮：在触屏上，以及在等着这个人处理的行里（[列表](../../../../../design/patterns/lists.md#rules)；stdrc，2026-11-05，#proj-raft-ui:e09717fb）。
- 在用 `InboxItemLine` 搭的行里，悬停操作出现时，时间和标记向左移动，距离是操作的宽度加 8px；永远不要让它们淡出或隐藏，这样时间一直看得见（[列表行里的时间](../../../../../design/patterns/lists.md#times-in-list-rows)）。仍在用 `InboxItemTrailing` 的行保留现在的做法：操作显示时，时间和标记淡出，直到它改用行布局。
- 在用 `InboxItemLine` 搭的行里，在触屏上，操作静止时就显示，是墨色描边的小按钮（动态的 Done 不是，它在那里静止时不显示），它和时间、标记之间留 12px，而不是 8px：它 44px 的点击区域超出 32px 的按钮每边 6px，所以留 8px 的话，点击区域和时间的文字之间只剩 2px，而点时间的文字会打开这一行。12px 也是触屏上两个操作之间的间距（[行为](#behavior)；Jasper，2026-11-05，#proj-raft-ui:#196）。
- 在用 `InboxItemLine` 搭的行里，时间只放在第一行（在 `density="compact"` 中是标题那一行），状态标记（任务的状态、草稿标记、@ 贴纸、静音标记、未读数）放在第二行的末尾，第二行其余部分占满整个宽度（[列表行里的时间](../../../../../design/patterns/lists.md#times-in-list-rows)）。
- 在按天分组的列表里，今天的行，以及不到 1 小时的行（即使在 Yesterday 下面），静止时显示时间（刚刚、3 分钟、2 小时；英文为 now、3m、2h）；更早的行，用鼠标时只在悬停或键盘聚焦时显示钟点时间，在触屏上静止时就显示；并在每一行触发器的名称里用文字说出时间（[列表行里的时间](../../../../../design/patterns/lists.md#times-in-list-rows)）。
- 把消息列或任务所在的地方放在摘录前面，"#launch-week ·"，放在 `InboxItemLocation` 里：用 `foreground-hint`，让视线落在谁说了话、说了什么上。在单行的行里，它不单独截断：这一行唯一的省略号结束这一行，和以前一样。以前它在 60% 处单独截断时，在带状态和计数的手机行里，"#launch-week" 这样短的名字也会丢掉字母，消息只剩下一个省略号。在未读的行里，不论消息用什么颜色，地方仍用提示色（artin，2026-12-01，#proj-mobile:08ad599e）。
- 在用 `InboxItemLine` 搭的紧凑行里，在手机上不论多宽（artin，2025-11-25，手机上的 Activity 行（方案 A，#proj-mobile:#372；示意图 https://app.raft.build/artifacts/LXfuG4PkKh33uSKTxomPEk）），以及从 md 起列表窄于 380px 时，让最新消息最多占两行，绝不占三行；时间留在标题那一行，标记留在消息第一行的末尾，消息的第二行占满整个宽度。从 md 起，从 380px 开始保持一行。在每一行、每个宽度下，开头的视觉元素都顶部对齐到标题那一行（[变体](#variants)；artin，Jasper，2026-12-16，#proj-raft-ui:#371）。
- 行宽不到 360px 时，状态只显示它的颜色标记，文字放进工具提示和触发器的名称里（[宽屏和窄屏](../../../../../design/patterns/lists.md#wide-and-narrow)）。行宽更大时，如果文字会让消息剩下的空间小于以下两者中较大的那个，也这样做：它的地方和发送者再加 4em（所说内容的头几个字和省略号），以及 10rem。在手机上的任务行里，"Waiting on you" 加一个计数曾让消息只剩 "#launch-week · Mira:…"，所说的内容一个字都没有。`InboxItemStatus`，或者 `InboxItemStatusWord` 旁边的 `InboxItemStatusPixel`，自己测量这一点，测量的是这一行，永远不是消息：消息的宽度是状态留给它的，所以以消息宽度为条件会来回切换（像素点把文字的空间让给消息，有了这些空间，文字又回来了）。这一行的内容变化时，它测量文字需要多少空间（其他标记、文字、地方和发送者，都按文字显示时算）；这一行改变尺寸时，它拿这一行的宽度和这个值比较，所以每个宽度只有一个结果。它用的是这一行静止时的宽度：悬停时显示的操作所占的空间会算回去，所以指向一行或选中一行，永远不会改变它的状态。
- 有「谁」的时候，以「谁」开头：人或 Agent 的头像。系统发出的提示没有「谁」；见 [NotificationCenter](../notification-center/notification-center.md#anatomy)。
- 频道里的消息列或任务的行，以放在 IconTile 里的消息列或任务自己的标记开头，徽标里放频道自己的图标。私信里的消息列或任务，以对方的头像开头，徽标里放消息列或任务的标记。永远不要给私信里的消息列用 `#` 图块或 `#` 徽标，也永远不要在消息列或任务的行上显示在线状态灯（[前置图像](#the-leading-image)）。
- 条目列表加载时显示平铺的 `InboxItemSkeleton` 行，永远不要显示成卡片：不要有加载后的列表没有的边框、卡片或间距（[加载中](#loading)）。
