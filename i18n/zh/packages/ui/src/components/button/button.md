---
title: Button
summary: 执行操作的按钮，可以带标签也可以不带；颜色说明它是哪一类操作，尺寸由它所在的位置决定。
sourceHash: 50c0db48
---

# Button

按钮启动一个操作。它的颜色说明这是哪一类操作：粉色用于这个界面存在的那一个操作，其余用墨色边框，取消和次要操作没有框，橙色用于会打断的操作，红色用于不可撤销的操作。只有图标的按钮是同一个组件，用图标尺寸。

```example
button/compositions/preview
```

## 何时使用 {#when-to-use}

| 情况 | 用 |
| --- | --- |
| 带标签的操作 | Button |
| 图标不用文字也能看懂的操作：搜索、更多、返回、关闭、复制、附件 | 图标尺寸的 Button；见[图标按钮](#icon-buttons) |
| 图标需要文字才能看懂的操作 | 带标签的 Button |
| 界面上最安静的控件，无论是不是操作 | [TextLink](../text-link/text-link.md)：悬停时出现下划线的文字 |
| 针对同一个东西的一组操作 | [DropdownMenu](../dropdown-menu/dropdown-menu.md) |
| 一个操作，旁边带一个菜单，放着做这件事的其他方式 | 拆分按钮；见[拆分按钮](#split-buttons) |
| 选一个值 | [Select](../select/select.md) |

## 变体 {#variants}

| 变体 | 用于 | 例子 |
| --- | --- | --- |
| `variant="primary"` | 界面存在的那个操作：粉色贴纸 | Send、Create channel、Bring an agent |
| `variant="default"` | 其他所有操作，包括列表每一行都重复的操作：墨色边框 | Assign、Approve、Claim |
| `variant="ghost"` | 在自己画出边缘的表面里的取消和次要操作：没有框 | 对话框里的 Cancel |
| `variant="warning"` | 会打断但可以撤销的操作：橙色贴纸 | Stop Wug、Leave channel、Reset |
| `variant="danger"` | 不可撤销的操作，用在确认对话框的确认按钮上：红色贴纸 | Delete agent |
| `variant="on-frame"` | 外框上没有框的按钮：导航条、网页顶栏、桌面端标题栏 | 工作空间按钮 |

`accent` 的渲染与 `primary` 相同，`outline`、`information`、`muted` 和 `success` 与 `default` 相同。用表里的名字。

```example
button/compositions/on-frame
```

在外框上，按钮用外框的墨色（`foreground-on-frame`），悬停、按下以及弹出层打开期间在自身上叠一层 `fill-frame-medium`。文字和图标尺寸变成外框项（`frame-item-height`：用鼠标时 34px，即控件高度；触屏上 36px）。

### 用哪种颜色 {#which-color}

**强调程度是相对于容纳按钮的表面而言的，不是操作本身的属性。** 一个没有框的 Cancel，在对话框里读起来是控件，在页面上读起来是一行文字；操作没变，变的是包着它的东西。判断标准是：这个表面打开时，是否自己画出边缘并获得焦点。对话框、底部面板、菜单、弹出层、工具栏、卡片、面板头部都是；页面和页面里的一节不是。如果一个表面不在这个列表里，用这个标准判断，不要猜：如果按钮是唯一能标出它所在位置的东西，就给它加边框。

每个按钮都是平的：标出它是控件的是墨色边框或贴纸，永远不是阴影（[层级](../../../../../design/foundations/elevation.md)）。彩色按钮用墨色文字（[颜色](../../../../../design/foundations/color.md#stickers)）。

- 主操作用粉色。每个界面最多一个粉色按钮；也可以没有。未读数和提醒圆点不算在这一个里。唯一的例外是导览里的引导提示：它的 Next 浮在一个仍然可用的页面上，那个页面保留着自己的粉色按钮（[引导提示](../../../../../design/patterns/coach-marks.md#the-bubble)）。
- 一个界面有第二个主操作时，用 `default`。
- 其他所有操作都用墨色边框（`default`）。
- 在自己画出边缘的表面里，取消和次要操作不加框（`ghost`）。在页面上，同样的操作用墨色边框（`default`）。
- 按钮叠成通栏时（对话框底部一行放不下、底部面板的操作），那里的 `ghost` 按钮用 `default` 的墨色边框，悬停和按下也跟 `default` 一样。拉到通栏宽度后，无框按钮读起来像一行文字，而不是按钮：按钮一旦叠放，每个都需要自己的框（stdrc, 2026-10-22）。容器用 `data-stacked` 标出叠放；按钮仍是 `ghost` 变体，这一行恢复时又去掉边框。禁用时它保留禁用的填充；图标按钮仍然不加框。
- 阶梯的最底层用 [TextLink](../text-link/text-link.md)：连无框按钮都显得太重的地方，比如登录页上的 Forgot password，或分节标题旁边的 See all。它可以承载操作，但它是界面上最安静的控件，永远不是在拥挤的一行里多塞一个按钮的办法。它不是 Button 的变体：文字链接是一行里的一个词，不是一个框，所以它跟随周围文字的大小；而 Button 会带来高度、边框和内边距，每一样都得再去掉。
- 会打断但可以撤销的操作用橙色（`warning`）：停止、离开、重置。
- 红色（`danger`）只用于不可撤销的操作，而且只用在确认对话框里（`size="sm"` 的 [Dialog](../dialog/dialog.md#variants)，或者产品列出的 [AlertDialog](../alert-dialog/alert-dialog.md)）。菜单里的破坏性项不要上色（[DropdownMenu](../dropdown-menu/dropdown-menu.md)）。
- 不要用 `danger-secondary` 或 `danger-outline`：描边按钮上的红字会让红色出现在确认对话框之外。
- 永远不要把按钮做成黄色：黄色表示「你」（[颜色](../../../../../design/foundations/color.md#meanings-of-color)）。

### 尺寸 {#sizes}

尺寸跟随用途。同样的用途在哪里都是同样的尺寸，没有别的尺寸。`lg`、`icon-lg` 和 `xl` 用控件高度（[间距](../../../../../design/foundations/spacing.md#heights)）：在手机和触屏上是手指的大小，在桌面端（768px 起，使用鼠标或触控板）是飞书 PC 端的尺寸。在桌面端，`lg` 和 `md` 一样高，但内边距更宽，标签用 `text-subhead`。仍然按表里的用途选 `lg`：同一份代码在手机上运行，那里 `lg` 是这个用途需要的手指大小的按钮；在桌面端它不多占高度。

| 尺寸 | 高度 | 用于 |
| --- | --- | --- |
| `size="lg"` | 手机上 44px；桌面端 34px，点击区域 44px | 对话框和抽屉的底栏、表单提交按钮、面板底部占满宽度的一列操作（Remove member、Leave channel、Archive channel） |
| `size="md"`（默认） | 32px，点击区域 44px；在桌面端用鼠标时 34px（控件高度） | 列表行、卡片、横幅、工具栏和面板头部里的操作 |
| `size="xl"` | 手机上 52px，桌面端 40px | 只用于登录、注册或设置表单上占满宽度的粉色按钮 |
| `size="compact"` | 触屏上 22px，点击区域 44px；在桌面端用鼠标时 20px | 密集状态行上的操作：Agent 名称下面那一行、一行下面的那一行（Retry、Change model、Stop、Recheck、Undo）；见[状态行操作](#status-line-actions) |

这四种加上三种图标尺寸 `icon-sm`、`icon-md` 和 `icon-lg`（[图标按钮](#icon-buttons)），就是全部尺寸。`xs` 和 `sm` 的渲染与 `md` 完全相同，`icon-xs` 与 `icon-md` 完全相同。它们是已弃用的别名，保留到 raft-ui 1.0。`node node_modules/@botiverse/raft-ui/codemods/button-sizes.mjs <src>` 会把它们改名，屏幕上什么都不会变。`icon-sm` 以前也是这些别名之一，后来成了 28px 的行操作；codemod 不会改动它，也不会改动 `compact`。`compact` 不是 `xs` 的新含义：`xs` 仍然渲染成 `md`（32px），沿用它的名字会让每个还写着 `xs` 的 Button 悄无声息地缩到 22px。

一个地方看起来放不下 32px 的按钮时，改容器，不要改按钮。密集的状态行是唯一有自己尺寸的地方，即 `compact`：在那里，这一行就是容器，它的高度正是要点。横幅的按钮在任何尺寸的横幅里都是 `md`，横幅的文字和按钮的文字一样大（[Banner](../banner/banner.md#sizes)）。

#### 按位置选尺寸 {#size-by-place}

每个位置只有一个答案。位置由容器的某个部件决定时，跟随它：尺寸随位置而来，不随按钮而来。

| 位置 | 尺寸 | 谁决定 |
| --- | --- | --- |
| 对话框、抽屉和底部面板的底栏 | `lg` | `DialogFooter`：Cancel 和提交按钮是 `lg`。移到手机头部的 `DialogCommit` 是 `md` |
| 表单的提交；装有输入框的卡片上的 Save | `lg` | 你，因为上面有输入框 |
| 输入框旁边：复制链接、删除一行、添加 | `lg`、`icon-lg` | 你：它和输入框一样高（[图标按钮](#icon-buttons)） |
| 登录、注册或设置表单上占满宽度的按钮 | `xl` | 你 |
| 面板底部占满宽度的一列操作 | `lg` | 你 |
| 横幅的按钮和它的 Dismiss | `md` | `BannerAction` 负责摆放；`BannerClose` 是它自己的 `icon-md` × |
| 轻提示的操作 | 无 | `ToastAction` 是轻提示自己的文字操作；不用 Button 尺寸 |
| 桌面端面板头部 | 无 | `PanelAction` 和 `PanelToggleAction` 是它们自己的按钮，桌面端是 28px 的栏按钮，手机上 44px |
| 卡片和消息操作卡片上的操作；设置分节里的单个操作 | `md` | 你 |
| 列表行或表格行的末尾 | `md`；只有图标时用 `icon-sm` | 你 |
| 行或卡片里的一行：评论头部的 More、作者行上的操作 | `icon-sm` | 你（[行操作](#row-actions)） |
| 密集状态行上的操作：Agent 名称下面那一行、一行下面的那一行（Retry、Change model、Stop、Recheck、Undo） | `compact` | 你（[状态行操作](#status-line-actions)） |
| 工具栏、筛选栏、空状态、弹出层底部、Load more | `md`、`icon-md`，从不用 `icon-sm` | 你 |
| 手机顶栏；媒体查看器 | `icon-lg` | 顶栏、`Lightbox` |
| 导航条、网页顶栏、桌面端标题栏 | `md` 或 `icon-md` 的 `on-frame`（外框项：用鼠标时 34px，触屏上 36px） | 外框 |
| 菜单、手机上的溢出菜单 | 不用 Button：用菜单项 | `DropdownMenu`、底部面板 |

#### 浮动工具栏里 {#inside-a-floating-toolbar}

浮在内容上方的工具栏会出现在鼠标指针下的每条消息上，所以它比页面更紧凑。消息悬停工具栏和文字选择工具栏在触屏上高 36px，按钮 28px，圆角为 `radius-chip`；用鼠标时高 42px，按钮是控件高度（34px），圆角为 `radius-control`，和所有桌面端控件一样（stdrc，2026-11-05）；按钮距外框 4px，彼此间隔 4px。尺寸由容器决定：`MessageItemToolbarButton` 和 `TextSelectionToolbarButton` 是工具栏自己的部件。选中多项时的工具栏不属于这些：用鼠标时它的按钮是保持自身 34px 的 `md` ghost Button，图标 16px；触屏上是 44px 的栏按钮，图标和标题栏的一样是 22px（[SelectionToolbar](../selection-toolbar/selection-toolbar.md#look)）。不要用 class 设定 Button 的尺寸，28px 或其他尺寸都不要：行或卡片里一行上只有图标的操作用 `icon-sm`（[行操作](#row-actions)），而浮动工具栏在触屏上的 28px 按钮是工具栏自己的部件，不是 `icon-sm`。侧栏分节标题行上的 `SidebarSectionControl` 还要更小：24px，图标 14px（[Sidebar](../sidebar/sidebar.md#rules)）。

### 图标按钮 {#icon-buttons}

| 位置 | 属性 | 尺寸和图标 |
| --- | --- | --- |
| 手机顶栏，或输入框旁边 | `variant="ghost" size="icon-lg"` | 手机上 44px，图标 22px；桌面端 34px，图标 18px，点击区域 44px |
| 桌面端面板头部、消息输入框工具、卡片和命令行里的复制 | `variant="ghost" size="icon-md"` | 触屏上 32px，桌面端 34px；图标 18px，点击区域 44px |
| 行或卡片里的一行：评论头部的 More、行末尾的操作 | `variant="ghost" size="icon-sm"` | 不论用哪种指针都是 28px（`row-action-size`）；图标 16px，点击区域 44px |
| 在内容里单独出现的工具 | 图标尺寸的 `variant="default"` | `layer-card` 上的墨色边框 |
| Send | 图标尺寸的 `variant="primary"` | 粉色贴纸 |
| 导航条、网页顶栏、桌面端标题栏 | `variant="on-frame" size="icon-md"` | 36px，图标 20px |

- 输入框旁边的图标按钮（复制链接、删除一行）和输入框一样高：`size="icon-lg"`，它在手机和桌面端都跟随输入框的高度。
- 面板头部的多个图标按钮放进 `PanelActions`（[Panel](../panel/panel.md)），它会把按钮对齐到末端并留好间隔。
- 有新内容的铃铛，在右上角加提醒圆点。
- 发送按钮算作这个界面的粉色按钮。

各场景的图标尺寸见[图标](../../../../../design/foundations/iconography.md#sizes)。

#### 行操作 {#row-actions}

行或卡片里某一行上的操作，比如评论作者行末尾的 More（⋮），或列表行末尾的操作，用 `icon-sm`：28px 的正方形（`row-action-size`，即用鼠标时栏按钮的尺寸），图标 16px，圆角 `radius-chip`。一行文字高 18 到 22px，所以 34px 的按钮会把这一行撑开，分量也会压过旁边的名称；28px 时，操作落在这一行的节奏之内（[点击区域](../../../../../design/foundations/spacing.md#hit-targets)）。

```example
button/compositions/row-action
```

- 用 `ghost`。它放在自己画边的行或卡片上，常常在悬停时才出现（[列表](../../../../../design/patterns/lists.md)）。
- 在触屏上它也保持 28px；不论用哪种指针，它的点击区域都通过一个透明的 `::after` 达到 44px：`::after` 每边伸出 8px，再加上按钮 1.5px 的边框。它的目标在每边都超出按钮 8px，所以并排的两个行操作会盖住彼此的目标：一行上最多放一个行操作，放在行末尾，第二个操作放进它的 More（⋮）里，和评论卡片一样。一行的末尾只放一个次要操作；多于一个，就是那里不想要的密度。
- 不要在工具栏、筛选栏、面板头部或消息输入框里用它：那些地方用 `icon-md` 或栏自己的按钮，这样一个栏只有一种尺寸。也不要用在外框上：`on-frame` 用 `icon-md`。

#### 状态行操作 {#status-line-actions}

密集状态行（Agent 名称下面那一行，或一行下面的那一行）上的操作用 `compact`：Agent 状态标签后面的 Retry 或 Change model，说明哪里出了问题的那一行后面的 Recheck，「Answer sent」后面的 Undo。它的高度是 `control-height-compact`，即旁边状态标签的高度：22px，在桌面端用鼠标时 20px；圆角和状态标签一样（`radius-chip`；用鼠标时 `radius-sticker`），标签用 `text-caption`，内边距 8px，图标 14px（[图标](../../../../../design/foundations/iconography.md#sizes)）。在触屏上，一个透明的 `::after` 伸到 44px 高，所以点击目标是手指的大小，而这一行不用变高（[点击区域](../../../../../design/foundations/spacing.md#hit-targets)）；在桌面端用鼠标时，它和 `md` 一样伸出控件的点击内缩距离（`control-hit`）。

```example
button/compositions/status-line
```

- **尺寸跟随按钮所在的那一行，从不跟随旁边的标签。** 密集的状态行高 22px；放一个 32px 的按钮会把这一行撑开，每个 Agent、每一行都会因此变高。这一行的密度是有意的，所以按钮用这一行的尺寸。按钮从不被压成标签的高度：一行有空间时，比如对话框里的行，操作就用普通的 Button（Migrate Agent 里的批量刷新是行操作 `icon-sm`，因为那一行有空间）（Jasper、Kirby，2026-12-05，#proj-mobile:38e3d243，收窄了「按钮从不和标签一样高」这条规则）。
- **永远不要用 class 设定 Button 的尺寸。** 有这个尺寸之前，slock 把这些操作画成 `md`，再用一个 class 设成状态标签的高度、圆角和文字（Kirby，#triage:01ad51b6）。它看起来是对的，但用错了工具：放在配方旁边的 class 会和配方慢慢走样，读 button.md 的人找不到它，下一个地方还会照抄它。`compact` 取代了那个 class，渲染结果相同。
- 用 `outline`（`default`）：在有填充的状态标签或一行灰色文字旁边，无框按钮或文字链接读起来像是描述的一部分（[状态](../../../../../design/patterns/status.md)）。它放在它所作用的状态后面 8px，每个状态一个操作。
- 这一行很短时，它保持自己的宽度，让状态文字让位（[身份与在线状态](../../../../../design/people-and-agents/identity-and-presence.md#an-agent-that-cant-work-now)）。
- 工作期间，它显示 `loading` 和 `loadingLabel`（Checking…），尺寸不变。
- 不要用在其他地方：行的末尾（`md`）、卡片的操作（`md`）、工具栏（`md`）、对话框（`lg`）都不用它。

目前它用在网页版 Raft Chat 的这些地方：Agent 的状态行（Retry、Change model、Stop current turn）、工具卡住时的提示（Stop）、计算机功能的状态操作、应用配置（Retry、Recheck）、SSO 域名（Recheck）、计算机的信息（Retry）、Computers 提醒摘要的操作、运行时的登录操作、AppSumo 兑换（Recheck），以及问题卡片在回答发送后的 Undo。状态行本身见[状态](../../../../../design/patterns/status.md)。

### 拆分按钮 {#split-buttons}

当一个操作是大多数人想要的，而一个简短的菜单放着达到同一结果的其他方式时，比如 Raft Chat 成员页头部的 Create agent 和它的 ▾（Take over a local session、Connect an external agent），按钮分成两部分，读起来是一个：`ButtonSplit` 装着 `ButtonSplitMain`（操作）和 `ButtonSplitMenu`（打开菜单的窄 chevron）。把菜单部分渲染成 DropdownMenu 的触发器：`<DropdownMenuTrigger render={<ButtonSplitMenu aria-label="More ways to create an agent" />} />`。还在开发中：从 `@botiverse/raft-ui/wip` 导入这些部件。

```example
button/compositions/split
```

- **何时用。** 主操作是常用的那个、菜单里放着少数其他方式时，用拆分按钮。几个选择分量相同时，用一个打开 [DropdownMenu](../dropdown-menu/dropdown-menu.md) 的 Button；它们做的是不同的事时，用分开的按钮。
- **变体和尺寸。** 两部分用同样的 `variant` 和 `size`，取值和 Button 一样：`primary` 或 `default`，`md` 或 `lg`。`warning` 和 `danger` 也能这样拆分，但只用在它们自己的规则允许这些颜色的地方（[用哪种颜色](#which-color)）；破坏性操作很少是旁边还有其他方式的常用操作。没有框的拆分是 `PanelSplitAction`，用于面板头部（[拆分操作](../panel/panel.md#split-actions)）；没有 `ghost` 的拆分按钮。
- **一个形状。** 两部分紧贴、没有间隙，合起来是一个 `radius-control` 形状：主部分只有开始一侧是圆角，菜单部分只有结束一侧是圆角，两者都是 Button 尺寸的高度。菜单部分宽 28px，旁边是 34px 的高度（桌面端的 `md` 和 `lg`；`md` 在触屏上是 32px）；在触屏上，`lg` 的 44px 旁边它宽 36px；chevron 用该尺寸的大小（`md` 16px，`lg` 18px）。做成正方形，它会读成第一个按钮旁边的第二个图标按钮（`icon-md` 在桌面端是 34px 的正方形）；比高度稍窄一点，它读起来是主按钮的末端，chevron 的墨色两边各留约 8px 的填充。
- **一条分隔线。** 没有框的拆分操作两部分之间什么都不需要，因为静止时它们只是头部上的一个图标和一个 chevron。同样填充和边缘的两部分会读成一个没有分隔的按钮，chevron 就像属于标签：所以拆分按钮在两者之间画一条线。这条线是菜单部分开始一侧的边框，即按钮自己 1.5px 的边：贴纸上是 `sticker-ink`，`default` 上是 `line-strong`。主部分不画结束一侧的边框，所以这条线永远不会变成双线。它就是每张贴纸都有的边（[贴纸](../../../../../design/foundations/color.md#stickers)），所以不带来新的颜色或粗细。深色模式下，模切边（`sticker-edge`）由整组绕整个形状画一圈：绕每个部分各画一圈，会在分隔线旁边显出一条浅色接缝。
- **悬停和按下。** 指针下的部分叠上它变体的中档，贴纸上是 `sticker-medium`，`default` 上是 `fill-medium`，按下时叠同样的一层；它的邻居保持静止。[相连的无框部件悬停时作为一个控件](../../../../../design/foundations/states.md#hover-and-press)会给无框部件的邻居上色，是因为静止时没有东西把两者连起来。这里填充、边缘和分隔线已经画出一个形状，所以给邻居上色会是它身上的第二个信号，而一个部分上的中档仍能说明点击作用于哪一个。
- **菜单打开。** 菜单打开期间（`data-popup-open`），菜单部分保持中档；主部分保持静止。
- **焦点。** 每个部分都是自己的按钮，有自己的焦点环，画在邻居之上：Tab 先到主部分，再到菜单部分。在工具栏里，整个工具栏是一个 Tab 停靠点，方向键先到主部分，再到菜单部分，把它们当作工具栏的两个项：用 [`FitToolbarSplitButton`](../fit-toolbar/fit-toolbar.md#anatomy)，它把同样的部件渲染成工具栏按钮，并作为一个项让位（主部分变成 +，▾ 保留）。
- **禁用。** 任一部分都可以单独禁用，并采用统一的禁用样式；`ButtonSplit` 上的 `disabled` 会同时禁用两者。
- **触屏。** 每个部分都保持 Button 的 44px 点击区域（[点击目标](../../../../../design/foundations/spacing.md#hit-targets)）：`md` 的部分向上和向下伸出，`lg` 的部分在触屏上高 44px。菜单部分比 44px 窄，还会越过它的末端：宽 28px 时伸出 16px，宽 36px 时伸出 8px。让拆分按钮结束它所在的一行，或在下一个控件前留出这么多空间，这样下一个控件不会盖住这个目标。
- 给这一组命名（`ButtonSplit` 上的 `aria-label`，它是 `role="group"`），也给每个部分命名，不要把主部分的名字给这一组：组叫 "New agent"，主部分叫 "Create agent"，菜单部分叫 "More ways to create an agent"。

```example
button/compositions/split-states
```

## 状态 {#states}

悬停、按下、焦点和禁用遵循[状态](../../../../../design/foundations/states.md)：每个按钮悬停和按下时都用中档（[悬停和按下](../../../../../design/foundations/states.md#hover-and-press)）：贴纸在自身上叠 `sticker-medium`，纸面色的按钮叠 `fill-medium`。

- **打开：** 渲染成 Popover、Menu、Dialog 或 Drawer 的触发按钮时，按钮在它打开的东西显示期间保持按下的那一档：无框的用 `fill-medium`，描边的用 `overlay-medium`，外框上的用 `fill-frame-medium`，粉色、橙色或红色的用 `sticker-medium`。它来自触发按钮自己的 `aria-expanded`（加上 `aria-haspopup`），由 Base UI 设置，所以什么都不用传。侧面板的切换按钮是 `PanelToggleAction`，不是 Button（[打开](../../../../../design/foundations/states.md#open)）。
- **禁用，无框：** 无框的图标按钮（图标尺寸的 `ghost`）和 `on-frame` 按钮只把图标和文字变成 `foreground-disabled`，不出现填充或边框。
- **禁用，彩色：** 禁用的粉色、橙色或红色按钮不再是贴纸：它用统一的禁用样式。
- **加载中：** `loading` 显示像素加载指示器（[Spinner](../spinner/spinner.md)），并保持按钮的宽度和颜色。按钮触发的任何等待都用它（[选择组件](../../../../../design/components/overview.md#waiting)）。等待时按钮仍然可以获得焦点，但不响应按下（[无障碍](#accessibility)）。

## 内容 {#content}

- 以动词开头，说出结果：写 Send for review，不写 OK 或 Submit。在对话框里，标题已经说出对象，所以主按钮只写动词：Create channel 里写 Create（[写作](../../../../../design/content/writing.md#actions-and-their-dialogs)）。
- 用 sentence case（只有第一个词和名称首字母大写）（[写作](../../../../../design/content/writing.md#casing)），并在按钮打开的对话框里重复按钮上的词（[写作](../../../../../design/content/writing.md#actions-and-their-dialogs)）。
- 图标放在标签前面（`data-icon="inline-start"`），Return 或箭头放在标签后面（`data-icon="inline-end"`）。标了 `data-icon` 的图片图标（一个 `<img>` 标记）和 svg 图标一样大：`md` 里 16px，`lg` 和 `xl` 里 18px（[图标](../../../../../design/foundations/iconography.md#sizes)）。
- 加载时，说出正在发生什么：Creating…。
- 按钮比内容窄时（在卡片或一行里给了 `min-w-0 max-w-full`），内容会截断，不会溢出边框：给标签加 `truncate`，图标保持原来的大小。
- 例外是一排等宽、每个都通向一个去处的按钮，比如手机上引导流程底部栏的链接（[引导](../../../../../design/products/raft-chat/onboarding.md)）：这里标签可以换成两行，这一排按最高的按钮长高，所有按钮保持同一个高度。在这样的一排里，标签被截断就看不出按钮通向哪里，而这一排又没法给某一个按钮更多宽度。最多两行；需要第三行的标签对这一排来说太长了，要改短。

## 无障碍 {#accessibility}

Button 包装 Base UI Button，渲染原生的 `<button>`。用于导航时，改为渲染真正的链接：`render={<a href="…" />}`。

- 每个只有图标的按钮都加一个 sentence case 的 `aria-label`（Add reaction）。在有鼠标指针的设备上，加一个同名并带快捷键的 [Tooltip](../tooltip/tooltip.md)。
- 忙碌的按钮保留焦点。`loading` 期间，按钮是 `aria-disabled`，而不是原生的 `disabled`：原生禁用获得焦点的按钮会让焦点掉到页面上，等待结束或失败时也不会回来。它保持可聚焦、留在 Tab 顺序里，并阻止自己被触发：点击、Enter、Space 以及它会发起的表单提交都不起作用，所以操作不会运行两次。`disabled` 的按钮无论是否加载，都保持原生的 `disabled`。
- `loading` 期间，加载指示器的名称由 `loadingLabel` 提供。把 `loadingLabel` 设为正在发生的事。
- 需要用 Tooltip 说明怎样才能用上一个不可用的操作时（读者能做的那一步，或者谁能做；不是 Raft 的内部原因，见[写作](../../../../../design/content/writing.md#principles)），用 `focusableWhenDisabled`：按钮保持可聚焦，同时保持禁用样式。它还会继续接收触摸，所以在触屏上长按会打开那个工具提示；原生 `disabled` 的按钮不接收任何触摸（[Tooltip](../tooltip/tooltip.md#touch-screens)）。
- `ButtonSplit` 是 `role="group"`；它的两个部分都是 Button，菜单部分从它渲染成的菜单触发器那里得到 `aria-haspopup` 和 `aria-expanded`（[拆分按钮](#split-buttons)）。
