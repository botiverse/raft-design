---
title: Pane
summary: 对话旁边的一格：它的 TabBar、前面那个对象带一个 ⋯ 的按钮行，以及它的内容。
sourceHash: 008baa31
---

# Pane

一格一次显示它的标签页里的一个对象：它的 [TabBar](../tab-bar/tab-bar.md)，然后是前面那个对象的按钮行（只在对象有自己的按钮时才有），然后是内容。`PaneRoot` 是这一格，`PaneToolRow` 是那一行，`PaneBody` 是内容（[标签页与分栏](../../../../../design/patterns/tabs-and-panes.md)）。

```example
pane/compositions/preview
```

## 何时使用 {#when-to-use}

| 场景 | 使用 |
| --- | --- |
| 开在对话旁边、带标签页的对象 | Pane |
| 有自己头部的侧边面板（消息列、资料） | [Panel](../panel/panel.md) |
| 左右并排或上下叠放的几格 | [PaneGrid](../pane-grid/pane-grid.md)，每个单元格里一个 Pane |

## 结构 {#anatomy}

- `PaneRoot`：这一格，一列。`focused` 标出键盘和 App 快捷键作用的那一格（`data-focused`）。
- 一个 `TabBar`。
- `PaneToolRow`：前面那个对象的那一行。它的按钮是一个以 `label` 命名的 [FitToolbar](../fit-toolbar/fit-toolbar.md)；对象的 ⋯ 来自 `menu`，排在它后面。可选。
- `PaneBody`：内容，占满剩下的空间。从固定图层叠到这一格上的页面占的就是这个框。

## 行为 {#behavior}

- 那一行放对象自己的按钮，和它今天那一行一样，不新造，最右边一个 ⋯ 放对象的动作，每种对象都一样。页面（App 或网页）的那一行是它今天的标题栏（App 也一样）或它的地址行，它的 ⋯ 放页面的动作：复制链接地址、在浏览器中打开、刷新、静音或取消静音。标签页菜单里没有这些。
- 那一行从不放这一格的控件：最大化在 TabBar 上，关闭和移动在标签页菜单里。
- 这一格变窄时，按钮按模块给的顺序让出空间，先去掉文字，再收进工具条的「更多」，和 FitToolbar 一样。⋯ 从不收起。
- ⋯ 关上后焦点回到它，除非 `menuHandsFocus` 说选中的项把焦点交给了别处：对话框、面板、查找栏。
- 在一格里任何地方按下指针，由 App 把它变成焦点，在 `PaneRoot` 上用 `onPointerDownCapture`；打开菜单不移动焦点。

## 内容 {#content}

- 那一行以它的对象命名：「Document tools」「Page tools」「Task tools」。
- ⋯ 的名字和这个对象今天的 ⋯ 一样：默认 More actions，任务是 Task actions。

## 无障碍 {#accessibility}

- 那一行是一个工具条：一个 Tab 停靠点，里面用方向键（[FitToolbar](../fit-toolbar/fit-toolbar.md)）。⋯ 是下一个 Tab 停靠点，一个带 `aria-haspopup="menu"` 和提示的按钮。
- 在各格之间移动（F6 和 Shift+F6）归 App；它设置 `focused`，并把那一格标一次。
- `PaneBody` 只是一个容器。它显示前面那个标签页的内容时，给它 `role="tabpanel"`、标签页 `aria-controls` 指向的 `id`，以及指向标签页 `id` 的 `aria-labelledby`（[Tab](../tab/tab.md#accessibility)）。

## 规则 {#rules}

- 一格里最多一个 ⋯，放在那一行最右边，只放对象的动作。
- 对象没有自己的按钮时不要那一行；不画空行。
- 从不把最大化、关闭或移动放在那一行。
