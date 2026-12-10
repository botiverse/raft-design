---
title: Select
summary: 打开一列值并显示选中值的字段，用于从最多 10 个值里选一个，或从若干值里选几个。
sourceHash: c49df90a
---

# Select

选择框是一个控件高度、带墨色边框的字段，和输入框一样：手机上 44px，桌面端 34px。点击它会打开一列值，当前值旁有勾号。用它来保存一个值。如果选择后是要执行一个操作，就用菜单。

## 何时使用 {#when-to-use}

各种选择器之间怎么选，完整说明见[选择组件](../../../../../design/components/overview.md#picking-something)。

| 情况 | 用 |
| --- | --- |
| 从最多 10 个值里选一个 | Select |
| 从若干值里选几个 | 带 `multiple` 的 Select |
| 从很多值里选一个或几个，需要搜索 | [ComboboxSelect](../combobox-select/combobox-select.md) 或 [Combobox](../combobox/combobox.md) |
| 从 2 到 5 个答案里选一个，每个答案值得用一句话说明 | [RadioGroup](../radio-group/radio-group.md) |
| 选择后执行一个操作，而不是保存一个值 | [DropdownMenu](../dropdown-menu/dropdown-menu.md) |
| 筛选一个列表页 | [FilterMenu](../filter-menu/filter-menu.md)；见[筛选器](#filters) |

## 结构 {#anatomy}

- `Select`：根组件。保存值和打开状态。必需。
- `SelectTrigger`：打开列表的字段。必需。加上 `fit` 后，它和最长的选项一样宽（[和最长的选项一样宽](#as-wide-as-its-longest-option)）。
- `SelectValue`：触发按钮里显示的选中值，或占位文字。
- `SelectIcon`：触发按钮末尾的 V 形箭头。
- `SelectContent`：列表的弹出层，定位在触发按钮旁边。必需。
- `SelectList`：可滚动的选项列表。
- `SelectItem`：一个值，包含 `SelectItemText` 和 `SelectItemIndicator`（勾号）。`SelectItemLeading` 放文字前面的图标或头像。`SelectItemDescription` 是文字下方可选的第二行；它只接受一个 `HelperText`，用 `helperText(content, { why, about })` 做出来，它的 `why` 和 `about` 渲染为 `data-why` 和 `data-about`。
- `SelectGroup` 和 `SelectGroupLabel`：小标题下的一组值。`SelectSeparator` 是分组之间的细线；它两端都接到弹出层的边缘（[视觉舒适度](../../../../../design/foundations/comfort.md#separators)），列表从不因为它而横向滚动。列表是一个 [ScrollArea](../scroll-area/scroll-area.md)：它的覆盖式滚动条不占选项的空间，在每个平台上看起来都一样（Windows 的滚动条不会再让列表变窄，也不会画出箭头）。
- `SelectActionItem`：列表末尾、在一个 `SelectSeparator` 之后的操作行，比如 Show all runtimes。它不是一个值；见[列表操作](#list-actions)。
- `SelectLabel`：选择框不在 [Field](../field/field.md) 里时用的标签。
- `SelectScrollUpArrow`、`SelectScrollDownArrow`、`SelectPortal`、`SelectPopup`：用于自定义弹出层的底层部件。

## 变体 {#variants}

| 变体 | 用于 |
| --- | --- |
| `chrome="default"` | 表单之外的选择框，比如在设置行或工具栏里 |
| `chrome="field"` | 表单里、和输入框并排的选择框：值和选项用字段的字体，与输入框一致 |
| `multiple` | 从若干值里选几个 |

### 筛选器 {#filters}

列表页把它的筛选放在一个 Filter 按钮后面，即 [FilterMenu](../filter-menu/filter-menu.md)：按钮先打开这个列表可以按什么筛选，再在旁边打开一个字段的值；第一级有一个跨所有字段的搜索（输入「done」会找到「Status: Done」）。生效中的筛选是工具栏下方单独一行里的标签片，「Status: In progress, Done ×」：标签片的文字打开它的值，它的 × 清除它，这一行以 Clear all 结尾。在手机上，按钮打开一个列出各个字段的底部面板，一个字段的值是面板里的第二页。

```example
filter-menu/compositions/tasks
```

- 不论有几个筛选，列表页都只给一个 Filter 按钮。它始终写着「筛选」，从不填充；它的无障碍名称说出有几个筛选生效（「Filter, 2 applied」）。新的筛选是它菜单里的一行，从不是一个新按钮。
- 每个已应用的字段在工具栏下方显示为一个标签片，用文字写出字段名和它的值，按字段的顺序排列。没有筛选生效时没有这一行。
- 只有一个筛选的页面跳过第一级：按钮直接打开这个字段的值（[FilterMenu › 一个字段](../filter-menu/filter-menu.md#one-field)）。
- 排序、分组和视图放在工具栏末尾，作为显示当前值的按钮。它们说的是怎样显示这个列表，而不是显示什么，所以不在筛选菜单里，Clear all 也不会重置它们。

为什么只用一个按钮：每个筛选一个按钮时，任务页上的四个筛选在 1280px 宽时把搜索框挤成了「Search tas…」，把排序和视图挤得只剩图标；在手机上，筛选占了第二行，最后几个被滚出了视野。应用后，按钮显示一个数量（「Status 2」）或折进 +N 的标签，人们得打开它才知道选了什么。一个 Filter 按钮让工具栏在任何宽度下都保持一行，标签片完整写出每个已应用的筛选。只有筛选生效时才出现第二行。Linear、Notion 和 GitHub Projects 也是这样筛选的：一个 Filter，一个字段，再是它的值，已应用的显示为标签片。Kirby 在 2026-12-08 选了它，而不是另外两个方案（像 Polaris 那样 2 个突出的筛选加 More filters；或者两栏的级联面板），#proj-workspace:35106184。在列表页上，它取代了显示值的筛选按钮和 2026-12-02 的 TagFilter 行（#proj-raft-ui:#346）。从一个筛选里去掉一个值现在要两步，先点标签片的文字，再点那个值，而以前点标签的 × 一步就行：标签排成的那一行变得太长，没法让每个筛选都留在视野里。

列表页之外的筛选保留自己的按钮：

- 选择器或面板里有几个值的单个筛选，比如 Forward 选择器里的类型：用 [TagFilter](../tag-filter/tag-filter.md)，即一个把值显示成标签的 [PickerTriggerButton](../picker-trigger-button/picker-trigger-button.md)。
- 只有一个值的单个筛选：一个写出这个值名字的 PickerTriggerButton，和默认值不同时用 `info-soft` 填充。

```example
picker-trigger-button/compositions/select-filter
```

- 筛选按钮高 32px（用鼠标时 34px，即控件高度），点击区域 44px。
- 未应用的筛选用 `line-seam` 描边。已应用的筛选用 `info-soft` 填充，并写出它设成了什么。
- 打开的列表和其他选择器一样：单选或多选，值很多时带搜索。

#### 人凭习惯设置的筛选 {#a-filter-people-set-by-habit}

动态的已读状态（「未读」「提及」「已置顶」）是一个人们很少改动、凭个人习惯设置、并且总会回到同一个选择的筛选。它有一个 Filter 按钮，按钮的菜单里每个值一个单选项，默认的排在最前；按钮旁边有一个写出当前生效值的 [FilterChip](../filter-chip/filter-chip.md)。

```example
filter-chip/compositions/filter-button
```

- 不论选了什么，按钮都写「筛选」，带一个筛选图标和 V 形箭头。它保持描边样式：已应用的样子由标签片承担，所以按钮从不填充。
- 打开一个菜单，每个值一个单选项，默认的排在最前（带单选项的 [DropdownMenu](../dropdown-menu/dropdown-menu.md)）；表示范围而不是已读状态的值，比如「已置顶」，放在分隔线之后。选中立即生效。
- 只在筛选不同于默认值时显示标签片。它的 × 一步就重置筛选，不用打开菜单。
- 在设备上记住这个选择，按地方分别记（每个服务器、每个频道）：凭习惯设置它的人，希望它保持在离开时的样子。值就是视图重点的筛选改为放进地址，这样视图可以分享（[任务](../../../../../design/patterns/tasks.md#filters)）。

## 状态 {#states}

- **没有值：** `SelectValue` 用 `foreground-hint` 显示占位文字。
- **无效：** 触发按钮上的 `data-invalid` 让它显示 `danger-strong` 边框。
- 触发按钮是字段，所以没有悬停效果；按下时盖上中档（[悬停和按下](../../../../../design/foundations/states.md#hover-and-press)）。
- **禁用**和列表里的悬停高亮遵循[状态](../../../../../design/foundations/states.md)。

## 行为 {#behavior}

- 列表和字段一样宽，至少 220px。选项更长时列表会变宽，最多到 24rem，且不超过屏幕宽度减去两侧各 8px；再长就折成两行并截断（[表单和设置](../../../../../design/patterns/forms.md#long-values-in-fields)）。
- 触发按钮里的选中值保持一行并截断；被截断时，完整文字放在 `title` 里。
- 筛选器的列表与筛选器的左边缘对齐，空间不够时与右边缘对齐。所有弹出层怎么定位，见[层级](../../../../../design/foundations/elevation.md#popups)。
- 列表留在它打开的那一侧，并缩小到那一侧的空间、在里面滚动，只要那里放得下五个选项（`--popup-list-min-height`）。只有空间比这小时，它才翻到另一侧；只有两侧都放不下五个选项时，它才在输入框旁边打开（[层级](../../../../../design/foundations/elevation.md#popups)）。
- 列表避开窗口安全区：外壳给自己留了一部分窗口的地方（`--raft-frame-inset-top`、`--raft-frame-inset-start`、`--raft-frame-inset-end`）时，列表停在离那部分 8px 处，而不是离窗口边缘 8px 处。start 和 end 两个安全区是顶部那条带的两角，所以只在触发按钮位于这条带里时起作用；触发按钮在它下面时，列表仍按自己的内边距离开窗口边缘（[页面结构](../../../../../design/patterns/page-structure.md#frame-insets)）。网页一个都不设。
- 在手机的底部面板或抽屉里，列表总是留在底部面板的头部下面：空间小时，它取输入框较大的一侧并滚动；`collisionBoundary="clipping-ancestors"` 可以让它不受此限（[Dialog](../dialog/dialog.md#popups-in-a-sheet)）。
- 在手机上也打开同样的列表。不要把选择框的列表换成底部面板：底部面板用于去往某个地方（[选择组件](../../../../../design/components/overview.md#overlays)）。唯一的例外是列表页的筛选：在手机上，它们的 Filter 按钮打开一个底部面板，先是各个字段，再把一个字段的值作为面板里的一页（[FilterMenu › 手机上](../filter-menu/filter-menu.md#on-a-phone)）。人们在那里跨几个字段勾选几个值，再回到页面上，所以那是一页选项，拇指够得到的地方有 Done，而不是从列表里选一个值。
- 使用 `multiple` 时，选中一个值后列表保持打开。点击外部或按 Esc 关闭。
- 使用 `multiple` 时，每个选项前面放一个方框（`SelectItemLeading` 里的 `CheckboxIndicator`），选中时为墨色（[Checkbox](../checkbox/checkbox.md)）。触发按钮显示选中的值，放不下时显示计数（3 selected）。

### 和最长的选项一样宽 {#as-wide-as-its-longest-option}

在设置行的末端，选择框和它最长的选项一样宽，至少 11rem，最多 20rem（[表单 › 一项设置的行](../../../../../design/patterns/forms.md#a-settings-row)）。给它的触发按钮加上 `fit`：

```example
select/compositions/fit
```

- 宽度来自 `items` 里的每个标签和占位文字，从不来自当前值，所以不管选的是哪个值，宽度都一样。触发按钮如果和当前值一样宽，选到短的值时就会变窄，行的末端会随每次选择跳动。
- 超过 20rem 时，值的末尾显示省略号，完整文字放在 `title` 里；列表里仍然完整显示每个选项。需要更宽的选项通常是在重复这项设置：在行的说明里说一次就够了。
- 把 `items` 传给 `Select`，并在触发按钮里放一个 `SelectValue`。触发按钮把每个标签都排在值的位置上，不可见、高 0px，所以不用脚本就能取得宽度；读屏软件会跳过这些副本，它们不获得焦点，文字标签从一个属性画出（`::after`），所以浏览器的页内查找不会算上它。没有 `items` 就没有东西可测量，`fit` 的触发按钮停在最小宽度 11rem：如果看起来太窄，检查它的 `Select` 有没有 `items`。
- 表单里的选择框保持输入框的宽度，不加 `fit`。

### 列表操作 {#list-actions}

列表操作改变列表显示什么，从不改变值。Show all runtimes 就是一个：列表开头是大多数人用的运行时，它放在列表末尾，把其余的运行时加进同一个列表。

```example
select/compositions/list-action
```

- 把它放在最后，在一个 `SelectSeparator` 之后，每个列表一个。它用 `foreground-muted`，读起来是一个步骤而不是一个选项；它像选项一样高亮，内缩也一样。
- 方向键和输入跳转能像到达选项一样到达它。按 Enter、Space 或点击会执行 `onAction`；值、勾号和 `onValueChange` 保持不变。
- 列表保持打开，因为这个操作改变的是列表显示的内容。只有操作会离开列表时（比如打开一个添加运行时的对话框），才设 `closeOnAction`。
- 全部显示出来后，去掉它，或者把它变成 Show fewer。它在自己上方加入选项时，高亮仍留在这一行上，所以下一次按方向键会从那里接着走。
- 做别的事的操作（Manage runtimes、Add）不属于选择一个值：把它放在选择框旁边，或者用 [DropdownMenu](../dropdown-menu/dropdown-menu.md)。

## 内容 {#content}

- 用 `SelectGroupLabel` 按类型给值分组（Agents、People）。
- 次要信息（运行时、角色、在线状态）放在选项末尾，用 `foreground-hint`。
- 只有当选中一个选项有标签没说出的后果时，才在 `SelectItemDescription` 里给它第二行：它的代价或会失去什么（"Uses 5× the credits of Sonnet"）、谁能看到，或者怎样恢复。说明一个值擅长什么的一行（"Best for long, careful work"）要删掉，把标签换个形式再写一遍（比如写成小写的 id）也要删掉：没有新信息的一行只会让列表变长（[写作 › 辅助文字](../../../../../design/content/writing.md#helper-text)）。

```example
select/compositions/descriptions
```

选项的高度由内容决定，内边距不变（[表单和设置](../../../../../design/patterns/forms.md#option-height)）：一行是 36px；折行的标签或描述只增加它自己的高度，文字上下的空间与单行选项相同。`SelectItemDescription` 与 `SelectItemText` 并列，而不是放在它里面，所以触发按钮只显示标签。有 `SelectItemLeading` 时，描述从标签下方开始，在图标之后。

- 如果有空选项，放在第一个，比如 Unassigned（[任务](../../../../../design/patterns/tasks.md#filters)）。

## 无障碍 {#accessibility}

Select 封装了 Base UI 的 Select：一个打开 listbox 的按钮，支持输入跳转和方向键导航。

- 用 `FieldLabel`（[Field](../field/field.md)）、`SelectLabel` 或触发按钮上的 `aria-label` 给选择框命名。
- 多选时，每个选项前的方框只是装饰；Base UI 用 `aria-selected` 表示选中状态。
- 对辅助技术来说，`SelectActionItem` 是一个选项，因为方向键能到达它，但它从不被选中：`aria-selected` 始终为 false。它不带 `aria-expanded`，ARIA 不允许选项带这个属性：它的标签说明它做什么，它加入的选项会计入列表。
- `SelectItemDescription` 是选项的无障碍描述：选项只由 `SelectItemText` 命名，并通过 `aria-describedby` 指向描述，所以读屏软件会先读标签，再读描述，各读一次。
