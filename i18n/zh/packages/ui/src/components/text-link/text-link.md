---
title: TextLink
summary: 悬停时显示下划线的文字，是屏幕上最安静的控件，用于一个操作或通往某处；按钮强调层级的最底一级。
sourceHash: 7dbdb313
---

# TextLink

TextLink 是能做某件事或通往某处的文字，鼠标指针移上去之前没有下划线。它是强调层级的最底一级，在无边框按钮之下（[Button](../button/button.md#which-color)）：连无边框按钮都显得太重的地方用它，例如登录页上的 Forgot password、服务器列表下的 Sign out，或分区标题旁的 See all。

```example
text-link/compositions/preview
```

## 何时使用 {#when-to-use}

| 情况 | 用 |
| --- | --- |
| 屏幕上最安静的控件，单独出现或在句子里 | TextLink |
| 对话框、底部面板、菜单、弹出层或卡片里的 Cancel 或次要操作 | [Button](../button/button.md) `variant="ghost"` |
| 页面上的 Cancel 或次要操作 | [Button](../button/button.md) `variant="default"` |
| 渲染出来的消息或文档内容里的链接 | Markdown 链接，用链接蓝（[Markdown](../markdown/markdown.md)） |

## 变体 {#variants}

变体取决于链接所在的位置，而不是操作有多重要。

| 变体 | 用于 |
| --- | --- |
| `variant="muted"`（默认） | 单独出现的链接：Forgot password、Sign out、See all。`foreground-muted`，500 字重；悬停时变成墨色并加下划线。 |
| `variant="strong"` | 句子里的链接："Don't have an account? Create one"、横幅里的 "Manage machines"。墨色，600 字重；悬停时加墨色下划线。 |

**为什么由位置决定。**单独出现时，TextLink 是屏幕上最安静的控件，所以用次要色：它不能和屏幕上的文字或按钮抢注意力。在句子里，同样的灰色会比周围的字更浅，看起来像禁用，所以在那里它用正文的墨色，靠字重突出。两种变体都不用粉色，静止和悬停时都不用：粉色属于唯一的主按钮。

**为什么下划线在悬停时出现。**下划线是 raft-ui 里所有可点击文字的悬停信号，人们学一次就够了（[可点击的文字](../../../../../design/foundations/states.md#clickable-text)）。静止时，上面说的字重、颜色和链接所在的位置已经说明它可以点；如果每个安静的控件都带下划线，在一个要连续读上几个小时的屏幕上，每个控件下面都会多一条线。

## 状态 {#states}

- **悬停：**文字加上与自身同色的下划线，1.5px 粗，在基线下方 3px；次要色的链接还会变成墨色。
- **禁用：**文字变成 `foreground-disabled`，悬停时没有任何变化，所以它不再像可以按的东西。

```example
text-link/compositions/disabled
```

- **焦点：**统一的焦点环（[状态](../../../../../design/foundations/states.md)），圆角 2px。

## 行为 {#behavior}

- TextLink 没有自己的尺寸：它沿用周围文字的字号和行高，所以在句子里它落在基线上，也不会把行撑高。单独出现时，给它的容器设置字号。
- 它没有方框、内边距或最小高度。不要把它放在手机上手指唯一要点的位置；那里要用 [Button](../button/button.md)。在触屏上它也没有悬停下划线，所以单独放着时看起来就是普通文字。对话框底部开头的链接在手机的底部面板里就是这样的位置：在那里它会自动变成通栏的描边 Button（[Dialog](../dialog/dialog.md#the-sheet)）。
- **在触屏上，按钮形式的点击区域达到 44px。** 渲染为 `<button>` 的 TextLink（默认）带一个透明的 `::after`，以文字为中心，高和宽都至少 44px，手指落在文字稍外一点也能按到（[点击区域](../../../../../design/foundations/spacing.md#hit-targets)）。它不占空间：链接仍是文字的大小，行高不变。用鼠标时没有它，因为指针点在哪里就是哪里，更大的区域会盖住旁边的控件。句中形式（`nativeButton={false}`）和链接（`render={<a … />}`）没有它：在连续的文字里，44px 的区域会盖住上下两行，所以它们跟随文字的行。比 44px 窄的标签会向两侧各超出差值的一半；与同一行下一个控件重叠的地方，由行中靠后的控件接收点按。祖先元素带 `overflow-hidden`（或链接自己带 `truncate`）时，这个区域会被裁回文字大小。

## 在句子里 {#in-a-sentence}

按钮在一行里是一个整体的盒子，不能断开：在行尾放不下时，整个链接会移到下一行，前面那行就变短，或者行尾只剩一个孤零零的 "Or"。写的时候判断不了链接会不会折行：换一种语言、换一部更窄的手机，原来放得下的一行也会折。所以写法和变体一样，按链接所在的位置定（[变体](#variants)）：

- **在句子里**：前面有字，也就是 `variant="strong"` 的位置，包括在句尾的（"Don't have an account? Create one"）：一律用 `nativeButton={false}`。它渲染成行内文字（span），和周围的字一起折行，折到的每一行都有自己的焦点环和圆角，悬停时的下划线画到每一行。
- **单独一行**（Sign out、See all）：用默认的按钮。

```example
text-link/compositions/in-a-sentence
```

通往某处的链接是真正的链接 `render={<a href="…" />}`，本来就是行内文字，在句子里照常折行。

## 内容 {#content}

- 以动词开头，或者写出地点的名称：Forgot password、Sign out、See all。
- 用 sentence case，和所有按钮标签一样（[写作](../../../../../design/content/writing.md#casing)）。

## 离开 Raft {#leaving-raft}

去别的网站的 TextLink 以 `TextLinkExternalIcon` 结尾：Lucide 的 `ArrowUpRight`，大小是文字的 0.857em（14px 文字时是 12px，和引用标签里的图标一样），和文字隔 2px，颜色和文字一样，在每种字号下都对齐字母大写高度的中线（[文字前面的记号](../../../../../design/foundations/alignment.md#a-mark-that-leads-text)）。它放在一个 inline-flex 的盒子里，所以悬停时的下划线只画在文字下面，不会延伸到箭头下面。给读屏传 `label`，比如"（在新标签页打开）"；这是产品文案，所以 raft-ui 不写。所有离开 Raft 的控件的规则见[导航](../../../../../design/patterns/navigation.md#links-that-leave-raft)。

```example
text-link/compositions/leaving-raft
```

## 下载 {#downloads}

下载文件的 TextLink 以 `TextLinkDownloadIcon` 结尾：Lucide 的 `Download`，放在和 ↗ 一样的盒子里（大小是文字的 0.857em，和文字隔 2px，对齐大写高度的中线，下划线只画到文字为止）。下载不会离开页面，所以链接留在同一个标签页里，也不加 ↗（[导航](../../../../../design/patterns/navigation.md#links-that-leave-raft)）。渲染成带 `download` 的真正链接，并给读屏传 `label`，比如「（下载文件）」；和 ↗ 的一样，它是产品文案。

```example
text-link/compositions/downloads
```

## 无障碍 {#accessibility}

TextLink 渲染一个原生的 `button type="button"`；在句子里，则渲染一个带按钮角色的 span（[在句子里](#in-a-sentence)）。通往某处时，渲染成真正的链接，这样它能在新标签页中打开，也会被读成链接：`render={<a href="…" />}`。

- 句子里的形式是一个充当按钮的 span：`role="button"`，在 Tab 顺序里，用 Enter 或空格按下。禁用时它带上 `aria-disabled`，离开 Tab 顺序并显示禁用样式，和按钮一样。
- `disabled` 是按钮形式上的原生属性：按钮会离开 Tab 顺序，并显示禁用样式。链接没有 `disabled`。某个去处不可用时，不要渲染链接；读者能做些什么时，在文字里说出那一步（[写作](../../../../../design/content/writing.md#principles)）。

## 规则 {#rules}

- 不要用 TextLink 往拥挤的一行里多塞一个操作。它是屏幕上最安静的控件，不是更小的按钮。
- 不要给它上色，静止时也不要加下划线。强调来自字重和墨色，这样粉色只属于唯一的主按钮，下划线也始终是悬停信号。
