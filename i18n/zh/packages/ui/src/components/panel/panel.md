---
title: Panel
summary: 桌面端主区域里的一栏，带面板标题栏（桌面上 44px，手机上 56px）和自己滚动的内容；它的标题栏也是手机推入页面的顶栏。
sourceHash: 9c457be3
---

# Panel

面板是桌面端主区域里的一栏：上面是面板标题栏，下面是在这一栏内部滚动的内容。不管这一栏放的是对话、消息列、侧面板还是抽屉的内容，用的都是同一个标题栏。在手机上，`PanelHeader` 是推入页面的顶栏。

```example
panel/panel
```

## 何时使用 {#when-to-use}

| 情况 | 用 |
| --- | --- |
| 桌面端主区域的一栏，或者它旁边的侧面板（消息列、个人资料） | Panel |
| 频道的任务和文件 | 对话面板右侧各列里的侧边分区，不是 Panel（[页面结构](../../../../../design/patterns/page-structure.md#sidebar-and-side-panel)） |
| 一段对话：标题栏、标签页、消息和消息输入框 | [ConversationPanel](../conversation-panel/conversation-panel.md)，基于 Panel 构建 |
| 对话旁边的消息列 | [ThreadPanel](../thread-panel/thread-panel.md) |
| 手机推入页面的顶栏 | `PanelHeader` |
| 导航条旁边，列出一个目的地里有什么的列表 | [Sidebar](../sidebar/sidebar.md) |
| 滑入并盖在页面上的详情或设置 | [Drawer](../drawer/drawer.md) |

屏幕上各个区域怎么排列，以及侧面板什么时候放在主区域旁边、什么时候盖住主区域，见[页面结构](../../../../../design/patterns/page-structure.md)和[响应式布局](../../../../../design/patterns/responsive.md)。

## 结构 {#anatomy}

- `Panel`：这一栏。`edge="attached"` 在左边缘画一条 `line-seam`，用于对话旁边的侧面板；`edge="inset"` 不画线。
- `PanelHeader`：标题栏，桌面上 44px，768px 起的触屏上 48px，手机上 56px，下方有一条 `line-seam`。必需。从 768px 起它只有一行，不论用鼠标还是触屏：`PanelMeta` 跟在标题同一行后面，空间不够时先让出（在手机上它放在标题下面）。以前触屏平板把两者上下叠放，用鼠标时却是一行，所以同一个页面在 iPad 和笔记本电脑上看起来不一样，还有一个应用开始逐个页面地覆盖这个设定（xxchan 和 Kirby，2026-11-09，#proj-workspace:dc3c9fc9）。用鼠标时，图标块和操作都是 28px（`bar-button-size`），用 `radius-chip`。
  - `PanelHeaderIcon`：地点的位置图块，或人的头像。可选。
  - `PanelHeaderContent`：容纳 `PanelHeading` 和 `PanelMeta`。
  - `PanelHeading`：`PanelTitle`，后面可以跟 `PanelStatus`（Archived 这类标签）或 `PanelActivity`（面板所显示的那一个对象的实时状态，比如 Agent 资料里它的在线状态，包着一个 [Status](../status/status.md)；不是某个地方正在发生的事，见「内容」）。
  - `PanelMeta`：标题下面的一行描述。
  - `PanelActions`：末尾的 `PanelAction` 和 `PanelToggleAction` 按钮，以及任何 `PanelSplitAction`。
- `PanelSplitAction`，以及 `PanelSplitActionMain`（或 `PanelSplitActionToggle`）和 `PanelSplitActionMenu`：旁边带一个菜单的标题栏操作，比如 Comment 和它的 ▾（[拆分操作](#split-actions)）。还在开发中：从 `@botiverse/raft-ui/wip` 导入。
- `PanelTitleTrigger`：做成按钮、带 V 形箭头的标题，打开一个菜单，列出面板可以显示的东西；它在 `PanelHeading` 里取代 `PanelTitle` 的位置（[可切换的标题](#a-title-that-switches)）。还在开发中：从 `@botiverse/raft-ui/wip` 导入。
- `PanelSectionHeader`：用于分区级视图的同一种条。在手机上它放在外框上。
- `PanelHeaderRoot`：两种标题栏共同基于的那条 header-height 的空白条，用于自己排版的标题栏。
- `PanelNotice`，以及 `PanelNoticeContent` 和 `PanelNoticeActions`：标题栏下方通栏的一条，用于这个面板里出现的问题。什么时候用它而不用横幅，见 [Banner](../banner/banner.md)。放在 `PanelNoticeContent` 前面的意图图标，跟它的第一行对齐；还有东西在等待时，`status="info"` 的提示里用一个 `Spinner` 代替图标，放在图标 16px 的那一列里，以第一行居中，和 [Banner](../banner/banner.md) 一样；不要用状态灯说明这是哪一类提示，状态灯保留它自己的含义（[Status](../status/status.md#sizes)）（[文字前的标记](../../../../../design/foundations/alignment.md#a-mark-that-leads-text)）。
- `PanelBody`、`PanelScrollViewport` 和 `PanelScrollContent`：内容及它唯一的滚动容器。`PanelScrollViewport` 是一个滚动到尽头就停下的 [ScrollArea](../scroll-area/scroll-area.md)（`overscroll="contain"`）；它的 `ref` 和 props 都是真正滚动的那个元素的，它也接受 ScrollArea 的选项。
- `PanelSection`：上方有一条细线的一块内容。
- `PanelFooter`：底部的操作区，为安全区域留出内边距。

```example
conversation-panel/compositions/conversation-panel-header
```

## 变体 {#variants}

| 标题栏 | 用于 |
| --- | --- |
| `PanelHeader` | 桌面端的每个面板标题栏；手机推入页面的白色顶栏 |
| `PanelSectionHeader` | 分区级视图。在手机上它放在 `layer-frame` 上，文字用 `foreground-on-frame`，并隐藏 `PanelHeaderIcon` |

手机推入页面的顶栏是白色的，上面的位置图块仍是黄色贴纸（[待定问题](../../../../../design/decisions/open-questions.md#settled-by-the-product)）。

## 状态 {#states}

- 按下的 `PanelToggleAction`，或带 `aria-pressed` 的 `PanelAction`，是一张黄色贴纸：它标出当前打开的侧面板。
- 其他状态遵循[状态](../../../../../design/foundations/states.md)。

## 行为 {#behavior}

- 标题栏固定不动；只有 `PanelScrollViewport` 滚动。
- 标题和描述各占一行，超出时用省略号截断；头部总能放进它的那一列（[头部适应它的那一列](#rules)）。
- 在手机上，标题栏固定在页面顶部。
- 窗口横着时（手机布局横屏，或横着且低于 600px 的窗口），标题栏和其他所有标题栏一起缩到 48px（`short-head:`，[间距](../../../../../design/foundations/spacing.md#heights)）。手机上 `PanelMeta` 仍在标题下面：两行在 48px 里放得下。
- 给 Back 设 `activateOnTouchEnd`：这样在触屏上，它在手指抬起时就返回，让一次停下滚动页面的点按也能返回（[手指抬起时切换](../../../../../design/patterns/navigation.md#switching-on-finger-lift)）。`DialogSheetBack` 会设置它。标题栏的其他操作不要设：它们会改变东西，而这条规则是给导航用的。

### 拆分操作 {#split-actions}

还带有一个简短的相关选项菜单的操作，比如 Comment 和它的 ▾（Show all comments），是由两部分组成的一个控件：`PanelSplitAction` 装着这个操作，即一个 `PanelSplitActionMain`（按钮）或一个 `PanelSplitActionToggle`（会保持开启的操作，比如评论），以及一个 `PanelSplitActionMenu`，也就是打开菜单的那个窄的 V 形箭头。把菜单部分渲染成 DropdownMenu 或 Popover 的触发按钮：`<DropdownMenuTrigger render={<PanelSplitActionMenu aria-label="Comment options" />} />`。带外框的拆分按钮，即 `primary` 或 `default` 的 Button 加它的 ▾，是 `ButtonSplit`（[拆分按钮](../button/button.md#split-buttons)）。

```example
panel/compositions/panel-split-action
```

- **一个形状。** 两部分紧贴在一起，没有间隙也没有分隔线，合起来是一个 `radius-control` 形状：主部分是面板操作的那个方块，只有起始一侧是圆角；菜单部分在桌面端宽 20px（V 形箭头 16px），只有末端一侧是圆角，和主部分一样高。两个分开的按钮各有自己的方形悬停，看起来像两个互不相干的操作。
- **一次悬停，两档。** 指针下的那部分用中档 `fill-medium`，和每个小控件一样；另一部分用浅档 `fill-subtle`，浅一级，这样整个形状一起亮起，颜色更深的那一半说明点击作用于哪一部分（[相连的无边框部分作为一个控件悬停](../../../../../design/foundations/states.md#hover-and-press)）。这层浅色代替了分隔线：细线会是同一个表面上的第二个信号，而且静止时两部分都没有外框，图标和 V 形箭头并排放着，本来就读作一个控件。
- **按下**时，被按下的那部分叠加 `fill-medium`。
- **按下的开关。** `PanelSplitActionToggle` 是一个 Base UI Toggle，按下时和按下的 `PanelToggleAction` 一样是黄色贴纸。它被按下期间，菜单部分保持 `fill-subtle`，所以贴纸和 V 形箭头仍然读作一个控件。和每个选中的项一样，按下的主部分不响应悬停。
- **菜单打开。** 菜单打开期间（`data-popup-open`），菜单部分保持 `fill-medium`，主部分保持 `fill-subtle`，就像菜单打开的行保持它的悬停一样（[状态](../../../../../design/foundations/states.md#hover-and-press)）。
- **焦点。** 每个部分都是单独的按钮，有自己的焦点环，画在相邻部分之上：Tab 先到主部分，再到菜单部分。
- **禁用。** 任一部分都可以单独禁用：它变成 `foreground-disabled`，自己不悬停，也不让另一部分变色。
- **触屏。** 在手机和触屏上，主部分是 44px 的按钮，菜单部分画成 24px 宽；它的点击区域向末端多伸出 20px，这部分也把那块空间留空，所以它是 44px × 44px，又不会和下一个操作重叠（[点击区域](../../../../../design/foundations/spacing.md#hit-targets)）。在桌面端，它的点击区域按控件的外伸量伸向下一个操作，和面板操作一样。
- 给这个组命名（`PanelSplitAction` 上的 `aria-label`，它是 `role="group"`），每个部分也要命名，组的名字不要和主部分一样：组叫 "Comments"，主部分叫 "Comment"，菜单部分叫 "Comment options"。
- 不要把拆分操作放在 `PanelActions` 的最后：它没有声明图标内缩量，所以它以形状而不是图标框止于边距。在它后面保留一个面板操作（Close）。

### 可切换的标题 {#a-title-that-switches}

面板显示的是几样同类东西中的一样，而人不离开面板就在它们之间切换时，比如对话旁边最近打开的几个 Artifact，标题就是切换用的控件：在 `PanelHeading` 里本该放 `PanelTitle` 的地方放一个 `PanelTitleTrigger`，作为 [DropdownMenu](../dropdown-menu/dropdown-menu.md) 的触发按钮：`<DropdownMenuTrigger render={<PanelTitleTrigger />}>Q3 launch plan</DropdownMenuTrigger>`。选一行就换掉面板显示的东西；面板本身、它在这一行里的位置和它的操作都不变（slock 的 Artifact 查看器，2026-11-14，#proj-workspace:#291）。

```example
panel/compositions/panel-title-trigger
```

- **只用于面板显示什么。** 不要把作用于所显示东西的操作放进标题的菜单：它们是面板的操作和它的 ⋯，和其他所有面板一样放在那里。不要用它去另一类地方：那是导航，面板也就不再是标题所说的那个面板了。不要把这个东西的某个属性放进去，比如它的版本：版本仍然是标题后面一个 `PanelStatus` 里单独的控件，这样标题的菜单只回答一个问题：哪一样东西。
- **只有一样东西可显示时，用 `PanelTitle`。** 打开一个只有一行的列表的 V 形箭头，承诺了一个并不存在的选择。两种情况下标题的第一个字都在同一个位置，所以面板多出或少了第二样东西时，标题不会移动：触发按钮会把自己的起始内边距收回去。不要为了摆放它加外边距或包一层元素。
- **菜单是一个单选组。** 它的各行是 `DropdownMenuRadioGroup` 里的 `DropdownMenuRadioItem`，正在显示的那一行打勾，最近的在最前，而且行数不多：slock 列 5 行。更长的列表需要搜索，标题的菜单没有地方放；`DropdownMenuSeparator` 之后的最后一行可以在它自己的地方打开完整列表（All Artifacts）。菜单保持和触发按钮的起始边对齐，这是 DropdownMenu 的默认，所以它的各行从标题下面开始。
- **V 形箭头说明标题能打开东西。** 它是 14px 的 `chevron-down`，颜色 `foreground-muted`，在标题后 4px，由这个部件画出：不要自己传一个。标题太长放不下时截断；V 形箭头从不截断，因为没有它，标题读起来就是普通文字。触发按钮随 `PanelHeading` 收缩，所以头部仍能放进它的那一列（[头部适应它的那一列](#rules)）。
- **悬停、按下和打开**时在触发按钮上铺 `fill-medium`，和 `PanelAction` 一样；菜单打开期间一直保持（`data-popup-open`）。
- **尺寸。** 在桌面端，它和栏按钮一样高 28px，点击区域 44px，头部保持 44px。在 768px 及以上的触屏上，头部只有一行，它是 48px 头部里 36px 的栏按钮。在手机上，头部有两行，即标题和它下面的 `PanelMeta`，44px 的触发按钮会把 `PanelMeta` 挤到头部的底边上：所以在那里，触发按钮画得和标题那一行一样高（22px），点击区域上下各伸出 11px，达到 44px，这样头部保持 56px，两行都留在普通标题时的位置（[点击区域](../../../../../design/foundations/spacing.md#hit-targets)）。
- **在会测量标题的头部里。** 在桌面端，触发按钮比文字相同的 `PanelTitle` 多占 23px：4px 的间隔、14px 的 V 形箭头和 5px 的末端内边距（起始内边距收回去了）。你的代码根据标题宽度算出哪些要折叠时，加上 `@botiverse/raft-ui/wip` 里的 `PANEL_TITLE_TRIGGER_EXTRA_WIDTH`（23），不要用自己的数字。触屏上末端内边距是 9.5px，所以是 27.5px。

### 手机顶栏 {#phone-top-bars}

手机顶栏的结构（一级页面的导航行；推入页面的返回按钮和最多 2 个图标按钮）见[页面结构](../../../../../design/patterns/page-structure.md#phone)。顶栏还遵循这些规则：

- 在一级页面上，把页面名称放在 56px 的那一行里，用 `text-headline`，不用大标题，前面也不放图标图块（[页面结构](../../../../../design/patterns/page-structure.md#phone)）。
- 不要在一级页面的顶栏里放 New 或 Search 按钮：搜索就是 Search 标签（[导航](../../../../../design/patterns/navigation.md#search-on-a-phone)）。
- 铃铛是通知中心的入口，有新内容时带一个粉色像素。在手机上，它只出现在第一个一级页面的顶栏里（[页面结构](../../../../../design/patterns/page-structure.md#phone)）。
- 返回用 `arrow-left` 图标，不用 V 形箭头：它的墨色和其他图标一样填满图标框，所以不用挪位置就能和另一端的按钮对称（[对齐](../../../../../design/foundations/alignment.md#the-ends-of-a-header)）。

## 内容 {#content}

- 在 `PanelTitle` 里写地点、人或视图的名称。
- 让图标说明标题指的是什么。地点用黄色的位置图块（[IconTile](../icon-tile/icon-tile.md)），放在 `PanelHeaderIcon` 里：它的意思是「你在这里」，所以每个屏幕只有一个。人或 Agent 用他们的头像。有自己的名称、但不是地点的东西（消息列、任务、计算机、联系不上的 Agent），用带它这一类东西图标的中性图块，也就是这个东西在列表里用的那个图块，这样头部和列表用同样的方式说出它是哪一类。只是把东西汇集起来的视图（收藏、搜索、设置、任务页或成员页）没有图标：它的标题就是完整的名称。Raft 试过把这些头部画成不带中性图块的样子，之后又保留了中性图块（huxijin，2026-12-15，#triage:#872）：只有标题的头部说不出打开的是哪一类东西。
  - raft-ui 的 `PanelHeaderIcon` 只画位置图块；在它有中性色调之前，Raft Chat 在它上面画中性图块（`fill-muted`、`foreground-muted` 的图标、没有边框，深色模式下也没有模切边）。
- 图标和它所属的标题放在一起：图标说明标题指的是什么，所以两者之间什么都不放，既不放上层各个地方的路径，也不放标签。计算机的头部是它的设备图标，然后是它的名称。
- 在 `PanelMeta` 里说明这是哪里或这是什么：描述、消息列所在的地方、数量（"5 members"）。此刻正在发生的事放在它发生的地方，不放在标题栏里：频道里谁在工作，浮在它的消息输入框上方（[正在工作的 Agent](../../../../../design/people-and-agents/working-agents.md#where-working-shows)）。数字和 ID 用 Space Mono（[字体排印](../../../../../design/foundations/typography.md#usage)）。
- 名称上的标签（Experimental、Archived、Deleted）作为 `PanelStatus` 放在 `PanelHeading` 里，不要放在 `PanelMeta` 里：描述会被截断，截断会切掉标签的边。

## 无障碍 {#accessibility}

- `Panel` 渲染为 `section`。多个面板并排时，用 `aria-label` 或 `aria-labelledby` 给它命名。
- `PanelTitle` 渲染为 `div`。把它渲染成页面的标题（`render={<h1 />}`，如果页面已有 `h1` 就用 `h2`）。
- `PanelAction` 包装 Base UI 的 Button，总是渲染 `type="button"`。`PanelToggleAction` 包装 Base UI 的 Toggle，由它设置 `aria-pressed`。
- 每个只有图标的 `PanelAction` 和 `PanelToggleAction` 都要有 `aria-label`："Back"、"Channel details"、"Close tasks"。
- `PanelSplitAction` 是一个 `role="group"`；它的两部分都是按钮，菜单部分从它渲染成的那个菜单触发按钮上得到 `aria-haspopup` 和 `aria-expanded`。
- `PanelTitleTrigger` 是一个 `type="button"` 的 Base UI Button；它的名称就是它里面的标题，V 形箭头对辅助技术隐藏。它从它渲染成的那个菜单触发按钮上得到 `aria-haspopup` 和 `aria-expanded`。给菜单一个说明它列出什么的 `aria-label`（「Recent Artifacts」）：触发按钮的名称只是当前显示的那一个。这个标题就是页面的标题元素（heading）时，把触发按钮放进标题元素里，不要在触发按钮上用 `render`，这样它仍然是一个按钮：`<h2 className="flex min-w-0">`，里面再放 `DropdownMenuTrigger`。`flex` 让标题元素自己的行高不带进头部，`min-w-0` 让标题可以截断。
- 只有图标的 `PanelStatus`（静音的铃铛）要有无障碍名称。

## 规则 {#rules}

- 每个面板都用这个标题栏：对话、消息列、侧面板和抽屉。不要给某个面板单独的标题栏或按钮尺寸。
- 标题栏（面板、侧栏、抽屉、消息列的标题栏）里的每个图标按钮都用 `PanelAction`，从不用 `icon-lg` 的 `Button`（在手机上 `icon-lg` 的 Button 同样是 44px，可以代替，搜索面板的返回按钮就是这样）：标题栏通过 `bar-button-size` 决定它的操作的尺寸，桌面端（768px 起、使用鼠标或触控板）是 28px，用 `radius-chip`，图标 18px，点击区域 44px，间隔 4px，和标题栏的图标块一样大；768px 起用触屏时是 36px，图标 20px（`bar-icon-size`），间隔 2px，这样它们像顶栏的项一样，在 48px 的标题栏里上下各留 6px（artin，#wg-mobile-sync:#265）；手机上是 44px，图标 22px，间隔 2px。每种尺寸的点击区域都是 44px。`Button` 会保持 34px 的控件高度，在 28px 的操作旁边显得突兀。在桌面端，44px 的按钮放在 17px 的标题旁边显得太重；手指则需要 44px。
- 标题栏的图标是一个人或一个 Agent 的头像时（`PanelHeaderIcon` 里放头像），它保持 27px 的 `sm` 头像，比 28px 的图块小 1px：头像的尺寸都是 8n + 3。
- 返回按钮放在标题栏最前面，操作放在最后，放进 `PanelActions`：标题栏会把首尾两个按钮往外拉，让它们的图标框（而不是按钮本身）落在内容边距上。这个边距在桌面端用鼠标时是 16px，在桌面布局下的触屏上是 20px，在手机上是 16px（在由列表单元格组成的列里是 20px，用鼠标时 16px），按钮尺寸不论大小都一样（[对齐](../../../../../design/foundations/alignment.md#the-ends-of-a-header)）。不要自己加外边距去挪动边上的按钮。这个边距就是 `--column-margin`（手机上 16px，768px 起的触屏上 20px，用鼠标时是页面内边距 16px；stdrc，2026-11-05）；由列表单元格组成的列在任何宽度都把它设为 20px，这样它的头部和它各行的内容从同一处开始（[列表](../../../../../design/patterns/lists.md#one-edge)）。`PanelNotice` 和面板底部区域也按它留内边距。要给某一列换一个边距，在这一列上设 `[--column-margin:…]`；在头部上用 `px-*` 会在所有宽度上取代这个变量，手机的 16px 和列表列的 20px 就都不再对它生效。`PanelActions` 里只放 `PanelAction`：这个组声明了它们的内缩量，所以某个宽度下隐藏的操作（消息列的 Close 在 1024px 以下隐藏）会让下一个操作落到边上。作为标题栏第一个或最后一个子元素、尺寸为 `icon-md` 或 `icon-lg` 的无边框 `Button` 也会这样被拉出；有填充的按钮则让它的形状止于边距。
- 每个标题栏里的操作都按同样的顺序排：先是面板自己显示成按钮的操作，然后是溢出菜单（⋯），最后是窗口控制按钮 Expand 和 Close，两个贴在一起。⋯ 永远是面板自己的操作里的最后一个，因为它装的是放不下的东西，所以显示出来的操作都排在它前面；这也是人在任何应用里找"更多"的地方（平台惯例，比如 Material 的顶部应用栏和 Apple 的工具栏）。Expand 和 Close 作用于这个区域本身，而不是区域里的东西：一个改变它的大小，一个离开它。所以它们贴在一起待在最外侧，和面板自己的操作分开，就像窗口标题栏里的窗口控制按钮，也像另一端的返回一样（stdrc，2026-11-03，#proj-raft-ui:#189）。在面板自己的按钮里，先放改变视图的（Open in new page），再放作用于内容的。
- 给 `PanelStatus` 在标题那一行单独一格，并按它的形状居中。不要微调它：标题的字母已经落在这一行的中线上，挪 1px 就会显得偏高。
- 用标题栏里的 `PanelToggleAction` 打开侧面板：再按一次就关闭。
- 只在焦点位于侧面板（频道详情、个人资料、消息列）内时，按 Esc 才关闭它，每按一次退一步：先清空有文字的搜索框，和 `FitToolbarSearch` 的做法一样；再取消或收起面板里打开着的东西（行内编辑器、面板里的一个页面、展开的一列，它回到原来的宽度；菜单或弹出层自己处理它的 Esc）；然后关闭面板，把焦点还给打开它的东西（标题栏的开关、频道名）。焦点在别处时，Esc 不动面板：面板不是模态的，这个键属于拥有焦点的东西。Esc 从不擅自丢掉输入的文字：有改动的编辑走面板的关闭流程，先询问，和 Close 一样（Kirby 和 Jasper，2026-11-11）。
- Expand 和它的 Restore（`maximize-2` / `minimize-2`，一个 `PanelToggleAction`，展开时处于按下状态）作为标题栏里单独的按钮显示，从不放进溢出菜单（⋯）。它改变的是视图本身，而不是视图里的东西，人们也经常用到，所以按一下就到，不用按两下（stdrc，2026-10-31）。它是窗口控制按钮：排在 ⋯ 后面，紧挨在 Close 前面（见上面的顺序）；没有 Close 的头部（对话的）以它结尾。Open in new page（`arrow-up-right`，一个 `PanelAction`）是面板自己的操作，排在它们最前面、⋯ 之前：它是把东西在别处打开，而不是改变这个区域的大小。头部放不下时，它和面板自己的其他操作一样收进 ⋯，是最后一个被收进去的（[头部适应它的那一列](#rules)）；Expand 从不收起。一列在 160px 时，标题、⋯、Expand 和 Close 旁边没有它的位置，所以它在其他自己的操作之后收起，而不是让头部放不下（在 stdrc 批准 #189 布局预览时决定，2026-11-04，#proj-raft-ui:aedc53e1）。
- 在对话所在的这一行里，每一列的头部都有 Expand：对话的、消息列的、Tasks 的、Files 的、Artifact 的和每个个人资料的，但频道详情的没有（见下）；任务页面的这一行也是这样运作的，在那里是列表的和打开的任务的（[任务页面的这一行](../../../../../design/patterns/responsive.md#the-tasks-pages-row)）。展开后，这一列占满整行，其他每一列保持 160px 并裁切：这一行其余的部分仍以窄条的形式留在视野里（stdrc，2026-11-04）。再按一次 Expand，或按 Esc，每一列回到原来的宽度，一个像素不差。同一时间只展开一列（[频道的侧边列](../../../../../design/patterns/responsive.md#the-channels-side-columns)）。这一列里上下叠着几块时（消息列叠在 Tasks 上，Tasks 叠在 Files 上），展开的那一块同时占满这一列的高度，同一列里的其他几块只显示各自的头部，顺序不变：用户要的是这一块，留下的头部让其余几块仍然一按就到。展开期间，这些头部没有折叠箭头，这一列里也没有可拖的分隔线；再按一次 Expand，或按 Esc，每一块的高度和折叠状态都回到原来的样子（stdrc，2026-11-04，#proj-raft-ui:aedc53e1）。只有在有地方可展开时才显示 Expand。这一行只有一列时，隐藏它，而不是禁用：只开着一个对话，或者消息列叠在对话上、旁边没有别的列。已经展开的那一列始终显示它的 Restore，这样才能收回去。在当前布局里什么都做不了的按钮只会占地方，还引人去点（stdrc，2026-11-03，#proj-raft-ui:#189）。在手机上，面板已经占满屏幕，同样没有什么可展开的：不放 Expand，Open in new page 留在 ⋯ 里。
- 频道详情这一列没有 Expand。它的内容是一段描述和几行设置，在 400px 宽和占满整行时读起来一样，所以占满整行的视图只会在同样的几行旁边多出空白，而一个改变不了什么有用东西的按钮只会占用头部的地方。它仍然是和其他列一样的一列：和它们一样变窄、被裁切、变成标签页、移动（stdrc，2026-11-10，#proj-raft-ui:dae8db07；[频道](../../../../../design/products/raft-chat/channel.md#the-channel-details)）。
- **头部适应它的那一列**，不管多宽，直到一列最窄的 160px（stdrc，2026-11-03，#proj-raft-ui:#189）。标题和描述用省略号截断，各自至少保留一个字和它的省略号（28px）；从不只剩一个孤零零的字，也从不换行。按钮会让标题只剩不到 56px（原型的值，#189）时，这一列自己的操作收进 ⋯，从最后一个开始；⋯、Expand 和 Close 从不收起，⋯ 只在里面有东西时出现。在被裁切到内容最小宽度以下的一列里，头部两端的边距收紧到 12px，按钮前的间距收紧到 4px，这样在 160px 时标题也保留它的一个字。标题位置放着这一行的标签页时，先给标签页留 120px（原型的值），然后才收起操作。个人资料的头部在 240px 以下去掉头像；Artifact 的标题空间不到 96px 时，头部隐藏版本标签，版本仍在 ⋯ › Version history 里。头部本身从不被裁切：被裁切的只是它下面的内容。
- **在 sheet 里，面板画 sheet 的表面。** 在 `DrawerContent` 里，或手机上的 `DialogSheetContent` 里，`Panel`、`PanelHeader` 和 `PanelFooter` 画 sheet 自己的表面 `layer-popover`，不画它们所在栏的 `layer-canvas`；`PanelHeader` 下方的 `line-seam` 留着。sheet 从拖动把手往下是一整块表面（[Drawer](../drawer/drawer.md#anatomy)），而深色模式下 canvas 比 popover 暗，sheet 的标题栏在把手和列表之间显成一条色带（artin，2026-11-25，#proj-workspace:f6de4a2b；slock #16883）。面板自己会这样做：不要为此传 class。面板里你自己画的表面（`layer-card` 上的列表）在 sheet 里由你自己去掉。在页面旁边时一切不变。
  - 对话和消息列在 sheet 里仍在 `layer-canvas` 上，只有标题栏（`PanelHeader`、`ThreadPanelHeader`）跟 sheet 的表面：`ConversationPanelRoot`、`ConversationPanelFooter`、`ThreadPanelRoot` 和 `ThreadPanelFooter` 保持 canvas，因为消息、卡片和输入框都是按 canvas 画的，canvas 的列表下面再来一条 popover 的输入框，又是一条色带（Jasper，2026-11-25，#proj-raft-ui:#308）。
- 对话旁边的侧面板设 `edge="attached"`，由它画出两者之间唯一的那条线（[页面结构](../../../../../design/patterns/page-structure.md#one-line-between-two-regions)）。
