---
title: Badge
summary: 小标签：最主要的是粉色的未读数和黄色的 @ 标记，另外还有浅色底标签和细线标签。
sourceHash: 64527fe4
---

# Badge

Badge 是一个小标签。它的主要用途是未读数：一张粉色贴纸，表示有东西在等这个人。有人提及这个人时，换成黄色的 @ 标记，因为它更具体。Badge 的其他外观用来做浅色底标签和细线标签，状态标签和标签片都由它们搭成（[Status](../status/status.md)）。

```example
badge/compositions/stickers
```

## 何时使用 {#when-to-use}

| 情况 | 用 |
| --- | --- |
| 列表行或侧栏行上的未读消息；消息列的新回复；新动态 | 未读数：`variant="accent"`（`attention` 色）。侧栏里用 `SidebarItemCount`（[Sidebar](../sidebar/sidebar.md)） |
| 有人提及了这个人 | @ 标记：`variant="you"`（`you` 色，在每个主题里都是黄色）加 `at-sign` 图标。侧栏里用 `SidebarItemIndicator` |
| 已设为免打扰的地方有未读内容 | 用 Space Mono 写的灰色数字（`text-mono-meta`、`foreground-hint`），不用徽标 |
| 导航条图标、标签栏图标或铃铛上有东西在等 | 提醒圆点：一个粉色像素（[Status](../status/status.md)），永远不用数字 |
| 任务进行到哪一步，或 Agent 处于什么状态 | 状态标签：`TaskStatusBadge`（[Tasks](../tasks/tasks.md)），或带像素的浅色底 Badge（[Status](../status/status.md#agent-state-chips)） |
| 表明这是一个 Agent；它在哪里运行 | `agent` 标签和运行时标签片（[Status](../status/status.md#agent-tag)） |
| 该选的选项：选项名称后面的 "Recommended" | 默认颜色的 `appearance="outline"`，放在名称后面。通常只标一个选项；只有几个选项同样该选、其余的都不该选时，才标几个（Raft 的运行时选择器标的是 Claude Code 和 Codex：cindyz，2026-11-19，#triage:a45fb98f）。推荐的行不加填充，因为有填充的行读作已选中（[ChoiceList](../choice-list/choice-list.md#content)） |

## 结构 {#anatomy}

- `Badge`：标签本身。里面放一个数字、一个词，或一个图标加一个词。
- `Badge.Experimental`：带实验性外观的预设，让每个实验性界面显示同一个标签。它的文字是 Experimental；界面需要翻译的应用把翻译后的词作为 children 传入（`<Badge.Experimental>{t("experimental")}</Badge.Experimental>`）。

## 变体 {#variants}

| 外观 | 用于 |
| --- | --- |
| `appearance="solid"` | 贴纸：在等这个人的计数或标记，1px 墨色边、墨色文字。未读数和 @ 标记 |
| `appearance="soft"` | 没有边框的浅色底标签：Agent 状态的状态标签、运行时标签片 |
| `appearance="outline"` | 用 Space Mono 的细线标签：`agent` 标签、任务行里跟在标题后面的回复数 |

`variant` 选择颜色角色。按颜色的含义来选，不按外观来选（[颜色的含义](../../../../../design/foundations/color.md#meanings-of-color)）：在计数上，`accent` 是表示「待办」的粉色，`you` 是表示「你」的黄色。

- `variant="you"` 是 @ 标记的填充色，即 `you` 信号：它在每个主题里都保持黄色，无聊灰也一样（[主题](../../../../../design/foundations/themes.md#signals)）。它只有实心一种；浅色底或细线的 Badge 没有 `you` 的样子。
- `variant="primary"` 是 `brand` 色，跟随主题：无聊灰会把它变成灰色。不要把它用在发给这个人的东西上，也不要用在状态上（用 `busy`）。
- `variant="busy"` 是工作中的 Agent 的黄色，它是状态，所以在每套主题里都保持黄色（[Status](../status/status.md#agent-state-chips)）：浅色外观是 Working 标签片的底色 `presence-busy-soft`；实心外观是 `presence-busy` 贴纸。描边 Badge 没有 `busy` 的样子。

## 状态 {#states}

- 渲染成按钮的 Badge（`render={<button />}`）在悬停和按下时显示中档（彩色徽标上是 `sticker-medium`），禁用时用统一的禁用样式（[状态](../../../../../design/foundations/states.md)）。
- 渲染成按钮的 Badge 在触屏上保留 44px 的点击区域：一个透明的 `::after` 锚定在徽标上，这样标签的裁剪不会切掉它，它高 44px、宽至少 44px（[无障碍](../../../../../design/foundations/accessibility.md)）。
- 选中的行不显示计数，也不显示 @ 标记（[状态](../../../../../design/foundations/states.md#usage)）。

## 内容 {#content}

- 只写数字，用 Space Mono。超过 99 写 99+。
  - 一个例外：Artifact 有什么新东西，用文字写在 `variant="accent"` 的徽标里，Artifacts 首页和消息下的 Artifact 卡片都这样画：新版本是「有更新」（"Updated"），首页上还有「提到你」（"Mentions you"），新评论并进评论数（评论图标，后面是「5 · 2 新」，"5 · 2 new"），在评论数的位置上是一个徽标，而不是灰色数字旁边再加一个粉色标记（同一批评论的两个标记，读起来像两件不同的待办；xxchan，方案 B，2026-11-04；slock #12873）。旁边有文字时，数字写全，写 120 而不是 99+。所以一个 Artifact 可以显示不止一个徽标，每种新动态一个，首页的行一直如此；卡片上两个，「有更新」和评论，是 artin 在 2026-11-28 的对比页上同意的（#proj-mobile:#440）。卡片上两者都在那唯一的一行元信息里，「有更新」跟在时间后面，收进这一行的行距里（`-my-0.5`），行高不变，从不换行：放在标题旁边的标记会单独占一行，让有新动态的卡片比没有的高（artin，2026-11-28）。
- @ 标记里不要写数字：它只表示有人提及了这个人。

## 无障碍 {#accessibility}

Badge 渲染一个 `<span>`，不包装任何 Base UI 原语。

- 旁边没有文字的计数或 @ 标记，加上 `role="img"` 和说明含义的 `aria-label`："3 unread"、"Mentions you"。
- 渲染成按钮的 Badge，如果文字没说明操作，就加一个说出操作的 `aria-label`（"Open thread replies"）。

## 规则 {#rules}

- `soft` 或 `outline` 徽标在桌面端用鼠标时高 20px、用 `radius-sticker`，和计数徽标的形状一样；在手机和触屏上是 22px、`radius-chip`，而计数徽标仍是 20px、`radius-sticker`。这些值写在桌面端的媒体查询下，所以在 `className` 里传入的 `h-*` 或 `rounded-*` 在桌面端替换不了它们：不要从外部改徽标的尺寸。
- 实心徽标是 1px 的墨色边，深色模式下外面是 1px 的模切边：它是带文字、高度不到 24px 的贴纸（[描边宽度](../../../../../design/foundations/shape.md#stroke-widths)）。1.5px 的边占去 20px 高度中的 3px，比文字还重（artin，2026-11-28）。不要为了和旁边的按钮一致把它加粗。
- 每行最多一个徽标，和时间放在同一列。Artifact 的新动态是例外：每种新动态一个徽标（[内容](#content)）。
- 一行同时有未读消息和提及时，只显示 @ 标记。
- 免打扰的地方用灰色数字，永远不用粉色贴纸：这个人已经选择不让它来叫自己。
- 导航条图标、标签栏图标和铃铛上只放提醒圆点，永远不放数字。
- 只通过 `variant` 给 Badge 上色，只有一个例外：应用在消息里的卡片上、以及它的链接打开的悬停卡片上的状态，可以用应用的颜色，通过 `AppLinkCardBadge` 的 `fill`（[AppLinkCard](../app-link-card/app-link-card.md#the-apps-color)）。它只改变填充色：形状、尺寸、圆角、字体和内边距都仍是 Badge 的；文字变成黑色或白色，哪个在这个填充色上更易读就用哪个；填充色和卡片太接近时，加一圈细线。手动上色的 Badge，或 Raft 自己画的 Badge，读起来会像 Raft 的状态；应用的颜色只留在应用的外框里，用在应用自己的话上。
