---
title: 组件
summary: raft-ui 的两层组件（任何应用都需要的核心组件，以及承载 Raft 产品概念的协作组件）、如何选择组件，以及哪些东西由已有组件拼成。
sourceHash: 4651b88f
---

# 组件

raft-ui 的组件分两层。**核心（Core）**是任何应用都需要的部件：按钮、输入框、对话框、标签页、表格、头像。**协作（Collaboration）**是承载 Raft 自身概念的部件：消息、消息列、任务、Agent、动态（Activity）和通知、搜索和文件。本页说明每一层用来做什么，几个组件看起来都合适时该选哪个，以及哪些东西应该用已有部件拼出来，而不是重新设计。选定之后怎么用，见各组件自己的文档。

## 两层 {#two-layers}

### 核心 {#core}

核心组件是通用的。它们对消息、任务或 Agent 一无所知：API 只谈值、条目、插槽和状态，放进一个完全没有 Raft 概念的应用里也能原样工作。Button、Field、Select、Dialog、Drawer、Tabs、Table、Markdown、Avatar 和 Status 都是核心组件。

核心组件按部件的作用分组：

| 类别 | 包含什么 |
| --- | --- |
| 操作（Actions） | 按钮 |
| 输入（Inputs） | 表单控件及其周边部件：输入框、选择器、开关、标签和字段 |
| 导航（Navigation） | 在不同地方和区块之间移动：导航条、侧栏、手机标签栏、标签页、步骤、分段控件 |
| 浮层（Overlays） | 所有浮在页面之上的东西：对话框、抽屉、菜单、弹出层、工具提示、图片查看器 |
| 反馈（Feedback） | 告诉人一个结果、一个问题、一段等待或一个空视图 |
| 布局（Layout） | 屏幕的框架和各个区域：应用外壳、面板、卡片、分隔线、可调整大小的列 |
| 数据展示（Data display） | 展示内容和事实：文字、Markdown、代码、表格、描述列表、列表行、虚拟化长列表、徽标、状态像素点 |
| 身份（Identity） | 代表某人或某物的东西：头像、图标块、会话图标、logo |

### 协作 {#collaboration}

协作组件体现 Raft 的协作领域。每个组件都承载一个产品概念以及随之而来的规则：消息正文下方显示什么，一个消息列怎样概括在发起它的消息下面，任务按什么顺序经历哪些状态，Agent 的审批请求处理完之后记录什么。它们由核心部件构建。

协作组件按概念分组：

| 类别 | 包含什么 |
| --- | --- |
| 消息（Messages） | 单条消息及其组成部分（附件、嵌入内容、回复、翻译）、事件行、消息列表、消息输入框，以及会话面板和消息列面板 |
| 任务（Tasks） | 任务卡片、看板和列表视图、所有任务视图共用的部件，以及展示任务历史的时间线 |
| Agent（Agents） | 人或 Agent 的个人资料，以及 Agent 附在消息上、请人确认的卡片 |
| 收件箱（Inbox） | 动态、动态的行，以及通知中心 |
| 搜索（Search） | 搜索入口和搜索结果的行 |
| 文件（Files） | 某个地方共享的文件，以及显示文件类型的图标 |

### 为什么这样分 {#why-the-split}

- **核心组件可以在任何地方复用。** 每个 Raft 产品（现在是 Raft Chat，接下来是 Tasks、Calendar 等）和任何内部工具都可以拿走一个核心部件，而不必带上 Raft 的数据模型。raft-ui 在代码里保证这一点：核心组件从不导入协作组件，而协作组件构建在核心组件之上。
- **每条规则只在一个地方。** 关于颜色、线、形状或状态的规则属于核心部件，每个产品都继承它。关于产品概念的规则（一个消息列显示几条回复预览、任务状态的顺序）属于承载这个概念的协作部件，所以改变概念只需改一个组件，而不是每个显示它的屏幕。
- **它告诉你去哪里找。** 构建和消息、任务、Agent、动态或通知有关的东西时，从协作组件开始：你需要的部件（或者它的大部分）很可能已经存在，并且已经遵守产品规则。构建通用的东西时，留在核心组件里，不要因为某个协作部件看起来合适就借来用。InboxItem 是表示别处发生了某件事的行；设置列表用 [ListRow](../../packages/ui/src/components/list-row/list-row.md)，尽管两者都是带图标和标题的行。

### 新组件属于哪一层 {#which-layer-a-new-component-belongs-to}

只问一个问题：在一个没有消息、任务、Agent、动态或通知的应用里，这个部件还说得通吗？

- **说得通：** 它是核心组件。按它做的事命名（如果 `Timeline` 不知道任务状态，它就会是核心组件），不给它任何产品相关的 props，放进它所做之事的类别。
- **说不通：** 它的名字、props 或规则提到了 Raft 的概念，所以它是协作组件。用核心部件构建它，放进它所属概念的类别。

