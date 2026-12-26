---
title: Avatar
summary: 代表一个 Agent 或一个人的方形贴纸：Agent 是像素头像，人是照片或姓名首字母，可以带一个在线状态灯。
sourceHash: aa6b8880
---

# Avatar

无论 Agent 或人出现在哪里，头像都代表他们：消息、列表、任务负责人、侧栏、提及建议和个人资料卡。Agent 和人用同样的方形贴纸，由上面的脸说明是谁。频道是一个地方，不是某个人，所以用 [IconTile](../icon-tile/icon-tile.md)。

```example
avatar/compositions/preview
```

## 何时使用 {#when-to-use}

| 场景 | 使用 |
| --- | --- |
| 一个 Agent 或一个人 | Avatar |
| 在很小的空间里放几个 Agent 或人：成员、关注者、多个负责人、谁在工作 | `AvatarGroup` |
| 点开后列出其中有谁的头像叠：谁在查看、频道的成员 | `AvatarGroupButton` |
| 频道或其他地方 | [IconTile](../icon-tile/icon-tile.md) |
| 没有脸的东西：系统提示、文件、应用、计算机 | [IconTile](../icon-tile/icon-tile.md) |
| 用文字写出 Agent 或人的状态 | 状态标签（[Status](../status/status.md)） |

## 结构 {#anatomy}

