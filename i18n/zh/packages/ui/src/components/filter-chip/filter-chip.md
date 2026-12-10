---
title: FilterChip
summary: 生效中的筛选，显示为一个写出它的 info-soft 标签片，带一个清除它的 ×。多个标签片单独排成一行，放在列表的工具栏下方，点标签片上的文字可以打开它的值来修改。
sourceHash: 41252f7c
---

# FilterChip

FilterChip 写出一个生效中的筛选，放在始终写着「筛选」的 Filter 按钮下方或旁边。它是已应用筛选的样子：和按钮一样高的 `info-soft` 填充，以及一个清除这个筛选的 ×。只有筛选生效时它才显示。

在列表页上，标签片属于 FilterMenu：每个已应用的字段一个，单独排成一行，放在工具栏下方，每个写出字段和它的值，「Status: In progress, Done」。标签片上的文字是一个按钮，打开这个字段的值来修改；这一行以 Clear all 结尾（[FilterMenu](../filter-menu/filter-menu.md)）。用 `FilterMenuChips` 搭建它们；下面这些部件用于 FilterMenu 不负责的那种行。

```example
filter-chip/compositions/chip-row
```

第一个用到它的是动态：单个标签片，放在一个 Filter 按钮旁边，按钮的菜单选一种已读状态，比如「未读」或「提及」。它的文字是纯文字，因为由旁边的按钮改变筛选。

```example
filter-chip/compositions/filter-button
```

## 何时使用 {#when-to-use}

| 情况 | 使用 |
| --- | --- |
| 列表页上已应用的筛选 | 每个字段一个 FilterChip，放在 FilterMenu 那一行里、工具栏下方（[FilterMenu](../filter-menu/filter-menu.md)） |
| 人们很少改动、凭个人习惯设置的筛选，按地方为他们记住 | FilterChip，放在始终写着「筛选」的 Filter 按钮旁边 |
| 排序，或者在列表页的筛选之外、本身就是这个视图要点的值 | 显示当前值的按钮（[PickerTriggerButton](../picker-trigger-button/picker-trigger-button.md)） |
| 能放多个值的输入框里选中的一个值（人、标签） | 组合框自己的标签片（[Combobox](../combobox/combobox.md)） |
| 不能移除的标签 | [Badge](../badge/badge.md) |

## 结构 {#anatomy}

- `FilterChip`：标签片本身。必需。
- 开头的图标：可选，14px，和菜单里这个筛选的选项用同一个图标。
- `FilterChipLabel`：筛选的名称，和菜单里写的一样（「未读」），是纯文字。或者：
- `FilterChipTrigger`：标签片上的文字做成的按钮，打开这个筛选的值来修改（用它渲染一个 `PopoverTrigger`）。它装着开头的图标和文字；文字会截断。两者必须有一个。
- `FilterChipRemove`：清除筛选的 ×。必需。它是标签或触发按钮后面的兄弟元素，从不放在它们里面。

把单个标签片紧接着放在 Filter 按钮后面，相距 8px，在同一行里。多个标签片放进一个 `FilterChipRow`。

## 已应用筛选的那一行 {#the-applied-filters-line}

`FilterChipRow` 是列表工具栏下方装着已应用筛选的那一行：一个用 `aria-label` 命名的 `role="group"`（「Applied filters」），标签片排成一条，彼此相距 8px，`end`（Clear all）固定在这一条后面。

