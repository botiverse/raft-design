---
title: PickerTriggerButton
summary: 紧凑的 32px 按钮（用鼠标时 34px），作为列表上方的筛选器打开 Select 或 Combobox；未应用筛选时是描边样式，应用后变为填充。
sourceHash: ed112e79
---

# PickerTriggerButton

PickerTriggerButton 是筛选器的按钮：一个紧凑的 32px 触发按钮（用鼠标时 34px，即控件高度），在它所筛选的列表上方打开 [Select](../select/select.md) 或 [Combobox](../combobox/combobox.md) 的列表。它没有自己的状态。它渲染为 Select 或 Combobox 的触发按钮，打开、焦点、键盘导航和选择都由后者负责。

```example
picker-trigger-button/compositions/select-filter
```

## 何时使用 {#when-to-use}

| 场景 | 使用 |
| --- | --- |
| 按一个值筛选列表 | PickerTriggerButton，渲染为 `SelectTrigger` 或 `ComboboxTrigger` |
| 按几个值筛选列表 | [TagFilter](../tag-filter/tag-filter.md)，它的触发按钮是一个 PickerTriggerButton |
| 人很少设置、凭习惯设置、按钮上不写出名字的筛选 | 始终写着「筛选」 的 PickerTriggerButton，渲染为 `DropdownMenuTrigger`，旁边放一个 [FilterChip](../filter-chip/filter-chip.md) |
| 在表单里选一个值 | Select 自己的输入框（[Select](../select/select.md)） |
| 一组操作 | 菜单（[DropdownMenu](../dropdown-menu/dropdown-menu.md)） |
| 一行选项，每项各自开或关 | [ToggleGroup](../toggle-group/toggle-group.md) |
| 列表上方筛选器中的一个开/关筛选（和我有关） | 单独使用的 PickerTriggerButton，作为开关（见下文） |

各种选择器之间怎么选，完整说明见[选择组件](../../../../../design/components/overview.md#picking-something)。筛选器的样子、显示多少个值、Clear all 放在哪里，见 [Select › 筛选器](../select/select.md#filters)。

## 结构 {#anatomy}

PickerTriggerButton 只有一个部件。把它作为 `render` 传给 `SelectTrigger` 或 `ComboboxTrigger`（Filter 按钮传给 `DropdownMenuTrigger`，见下文），在里面按以下顺序放触发按钮的常规部件：

- 前置图标：可选，14px。
- 值：`SelectValue`，或者 Combobox 选中项的标签。必需。
- `ComboboxTriggerCount`：已应用的 Combobox 筛选器有多少个值。可选。
- 指示器：`SelectIcon` 或 `ComboboxTriggerIndicator`，一个 `foreground-hint` 的 V 形箭头。在 `DropdownMenuTrigger` 里，把 V 形箭头包在一个带 `data-picker-trigger-indicator` 的 `span` 里。

```example
picker-trigger-button/compositions/combobox-filter
```

只有开和关的筛选（和我有关）是单独使用的 PickerTriggerButton，不放在触发按钮里：前置图标、名称，可选地带上打开后会显示几项；没有指示器，因为它什么都不打开。按一下就开或关。

## 状态 {#states}

| 状态 | 样子 |
| --- | --- |
| 未应用 | `line-seam` 轮廓里的 `foreground-muted` 文字 |
| 已应用（`data-has-value`） | `info-soft` 填充，`foreground` 文字，没有轮廓（[状态](../../../../../design/foundations/states.md#usage)：生效的筛选器属于选中的内容） |
| 无效（`data-invalid`） | `danger-strong` 轮廓 |
| 禁用 | 遵循[状态](../../../../../design/foundations/states.md#usage)：`fill-muted`，`foreground-disabled` 文字 |

- 开关打开时设置 `data-has-value`，样子和其他已应用的筛选器一样。
- Combobox 有值时，`ComboboxTrigger` 会设置 `data-has-value`。`SelectTrigger` 总是有值，所以它从不设置：筛选器不同于默认值时，自己传 `data-has-value`。

## 行为 {#behavior}

- 列表在触发按钮旁边打开，和所有弹出层一样（[层级](../../../../../design/foundations/elevation.md#popups)）；它的宽度和对齐见 [Select › 行为](../select/select.md#behavior)。
- 触发按钮保持高度，不换行也不截断：值长了，按钮就变宽。

## 内容 {#content}

- 选了值之后，值本身能说明是哪个筛选时，只显示值：#launch-week 一看就是频道，@alice 一看就是人，Relevance 一看就是排序。值说明不了时，把筛选器的名称带上：「来源：全部」「来源：应用市场」，因为单独的「全部」「共享」「应用市场」可能是任何一个筛选（cindyz, 2026-11-27, #proj-apps:b00884a6）。选值之前，显示筛选器的名称：Channel、Assignee。
- 例外是始终写着「筛选」的 Filter 按钮：用于列表页的筛选（[FilterMenu](../filter-menu/filter-menu.md)），以及人很少设置、凭习惯设置的筛选，这时它旁边放一个 [FilterChip](../filter-chip/filter-chip.md)（[Select › 筛选器](../select/select.md#filters)）。
- 标签的一般规则见[写作](../../../../../design/content/writing.md#casing)。

## 无障碍 {#accessibility}

- PickerTriggerButton 封装了 Base UI Button。它所服务的 Select 或 Combobox 会加上触发按钮的角色、`aria-expanded` 和与弹出层的关联；`aria-expanded` 为 true 期间，按钮保持按下的那一档：筛选的列表是浮在上面的，和按钮打开的任何弹出层一样（[打开](../../../../../design/foundations/states.md#open)）。
- 它的无障碍名称就是它的文字。文字只有值时（#launch-week），加一个同时说出筛选器名称的 `aria-label`（「Channel: #launch-week」），因为用读屏的人看不到这个值挨着什么。文字已经带了筛选器名称时（「来源：全部」），无障碍名称就是这段文字，同样用 `aria-label` 设上，因为组合框不会从它显示的内容取名称。
- 开关设置 `aria-pressed`（打开时为 true）：它是开关按钮，不是触发按钮，所以没有 `aria-expanded`。
- 对辅助技术隐藏前置图标和 V 形箭头（`aria-hidden`）。
- 用 `aria-label` 给 Combobox 筛选器的搜索行命名（「Search channels」）。

## 规则 {#rules}

- PickerTriggerButton 只用于筛选器。表单里的选择器用 Select 自己带墨色边框的输入框，和周围的输入框一样高。列表工具栏里的搜索框也按这条线划分：它是筛选器，所以静止时也用这种接缝线描边（[Input › 规则](../input/input.md#rules)）。
- 不要用它打开操作菜单：作为触发按钮，它打开的永远是值的列表；作为开关，它什么都不打开。Filter 按钮的菜单里只有单选项，每个筛选一项。
- 不要自己给已应用的筛选器加样式。设置 `data-has-value`，让组件来填充。Filter 按钮从不设置它：它旁边的标签片说明已应用了筛选。
