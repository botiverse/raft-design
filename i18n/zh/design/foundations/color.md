---
title: 颜色
summary: 表面、文字、线和角色的颜色，每种颜色的含义，以及它们保证的对比度。
sourceHash: f925e7ce
---

# 颜色

Raft 里的颜色有两层作用。第一层，表面从外到内颜色越来越少：黄色的外框，然后是奶油色的侧栏，然后是放内容的白色纸面。第二层，每种品牌色都有一个固定的含义，所以屏幕上出现的颜色总在告诉人一件事：他是谁，什么在等他处理，或者某个东西处于什么状态。一种颜色如果什么都不表示，就去掉。

## 原则 {#principles}

- **黄色只用在外框上。** 外框出现在每个屏幕上，但没人去读它，所以在那里用颜色几乎没有代价。人要读的所有东西（消息、列表、卡片、推入页面的内容）都放在纸面上。外框指桌面端的导航条、网页的顶栏和手机一级页面的顶栏；见[页面结构](../patterns/page-structure.md)。
- **每种颜色只有一个含义。** 黄色是你，粉色是待办，青色是这一项，橙色是打断，红色是不可撤销。状态颜色也是固定的；见[颜色的含义](#meanings-of-color)。
- **一块品牌色就是一张贴纸。** 它有墨色边，上面是墨色文字，两种模式下都一样；见[贴纸](#stickers)。
- **提示是中性色。** 轻提示（Toast）和工具提示（Tooltip）用深灰色（`layer-hud`），不用品牌色，也没有黄色按钮。提示只是附带的信息：黄色的轻提示会和选中状态抢注意力，而黄色只表示「你」（你在哪里、你选了什么、什么在叫你）。这个黄色在每套主题里都保持黄色，无聊灰也不例外：它是信息，所以有自己的 token，即 `you` 和 `selected`（[主题](./themes.md#signals)）。

## Token {#tokens}

### 表面 {#surfaces}

表面的颜色从外框往里一级级递减。在浅色模式下，`layer-canvas`、`layer-card` 和 `layer-popover` 都是白色，靠线来区分；在深色模式下靠明度区分，每一层都比下面那层亮。

```tokens
layer
```

| Token | 用于 |
| --- | --- |
| `layer-frame` | 外框：手机一级页面的顶栏、桌面端导航条、网页顶栏 |
| `layer-sidebar` | 桌面端侧栏 |
| `layer-canvas` | 纸面：桌面端主区域、手机的每个屏幕 |
| `layer-card` | 凸起的容器：卡片、内嵌分组、输入框、发消息的输入框、标签栏 |
| `layer-popover` | 弹出层：菜单、抽屉、底部面板、对话框、个人资料卡 |
| `fill-muted` | 下沉填充：行内代码、骨架屏、中性图块、回应、消息列预览 |
| `layer-code` | 代码块和命令行 |
| `layer-hud` | 轻提示和工具提示；上面的文字用 `foreground-on-hud` 和 `foreground-on-hud-muted` |
| `layer-backdrop` | 居中浮层、模态抽屉、底部面板和图片查看器背后的遮罩 |
| `layer-backdrop-nested` | 从一个模态表面里再打开另一个模态表面时，下面那层更浅的遮罩（[叠放的浮层](./elevation.md#stacked-overlays)） |
| `layer-veil` | 盖在原地正忙或正在加载的东西上的覆盖层：正在上传或上传失败的图片、正在准备的预览 |

- **有三个层按约定是半透明的。** `layer-backdrop` 和 `layer-backdrop-nested` 让模态表面下面的页面变暗；`layer-veil` 盖住一个正忙的东西，让它淡淡地透出来，上面是加载指示器或一行说明正在发生什么的文字。覆盖层是页面颜色的 80%（浅色模式下是白色，深色模式下是 `layer-canvas`），所以默认颜色的 [Spinner](../../packages/ui/src/components/spinner/spinner.md#size) 和 `foreground` 文字在两种模式下都看得清。它取代了以前加载遮盖用的 75%、80% 和 90% 的卡片色和画布色。其他所有层都是不透明的。
- **遮罩上的缩略图用嵌套遮罩调暗。** 图片查看器的缩略图放在 `layer-backdrop` 上，两种模式下都是深色；没在显示的那些用 `layer-backdrop-nested`（40%）调暗，悬停时 28%（`/70`），从不直接用黑色（[Lightbox](../../packages/ui/src/components/lightbox/lightbox.md)）。

填充铺在表面里面或上面：下沉填充和悬停叠加层（[悬停叠加层](#hover-overlays)）。

```tokens
fill
```

### 文字和图标 {#text-and-icons}

```tokens
foreground
```

| Token | 用于 |
| --- | --- |
| `foreground` | 墨色：正文、标题、控件边框 |
| `foreground-muted` | 次要文字：预览、描述、标签 |
| `foreground-hint` | 第三级文字：时间、ID、分组标题、占位文字 |
| `foreground-disabled` | 禁用的文字和图标 |
| `foreground-link` | 正文中的链接 |
| `danger-strong` | 错误文字：无效输入框的边框和帮助文字、上传失败 |
| `success-strong`、`warning-strong`、`info-strong`、`attention-strong` | 状态色的文字：完成、警告、信息、等你处理的事（[Text](../../packages/ui/src/components/text/text.md#variants)） |

### 线 {#lines}

线有三种，每种都有含义。线宽见[形状](./shape.md#stroke-widths)。

```tokens
line
```

| Token | 含义 | 用于 |
| --- | --- | --- |
| `line-hairline` | 在内容里面 | 列表分隔线、卡片轮廓 |
| `line-seam` | 在区域之间 | 导航条和侧栏之间、标题栏和它的内容之间、菜单、抽屉或对话框的边缘 |
| `line-strong` | 这是一个控件 | 控件的墨色边框，以及贴纸的边；它们的宽度见[形状](./shape.md#stroke-widths) |
| `line-field` | 这是一个字段 | 字段和输入框 1.5px 的墨色外框，墨色和宽度与控件的 `line-strong` 边框相同 |

线、次要文字和叠加层都由一组半透明的墨色阶梯生成。使用上面的角色 token；这些阶梯列在这里仅供参考。

```tokens
ink
```

### 颜色角色 {#color-roles}

```tokens
brand
```

`you` 和 `selected` 是黄色所表示的那两件事的黄色。在 Raft 黄主题里，它们的值和 `brand` 一样，但这是它们自己的值，不是指向 `brand`，所以把品牌色变灰的主题也会保留它们（[主题](./themes.md#signals)）。

| Token | 两种模式下的值 | 用于 |
| --- | --- | --- |
| `you` | `oklch(0.8829 0.1623 91.9)` | 发给你的东西：提及你的地方、侧栏的 @ 标记、搜索命中、你打开的评论所对应的段落 |
| `selected` | `oklch(0.8829 0.1623 91.9)` | 选中的贴纸：你所在的位置（侧栏行、分段、标签页、标签栏项、当前步骤）和打开的东西（开关、按下的切换按钮或面板操作） |

```tokens
attention
```

```tokens
info
```

```tokens
success
```

```tokens
warning
```

```tokens
danger
```

```tokens
inactive
```

## 颜色的含义 {#meanings-of-color}

| 颜色 | 角色 | 含义 | 用于 |
| --- | --- | --- | --- |
| 黄色 | `brand`、`you`、`selected` | 你 | 外框、你所在位置的位置图块、你的服务器（工作空间图块，墨色底上的黄色）：`brand`。提及你的地方、搜索命中、你打开的评论所对应的段落：`you`。导航中的选中项、打开的开关：`selected` |
| 粉色 | `attention` | 待办 | 每个屏幕最多一个主按钮；未读计数和提醒圆点 |
| 青色 | `info` | 这一项、信息 | 进行中、运行时、外部 Agent、进度条；`info-soft` 用于内容中被单独标出的项、生效中的筛选、信息横幅 |
| 橙色 | `warning` | 打断 | 停止、离开、归档或重置的按钮（危险区里这些操作的行仍用墨色）；警告；「待办」状态；错误状态灯 |
| 红色 | `danger` | 不可撤销 | 删除按钮，以及危险区里删除的那一行 |
| 青柠色 | `success` | 完成 | 完成、在线、成功横幅、已读的提及（只有一个对勾：`read-mark`，浅色模式下是 `palette-lime-700`，深色模式下是在线的青柠色） |
| 薰衣草紫 | `palette-lavender-*` | — | 待确认，以及没有照片的人 |
| 石灰色 | `inactive` | 已关闭 | 已关闭、离线 |

- 出了问题时用橙色：红色只用于无法撤销的后果。打断但可以撤销的操作，比如归档，是 warning（橙色）；无法撤销的是 danger（红色）。
- 警告和危险要靠色相区分，而不只靠图标：警告的表面和危险的表面并排时，一眼就要看出是两种颜色。警告橙色的浅色底在危险的浅色底旁边会显得发粉，所以在浅色模式下 `warning-soft` 和 `warning-muted` 是琥珀色（色相 72，与危险的 20 到 23 相差约 50°，又不到品牌黄的 92）；实心的 `warning` 和 `warning-graphic` 仍是橙色，靠明度和饱和度与红色区分开。
- 蓝色（`foreground-link`）只用于正文中的链接。它是一种深而安静的蓝，接近 Claude 应用和文档里的链接蓝：浅色模式下，它的饱和度约为鲜亮链接蓝的一半，放在黑色墨色和黄色旁边，即使一页满是链接也不会成为最抢眼的东西，同时一眼仍能认出是链接。深色模式用的是同一种蓝，调亮后才能在深色底上看清。
- 青柠色、薰衣草紫和石灰色只用来标记状态，不要用在别处。
- 只用 `you` 标记读者本人：提及他们的地方、他们的搜索命中、他们打开的评论所对应的段落。对其他任何东西的引用，比如一条消息、一个消息列或一个 App，都用它自己的标签片颜色，即使画得同样醒目：消息引用画成黄色贴纸时，一眼看上去像是一次提及（artin，2026-11-09，#triage:71de6c0b）。

### 图表里的警告 {#warnings-in-charts}

以图形画出的失败或警告，比如迁移图表里一条失败的路线、一根失败的柱子，用 `warning-graphic` 填充或描边。图表里的标记只靠形状和颜色来读，没有墨色边，所以它和所在的背景之间需要达到 [WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) 对图形要求的 3:1。`warning` 贴纸的橙色在白色上是 2.04:1：有贴纸的边时够用，作为不带边的标记就太淡了。

| 模式 | `warning-graphic` | 画布 | 侧栏 | 卡片 | 弹出层 |
| --- | --- | --- | --- | --- | --- |
| 浅色 | `oklch(0.64 0.16 50)` | 3.56:1 | 3.42:1 | 3.56:1 | 3.56:1 |
| 深色 | `oklch(0.77 0.135 50)` | 7.98:1 | 9.00:1 | 7.20:1 | 6.75:1 |

- 保持警告的色相（50），只改明度和饱和度，让这个标记读起来和它周围的警告是同一种橙色。
- 只用于图形：填充、描边、标记点、图例色块。说明这次失败的文字、数值标签和图例项的文字用 `warning-strong`，它够深，可以用于文字；`warning-graphic` 是 3.56:1，低于文字需要的 4.5:1。
- 图表里的失败用 `warning-graphic`，不用 `danger`：红色只用于无法撤销的事。

### 状态 {#statuses}

任务有五种状态，在线状态有五种状态灯。其中四种任务状态和全部五种状态灯各有一种颜色，含义永远不变；第五种状态 Backlog 没有颜色。任务状态的英文写法是 Backlog、Todo、In progress、Done 和 Closed（后四种在中文界面为待办、进行中、完成、已关闭）。In review 的颜色保留给仍处于这个状态的老任务（[决策 0043](../decisions/0043-in-review-retired.md)）。

```tokens
task-status
```

| 任务状态 | Token | 在线状态灯 | Token |
| --- | --- | --- | --- |
| 待办（橙色） | `task-status-todo` | 在线（青柠色） | `presence-online` |
| 进行中（青色） | `task-status-in-progress` | 忙碌（黄色） | `presence-busy` |
| 待确认（薰衣草紫） | `task-status-in-review` | 错误（橙色） | `presence-error` |
| 完成（青柠色） | `task-status-done` | 离线（石灰色） | `presence-offline` |
| 已关闭（石灰色） | `task-status-closed` | 外部 Agent（青色） | `presence-external` |

```tokens
presence
```

第六个 presence 色块 `presence-busy-soft` 不是状态灯，而是 Working 标签片的底色（[浅色底](#soft-tints)）。

- 状态标签片放在对应的 `task-status-*-soft` 色调上；Backlog 的标签片除外，它没有色调。
- Backlog（「现在不做」）不用任何色相：每种色相都已经有了含义，灰色属于 Closed。它的像素点是空心的：同样是 10px 的方块，有 1.5px 的边，里面什么都没有。边用 `line-strong`，不用实心像素点的 `sticker-ink` 边：`sticker-ink` 在深色模式下是深色的，里面没有填充，它就会消失在深色画布上。它的标签片只有描边：一圈 `line-hairline` 边框，没有浅色底，围着空心像素点和 `foreground` 色的文字。它和还没加载的任务引用的描边标签片不同，后者没有像素点，文字是 `foreground-muted`（[引用任务](../patterns/tasks.md#referring-to-a-task)）。
- raft-ui 尚未实现：`TASK_STATUS_IDS`、`TaskStatusIcon` 和 `TaskChip` 只认识另外五种状态（[任务组件](../../packages/ui/src/components/tasks/tasks.md)）。在 raft-ui 加上 Backlog 之前，它的像素点和标签片要手工绘制。
- `presence-busy` 有自己的值，而不是指向 `brand`，这样品牌色变了，忙碌的样子也不会跟着变，换主题也一样：无聊灰把 `brand` 变灰，工作中的 Agent 仍是黄色（[主题](./themes.md#signals)）。Working 标签片的底色 `presence-busy-soft` 出于同样的原因，是 `brand-soft` 的一份独立拷贝。
- `presence-offline` 是色板里的石灰色，不是默认的灰色：raft-ui 不使用 Tailwind 的默认色板，所以每个在线状态灯都来自同一个色板。
- 在线状态灯从不闪烁；见[动效](./motion.md)。

已读的提及用一个单独的对勾标记，而不是状态灯，它有自己的 token：`read-mark` 在浅色模式下是 `palette-lime-700`（在白色上 6.2:1），在深色模式下是在线的青柠色（在深色画布上 10.5:1）。在线的青柠色本身在白色上只有 1.64:1，放在状态灯的墨色边里够用，单独画一个 10px 的对勾就不够了（[提及上的已读回执](../../packages/ui/src/components/message-item/message-item.md#read-receipts-on-a-mention)）。

```tokens
read-mark
```

### 浅色底 {#soft-tints}

浅色底（`*-soft`）是高亮，永远不是贴纸：它没有边框。

- 状态标签片和运行时标签片画成浅色底，用一个方形像素点或一个图标承载饱和色，而不是画成带墨色边框的饱和色块。一个屏幕上可能有十几个这样的标签片，饱和色只占一个像素点那么大时，屏幕才能保持安静。

| 色调 | 用于 |
| --- | --- |
| `brand-soft` | 菜单高亮 |
| `presence-busy-soft` | Working 标签片 |
| `info-soft` | 内容中的选中项、筛选、信息横幅、运行时标签片、消息列引用、通知里的消息 |
| `attention-soft` | 频道引用、你添加的回应 |
| `success-soft` | 成功横幅、完成标签片 |
| `warning-soft` | 警告横幅、通知里的错误和警告 |
| `task-status-todo-soft` | 待办标签片 |
| `danger-soft` | 危险横幅 |
| `task-status-in-review-soft` | 待确认标签片 |
| `task-status-closed-soft` | 已关闭标签片 |

- 用量计量条从用了 80% 起画成 `warning`，用完时仍是一整条 `warning`，不用 `danger`：额度到重置时间就会回来，所以用完会打断工作，但不是不可撤销的（[Meter](../../packages/ui/src/components/meter/meter.md)）。

### 文本选区 {#text-selection}

选中的文字有自己的 token。系统里的每一段文字都遵守两条规则，在每套主题、两种模式下都是如此：

1. **选中的文字仍要好读：它用所在表面那一色调里最强的文字颜色**，而不是它自己的颜色。浅色表面上是墨色，深色表面上是浅色前景色：在每种表面上，与选区的对比度都在 4.5:1 以上。
2. **选区在它所在的表面上看得出来**：选中后的表面与原表面的 OKLab ΔE 在 5 以上，这样在有色横幅、高亮的行或黄色标记上，也能看清选区从哪里开始、到哪里结束。

| 模式 | `selection` | 与画布 | `selection-foreground` | 选中的文字 |
| --- | --- | --- | --- | --- |
| 浅色 | 把 `brand` 以 62% 混入页面色（OKLab），不透明 | 1.24:1，ΔE 12 | `foreground`（墨色） | 15.2:1，APCA Lc 91 |
| 深色 | 在表面上叠 22% 的 `brand`（`selection-dark`），与有评论段落的底色相同（[Comment](../../packages/ui/src/components/comment/comment.md#highlights)） | 1.77:1 | `foreground`（浅色前景色） | 7.7:1，APCA Lc 80 |

- **为什么文字不保留自己的颜色。** 选区是铺在文字所在表面上的一层填充，所以保留自己颜色的文字，对比度都会下降。浅色文字在浅色填充上看不见了：轻提示里的文字只有 1.03:1（Artea，2026-12-02，#proj-raft-ui:#344）。深色模式的底色会让下面的东西变亮：第三级文字从 6.2:1 降到 3.5:1，链接降到 3.7:1，次要的说明文字和状态色降到 3.8–4.4:1，禁用的标签降到 1.5:1（#proj-raft-ui:#345）。最强的文字在每种表面上都保持 5.8:1 以上。选中的链接、第三级文字或代码在浅色模式下是墨色，在深色模式下是浅色前景色；这是所有文字共用一条规则的代价。
- **为什么是 62%。** 之前的浅色选区 `brand-soft` 就是高亮、有评论的段落和搜索命中用的黄色，选区落在它们上面时看不出来（ΔE 0）。62% 是在每套主题的每种浅色表面上（包括这些黄色）都能看出来（ΔE ≥ 5）的最低值；再高很多，在搜索命中的黄色上又看不出来了（75%：ΔE 3.8）。在 OKLab 里混合：在 oklch 里，与页面无色相的白色混合会偏成橙色。无聊灰的选区是灰色（`oklch(0.84 0 0)`）：更浅的灰色是它未激活的标签片的颜色。
- **浅色模式下的深色表面，按深色模式的方式显示选区**：给它加上 `selection-on-dark`（HUD 的轻提示、工具提示、拖动预览和分栏的放下叠加层都已加上；应用里叠在图片上的标签、图片查看器、深色便签要自己加）。填充是 `selection-dark`，文字是这个表面的浅色文字 `foreground-on-hud`。浅色填充上的墨色虽然能读，但看起来像在深色表面上挖了个洞（Artea，2026-12-02，#proj-raft-ui:#344）。没有这样声明的深色表面，仍以墨色兜底。
- **底色就是选区那种黄色的表面，加上 `selection-on-brand`**：搜索命中、提及你的地方、搜索结果里高亮的行。在深色模式下，黄色的底色叠在黄色上看不出来（ΔE 0.1），所以那里的选区是在黄色上叠 10% 的墨色（`selection-brand`，`sticker-medium`），文字仍是墨色；在浅色模式下就是页面的选区，在它们上面看得出来。
- **控件和标签不是用来复制的文字：它们是 `select-none`。** 按钮、徽标、分段、标签页、切换按钮、侧栏行、回应、选项行和建议行、复选框，以及外框上的各条栏（顶栏、导航条、手机外框上的标题栏）。这样，在页面上拖出的选区只包含人要读的内容；控件上的黄色和粉彩色贴纸上任何选区都显示不出来，也就永远不会带上选区。把 `select-none` 写在给控件画填充的那个 class 字符串上，即使它的根元素已经有了也要写，这样下面的检查才能看到。`select-none` 只用于控件和标签，不能拿来让检查通过：人要读的文字没通过检查，就给它一个在它的表面上看得出来的选区。存放人会复制的值（斜杠命令、工具名、版本号）的 Badge 要加上 `select-text`（Kirby，2026-12-02，#proj-raft-ui:#345）。
- raft-ui 为所有元素统一设置一次 `::selection`（`styles.css`），应用不再加自己的规则。有自己选区的表面（时间线、评论）只设置填充（`selection:bg-selection`）。选区跟随表面的模式：高亮从被选中的元素读取自定义属性，所以 `.dark` 或 `.light` 的局部区域跟随它自己的模式。
- `selection-audit.browser.test.tsx` 守住这两条规则：它从配方里读出每一对「文字在填充上」的组合，再加上每一层上的每种阅读文字，在每套主题、两种模式下逐一测量选中后的效果。新的 token、表面或主题违反了规则，这个测试就会失败。
- 有一种情况它测不到：打开着的评论讨论所对应的段落是用 Highlight API 画的，黄色底、墨色字；在深色模式下，它上面的选区是黄色上的浅色前景色。高亮没有元素可以加 `selection-on-brand`。

### 悬停叠加层 {#hover-overlays}

悬停和按下时，在控件上叠一层半透明的叠加层，而不是改变它的填充色，分两档；见[悬停和按下](./states.md#hover-and-press)。

| Token | 档位 | 作用于 |
| --- | --- | --- |
| `fill-subtle` | 轻 | 悬停在行、消息或可阅读的卡片上（评论卡片、附件卡片、任务卡片、回复栏），以及菜单打开着的行 |
| `fill-medium` | 中 | 悬停在纸面色的控件上（按钮、图标按钮、标签片、标签页、分段），以及按下任何东西 |
| `sticker-medium` | 中 | 悬停和按下彩色贴纸 |
| `sticker-ink-medium` | 中 | 墨色贴纸（服务器图块）的悬停、按下和打开状态：墨色叠在墨色上看不出来，所以叠的是纸面色 |
| `fill-frame-medium` | 中 | 悬停和按下外框上的任何东西 |

`fill-subtle` 比每种选中色调都浅，所以悬停的行永远不会看起来像被选中，文字也保持原有的对比度。这些 token 在分成两档之前的旧名称已经移除；`codemods/token-names.mjs` 会把它们改成新名称（[Token](./tokens.md#former-names)）。

`fill-medium` 也是 [Meter](../../packages/ui/src/components/meter/meter.md) 和 [Progress](../../packages/ui/src/components/progress/progress.md) 进度条的空轨道。它是半透明的，所以不管进度条放在什么上面（纸面、`fill-muted` 色块、停用的卡片），都比底色深一档。不透明的 `fill-muted` 轨道放在 `fill-muted` 色块上会完全看不见，过时的用量卡片就出过这个问题（sindresorhus 和 Kirby，2026-11-28，#proj-mobile）。

## 贴纸 {#stickers}

贴纸是一块品牌色：头像、选中项、位置图块、主按钮、徽标。

- 给每块品牌色加上 `line-strong` 墨色边：贴纸和纸面之间的对比度只有 1.4:1 到 2.8:1，没有边的话，贴纸撑不住自己的形状。边有多宽取决于贴纸的尺寸和它有没有文字（[描边宽度](./shape.md#stroke-widths)）；小的带文字贴纸用更细的边，同样撑得住形状。
- 贴纸上用墨色文字（`sticker-ink`），两种模式下都不用白色。
- 深色模式下不要反转贴纸。贴纸颜色在两种模式下的值相同；深色模式改为加上模切边（见[深色模式](./dark-mode.md)）。
- 不要给控件加阴影。硬朗的贴纸阴影只用于品牌插画；见[层级](./elevation.md)。

```tokens
sticker
```

## 对比度 {#contrast}

- `foreground`、`foreground-muted` 和 `foreground-hint` 在每种表面、每种浅色底和每种弹出层上，两种模式下，以及在它们之上的悬停行上，对比度都至少是 4.5:1。没有需要记的例外。
- `foreground-hint` 在浅色模式下比 60% 墨色稍深，在深色模式下稍浅。60% 墨色是产品采用这些 token 之前用的值，在某些色调和弹出层上达不到 4.5:1。第三级文字承载着人需要读的时间、ID 和计数，所以它和正文享有同样的保证。
- 错误文字和无效输入框的边框用 `danger-strong`，这是一种深红色，在纸面上的对比度是 6.1:1。产品之前用的较亮的红色在白色上只有 4.2:1 和 2.8:1，低于文字需要的 4.5:1。删除按钮保留 `danger`，因为它上面的文字是墨色。
- 用状态色写的文字用那个色系的 `-strong` token，从不用贴纸色：`success-strong`、`warning-strong`、`danger-strong`、`info-strong`、`attention-strong`。每一个在画布、侧栏、卡片和弹出层上的对比度都至少是 4.5:1，两种模式、每种主题都是如此。贴纸色是给上面放墨色文字的填充用的，作为白色上的文字，`success` 只有 1.64:1，`warning` 2.03:1，`danger` 2.76:1。和文字配在一起的图标用同一种颜色。上面放墨色的填充保留贴纸色，图表里不带边的标记用 `warning-graphic`（[图表里的警告](#warnings-in-charts)）。
- 贴纸上的墨色对比度至少是 6.8:1。
- `line-seam` 在白色上是 3.0:1，在黄色上是 2.8:1。

## 色板 {#palette}

角色 token 指向一个小色板。只有在没有合适角色的地方才直接用色板，比如没有照片的人用薰衣草紫。色板 token 的形式是 `palette-<color>-<step>`，对应的简写工具类是 `bg-palette-<color>`。

```tokens
palette
```

## 相关内容 {#related}

- [深色模式](./dark-mode.md)：深色模式下什么会变、什么不变。
- [主题](./themes.md)：用户可以选的主题，以及每套主题能改什么。
- [状态](./states.md)：悬停、选中、未读和错误的颜色。
- [品牌](./brand.md)：每种页面可以用多少品牌色。
- [Button](../../packages/ui/src/components/button/button.md)：什么操作用什么颜色的按钮。