- 标签片放不下时，这一条在任何宽度下都横向滚动，和[列表上方的工具栏](../../../../../design/patterns/responsive.md#the-toolbar-over-a-list)对一行筛选的要求一样，并在内容超出的那一侧渐隐（`mask-fade-x`）。它从不折行：第二行标签片会把列表往下推。
- 这一条是一个横向的 [ScrollArea](../scroll-area/scroll-area.md)，和 FitToolbar 那一行筛选一样：小滚动条只在滚动时显示；它自己不是 Tab 停靠点，因为每个标签片的按钮都是，并且会滚进视野。
- 标签片最宽 320px；再宽，文字就截断。它不会为了放进这一条而缩小，这一条会滚动。
- Clear all 是一个 `ghost` 按钮，一直显示在这一行的末尾。
- 只在有筛选生效时渲染这一行。没有筛选时它不存在，列表从工具栏下方开始。

## 状态 {#states}

- 标签片本身没有悬停状态：× 和 `FilterChipTrigger` 有悬停和按下，用中档填充（[悬停与按下](../../../../../design/foundations/states.md#hover-and-press)）。触发按钮的填充是一个比标签片边缘往里 2px 的圆角框，从标签片开头到 ×，和 TagFilter 的名称一样；触发按钮的列表打开期间，这个填充一直保留。
- × 和触发按钮的键盘焦点环画在各自的框里面，因为标签片太紧，环画不到外面。

## 行为 {#behavior}

- 只在筛选生效时渲染标签片。是默认值时，Filter 按钮单独放着。
- 按 × 一步清除筛选，不打开菜单。然后标签片消失。
- 按 `FilterChipTrigger` 会在标签片下方打开这个筛选的值；改了值，标签片上的文字跟着变。
- 标签片和 Filter 按钮一样高，32px，在手机上也是。× 是 24px，离标签片末端 4px；在触屏上，它的点击区域扩大到 44px，是一个透明的 `::after`，上下各伸出 10px，朝标签伸出 6px，朝标签片末端伸出 14px（[无障碍 › 点击区域](../../../../../design/foundations/accessibility.md#hit-targets)）。朝标签那一侧，它越过 6px 的间隔，止于标签的边缘，不再往前，这样点在标签末尾不会被当成点了 ×。朝末端那一侧，它伸出标签片末端 10px，所以在触屏上，下一个控件离标签片至少 16px（那个控件自己 32px 的按钮会朝标签片伸出 6px），或者让标签片排在这一行的最后。它的墨色比开头图标的墨色离边缘更远：和标签上的 × 一样（[对齐 › 标签片](../../../../../design/foundations/alignment.md#chips)），它保持自己的内缩距离，而不是去对齐墨色到边缘的距离。
- 一行太窄时，标签截断，图标和 × 保留。在触屏上，触发按钮的点击区域达到 44px 高，和旁边的按钮一样。

## 内容 {#content}

- 筛选的名称和它在菜单里的选项完全一样：「未读」「提及」「已置顶」。不要加上「筛选」这个词，也不要加动词。
- 一个字段及其值的标签片，写出字段、冒号，再用这种语言的列表格式写出各个值：「Status: In progress, Done」。整句话是触发按钮的无障碍名称，也是标签片的 `title`，所以被截断的标签片仍能读到全文。
- 在 × 的 `aria-label` 里，按它做的事给它命名，有几个标签片时带上字段名：「清除状态筛选」；只有一个标签片时写「清除筛选」或「显示全部」。

## 无障碍 {#accessibility}

- FilterChip 和 FilterChipLabel 是纯文字。标签片没有角色：读屏软件在这一行的文字中读出它的标签。`FilterChipTrigger` 是一个以自己的文字命名的按钮。
- FilterChipRemove 封装了 Base UI 的 Button，并且必须有 `aria-label`，因为它只显示一个符号。
- × 会把自己移除。在它的按下处理函数里，把焦点移到下一个标签片的触发按钮上，没有就移到前一个，再没有就移到 Filter 按钮上，这样键盘焦点留在这一行里，而不是掉回页面（`FilterMenuChips` 就是这样做的）。
- 开头的图标对辅助技术隐藏（`aria-hidden`）。

## 规则 {#rules}

- 只和始终写着「筛选」的 Filter 按钮一起用 FilterChip：显示值的筛选按钮已经写出了筛选，再加一个标签片就说了两遍。
- 每个已应用的字段显示一个标签片，从不每个值一个：标签片写一次字段名，再列出它的值。
- 不要把整个标签片做成按钮，也不要把 × 嵌进触发按钮里：触发按钮打开值，× 只负责清除，两者各是一个 Tab 停靠点。
