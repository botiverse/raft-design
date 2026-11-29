---
title: TabBar
summary: 一格的第一行：它的标签页，右边只有 + 和最大化（最大化时是「还原」），标签页放不下时多一个「全部标签」；标签页的宽度按一条规则排。
sourceHash: 3c38fb00
---

# TabBar

TabBar 是一格的第一行：它的 [Tab](../tab/tab.md)，右边只有 + 和最大化（最大化时它是按下状态，名叫「还原」），标签页放不下时它们前面多一个「全部标签」。标签页的宽度按一条规则排，标签栏上没有 ⋯：对标签页或这一格做的事在标签页菜单里（[标签页与分栏](../../../../../design/patterns/tabs-and-panes.md#the-tab-bar)）。

```example
tab-bar/compositions/preview
```

## 何时使用 {#when-to-use}

| 场景 | 使用 |
| --- | --- |
| 对话旁边一格的标签页 | TabBar |
| 同一页面的各个部分 | [Tabs](../tabs/tabs.md) |
| 前面那个对象的一行按钮 | [PaneToolRow](../pane/pane.md) |

## 结构 {#anatomy}

- 标签区：`Tabs` › `TabsList`，以 `label` 命名，里面是 `children`（这一格的标签页，固定的在最前），有 `squeezed` 时后面是一条分隔线和被挤掉的标签页。`value` 等于标签栏 `value` 的那个标签页在前面；标签栏的 `density` 作用到每个标签页。
- 全部标签：一个 ghost Button，打开列出 `children` 里全部标签页的 [DropdownMenu](../dropdown-menu/dropdown-menu.md)，前面那个打勾。只在标签页放不下时出现。
- +（`onNewTab`）和最大化（`onToggleMaximize`）：带提示的 [PanelAction](../panel/panel.md)。最大化是 `PanelToggleAction`：`maximized` 时是按下状态，图标换成 `minimize-2`，名叫「还原」，和面板的展开与还原一样。
- 插入线：有标签页拖进这个标签栏时显示（`insertAt`）。

## 宽度 {#width}

一条规则（[标签页与分栏](../../../../../design/patterns/tabs-and-panes.md#width)）：

1. 名字先写全。
2. 放不下时最长的先让：水位往下降，短名字保持完整。后面的标签页最窄 80px（只剩标题时 48px），前面那个最窄 120px。前面那个最宽只受量出来的标签栏宽度（`--tab-room`）限制，⌄ 和 × 保持完整。
3. 只有所有标签页都到最窄还放不下，才出现「全部标签」。先留出它的位置，再放固定的标签页和前面那个（前面那个完整地放，最多 200px），再按顺序放后面的标签页，每个按能读的宽度放（最多 120px，只剩标题时 72px）；放不下的整个收进列表，从不露半个。
4. 标签栏短到放不下最窄的前面那个时，它得到「全部标签」旁边剩下的宽度，但不少于 56px。只有一个标签页时它从不收进列表，而是被截断。

```example
tab-bar/compositions/fit
```

这条规则是 `fitTabs`，一个纯函数，标签栏用量出来的数据运行它，所以不用浏览器就能测试。标签栏量每个标签页时都是完整的、不压缩也不设上限，所以量出来的结果从不依赖上一次排列的结果。「全部标签」一旦出现，只有标签页放下后还多出 6px 时才消失，所以宽度正好在边界上的标签栏不会每次布局都来回切换。万一布局追着自己的结果变，「全部标签」一秒内出现又消失超过 6 次时，在这一秒剩下的时间里保持它，并按它排好标签页，同时在控制台警告一次。Web 字体加载完成后重新排列标签页。

## 全部标签 {#all-tabs}

- 列出这一格的全部标签页，带图标和名字，前面那个打勾。选一个就把它放到前面，回到标签栏里。
- 收起来的标签页有新东西时，按钮上一个提醒点，列表里那一项带它自己的数字或圆点。
- `compact` 的标签栏里（`density="compact"`，不到 280px 的一格），后面的标签页只剩标题，按钮显示个数和 ⌄，从不只剩一个 ⌄（前面那个标签页的 ⌄ 是标签页菜单）。它的名字留在提示里，也是它的无障碍名称。

```example
tab-bar/compositions/narrow
```

## 最大化和被挤掉的标签页 {#maximize-and-squeezed-tabs}

- 传了 `onToggleMaximize` 才显示最大化；`maximized` 时它是按下状态，名叫「还原」，和最大化一样只有图标，不是带字的按钮。双击标签栏空白处时运行 `onEmptyDoubleClick`。
- `squeezed` 的标签页是别的格的标签页，跟在分隔线后面：窄窗口里并进这一格的格，或者这一格最大化时其他所有格（这时变淡）。选中其中一个怎么处理由 App 通过 `onValueChange` 决定。

```example
tab-bar/compositions/maximized
```

## 内容 {#content}

- tablist 以它所在的格命名，或者叫「标签页」。译文通过 `messages` 传入；提示可以带上 App 的快捷键，比如「新标签页（⌘T）」。
- 「全部标签」读每个标签页自己的属性：`value`，`prefix` 和 `title` 作为名字（任务的写法加标题、域名、App 的名字），`icon`、`unread` 和 `unreadDot`。包住 `Tab` 的组件要把这些作为自己的属性传下去，这样「全部标签」跟着它们变；没传下去的 Tab 也会列出来，用的是 Tab 自己说的内容。

## 无障碍 {#accessibility}

- 标签页是一个 tablist，一个 Tab 停靠点：方向键在它们之间移动（[Tab](../tab/tab.md#accessibility)）。再按 Tab 依次到「全部标签」、+、最大化或「还原」。
- + 名叫 New tab，⤢ 名叫 Maximize，按下时 ⤡ 名叫 Restore（提示也这么说）。「全部标签」的名字带个数，收起来的标签页有新东西时也说出来：「All tabs (6), new in hidden tabs」。
- 分隔线和插入线对辅助技术隐藏。
- 标签栏不注册快捷键：⌘T、⌘W、⌃Tab、⌘↩ 和 Esc 归 App，通过 `onNewTab`、`onToggleMaximize` 和标签页的 `onClose` 接上。

## 规则 {#rules}

- 标签栏右边只放 +、最大化，以及只在需要时出现的「全部标签」。从不放 ⋯。
- 标签页的宽度只按这条规则排；从不限制标签页数量，也不替人关掉标签页。
- 只在所有标签页都到最窄还放不下时显示「全部标签」。
