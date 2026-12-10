---
title: AppRail
summary: 桌面端最左侧的一列，在外框上、网页顶栏下方：产品的目的地在上，帮助和设置在下。
sourceHash: 6aaf3804
---

# AppRail

AppRail 是桌面端最左侧那一列目的地，在黄色外框上、网页顶栏下方。产品的目的地在上面，帮助和设置在底部；服务器和铃铛在顶栏里（[页面结构](../../../../../design/patterns/page-structure.md#the-web-top-bar)）。选中一个目的地，旁边的 [Sidebar](../sidebar/sidebar.md) 就显示它的内容。

```example
app-rail/compositions/with-top-bar
```

## 何时使用 {#when-to-use}

| 情况 | 使用 |
| --- | --- |
| 桌面端上产品的目的地 | AppRail |
| 手机上同样的目的地 | [MobileNav](../mobile-nav/mobile-nav.md) |
| 选中的目的地里有什么 | [Sidebar](../sidebar/sidebar.md) |

一个产品有哪些目的地、按什么顺序排列，写在它自己的页面上（[Raft Chat](../../../../../design/products/raft-chat/README.md)）。

## 结构 {#anatomy}

- `AppRailRoot`：这一列，在 `layer-frame` 上，右边缘有一条 `line-seam`。
- `AppRailHeader`：顶部那一行，高度是 header-height，放工作空间图块。它的接缝线和侧栏、面板的接缝线对齐（[页面结构](../../../../../design/patterns/page-structure.md#headers)）。显示网页顶栏时省略。
- `AppRailNav`：目的地。
- `AppRailItem`：一个目的地：一个装着 20px 图标的 `AppRailItemIcon`，和一个写着名称的 `AppRailItemLabel`。应用的项改为显示应用注册的图标，放在同样的 36px 项和贴纸里：有单色图标时用单色图标，否则用它的 logo，20px，圆角 5px。
- 更多：`AppRailNav` 的最后一项，一个用 `ellipsis` 图标、打开 [DropdownMenu](../dropdown-menu/dropdown-menu.md) 的 `AppRailItem`。里面是窗口放不下的地方、不在这个人清单上的地方，以及 Edit navigation bar（[导航](../../../../../design/patterns/navigation.md#the-persons-places)）。
- `AppRailItemAttention`：一项上的粉色像素点，带有给辅助技术读的文字。基于 `AppRailItemIndicator` 构建。
- `AppRailItemBadge`：同一个角上的数字。不推荐使用，之后会移除：导航条图标只显示圆点，从不显示数字（[Badge](../badge/badge.md#rules)）。
- `AppRailFooter`：通知、帮助和设置。只有没有网页顶栏时通知才放在这里；有网页顶栏时，铃铛在顶栏里（[导航](../../../../../design/patterns/navigation.md#structure)）。

没有网页顶栏时（较旧的桌面端版本、嵌入在其他宿主里的应用、服务器的公开页面），导航条有带工作空间图块的头部，搜索是一个目的地，铃铛放在底部：

```example
app-rail/compositions/without-top-bar
```

## 变体 {#variants}

| 变体 | 用于 |
| --- | --- |
| 只有图标（默认） | 目前所有产品。桌面端宽 48px 加接缝线，项 36px；触屏上宽 56px 加接缝线，项 40px。每一项的名称显示在它右侧的工具提示里 |
| 图标加标签 | 名称在图标下方，用 `text-label`（选中时加粗）。宽 68px 加接缝线；每一项是 60×52px，选中的贴纸包住图标和标签。底部的工具仍然只有图标，因为 "Notifications" 放不进图标下方 |

产品发布的是只有图标的导航条，raft-ui 也只实现了这一种（[待定问题](../../../../../design/decisions/open-questions.md#settled-by-the-product)）。带标签的导航条需要 68px 加接缝线，才放得下 Computers 这样的名称（[间距](../../../../../design/foundations/spacing.md#heights)）。

## 状态 {#states}

- 选中：外框上的一张贴纸，浅色模式下是白色，深色模式下是黄色（[状态](../../../../../design/foundations/states.md)）。
- 离开 Raft：点击应用的项不会在 Raft 里打开应用的地方，应用图标的右下角上放一个 ↗（`ArrowUpRight`，12px，颜色和文字一样，即 14px 文字时 TextLink 记号的大小），避开提醒圆点所在的那个角（[离开 Raft 的链接](../../../../../design/patterns/navigation.md#links-that-leave-raft)）。这些地方是网页（在浏览器的新标签页里打开），以及没有对话可以挨着打开、或者没有标签页的桌面应用。点击会在 Raft 里打开应用的地方，这一项不带记号（AppFather、Kirby、Jasper，2026-11-24，#proj-workspace:#415）。
  - 应用的图标可以是任何图片，所以用蒙版把图标在记号下面的那个角切掉，而不是在上面盖一块底板：这样悬停和选中的填充色会像在这一项的其他部分一样透出来，记号在任何图标上都看得清。
  - 只有应用占满主区域时，应用的项才显示选中的贴纸。在那之前从不显示：在浏览器标签页里打开时，人不在 Raft 里；在对话旁边打开时，主区域是聊天，聊天保持选中。
- 应用的单色图标：除了 logo，应用还可以注册一个单色图形；凡是 Raft 把地方画成字形的位置，Raft 都像画自己的图标一样画它：导航条、「更多」、Edit navigation bar 和手机的地方列表。其他地方（头像、卡片、链接预览、应用市场）仍用 logo（AppFather、Kirby，2026-12-09，#proj-apps:#152）。
  - 把它画在一个 20px 的框里，不加圆角也不加底板，用这一项的颜色（`currentColor`，作为蒙版），这样它在两种主题下悬停、按下和显示选中的贴纸都和聊天一样。在「更多」和 Edit navigation bar 里，它用那个列表的图标尺寸。
  - 让它的形状保持在框中央的 5/6 以内，就像 Lucide 图标在 24px 网格上四周留出 2px，这样它和相邻图标的视觉大小一样。Raft 就是这样存储它的：形状放进 96px 正方形中间的 80px 里。
  - 在 ↗ 记号下面，把图标的蒙版和一个去掉那个角的蒙版取交集（`mask-composite: intersect`，和 `scroll-area.css` 的做法一样），而不是盖一块底板。不要用 `exclude`：它会把图标的空白处填满。
  - 在应用的设置里，把它放在浅色和深色的导航条项上预览，而不是直接显示上传的文件。
- 提醒：图标右上角一个粉色像素点，从不显示数字。选中的项从不显示它，没有例外。在应用能报告提醒之前，应用的项不显示提醒圆点。
- 悬停和按下时，在该项上叠加 `fill-frame-medium`，即外框上的中档（[悬停和按下](../../../../../design/foundations/states.md#hover-and-press)）。选中的项悬停时不变。

## 行为 {#behavior}

- 导航区和底部的每一项都用同样的间距：用鼠标时项高 36px（`rail-item`），间隔 4px，距导航条两端各 6px；触屏上项高 40px，间隔 6px，距两端各 8px。不要把底部工具包进固定高度的格子里。
- 在头部下方，第一项与头部接缝线的距离和导航条两端一样：用鼠标时 6px，触屏上 8px，和网页顶栏下方、导航条底部一样，让导航条只有一种内缩距离。
- 有网页顶栏时，导航条没有头部，服务器移到顶栏里，作为工作空间按钮（[页面结构](../../../../../design/patterns/page-structure.md#the-web-top-bar)）。
- 窗口高度低于 600px 时，导航条随标题栏一起缩小（[响应式布局](../../../../../design/patterns/responsive.md)），各项与两端仍保持 6px。
- 拖动某一项时，悬停什么都不打开，工具提示和通知的弹出层都不打开（帮助本来就只在按下时打开，悬停不开），只有导航条的最后一项「更多」例外：在它上面停一小会儿，它会打开菜单，让这一项可以放进菜单里（不能移除的地方除外，它只显示自己的拒绝）（[导航](../../../../../design/patterns/navigation.md#the-persons-places)）。唯一的提示是放下本身的提示，比如「Chat and Activity stay on the rail」（[拖放](../../../../../design/patterns/drag-and-drop.md#refused-places)）。
- 窗口太矮、放不下每一项时，最后的几个地方按顺序收进「更多」，排在它菜单的顶部。「更多」始终是最后一项并且一直可见；当前所在的地方在它里面时，它显示选中的贴纸；它里面的地方有提醒圆点时，它也显示圆点。「更多」、帮助、铃铛，或任何会打开菜单或弹出层的项，在它的菜单或弹出层打开期间保持 `fill-frame-medium`，依据是它作为触发按钮自己的 `aria-expanded`：它打开的东西是浮在上面的，所以不是一个地方，`selected` 仍然留给这个人所在的地方。不要为打开的弹出层传 `selected` 或 `aria-pressed`（[打开](../../../../../design/foundations/states.md#open)）。

## 内容 {#content}

- 每一项都要有名称，只有图标的导航条也一样。名称用 sentence case（[字体排印](../../../../../design/foundations/typography.md#casing)）。

## 无障碍 {#accessibility}

- `AppRailNav` 渲染为 `nav`。用 `aria-label="Primary"` 给它命名。
- `AppRailItem` 渲染为 Base UI 的 Button；`selected` 设置 `aria-pressed`。用于跳转的项要渲染成链接（`render={<a href="…" />}` 加 `nativeButton={false}`），并在选中的那一项上设 `aria-current="page"`：raft-ui 在链接上这两者都不设置。
- `AppRailItemLabel` 在视觉上隐藏，用来给该项命名。为鼠标指针用户，在右侧的 [Tooltip](../tooltip/tooltip.md) 里重复这个名称。
- 把 ↗ 写进该项的名称，放在名称后面：「Stamp (opens in a new tab)」。记号本身是 `aria-hidden`。
- 用 `AppRailItemAttention` 的 `title` 把提醒圆点写进该项的名称：「Activity, new」。像素点本身是 `aria-hidden`。
- 工作空间图块按服务器和它的作用命名：「Raft HQ, switch server」。

## 规则 {#rules}

- 工作空间图块用墨色，上面是黄色的服务器首字母。它的悬停、按下和列表打开时都用 `overlay-sticker-ink-medium`（6% 纸面色），因为墨色叠在墨色上看不出来（[悬停和按下](../../../../../design/foundations/states.md#hover-and-press)）。点击后在图块旁打开服务器列表（[用现有部件搭建](../../../../../design/components/overview.md#switching-servers)）。在移动应用的桌面模式里，图块是唯一的服务器入口，改为打开手机上服务器标签的弹出层，里面没有通往服务器页面的行：成员在导航条上，设置在导航条底部，计算机在设置里（[导航](../../../../../design/patterns/navigation.md#the-server-in-the-apps-desktop-mode)，[Raft Chat](../../../../../design/products/raft-chat/README.md#the-server-tab)）。
- 应用的项是 Raft 外框中唯一说明主区域里是哪个应用的部分，因为 Raft 不在应用上面画头部（AppFather，2026-11-24，#proj-workspace:#415）：显示应用注册的图标，在 Tooltip 里写它的名称，并给它一个 [ContextMenu](../context-menu/context-menu.md)：先是应用的操作（Reload 和 Copy link，与推入的应用页面头部的 ⋮ 相同，然后是 App details；没有 Open in browser：系统浏览器没有登录 Raft，Lagoon、Kirby，2026-11-24，#proj-workspace:#415），然后是 Move up、Move down 和 Remove from navigation bar，最后是 Edit navigation bar。第一个地方的 Move up 和最后一个地方的 Move down 禁用。Raft 自带的地方只有后两组；聊天和动态可以移动但不能移除，没有 Remove from navigation bar；每个操作不用菜单也能做到，在「更多」的 Edit navigation bar 里（[导航](../../../../../design/patterns/navigation.md#the-persons-places)）。只有应用占满主区域之后才有 Reload；在浏览器标签页里或对话旁边打开的应用，导航条上没有东西可以重新加载。
- 「更多」里的地方用和导航条上一样的右键菜单。在清单上但放不下的地方保留 Move up、Move down 和 Remove from navigation bar；More places 下面、不在清单上的地方改为 Add to navigation bar。普通点击打开这个地方，所以添加它从不碍事（AppFather、Kirby，2026-11-24，#proj-workspace:#415）。