一个核心部件开始需要产品概念时，它就已经变成了两个部件：把通用的那个留在核心层，在协作层基于它构建产品的那个。

## 如何选择组件 {#how-to-choose-a-component}

同一件事可能有好几个组件看起来都合适。下面的表格为每种情况选定一个，每一节开头都是起决定作用的那个问题。每次往屏幕上放控件、消息、弹出内容或行时都用这些表格。产品不推翻这些选择；某个产品特有的情况写在该产品的页面上。

### 选择 {#picking-something}

选择器由两个问题决定：选择何时生效，以及有多少个值。单独存在的选择立即生效（Switch、SegmentedControl、设置行里的 Select、菜单）；属于表单的选择，或打开一个有字段要填的功能的选择，等保存时才生效（Checkbox、RadioGroup、与其他字段并列的 Select）（[表单](../patterns/forms.md#when-a-change-takes-effect)）。单选按钮把每个选项都显示出来，所以只适合少数几个；下拉选择把值收在一个字段后面，所以能容纳更多；再多的话，人就需要搜索了。这个数量适用于表单里与其他字段并列的一个字段。如果对话框本身就是用来做选择的（把 Agent 移到哪里、添加谁），不论有多少个选项，都把它们展开成一个列表，让人不用打开任何东西就能比较：选一个时每行前面是一个单选圆圈，选几个时是一个复选框；如果人要找的是叫得出名字的东西（人总是如此，因为不论有多少个，输入名字都最快），或者要靠比较来选、而列表长到一眼看不完（6 个选项起），就在列表上方放一个筛选字段；再多就让列表滚动。

| 你需要 | 使用 |
| --- | --- |
| 对一样东西执行操作 | 菜单（[DropdownMenu](../../packages/ui/src/components/dropdown-menu/dropdown-menu.md)）；在手机上长按会打开同一个菜单（[ContextMenu](../../packages/ui/src/components/context-menu/context-menu.md)） |
| 是或否，立即生效 | [Switch](../../packages/ui/src/components/switch/switch.md) |
| 是或否，随表单保存；或者打开一个功能，它的字段随它一起保存 | [Checkbox](../../packages/ui/src/components/checkbox/checkbox.md) |
| 2 到 5 个选项中选一个，随表单提交 | [RadioGroup](../../packages/ui/src/components/radio-group/radio-group.md) |
| 在任意数量的选项中选一个或几个，选择是对话框的主要内容 | 一个展开的行列表；要按名字找的东西，或选项有 6 个起，加一个筛选字段（[ChoiceList](../../packages/ui/src/components/choice-list/choice-list.md)；它的行遵循 [RadioGroup](../../packages/ui/src/components/radio-group/radio-group.md#content)） |
| 在一个展开的列表里从很多项中选一个，选中一行就会开始工作（向服务器查询这一行） | 一个展开的列表，方向键只移动高亮，按 Enter 或点击才选中（带 `inline open` 的 [Combobox](../../packages/ui/src/components/combobox/combobox.md#inline-list)）。ChoiceList 会选中方向键经过的每一行 |
| 同一内容的另一种视图 | [SegmentedControl](../../packages/ui/src/components/segmented-control/segmented-control.md) |
| 同一个页面的另一种语言 | 一个列出各种语言的菜单，每种语言用它自己的名字（[DropdownMenu](../../packages/ui/src/components/dropdown-menu/dropdown-menu.md)，选项都是链接） |
| 同一页面的不同区块，各有自己的内容 | [Tabs](../../packages/ui/src/components/tabs/tabs.md) |
| 最多 10 个值中选一个 | [Select](../../packages/ui/src/components/select/select.md) |
| 很多值中选一个 | 一个可以输入文字来筛选列表的字段，手机上也一样（[ComboboxSelect](../../packages/ui/src/components/combobox-select/combobox-select.md)）。如果人只选不输入，用 [Select](../../packages/ui/src/components/select/select.md)：ComboboxSelect 总会弹出手机键盘 |
| 几个值中选几个 | 多选：每项前面有一个复选框，字段里显示已选的值（带 `multiple` 的 [Select](../../packages/ui/src/components/select/select.md)） |
| 很多值中选几个（人、Agent、标签） | 带搜索的多选：已选的值在字段里变成标签片，可以接着在后面输入（带 `multiple` 的 [ComboboxSelect](../../packages/ui/src/components/combobox-select/combobox-select.md)，或带标签片的 [Combobox](../../packages/ui/src/components/combobox/combobox.md)） |
| 筛选一个列表页面 | 一个 Filter 按钮，即一个 [FilterMenu](../../packages/ui/src/components/filter-menu/filter-menu.md)：先是字段，再是字段的值；已应用的筛选显示为工具栏下方的标签片；在手机上是一个底部面板（[Select › 筛选器](../../packages/ui/src/components/select/select.md#filters)）。其他地方的单个筛选：一个显示自己值的 [PickerTriggerButton](../../packages/ui/src/components/picker-trigger-button/picker-trigger-button.md)，有几个值时用 [TagFilter](../../packages/ui/src/components/tag-filter/tag-filter.md) |
| 原地修改某一项的一个属性 | [DescriptionList](../../packages/ui/src/components/description-list/description-list.md) 里的值打开一个选择器 |

SegmentedControl 和 Tabs 看起来很像，由内容决定用哪个：分段控件用另一种方式显示同样的内容（Board 或 List），标签页切换到不同的内容。

### 告诉人一件事 {#telling-people-something}

消息的作用范围决定它放在哪里，情况持续多久决定消息停留多久。范围越大，位置越靠外：输入框的错误在输入框下方，面板的问题在面板头部下方，服务器的问题在通知中心（[反馈](../patterns/feedback.md)）。

| 情况 | 使用 | 停留多久 |
| --- | --- | --- |
| 这个人刚做的事有了结果 | [Toast](../../packages/ui/src/components/toast/toast.md) | 几秒 |
| 他们需要在操作前知道 | [Banner](../../packages/ui/src/components/banner/banner.md)，放在对话框或表单里 | 一直显示 |
| 某个面板里有东西失败了：Agent 无法启动，会话的某项设置没保存上 | 面板头部下方的通栏提示（`PanelNotice`，[Panel](../../packages/ui/src/components/panel/panel.md)） | 直到问题解决或被关闭 |
| 他们正在 Artifact 上评论，或者在上面有草稿 | Artifact 查看器底部的一条横条，放「选元素」、撤销和重做、「放弃」以及「发送 N 条」（[评论](../patterns/comments.md#commenting-on-an-artifact)） | 评论期间，或者还有草稿时 |
| 整个服务器的状态：计算机离线、配额快满、有更新 | 通知中心（[NotificationCenter](../../packages/ui/src/components/notification-center/notification-center.md)），铃铛上显示提醒圆点 | 直到状态改变 |
| 别处发生了这个人应该看到的事 | 动态（[ActivityInbox](../../packages/ui/src/components/activity-inbox/activity-inbox.md)）；它的入口显示提醒圆点或数字 | 直到被读过 |
| Agent 需要审批 | 会话里的操作卡片（[MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md)） | 直到被处理 |
| 这个人必须马上做决定 | [Dialog](../../packages/ui/src/components/dialog/dialog.md) | 直到做出决定 |
| 输入无效 | 输入框的错误状态（[Field](../../packages/ui/src/components/field/field.md)） | 直到改正 |
| 图标是什么意思 | [Tooltip](../../packages/ui/src/components/tooltip/tooltip.md) | 悬停期间 |

- 不要把漏看了就会让人困惑的内容放进轻提示。轻提示会自己消失，所以它只能确认这个人已经预料到的事。

### 浮层 {#overlays}

浮层对人的要求越多，占的屏幕就越大。只提供信息的，悬停时打开；小的选择，在被点击的东西旁边打开；人要看一会儿的内容，从侧边滑入，页面仍在后面；必须完成才能继续的，放在中间，背后有遮罩。

| 情况 | 使用 |
| --- | --- |
| 悬停时显示一句话 | [Tooltip](../../packages/ui/src/components/tooltip/tooltip.md) |
| 悬停时显示一个人或 Agent | 个人资料卡（[PreviewCard](../../packages/ui/src/components/preview-card/preview-card.md)） |
| 悬停在标签片上时，显示应用链接到的条目 | 条目卡片（[PreviewCard](../../packages/ui/src/components/preview-card/preview-card.md#item-card)） |
| 点击或长按时显示一组操作 | [DropdownMenu](../../packages/ui/src/components/dropdown-menu/dropdown-menu.md) |
| 做一件事的几种方式，每种都要一行说明才能从中选择（Add members › Add agent：Create agent、Connect an external agent） | 选择对话框：一个小的 [Dialog](../../packages/ui/src/components/dialog/dialog.md#a-chooser)，由行组成，每种方式一行，各自打开那种方式自己的对话框。只靠名称就够分清时，用 DropdownMenu |
| 点击时选一个值 | [Select](../../packages/ui/src/components/select/select.md)，值多时带搜索 |
| 点击时选几个值 | 多选，值多时带搜索。选中一个值不会关闭列表 |
| 点击时做一点输入 | [Popover](../../packages/ui/src/components/popover/popover.md) |
| 第一次进入一个屏幕时的导览，一次一站 | [CoachMark](../../packages/ui/src/components/coach-mark/coach-mark.md)：锚定在目标上的弹出层，没有遮罩（[引导提示](../patterns/coach-marks.md)） |
| 人要看一会儿的详情和设置 | [Drawer](../../packages/ui/src/components/drawer/drawer.md) |
| 一次填完的大表单 | 宽的 [Dialog](../../packages/ui/src/components/dialog/dialog.md)；见[表单](../patterns/forms.md#the-large-form-dialog) |
| 从顶栏打开的短列表：Working now、通知、服务器列表 | [Popover](../../packages/ui/src/components/popover/popover.md)，手机上也一样。在手机上，服务器列表锚定在顶栏下方（[导航](../patterns/navigation.md#servers)） |
| 手机上的简短说明 | 底部面板（[Drawer](../../packages/ui/src/components/drawer/drawer.md)） |
| 手机上列表页面的筛选 | 一个列出各个字段的底部面板，某个字段的值是在面板里推入的一页，底部有 Done（[FilterMenu](../../packages/ui/src/components/filter-menu/filter-menu.md#on-a-phone)）。其他所有的值列表仍然是下拉选择自己的列表 |
| 手机上有多个字段、长列表或多个步骤的对话框 | 按内容定高的面板，最高占屏幕的 90%；做决定、只供阅读的内容或单个输入框仍用居中的对话框（[Dialog](../../packages/ui/src/components/dialog/dialog.md#on-a-phone)） |
| 确认 | `size="sm"` 的 [Dialog](../../packages/ui/src/components/dialog/dialog.md#variants)，400px，与 AlertDialog 同宽，带 Cancel 和确认按钮；见[反馈](../patterns/feedback.md#confirming)。Raft Chat 改用 [AlertDialog](../../packages/ui/src/components/alert-dialog/alert-dialog.md) 的地方列在 [Raft Chat](../products/raft-chat/README.md#overlays) 里 |
| 任务详情；给 Agent 发送 prompt | 居中对话框，960px 宽，手机上全屏：Dialog 四种尺寸之外的一个工作空间浮层（[任务](../patterns/tasks.md)，[Dialog](../../packages/ui/src/components/dialog/dialog.md#variants)）；在任务页面上，任务则是页面这一行的一列（[打开的任务](../patterns/tasks.md#the-open-task)） |

- 每个居中浮层背后都放遮罩：对话框、确认、搜索、任务详情、大表单。浮层怎么运动，见[动效](../foundations/motion.md#usage)。

### 等待 {#waiting}

对一段等待了解得越多，它的指示就越具体。已知布局的，用骨架屏占住，内容到达时就不会跳动；已知百分比的，用进度条；两者都不知道的，用加载指示器；由按钮发起的等待，留在按钮上，因为人本来就在看那里。

| 情况 | 使用 |
| --- | --- |
| 布局已知 | [Skeleton](../../packages/ui/src/components/skeleton/skeleton.md) |
| 时长未知，也没有布局可以占位 | 像素加载指示器（[Spinner](../../packages/ui/src/components/spinner/spinner.md)） |
| 百分比已知 | [Progress](../../packages/ui/src/components/progress/progress.md) |
| 页面或网页视图在它的顶栏下面加载 | 顶栏底边上的一条细线（[PageLoadingLine](../../packages/ui/src/components/page-loading-line/page-loading-line.md)），不用 Progress 进度条 |
| 由按钮发起的等待 | 按钮的加载状态（[Button](../../packages/ui/src/components/button/button.md)） |

- 这些都不要用粉色。它们是被动的，而粉色表示有东西在等这个人处理。
- 用量上限不是等待：用 [Meter](../../packages/ui/src/components/meter/meter.md) 显示已经用了多少，不用进度条，进度条满了会变成 `success`。每个用量条都按已用的量填充，从不按剩下的量（stdrc，2026-10-29）。

### 行 {#rows}

行跟随它所代表的东西，而不是它出现的位置：一个地方在侧栏里和在手机的地方列表里看起来一样，其他各类行则带上各自主体需要的东西（待查看事项的提醒圆点、任务的状态标签）。同一类行在应用的各个标签页里也是同样大小（[同一类，同样大小](../foundations/spacing.md#the-same-kind-the-same-size)）。下表中除了任务卡片和内嵌分组里的 ListRow（设置，详情页上的 Agent 和人），每一种行都是列表单元格：没有分隔线，整行都是点击目标，各种状态画在同一个内缩的圆角形状上（[列表](../patterns/lists.md)）。

| 位置 | 使用 |
| --- | --- |
| 桌面端侧栏 | 侧栏的行（[Sidebar](../../packages/ui/src/components/sidebar/sidebar.md)） |
| 手机上的地方列表：主页的频道和私信、Members、Settings 列表 | 同样的侧栏行，在手机上高 44px（[Sidebar](../../packages/ui/src/components/sidebar/sidebar.md)） |
| 详情页或个人资料页上的 Agent、人和应用，比如一台计算机的 Agent | [ListRow](../../packages/ui/src/components/list-row/list-row.md)，放在内嵌分组里。产品用自己的一份副本（`AvatarListRow`）绘制这种行 |
| 动态和通知 | [InboxItem](../../packages/ui/src/components/inbox-item/inbox-item.md) |
| 搜索找到的消息 | 搜索结果行（[Search](../../packages/ui/src/components/search/search.md)） |
| 一个任务 | [TaskCard](../../packages/ui/src/components/task-card/task-card.md)，在看板或列表里 |

### 滚动 {#scrolling}

由一个问题决定：会滚动的元素由谁渲染。由你渲染时，用 ScrollArea，不要用带 `overflow-auto` 或 `overflow-y-auto` 的元素：原生滚动条因平台而异，传统滚动条出现时会占用布局的空间，列表的内缩就会变得不均匀，行里的控件也会移动。由另一个组件渲染时，绑定那个元素。

| 情况 | 使用 |
| --- | --- |
| 在固定大小的框里滚动的列表、窗格或长条 | [ScrollArea](../../packages/ui/src/components/scroll-area/scroll-area.md)：尺寸放在 `className` 上，grid、flex、间隔和内边距放在 `contentClassName` 上（[替换原生滚动容器](../../packages/ui/src/components/scroll-area/scroll-area.md#replacing-a-native-scroller)） |
| 面板标题栏下方的内容 | `PanelScrollViewport`（[Panel](../../packages/ui/src/components/panel/panel.md#anatomy)）：带面板尺寸设置的 ScrollArea |
| 比所在的框更宽的一行 | `orientation="horizontal"` 的 ScrollArea；如果也比框更高，用 `orientation="both"` |
| 比容器宽的表格 | 在外面包一层 `TableScroll`（[Table › 宽表格](../../packages/ui/src/components/table/table.md#wide-tables)） |
| `<textarea>` | `ScrollAreaTextarea`；在表单里，带上输入框的外观（[Textarea › 会滚动的输入框](../../packages/ui/src/components/textarea/textarea.md#a-field-that-scrolls)） |
| 另一个组件渲染的元素，比如虚拟列表自己的滚动容器 | `useScrollAreaContainer` 和 `ScrollAreaGutters`（[自己渲染的容器](../../packages/ui/src/components/scroll-area/scroll-area.md#your-own-container)） |
| 会话或消息列里的消息 | [MessageList](../../packages/ui/src/components/message-list/message-list.md)：从 768px 起是 ScrollArea，更窄时用手机自己的滚动，这是允许的原生滚动情况之一（[行为](../../packages/ui/src/components/message-list/message-list.md#behavior)） |

- 只在 [ScrollArea](../../packages/ui/src/components/scroll-area/scroll-area.md#native-scrolling) 列出的情况下保留原生滚动，比如代码的 `<pre>`，并在上一行用 `// raft-ui: native-scroll <reason>` 注释说明是哪一种：其他所有原生滚动都会被 lint 规则 `raft-ui/prefer-scroll-area` 报告（[Lint 规则](../about/use-raft-ui.md#lint-rules)）。

## 由已有部件拼成 {#built-from-existing-parts}

产品里有些东西没有自己的设计：它们由已有组件拼成。按这里的描述构建，不要新增颜色、形状或线。每多一个容器、颜色或线，人就要多学一样东西，系统也要多维护一样在浅色和深色、手机和桌面端之间保持一致的东西；而组合出来的东西会自动继承各部件的状态、深色模式和无障碍支持。

如果你需要的东西这里没有，也没有合适的组件，先按 [README](../principles/designing-a-new-feature.md#the-questions-to-ask) 里的六个问题过一遍，再添加任何东西。

### 任务详情 {#task-details}

一个居中的 [Dialog](../../packages/ui/src/components/dialog/dialog.md)，960px 宽，是 Dialog 四种尺寸之外的一个工作空间浮层：一条显示所在地方和任务编号的栏，标题和描述，一行属性（Status、Assignee、Created by）放在 [DescriptionList](../../packages/ui/src/components/description-list/description-list.md) 里，从消息创建的任务还有它的 Source，折叠起来的 [Timeline](../../packages/ui/src/components/timeline/timeline.md) 里是 History，然后是任务的讨论和一个 [Composer](../../packages/ui/src/components/composer/composer.md)。它的尺寸和那条栏见[任务](../patterns/tasks.md#structure)。从任务页面打开时，同样的部分放在页面这一行的一列里，而不是对话框里，栏里有 Expand（[打开的任务](../patterns/tasks.md#the-open-task)）。

### 文件查看器 {#file-viewer}

从消息里打开的每个文件，无论是图片、PDF、文本、Markdown、表格、网页、视频还是音频，都在同一个查看器里打开：一个 [Lightbox](../../packages/ui/src/components/lightbox/lightbox.md)，上方是 `LightboxToolbar`，下方是文件自己的主体。只有主体随文件类型变化。人只需学一次文件的操作在哪里，之后对每个文件都适用。

- **每种类型的工具栏都一样：** 类型徽标、文件名，然后是按固定顺序排列的操作（Comments、Copy、Download，最后是 Close）。不适用于某个文件的操作省略掉，其余的保持顺序。
- **在手机上**，工具栏保留文件名、一个 More 菜单和 Close。Comments、Copy 和 Download 移进菜单；如果只有 Download 这一个操作，它仍作为单独的按钮。类型徽标和图库计数去掉，因为文件名需要空间，而缩略图已经显示了位置。
- **评论**：查看器渲染的文档上的评论放在旁边的边栏里，与对应段落对齐；查看器较窄时，段落旁的标记会在底部面板里打开评论（[评论](../patterns/comments.md)）。
- **纯文本**放在 [CodeBlock](../../packages/ui/src/components/code-block/code-block.md) 的框里，并且会自动换行。查看器里的文件是从上往下读的，页内查找必须能找到每一行。消息里的代码片段横向滚动，有一个开关可以让它自动换行（[CodeBlock](../../packages/ui/src/components/code-block/code-block.md#behavior)）。
- **图片**保留舞台区域、上一张和下一张，以及工具栏下方的缩略图。

```example
lightbox/compositions/attachment-preview-shell
```

### 链接卡片、转发的消息、引用预览 {#link-cards-forwarded-messages-quoted-previews}

消息里的卡片共用一个框、一种内边距、两档宽度和一种标题，出自 [MessageEmbed](../../packages/ui/src/components/message-embed/message-embed.md) 旁边的 recipe（[消息里的卡片](../patterns/cards-in-messages.md)）：[MessageEmbed](../../packages/ui/src/components/message-embed/message-embed.md)、[MessageForwardedBundle](../../packages/ui/src/components/message-forwarded-bundle/message-forwarded-bundle.md)。文件卡片（[MessageAttachment](../../packages/ui/src/components/message-attachment/message-attachment.md)）是带名字的小块，不是这种卡片；引用的消息（[MessageQuotedPreview](../../packages/ui/src/components/message-quoted-preview/message-quoted-preview.md)）是正文旁边的一条竖线，带消息（[MessageItem](../../packages/ui/src/components/message-item/message-item.md)）的头部。应用预览的链接不属于这些：它是正文里的引用标签片，详情在悬停卡片里（[应用链接](../patterns/navigation.md#app-links)）。

```example
message-forwarded-bundle/compositions/forwarded-bundle
```

```example
message-quoted-preview/compositions/quoted-preview
```

### 图表和 Markdown 表格 {#diagrams-and-markdown-tables}

与代码块（[CodeBlock](../../packages/ui/src/components/code-block/code-block.md)）相同的容器：`layer-code`、细线边框、`radius-container`。

### 翻译、已读和收藏标记 {#translation-read-and-saved-markers}

消息下方那一行里再加一个小标签片（Saved），或者一行简短的文字：翻译的状态用 Space Mono，放在原文下方；"Read" 作为一行状态，用 `text-caption`，放在私信最后一条消息下方，它是一句话（[MessageTranslation](../../packages/ui/src/components/message-translation/message-translation.md)）。不要为它们新增颜色。

```example
message-translation/compositions/translation-showcase
```

### 选中多项时的工具栏 {#toolbar-for-selected-items}

选中多项时（要转发的消息、要批量修改的任务、要启动或停止的一台计算机上的 Agent），一个工具栏浮在列表或会话底部，居中，不论多宽都排成一行：[SelectionToolbar](../../packages/ui/src/components/selection-toolbar/selection-toolbar.md)，采用 BatchBar 样式（Noel；stdrc，2026-11-10，#wg-task-v2）。消息、任务和 Agent 共用它，所以在哪里选择看起来都一样。依次是：数量（"3 selected"）、可选的提示（"1 will be skipped"）、这个界面自己的操作、有操作移进去时出现的 More，最后是结束选择的 ×。消息的操作按大家选消息的原因排列：先是 Forward，然后是 Generate image（也是把消息分享出去的一种方式），最后是两个复制操作 Copy link 和 Copy Markdown（Noel，stdrc，2026-11-10）。后三个是次要操作：最先移进 More（cindyz，2026-10-28，任务 #173）。任务的操作是：Status、Assignee、Nudge，然后是次要的 Follow 和 Delete，一行放不下时它们最先移进 More（Noel，2026-11-10）。Computers 页面上一台计算机的 Agent 的操作是：Start、Stop、Restart / reset，然后是次要的 Change model，它最先移进 More（Jasper，2026-11-14，slock #14940）。

在消息列里和 Computers 页面的 Agent 列表里，数量前面有一个全选复选框，数量的文字写明它的状态：部分选中时是「−」和「3 selected」，一条都没选时是空框和「0 selected」，全部选中时是「✓」和「All 169 selected」。一条都没选时点它会全选；部分选中或全部选中时点它会清空。所以它不会在部分选中时突然换成全部选中。清空到 0 条以后工具栏仍然留着，操作变成不可用，直到点 × 结束选择（cindyz，2026-11-03，#triage:#175）。只有消息列和 Computers 页面的 Agent 列表里有：在消息列里，人们常常要把整段讨论都选上；一台计算机的 Agent 是一个有限的列表，「全部」的意思很清楚；而频道太长，「全部」没有意义。复选框要配着旁边的数量文字一起读，文字说明框里显示的状态。因为在浮动工具栏里，它下面没有一列复选框可以说明它的作用，这一点和列表表头里的全选框不同。它是工具栏的控件之一，所以方向键能到达它。消息菜单里的 Select message 开始选择；每条消息会出现一个复选框（[MessageItem](../../packages/ui/src/components/message-item/message-item.md)）。

- 它是一个浮动面板，外框和所有浮动面板一样：`radius-container`、`layer-popover`、`line-seam` 外圈和 `shadow-float`（[层级](../foundations/elevation.md)）。它和标题栏一样高，两端留标题栏的留白（`header-height` 和 `header-air`）：桌面端用鼠标时 44px，手机和触屏上 56px。它在一列的底部替代消息输入框，所以用标题栏的尺寸（Noel）。它浮在列表或会话底部上方 12px（再加上安全区域），和会话里其他浮动控件一样，在手机底部导航之上，和两侧保持消息输入框的 20px，所以从不比它取代的消息输入框更宽（[页面结构](../patterns/page-structure.md#one-edge-per-column)）。
- 数量排在最前，`text-callout` 粗体，数字和其他数量一样用 Space Mono：它说明这些操作作用于什么，数量变化时会被读出。工具栏的无障碍名称保持不变（"Selected message actions"）。
- 用鼠标时，每个按钮都是 `md` ghost 按钮，16px 图标加标签，相隔 4px；会打开菜单的按钮多一个 12px 的下箭头，菜单向上打开。在手机和触屏上，按钮是标题栏的栏按钮，44px（`bar-button-size`），并排，只显示图标，图标是标题栏的大小 22px（`control-icon-size`），没有下箭头：这样 360px 的手机上放得下数量、四个按钮和 ×（Noel，2026-11-10）。没有主按钮：选中多项时，没有哪个操作比其他的更重要（stdrc，2026-11-10）。这取代了之前「Forward 是唯一的主按钮」的规则。
- 它从不折行：第二行会盖住它下面的消息。这一行放不进它所浮的宽度时（量出来的，而不是按断点猜的），各部分一步一步按这个顺序让位：提示（屏幕阅读器仍会读出）、次要操作从末尾起移进 More、标签从末尾起隐藏（第一个操作 Forward 的最后隐藏；之后它是一个图标方块，标签作为工具提示）、然后其他操作从末尾起移进 More。数量和 × 从不让位（[一行放不下时](../patterns/responsive.md#when-a-row-runs-out-of-room)）。
- × 结束选择，放在最后，和浮动工具栏的关闭按钮一样；Escape 的作用相同。Cancel 不是对这些项目的操作，所以不和这些操作放在一起。之后焦点回到会话里：回到消息输入框；没有消息输入框的地方，回到开始选择的那一项（[移动焦点](../foundations/accessibility.md#moving-focus)）。
- 选中消息的图片正在渲染时，Generate image 显示加载指示器和「Rendering…」，再按一次会停止渲染并保留选择。渲染进度就是数量后面的提示，也就是最先让位的那一项。× 总是结束选择，正在渲染时先停止渲染（Kirby，2026-11-14，#proj-raft-ui:#256）。
- 每个复制操作，Copy link 和 Copy Markdown 都一样，成功后会在自己身上短暂显示一个对勾图标和「Copied」，不论它在行里还是在 More 里，然后恢复原样：同一类操作给出同样的反馈（Kirby，2026-11-14，#proj-raft-ui:#256）。
- 整个工具栏是一个 Tab 停靠点：左右方向键在它的控件之间移动，包括全选复选框（Base UI Toolbar）。
- 在长按不打开菜单的列表上，比如任务列表和看板的卡片，长按（500ms，移动不超过 10px，和所有长按一样：[状态](../foundations/states.md)）开始选择并选中那一项。消息的长按仍打开消息菜单（[对话](../patterns/conversation.md)），消息的选择从菜单里的 Select message 开始：一个手势只做一件事（Noel，2026-11-10）。选择期间，轻点切换一项的选中状态。复选框只在选择期间显示：触屏上不会因悬停而出现。用鼠标时每个按钮的点击区域朝相邻按钮只伸出间隔的一半，所以点在两个按钮之间会落到较近的那个上；触屏上每个 44px 的按钮就是它自己的点击区域。
- 工具栏浮在那里时，列表或会话让最后一项不被它挡住。

```example
message-item/compositions/selection-showcase
```

### 可调整大小的列 {#resizable-columns}

两列之间的接缝线是唯一的线，拖动手柄就在它上面（[Resizable](../../packages/ui/src/components/resizable/resizable.md)）。

### 表格 {#tables}

优先用 [DescriptionList](../../packages/ui/src/components/description-list/description-list.md) 或 [ListRow](../../packages/ui/src/components/list-row/list-row.md) 的行。必须用表格时，比如用量或账单（[Table](../../packages/ui/src/components/table/table.md)）：

- 表头用 `text-footnote`、`foreground-hint`。
- 行之间用 `line-hairline` 分隔。
- 数字用 Space Mono，右对齐。
- 有人会想换顺序的列，从列标题给行排序（[Table › 排序](../../packages/ui/src/components/table/table.md#sorting)）。
- 比容器宽的表格放在 `TableScroll` 里横向滚动，不要让页面横向滚动（[Table › 宽表格](../../packages/ui/src/components/table/table.md#wide-tables)）。

### 选择日期 {#picking-a-date}

[Select](../../packages/ui/src/components/select/select.md) 弹出层里的一列日期，日期用 Space Mono。

### 一排切换按钮 {#a-row-of-toggle-buttons}

一排筛选按钮（[ToggleGroup](../../packages/ui/src/components/toggle-group/toggle-group.md)），每个都可以单独选中。

```example
toggle-group/compositions/formatting
```

### 授权（OAuth） {#authorization-oauth}

[Dialog](../../packages/ui/src/components/dialog/dialog.md) 的结构，请求的权限列在 [DescriptionList](../../packages/ui/src/components/description-list/description-list.md) 里。

### 切换服务器 {#switching-servers}

- 在每个表面上，触发器都是 [WorkspaceButton](../../packages/ui/src/components/workspace-button/workspace-button.md)：服务器的头像、名称和一个 V 形箭头。
- 在桌面端，网页顶栏左侧的工作空间按钮在它下方以菜单形式打开列表，256px 宽（[Popover](../../packages/ui/src/components/popover/popover.md)）。按钮旁边的那排服务器头像点一下就能切换。
- 在手机上，服务器标签（标签栏的最后一个标签）打开同一个列表，作为标签栏上方的弹出层，距两侧各 8px，底部操作下面、最底部一行是这个服务器自己的页面（[MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md#the-server-tab)，`MobileNavServerPopoverContent`）。主页上的工作空间按钮只打开列表，作为锚定在顶栏下方的弹出层，距两侧各 8px（[Popover](../../packages/ui/src/components/popover/popover.md)，[导航](../patterns/navigation.md#the-server-tab-on-a-phone)）。
- 每一行是工作空间图块、它的名称，以及用 Space Mono 显示的地址（`/launch`）。当前服务器用勾号和粗体名称标出；其他服务器的未读数显示为粉色计数，服务器被静音时显示为灰色计数。
- 每一行都有拖动手柄，让人可以调整列表顺序。那排头像也按同样的顺序排列。
- 列表末尾，在分隔线之后，依次是 Join community（直到这个人加入为止）、Switch or create server 和 Invite human。

## 所有组件 {#every-component}

[组件索引](../../packages/ui/src/components/)列出 raft-ui 导出的每个组件，先按层、再按类别分组，附有摘要和状态。已弃用的组件保留文档，但不出现在导航中。同样的列表也以 `components.json` 和 `llms.txt` 的形式提供给 Agent。

## 相关内容 {#related}

- [反馈](../patterns/feedback.md)：按作用范围处理错误。
- [表单](../patterns/forms.md)：哪些控件立即生效，哪些要保存。
- [对话](../patterns/conversation.md)：大部分由已有部件拼成的东西出现的地方。
- [编写指南](../authoring/README.md)：把组件归入它的层和类别的 front matter。