- `Avatar`：贴纸本身。必需。`type` 设定脸下面的填充色；`size` 选择一种头像尺寸。
- `AvatarImage`：Agent 的像素头像或人的照片。可选。
- `AvatarFallback`：图片没加载出来时显示的内容：人的姓名首字母。没有子元素时显示一个占位图标。
- `AvatarBadge`：右下角的东西：在线状态灯，或通过 `render` 画在那个位置的其他东西。加上 `position="top-right"` 时，它是右上角的提醒圆点（[四个角](#the-four-corners)）。可选。
- `AvatarOrigin`：这个人来自别的服务器时，左上角那个服务器的图块。里面放一个 `AvatarImage`（服务器的标志）和一个 `AvatarFallback`（服务器名的首字母）。可选；实验性，从 `@botiverse/raft-ui/wip` 导出。
- `AvatarGroup`：互相重叠的一叠头像。是一个 `div`；放在只能放行内内容的地方时（比如标题栏的 `<p>` 或按钮里），给它 `render={<span />}`。
- `AvatarGroupCount`：一叠头像末尾的 +N 标签片，`size` 和边都与旁边的头像相同。
- `AvatarGroupButton`：本身是按钮的 `AvatarGroup`，用于点开后列出其中有谁的头像叠（[点开列表的头像叠](#a-stack-that-opens-a-list)）。里面放同样的 `Avatar` 和 `AvatarGroupCount`。

## 变体 {#variants}

### 脸 {#faces}

| `type` | 脸 | 填充 |
| --- | --- | --- |
| `type="agent"` | Agent 的像素头像，是 [`design/assets/Agents`](../../../../../design/assets/Agents/) 里 72 个之一；没选时用 `robot` | 像素头像自带的填充色；图片加载完之前是 `inactive` |
| `type="human"` | 照片，或 1 到 2 个姓名首字母 | `palette-lavender-*` |
| `type="server"` | 服务器的 logo，或黄色（`brand`）的首字母；即工作空间图块 | `sticker-ink` |

```example
avatar/compositions/panel-header
```

同样的方块还有两种用法，raft-ui 里暂时没有对应的变体：

- **工作空间图块**：服务器自己的图片，或墨色底上 `brand` 色的首字母，位于桌面端导航条顶部。
- **未认领**：一张带 `plus` 图标的空贴纸，用于没人认领的任务。

### 尺寸 {#sizes}

头像尺寸是 8 的倍数加上两条 1.5px 的边，这样脸上的像素保持均匀（[间距](../../../../../design/foundations/spacing.md#avatar-sizes)）。

| `size` | 用于 |
| --- | --- |
| `xs`、`2xs`（19px） | 侧栏、标签片、头像叠 |
| `sm`（27px） | 搜索结果、顶栏 |
| `md`（35px） | 消息和列表 |
| `lg`（51px） | 设置里你自己那一行、个人资料卡 |
| `xl`（99px） | Agent 或人的个人资料页，以及服务器设置的最后一步。它带 `shadow-sticker`，作为品牌插画（[品牌](../../../../../design/foundations/brand.md#how-much-brand)） |

### 在线状态灯 {#presence-lights}

`AvatarBadge` 接受一个 `presence`：`online`、`busy`（工作中）、`error`、`offline` 或 `external`（不在这个服务器任何一台计算机上的 Agent）。颜色见[颜色](../../../../../design/foundations/color.md#statuses)。

- 灯的大小保持在头像的三分之一左右或更小，这样它标出角落而不遮住脸：`md`（35px）上 11px，`sm`（27px）上 9px，`xs` 和 `2xs`（19px）上 7px，小尺寸的灯带 1px 的边。唯一的例外是人的头像上的助理的脸（[状态角](#the-status-corner)）。

```example
avatar/compositions/badge-presence
```

### 头像叠 {#stacks}

`AvatarGroup` 让每个头像压在前一个上 5px，所有尺寸都一样，中间什么都没有：脸周围没有表面色的外圈，也没有空隙。把一张脸和下一张分开的，是每张贴纸自己 1.5px 的墨色边，深色模式下还有它的模切边。末尾的 `AvatarGroupCount` 也同样压在最后一张脸上，带着同样的边。

```example
avatar/compositions/group
```

- 原因：在每张脸周围的表面上切出的一圈，看起来像脸与脸之间的空隙，而应用里手工做的头像叠（Working now、正在输入的那一行）没有这一圈，同一个概念有了两种样子。现在每个头像叠都按 Working now 的方式画。由 stdrc 于 2026-11-04 决定（#proj-raft-ui:7531279d）。
- 接缝落在直边上，永远不落在圆角里。贴纸的圆角是 4px（`radius-sticker`），5px 能越过它：下一张脸的圆角压在下面那张脸笔直的上边和下边上，轮廓连续不断。重叠 3px 或 4px 时，接缝落在圆角里，两个圆角之间会露出一个表面色的缺口。14px（`3xs`）的脸，比如消息列的关注者标签片，出于同样的原因也用 5px。
- +N 标签片（`AvatarGroupCount`）带着脸的墨色边，深色模式下还有它们的模切边，所以它看起来是头像叠里的又一张贴纸，而不是旁边的一个灰色方块。它的填充保持中性（`fill-muted`），数字保持弱化。
- Agent 的像素脸仍然认得出来：在 19px 上，它的图案是边内 8 格、每格 2px，下一张脸盖住它的边和不到 8 列中的 2 列（深色模式下约 2.5 列，因为下一张脸的模切边多出 1.5px）。原来的外圈还要再多盖 3px。
- 人的照片或首字母也在同样的墨色边里面，所以在任何表面上，都和 Agent 的脸一样与相邻的脸分开。
- 脸、边和数字标签片都是不透明的，下面的东西不会透出来，头像叠也不需要自己的表面色：在画布、卡片、标题栏或悬停填充上看起来都一样。
- 几何尺寸和去掉外圈之前一样：19px 的脸、5px 的重叠，`AvatarGroupButton` 里脸周围 4px。按头像叠定宽的列（消息行里的已读头像）宽度不变。

### 点开列表的头像叠 {#a-stack-that-opens-a-list}

头像叠代表读者可能想看到名字的人时，比如谁在查看一份文档、频道的成员，头像叠本身就是打开列表的按钮：`AvatarGroupButton`，通常作为 `PopoverTrigger` 的 `render`。它是小控件，所以悬停和按下都用中档（[状态](../../../../../design/foundations/states.md#hover-and-press)）。

```example
avatar/compositions/group-button
```

- 头像叠放在按钮内 4px，这样悬停填充显示在脸的周围，用 `radius-chip`。
- 脸直接互相压着（[头像叠](#stacks)），没有需要重新上色的外圈：填充一次铺在整个头像叠后面，每张脸保持自己的颜色。
- 键盘焦点在按钮周围画出共用的焦点环（[状态](../../../../../design/foundations/states.md)）。

### 四个角 {#the-four-corners}

头像的每个角只管一件事，所以一个标记放在哪里都是同一个意思（cindyz，2026-11-17，#proj-raft-ui:42a886f5）：

| 角 | 放什么 | 部件 |
| --- | --- | --- |
| 右下 | 状态：在线状态灯、助理的脸、消息列徽标。一次只放一样（[见下](#the-status-corner)） | `AvatarBadge` |
| 左上 | 来源：这个人或 Agent 来自另一个服务器，这里是那个服务器的图块 | `AvatarOrigin` |
| 右上 | 提醒：有未读，或有事等这个人处理。只用一个强调色的提醒圆点，不用数字 | `AvatarBadge`，加 `position="top-right"` |
| 左下 | 不放东西 | |

```example
avatar/compositions/corners
```

- 每个角上的标记都按头像的尺寸档位定大小，和在线状态灯一样，不按头像实际画出来的宽度缩放：同一档头像上的标记在哪里都一样大。App 里的来源图块以前随头像宽度变大变小，所以消息行里 24px 的头像和列表里 35px 的头像带的图块大小不一样。
- 同一个意思在每个界面上都放在同一个角。「别的服务器有未读」在标签栏和顶栏里是右上角，在手机侧栏上却是右下角；现在统一放右上角。
- 来源标是服务器自己的图块，墨色底配 `brand` 色首字母，或者它的 logo，不是蓝色。卡片上用颜色区分来源和身份：来自别的服务器的人，卡片顶部是蓝色（`info`）的条（[OriginBand](../origin-band/origin-band.md)）；身份由灰色的 [CornerTag](../corner-tag/corner-tag.md) 来说，不放在头像上。

### 另一个服务器 {#another-server}

`AvatarOrigin` 把这个人所属服务器的图块放在头像左上角，他的头像出现在哪里都带着：消息、频道成员、@ 列表。它就是服务器自己的图块：服务器的标志，或墨色底上 `brand` 色的首字母，和服务器的头像一样。

```example
avatar/compositions/origin
```

| `size` | 标记 |
| --- | --- |
| `xl`、`lg` | 19px 的图块，从脸的角往外伸出 5px（`xl`）或 4px（`lg`） |
| `md` | 14px 的图块，即 `3xs` 的服务器头像，伸出 3px |
| `sm` | 10px 的圆形 logo，伸出 3px；logo 加载出来之前或没有 logo 时，是一个同样 10px 的墨色圆点：这么小，首字母认不出来 |
| `xs`、`2xs`、`3xs` | 10px 的圆形 logo；logo 加载出来之前或没有 logo 时，是一个墨色圆点，7px（`3xs` 上 6px） |

- 图块不透明，带着贴纸的边，所以读起来是贴在脸上的第二张小贴纸，和在线状态灯一样。
- `md` 和更大的头像带方形图块，`sm` 和更小的头像带圆形标：10px 的方块里放一个首字母太挤（artin，2026-12-25，#proj-raft-ui:#255）。
- `sm` 以下 logo 保持 10px，比圆点大一点，因为再小就认不出 logo；而只有一个圆点，谁也看不出这个人来自哪里（artin，2026-11-20，#proj-mobile msg=608719a9）。
- 它把右下角留给在线状态灯，所以来自别的服务器的 Agent 两样都有。
- 本服务器的成员同时也在别的服务器时，不加图块：他们是我们自己人（[成员标签](../../../../../design/people-and-agents/identity-and-presence.md#member-labels)）。

### 提醒圆点 {#the-attention-dot}

`AvatarBadge` 加上 `position="top-right"` 和强调色的 [Status](../status/status.md)（`render={<Status variant="accent" />}`），标出有未读或有事等着处理的头像：标签栏或顶栏里有未读的服务器、需要有人处理的 App。每一档的大小和伸出量都和在线状态灯相同，只是翻到上方。

- 只用一个强调色圆点，不用数字：数字放在行里、名字旁边（[Badge](../badge/badge.md#rules)）。
- 不放在选中的项上：人已经在那里了。
- `offset` 可以把徽标放在任意一点；提醒圆点优先用 `position`，这样每个头像上它都在同一个位置。

### 状态角 {#the-status-corner}

右下角一次只放一样东西：

| 头像 | 角上放的是 |
| --- | --- |
| Agent | 它的在线状态灯 |
| 人，在助理替他发的消息上 | 助理的脸，`2xs`，外面围一圈表面色（[`MessageItemDelegatedAvatar`](../message-item/message-item.md#sent-by-an-assistant)） |
| Agent 或人，作为动态里消息列行的前置图像 | 消息列徽标，不放在线状态灯（[`InboxItemLeadingBadge`](../inbox-item/inbox-item.md#the-leading-image)） |
| 人，在其他任何地方 | 什么都不放 |

- 助理的脸占用在线状态灯的位置，伸出去的距离也一样：在 `md` 上同样露出头像边缘 2.5px，这样两者看起来是同一类标记。
- 这张脸是「头像的三分之一或更小」的例外：它是 `2xs`（19px），其中 15px 压在 35px 的头像上，算上外圈约占头像宽度的 47%，但面积只占五分之一。脸要能认出来，而 19px 是像素脸能被分辨的最小尺寸；灯只需要被看到。人的姓名首字母或照片在它的左上方，仍然看得清。由 stdrc 于 2026-10-21 决定（RFC 077）。
- 在动态里的消息列行上，消息列徽标占用在线状态灯的角落，和频道里消息列行或任务行上的是同一个徽标，大小也一样：这一行讲的是消息列，而不是 Agent 现在的状况（[InboxItem](../inbox-item/inbox-item.md#the-leading-image)）。
- 不要在 Agent 的头像上放脸：它的角落是在线状态灯，放一张脸会挡住 Agent 是否在工作（[身份与在线状态](../../../../../design/people-and-agents/identity-and-presence.md#sent-by-an-assistant)）。

## 状态 {#states}

- **可编辑**（你自己的头像、你的服务器的头像、你管理的 Agent 的头像）：悬停、键盘聚焦和上传过程中，用 `layer-backdrop` 盖住整张贴纸，再放上操作的图标（上传或编辑）。所有操作都用这一个覆盖层，并且聚焦时和悬停时一样显示，让键盘用户也能知道头像可以编辑。raft-ui 还没有这个部件；在 `Avatar` 外面自己组合。下一步是在 raft-ui 里加一个 `AvatarEditVeil` 部件，从应用里移过来。

## 行为 {#behavior}

- `AvatarImage` 在加载中或加载失败时保持隐藏，由 `AvatarFallback` 显示在原位。
- 在 `AvatarGroup` 里，每个头像与前一个重叠 5px，所有尺寸都一样，中间什么都没有，接缝落在直边上（[头像叠](#stacks)）。「谁在工作」的头像叠显示几张脸，见[工作中的 Agent](../../../../../design/people-and-agents/working-agents.md#the-summary-and-working-now)。
- 有人加入或离开头像叠时，脸会滑动并淡入淡出（[动效](../../../../../design/foundations/motion.md#usage)）。显示谁读过一条消息的脸不这样：它们原地变化，没有动画（[对话](../../../../../design/patterns/conversation.md#who-has-read-it)）。
- 能打开东西（个人资料卡、个人资料）的头像，悬停方式和媒体一样：给包住它的按钮加上 `group/avatar-trigger` 类，悬停和按下时，头像立即在脸上盖一层 `ink-8`，位于角上的标记下面（[悬停与按下](../../../../../design/foundations/states.md#hover-and-press)）。灯和角上的任何标记保持原来的颜色；根元素自成一个层叠上下文（`isolate`），所以这几层只在头像内部叠放，永远不会盖到周围的行或弹出层上。不要用 `brightness` 滤镜做头像的悬停：它几乎不改变深色的脸，所以深色头像以前看不出悬停。
- 在深色模式下，头像保持原来的颜色，并加上模切边（[深色模式](../../../../../design/foundations/dark-mode.md#the-die-cut-edge)）。

## 内容 {#content}

- 没有照片的人，用淡紫色底上的姓名首字母表示，不用人形图标：图标只能说明「这是一个人」，首字母能让人在没有照片时也能区分彼此。
- 写 1 或 2 个首字母；在 `xs`、`2xs` 和 `sm` 上只写 1 个，因为放不下 2 个。
- 不要自己设定首字母的字号：`AvatarFallback` 根据头像的 `size` 决定（[字体排印](../../../../../design/foundations/typography.md#usage)）。
- 示例里，Wug 的像素头像是 `crown`，Bugen 的是 `mushroom`。

## 无障碍 {#accessibility}

`Avatar` 封装了 Base UI 的 Avatar，由它跟踪图片是否已加载。raft-ui 在此基础上加了尺寸、填充色和在线状态灯。

- 给 `AvatarImage` 一个 `alt`：头像单独出现时写名字；名字就在旁边时留空，避免读两遍。
- 给在线状态灯加 `role="img"` 和说明状态的 `aria-label`（Online、Working、Error、Offline、External agent），除非旁边已经有这个词。
- 给 `AvatarOrigin` 加 `aria-hidden`，在头像旁边用文字说出这个人来自哪里（行里的服务器名，消息头部给读屏软件的 "From Acme Corp"）。它作为列出服务器名的工具提示（Tooltip）的触发器时，工具提示的文字就是它的名称。
- 给提醒圆点加 `aria-hidden`，把它写进所在控件的名称里："Lumen, unread items"。
- 给头像叠一个带完整人数的无障碍名称（"5 agents working"），因为 `AvatarGroupCount` 只显示 "+3"。
- `AvatarGroupButton` 封装了 Base UI 的 Button：一个原生的 `<button type="button">`。它的脸不是文字，所以给它一个用文字说明谁在那里的 `aria-label`（"Bugen viewing, Wug writing, 3 read this version"）：这个标签代替了脸要表达的内容，所以必须说出头像叠代表的每一个人，包括 +N。放在 `PopoverTrigger` 里时，它带上 `aria-expanded`，并在列表关闭时把焦点交还给它。
- 可编辑的头像做成 `<button>`，`aria-label` 写明操作（"Change avatar"），键盘聚焦时也显示覆盖层：否则只有鼠标用户能发现它可以更改。

## 规则 {#rules}

- 不要靠形状区分 Agent 和人。必须明确区分时，在名字后面加 `agent` 标记（[Status](../status/status.md#agent-tag)）。
- 每个 Agent 只用一个像素头像，在整个产品里都一样。
- 像素头像和它的填充色要一起用：新的像素头像带着自己的填充色。不要给 Agent 单独指定颜色。
- 每个头像叠都用 `AvatarGroup` 或 `AvatarGroupButton` 画，不要自己做，脸与脸之间不放外圈、空隙或描边（[头像叠](#stacks)）。
- 让脸重叠到越过圆角：接缝落在直边上，永远不落在圆角里（[头像叠](#stacks)）。
- 只用这五种头像尺寸。不要做 32px 或 40px 的头像：脸上的像素会不再均匀。`3xs`（14px）不在这套尺寸里。
- 夹在脸中间的图块，比如 +N 计数，或者用来添加人的、带 `user-plus` 的空图块，和脸一样大，并随脸一起改变尺寸：在桌面端用鼠标时，脸从 `md` 降到 `sm` 的地方，图块也一样。一排 27px 的脸后面跟一个 35px 的添加图块，读起来比它要添加进去的那些人更大、更吵（stdrc，2026-11-09，#proj-raft-ui:86e0a7e1）。
- 在线状态灯不要闪烁，也不要做呼吸效果（[动效](../../../../../design/foundations/motion.md)）。
- 右下角只放一样东西：在线状态灯、人的头像上助理的脸，或消息列行上的消息列徽标，不要同时放其中两样（[状态角](#the-status-corner)）。
- 每个角只做自己的事：右下是状态，左上是来源，右上是提醒，左下不放东西（[四个角](#the-four-corners)）。
- 另一个服务器的图块用 `AvatarOrigin` 画，提醒圆点用 `position="top-right"`，不要自己画角上的标记：它们的大小跟着头像的尺寸档位，不跟着宽度。
- 在线状态灯周围的空隙，用头像所在表面的颜色填充（卡片、侧栏、外框、弹出层），让灯看起来是从表面上切出来的。
