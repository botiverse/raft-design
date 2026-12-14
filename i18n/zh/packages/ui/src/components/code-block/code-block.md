---
title: CodeBlock
summary: 放在带框的代码表面上的多行代码或一段日志，可以加一个头部，写文件名、放复制操作。
sourceHash: 88348559
---

# CodeBlock

多行代码或一段日志，放在带框的代码表面上。过长的行横向滚动；在消息里，一个开关可以让它们换行，而且这个选择会被记住（[行为](#behavior)）。可选的头部写明文件名，并放 Copy 这样的操作。里面的代码由你来渲染，纯文本或高亮都可以。

```example
code-block/compositions/shiki
```

## 何时使用 {#when-to-use}

| 情况                          | 用                                                                                                                         |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 多行代码，或一段日志    | CodeBlock                                                                                                                   |
| 一条让人复制去运行的命令    | [CopyableCode](../copyable-code/copyable-code.md)                                                                           |
| 句子里出现的代码名称 | [InlineCode](../inline-code/inline-code.md)                                                                                 |
| 图表或 Markdown 表格      | 同一个容器（[用现有部件组合](../../../../../design/components/overview.md#diagrams-and-markdown-tables)） |

## 结构 {#anatomy}

- `CodeBlock`：外框。必需。它记着长行是否换行，初始值取自 `defaultWrap`，除非你自己用 `wrap` 和 `onWrapChange` 管理。
- `CodeBlockHeader`：可选的顶栏，下面有一条细线。
  - `CodeBlockTitle`：文件名，用 Space Mono。
  - `CodeBlockActions`：顶栏右端的操作。
    - `CodeBlockWrapToggle`：紧挨在 Copy 前面的开关，让本来横向滚动的代码块里的长行换行。只有某一行比代码块宽时它才出现。仍在开发中：从 `@botiverse/raft-ui/wip` 导入。
- `CodeBlockBody`：代码面板。把代码放在 `CodeBlockPre` 里，`code` 在它里面。必需。
- `CodeBlockPre`：代码的 `pre`，滚动时可以用键盘到达（[无障碍](#accessibility)）。不论换行还是滚动，它都占满代码面板的整个宽度，放在代码面板里的操作浮在它上面（[规则](#rules)）。
- `CodeBlockAction`：32px 的图标按钮，用 `radius-chip`（用鼠标时 34px，用 `radius-control`），和所有嵌在外框里的控件一样。图标和它做什么由你提供。

## 变体 {#variants}

| 变体          | 用于                                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 带头部    | 来自某个文件的代码：头部写出文件名                                                                                   |
| 不带头部 | 没有文件名的代码片段或日志；放在代码面板里的 `CodeBlockActions` 浮在代码上方的右上角 |
| 高亮      | 已知语言的代码，用 Shiki 高亮                                                                        |
| 纯文本            | 日志和没有语言的文本                                                                                         |
| 带换行开关 | 消息里的代码：Copy 前面有一个 `CodeBlockWrapToggle`，选择由 App 用 `wrap` 和 `onWrapChange` 保存 |

```example
code-block/compositions/wrap
```

```example
code-block/compositions/plain
```

```example
code-block/compositions/without-header
```

```example
code-block/compositions/animated-copy
```

## 行为 {#behavior}

- **长行横向滚动**，在代码面板里滚动；消息里和 diff、完整的代码视图里都一样：这是默认行为，不设 `defaultWrap` 时就是这样。代码是按列读的，换行会打乱缩进的代码对齐用的列，所以编辑器和 GitHub 都不换行，直到人要求。在文件查看器里打开的纯文本会换行，那是出于它自己的理由（[文件查看器](../../../../../design/components/overview.md#file-viewer)）。
- **在消息里，人可以让长行换行。** 消息栏很窄，一条长命令或长日志行的末尾会藏到边缘外面，而那常常正是要紧的部分（最后一个参数、报错）。所以消息里的代码有换行开关，就像编辑器和 GitHub 有 Wrap Lines（自动换行）开关一样。
- 换行的行从下一行的开头接着排；没有空格的一串字符，例如很长的 URL 或 token，在不得不断开的地方断开（`white-space: pre-wrap`、`overflow-wrap: anywhere`）。接下去的部分不保留这一行的缩进：CSS 没有办法按每一行自己开头的空白来缩进它，而 `pre` 把代码当作文本放着，没有可以缩进的行元素。代码保留它的空白，Copy 按原样复制各行，不带显示时折出的换行。
- **换行开关。** 消息里的代码块在头部有一个 `CodeBlockWrapToggle`，紧挨在 Copy 前面。按一下，长行换行；再按一下，它们又横向滚动。按下时，它和 `PanelToggleAction` 一样，是按下的开关那种黄色贴纸（[Panel](../panel/panel.md#states)）；和每个选中的控件一样，鼠标指针移到它上面时它保持这个样子（[状态](../../../../../design/foundations/states.md#hover-and-press)）：亮着就表示长行在换行。
- **选择会被记住。** 让一个代码块换行的人，也想让下一个换行，所以由 App 保存这个选择（在它消息里的每个代码块上传 `wrap` 和 `onWrapChange`），并保存在这台设备上：每条消息里的每个代码块都跟着它，重新加载之后、到了另一个频道也一样，直到这个人再按一次开关。不传 `wrap` 时，代码块自己记着自己的选择，而且只记到它卸载为止。
- **只有某一行比代码块宽时，开关才出现。** 每一行都放得下时，换行什么也不改变；按下去什么都不做的开关，在每个短片段里都是干扰。`CodeBlockPre` 按不换行时的样子测量各行，代码块大小改变或代码变化时都会重新测量，所以窗口变窄、代码块变得太窄时，开关会出现；代码块变得够宽时，开关又会消失。
- **代码面板里的操作，用鼠标时悬停才显示，在触屏上一直显示。** 没有头部时，操作浮在代码上方，所以用鼠标时，只有鼠标指针在代码块上或焦点在代码块里时它们才出现，立即出现，不淡入（[动效](../../../../../design/foundations/motion.md)），其余时间读代码时没有遮挡。触屏没有悬停，所以在触屏上它们一直显示。头部里的操作总是显示。
- 复制之后，复制图标变成对勾，过一会儿再变回来，和 [CopyableCode](../copyable-code/copyable-code.md) 一样。

## 内容 {#content}

- 标题写文件名，带扩展名：`raft.config.ts`。
- 没有文件名时不要头部。

## 无障碍 {#accessibility}

- 每个 `CodeBlockAction` 都要有 `aria-label`，例如 "Copy code"：它只有图标。
- 复制完成时要播报出来，例如在按钮上用 `aria-live`，不要让图标的变化成为唯一的信号。
- 代码保持在 `pre` 和 `code` 里，这样它会被当作代码读出，并保留空白。
- 在 `CodeBlockPre` 里渲染代码。长行在它里面滚动；滚动时它是一个键盘可以到达的区域（`tabindex="0"`、`role="region"`），由它的 `aria-label` 命名（默认是 "Code"；按语言命名，如 "ts code"）：Safari 不让键盘到达无法获得焦点的滚动容器，而没有角色的 `pre` 无法带名称。放得下的代码不增加 Tab 停靠点。`pre` 变大小或代码变了（晚到的高亮、流式输出的代码），它都会重新量，所以变长的行会得到 Tab 停靠点。键盘聚焦时显示内嵌的墨色焦点环。代码面板里平时隐藏的操作只是透明的：键盘仍然能到达它们，焦点落在它们或代码上时，它们就会显示。换行作用在 `CodeBlockPre` 上（单独的 `pre` 不会换行）：换行的代码块不滚动，所以不增加 Tab 停靠点；开关切换它时，它会重新测量。
- `CodeBlockWrapToggle` 是一个 Base UI Toggle：一个 `button`，它的 `aria-pressed` 表示代码块是否让长行换行。raft-ui 不带任何文字，所以给它一个 `aria-label`，写出按下它会打开什么："Wrap Lines"（中文界面是「自动换行」），`title` 用同样的文字：它只有图标。

## 规则 {#rules}

- 代码用 Space Mono，`text-mono-code`。
- 代码块放在 `layer-code` 上，用 `line-hairline` 边框和 `radius-container`。
- 操作距代码块的角 6px，彼此相隔 4px。在头部里时，它们在 40px 的头部里垂直居中，距头部末端 6px（[形状](../../../../../design/foundations/shape.md#inside-a-frame)）。没有头部时，它们浮在代码上方、代码面板的右上角，代码块至少高到让它们下面留出 6px。把 `CodeBlockActions` 放在代码面板的最前面，紧挨在代码前面：两者共用代码面板的第一行，代码面板里的其他东西（代码下面的 "Show all"）在下面单独占一行：
  - 不论换行还是滚动，代码都在它们下面保有代码块的整个宽度：不为它们留一列，也不留空间。它们自成一列时，这一列的宽度在整个代码块里从上到下都空着，换了行的命令变成又高又窄的一条，旁边是空着的一条；只在前几行旁边留出空间，读起来仍是一块空缺（artin，2026-12-10）。GitHub 以及之后的大多数代码视图都这样让按钮浮在代码上方；对消息里的代码，artin 选了这种方式，而不是头部栏。
  - 它们放在代码自己的表面上（`layer-code`，第一个按钮前面留出 8px 的这种表面），所以下面的文字不会透出来；代码在它们下面横向滚动时，它们留在角上。
  - 代价：它们显示时，会盖住前一两行的末尾。用鼠标时它们只在悬停或聚焦时显示（[行为](#behavior)），所以读代码时没有遮挡；在触屏上它们一直显示，人们要滚动或换行才能读到那段末尾，或者把它复制出来。
- 给消息里的代码加上换行开关，并由 App 保存它的选择：把同一个记住的 `wrap` 和它的 `onWrapChange` 传给消息里的每个代码块。代码要在 `CodeBlockPre` 里渲染：只有 `CodeBlockPre` 量出某一行比代码块宽时，开关才显示，所以不用它，开关永远不会出现。当作代码来读的代码（diff、完整的代码视图）保持横向滚动，不加开关。
- 换行开关紧挨着放在 Copy 前面，让 Copy 留在人们伸手去找它的那个角上。
- 换行开关用 Lucide 的 `wrap-text` 图标（`text-wrap` 是同一个图形），两种状态下都一样：那条折回来的线，就是按下它会打开的换行，和编辑器的 Wrap Lines 开关一样。它是一个按下的开关，所以由黄色贴纸表示长行在换行，和 `PanelToggleAction` 一样；不要把图标填实，也不要换成第二个图形（[图标](../../../../../design/foundations/iconography.md#meanings)：一个概念一个图标，只用描边图标）。
