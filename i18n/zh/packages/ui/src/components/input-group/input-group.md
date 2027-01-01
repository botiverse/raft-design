---
title: InputGroup
summary: 在同一个带边框的方框里放固定前缀、后缀、图标或按钮的输入框，例如域名、单位或搜索图标。
sourceHash: edc18b02
---

# InputGroup

InputGroup 把固定文字、图标或按钮放进输入框的方框里：服务器地址前的域名、预算后的单位、搜索词前的搜索图标。方框、边框和状态都属于这个组，所以输入框和附加部分看起来是一个控件。

## 何时使用 {#when-to-use}

| 情况 | 用 |
| --- | --- |
| 带固定前缀或后缀的值：`raft.build/`、`#`、USD / day | InputGroup |
| 搜索框 | 带搜索图标的 InputGroup |
| 里面带操作（例如清除或复制）的输入框 | 带按钮附加部分的 InputGroup |
| 普通的值 | [Input](../input/input.md) |
| 在整个服务器里搜索 | [Search](../search/search.md) |

## 结构 {#anatomy}

- `InputGroup`：带边框的方框。必需。
- `InputGroupAddon`：开头或结尾的图标或按钮（`align`）。
- `InputGroupAddon.Text`：开头或结尾的固定文字，用 Space Mono 和 `foreground-hint`。
- `InputGroupInput`：输入框本身，自己没有边框。必需。

## 变体 {#variants}

| 变体 | 用于 |
| --- | --- |
| 附加部分 `variant="default"` | 字段里的轻量标记：搜索图标、键盘提示、清除按钮 |
| 附加部分 `variant="container"` | 值结构的一部分：协议、域名、单位。它铺在 `fill-muted` 上，和输入框之间用细线隔开 |

## 尺寸 {#sizes}

| 尺寸 | 用于 |
| --- | --- |
| `lg`（默认） | 单独使用的字段：表单、对话框、设置页。控件高度，手机和触屏上 44px，用鼠标时 34px |
| `md` | 列表工具栏里的搜索框用 [FitToolbarSearch](../fit-toolbar/fit-toolbar.md)；工具栏里的其他字段用普通的 `md` InputGroup，挨着 `md` 尺寸的按钮或视图切换。手机和触屏上 32px，用鼠标时 34px |

```example
input-group/compositions/filter-row
```

- 在工具栏或筛选行里，用 `size="md"` 让字段取这一行按钮的高度。在触屏上，一个 44px 的字段挨着 32px 的筛选触发器和视图切换，显得比这一行的其他控件更高、更重（xxchan，2026-11-06，#proj-workspace:68999338）；用鼠标时两者都是 34px，所以那里不变（[间距](../../../../../design/foundations/spacing.md#heights)）。
- 触屏上，`md` 字段保持 44px 的点击区域：它的输入框在框的上下各 6px 内也接收点按。点击区域覆盖输入框，不包括开头的图标或文字附加部分。字段和上下方的控件之间至少留 6px，和 `md` 尺寸的 Button 一样。
- 触屏上 `md` 字段输入框的文字保持 16px，所以 iOS 聚焦时不会放大这个字段。
- `md` 字段末尾附加部分里的 Button 是字段高度减去上下各 6px：触屏上 20px，用鼠标时 22px。
- 列表工具栏里的搜索框是它的筛选器之一，所以静止时用它们的 1px `line-seam` 描边，而不是输入组 1.5px 的 `line-field` 边框；获得焦点、无效或禁用时保留输入组自己的状态（[Input › 规则](../input/input.md#rules)）。用 [FitToolbarSearch](../fit-toolbar/fit-toolbar.md)，它会这样画。

## 状态 {#states}

- 把 `data-invalid` 和 `disabled` 放在 `InputGroupInput` 上。由组来绘制这些状态：无效时是 `danger-strong` 边框，禁用时用统一的禁用样式（[状态](../../../../../design/foundations/states.md)）。
- 焦点环围绕整个组（[状态](../../../../../design/foundations/states.md#focus)）。

## 行为 {#behavior}

- 在搜索框里，开头放一个 18px 的搜索图标，有文字后在结尾放一个清除按钮。
- 附加部分里的 Button 是嵌在字段里的控件：桌面端 22px，手机 32px，用 `radius-chip` 和 16px 的图标。在结尾附加部分里，它是最后一个子元素时，离字段末端 6px，和离上下边的距离相同；Esc 这样的提示放在它前面，不要放在后面。在开头附加部分里（例如浏览器地址前的网站设置）正好对称：它是第一个子元素时，离字段开头 6px（[形状](../../../../../design/foundations/shape.md#inside-a-frame)）。
- 文字附加部分最多占组的一半，超出就截断，并把完整文字设为它的 `title`，所以总有地方输入（[表单](../../../../../design/patterns/forms.md#long-values-in-fields)）。
- 值太长、输入框放不下时，以省略号结尾并带 `title`，输入时则滚动，和 [Input](../input/input.md#content) 一样。

## 无障碍 {#accessibility}

`InputGroupInput` 包装 Base UI Input；组本身是一个普通的 `<div>`。

- 用 `FieldLabel` 给输入框命名（[Field](../field/field.md)），没有可见标签的搜索框用 `aria-label`（Search）。
- 给按钮附加部分单独的 `aria-label`（Clear search）。
- 文字附加部分不会作为值的一部分读出。前缀对理解值很重要时，在标签或帮助文字里说出来。
