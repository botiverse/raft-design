---
title: MessageActionCard
summary: Agent 附在消息上的卡片，操作已经填好，等人确认；确认之后，它记录是谁、在什么时候做的。
sourceHash: e6e4ffa7
---

# MessageActionCard

操作卡片是 Agent 请求做它不能独自做的事情的方式：创建频道、添加成员、合并、发布、花钱。Agent 填好操作，把卡片附在自己的消息上；由人来确认。之后，卡片留在对话里，记录是谁、在什么时候做的。等着某人处理的请求也会列在动态里（[交接与审批](../../../../../design/people-and-agents/handoffs-and-approvals.md#approvals-the-agent-prepares-a-person-confirms)）。

```example
message-action-card/compositions/action-card-interactive
```

## 何时使用 {#when-to-use}

| 情况 | 用 |
| --- | --- |
| Agent 想做一件必须由人授权的事 | MessageActionCard |
| Agent 报告它已经完成 | 它的消息，附上证明的链接（[MessageItem](../message-item/message-item.md)） |
| Agent 认领或交接了工作 | 事件行（[SystemMessage](../system-message/system-message.md)） |
| Raft 告诉一个人，有件事已经替他做了，而他还可以撤回，比如他的助理以他的身份发出的一条消息 | 单独放在时间线上的 MessageActionCard，外面没有消息（[由助理发送](../../../../../design/people-and-agents/identity-and-presence.md#sent-by-an-assistant)） |
| 人必须马上做决定，而且不在对话里 | [Dialog](../dialog/dialog.md) |

## 结构 {#anatomy}

- `MessageActionCard`：卡片，放在 Agent 消息的正文里：一张条目卡片，最宽 400px，在手机上和消息一样宽（[消息里的卡片](../../../../../design/patterns/cards-in-messages.md#two-widths)）。必需。
- `MessageActionCardHeader`：顶部一行。必需。
  - `MessageActionCardHeaderIcon`：操作的类型，放在中性图块里，类似 `sm` 尺寸的 [IconTile](../icon-tile/icon-tile.md)。
  - `MessageActionCardHeaderTitle`：将要做什么。下面的 `MessageActionCardHeaderDescription` 说明发生了什么，或者这个人为什么不能操作。它只接受一个 `HelperText`（`helperText(content, { why, about })`，渲染时带 `data-why` 和 `data-about`）：谁做了操作是 `audience`，"Nothing was changed" 是 `consequence`，"Join this channel to act" 是 `recovery`（[写作 › 辅助文字](../../../../../design/content/writing.md#helper-text)）。
  - `MessageActionCardHeaderMeta`：卡片记录的时间，Space Mono，提示层级的颜色。放在描述末尾、在描述的 `HelperText` 内容里时，它结束那一行（"Approved by Martin · 10:51"）；单独直接放在标题里时，它是标题下面单独的一行。卡片折叠时它仍然看得见。
  - `MessageActionCardStatus`：卡片处在什么状态，用一个像素加一个词表示：它在等什么（Waiting、Members changing），或者它以什么结果结束（Done）。它在等谁不写在头部，而写在操作行里（[等别人处理](#waiting-on-someone)）。
  - `MessageActionCardCollapseTrigger`：把卡片折叠到只剩头部，再展开。
  - Close：头部的最后一个控件，出现在这个人可以操作、还没了结、而且没有现成办法以 Denied 或 Declined 结束的卡片上（现成的办法是卡片上的按钮，或卡片按钮打开的面板里的按钮）：一个 `size="icon-sm"`、用 `x` 图标的幽灵 [Button](../button/button.md)，由产品组合，不是单独的部件。它让卡片不照做就结束，所以它是对卡片的一次操作，而不是把卡片藏起来的办法；关闭等待 Undo 期间，"Closed · Undo" 显示在它的位置上。还没了结的卡片有它，而在组合示例里，只有已了结的卡片有折叠按钮，所以两者不会同时出现在头部（[不照做就结束卡片](../../../../../design/patterns/cards-in-messages.md#ending-a-card-without-doing-it)）。
- `MessageActionCardContent`：头部下面的所有内容；它会折叠。
  - `MessageActionCardNotice`：Raft 给出的一条固定说明，关于后果或权限。最多一条。
  - `MessageActionCardProperties`、`MessageActionCardProperty`、`MessageActionCardPropertyLabel`、`MessageActionCardPropertyValue`：这个人要核对的值，以描述列表的形式呈现（[DescriptionList](../description-list/description-list.md)）：标签在值的左边；只有某个值在标签旁边放不下时，标签才放到值的上面，不管宽度是多少，和 DescriptionList 一样（[只有值放不下时，标签才放到上面](../description-list/description-list.md#labels-go-above-only-when-a-value-doesnt-fit)）。
  - `MessageActionCardHintLabel`、`MessageActionCardHint`：Agent 自己的说明，例如它的理由或它填了什么。`MessageActionCardHint` 只接受一个 `HelperText`（`helperText(content, { why, about })`，渲染时带 `data-why` 和 `data-about`）。
  - `MessageActionCardScopeList`、`MessageActionCardScopeListLabel`、`MessageActionCardScopeListViewport`、`MessageActionCardScope`、`MessageActionCardScopeName`、`MessageActionCardScopeDescription`：应用申请的权限。`MessageActionCardScopeDescription` 只接受一个 `HelperText`（`helperText(content, { why, about })`，渲染时带 `data-why` 和 `data-about`）：这项权限让应用看到或做什么，是 `audience`。
  - `MessageActionCardActions`：按钮，前面是 `MessageActionCardActionsNote`（一个 `HelperText`（`helperText(content, { why, about })`，渲染时带 `data-why` 和 `data-about`）），单独占一行，在按钮上面：在 400px 的卡片里，说明放在两个按钮旁边只有约 150px，还会把确认按钮挤到下一行。对不能操作的人，这一行只有说明，写明卡片在等谁（[等别人处理](#waiting-on-someone)）。
  - `MessageActionCardCompletion`：记录是谁、在什么时候做的。

```example
message-action-card/compositions/channel-agent-actions
```

```example
message-action-card/compositions/integration-actions
```

### 等别人处理 {#waiting-on-someone}

不能操作这张卡片的人看不到按钮，所以由操作行说明谁能操作：`MessageActionCardActions` 里只放一个 `MessageActionCardActionsNote`，"Waiting on Martin to answer"（`helperText(..., { why: "audience", about: "request" })`），头部的状态只是一个中性的词 Waiting（`MessageActionCardStatus variant="muted"`）。名字是这个人完整的显示名，用 `MessageReferenceText variant="secondary"`，点开是这个人，和其他地方的名字一样；角色（Waiting on an admin to answer）是普通文字。每张卡片都写 "to answer"，确认和提问都一样：在读者看来，每张都在等那个人的回复，统一用一个动词，各类卡片就不会各找各的说法。说明从内容的起始边开始，名字很长时折行；这一行不为按钮留位置。卡片等着的那个人看到按钮，没有状态。

它在等谁不写在状态里：在 390px 的卡片里，状态占它需要的宽度，以前长名字写在那里时，标题只剩约 92px 宽。在操作行里（对这位读者来说本来是空的），名字有整张卡片的宽度，标题也保住自己的宽度（#proj-raft-ui:#338，2026-11-30）。

```example
message-action-card/compositions/waiting-on-someone
```

## 状态 {#states}

| 状态 | 卡片 |
| --- | --- |
| 等你处理 | 展开，带它的按钮，没有状态 |
| 等别人处理 | 展开，没有按钮。中性的状态写 Waiting；操作行说明在等谁：Waiting on Martin to answer，这样标题保住自己的宽度（[等别人处理](#waiting-on-someone)） |
| 成员变动中 | 展开；按钮留着，处于禁用状态，直到频道的成员稳定下来 |
| 需再次确认 | 展开，警告色；会看到它的人有了变化，说明写明变了什么，一个按钮写着 Confirm |
| 完成 | 折叠到只剩头部，青柠色；描述说明是谁、在什么时候做的 |
| 已拒绝（Denied、Declined） | 折叠，中性；描述说明是谁、在什么时候决定的，Declined 还说明什么都没有改变 |
| 已过期、已撤回 | 折叠，中性；描述说明是什么时候，以及是谁撤回的 |
| 已关闭 | 折叠，中性；描述说明是谁、在什么时候关闭的：Closed by Martin · 10:42 |
| 失败 | 按它的类型展开或折叠，橙色；写明什么失败了，以及下一步 |
| 不可用 | 折叠，警告色；它依赖的东西现在不可用 |

每种状态的文字、色调和记录行见[消息里的卡片](../../../../../design/patterns/cards-in-messages.md#a-card-that-asks-for-something)。没有 View only（仅查看）这种状态：这个人不能操作的卡片保持展开，并在操作行里说明在等谁。

- 操作失败时，显示一条轻提示，卡片保持原样，让人可以再试一次（[Toast](../toast/toast.md)）。

```example
message-action-card/compositions/resolution-states
```

## 行为 {#behavior}

- 卡片默认展开。已了结的卡片用 `defaultOpen={false}` 折叠；在等别人处理的卡片保持展开；折叠按钮可以再把它展开。
- 很长的权限列表在自己的区域里滚动，最高 136px，卡片不会随之变长。这个上限会从一行文字中间切过，让切口读起来是“下面还有”：说明只占一行时，切过第三项权限的名称；占两行时，切过第二项的最后一行。上限如果落在两项之间，或只切掉一行字最下面的几个像素，看起来就像列表到此为止。

## 内容 {#content}

- 卡片标题写动词加宾语，用句首大写：Create channel #launch-week、Merge #26 into main。
- 提到人和 Agent 时用显示名，不带 @：Approve Linear for Lumen、Created by Ada → Release Bot。@ 用户名是给提及用的，会通知对方；卡片提到某人并不通知任何人，而显示名才是对方在别处看到的名字（#proj-apps:#41，2026-11-06）。
- 确认按钮重复标题里的动词和宾语，用 sentence case：Create channel。和对话框的按钮不同，它保留宾语，因为它不在对话框标题旁边，必须自己说清楚批准的是哪个操作（[写作](../../../../../design/content/writing.md#actions-and-their-dialogs)）。
- 只列出这个人需要核对的属性。
- Agent 自己填了值时，在说明里写出来："Bugen filled these in from the thread. You can change them before it's created."
- 记录结果时写上人和时间：Approved by Martin · 10:51。时间放进 `MessageActionCardHeaderMeta`，不要作为描述的文字：它是数据，和消息的时间一样是一条注记（[颜色层级](../../../../../design/foundations/typography.md#color-tiers)），描述是给文字用的。

## 无障碍 {#accessibility}

`MessageActionCard` 包装 Base UI 的 Collapsible：折叠按钮和可折叠的内容都遵循它。

- 给 `MessageActionCardCollapseTrigger` 加 `aria-label`（"Show or hide details"）；它只显示一个图标。
- 给 `MessageActionCardScopeListViewport` 加一个说明列表名称的 `aria-label`（"Permissions"）。只有内容溢出时它才是一个 Tab 停靠点，这样键盘用户可以滚动它。
- 头部图标对辅助技术隐藏；含义由标题承载。
- 给头部的 Close 加 `aria-label`（"Close"）；它只显示一个图标。关闭等待 Undo 期间，焦点移到 Undo 上，按下 Undo 后回到 ×；撤销时间结束时，焦点移到已了结卡片的折叠按钮上，卡片没有折叠按钮时移到卡片上（[回答之后的撤销](../../../../../design/patterns/cards-in-messages.md#undo-after-an-answer)）。"Closed" 会被读出一次。

## 规则 {#rules}

- 确认按钮用小号的墨色边框按钮（默认 `size="md"` 的 `Button`），不用粉色：屏幕上唯一的粉色按钮是消息输入框的发送按钮。
- 在它旁边放一个幽灵按钮 Edit first，打开这个操作的普通对话框，并填好 Agent 给的值。不要在卡片上编辑字段：卡片只是摘要。
- 以确认它的那个人的身份执行操作。
- 处理之后卡片留在对话里，作为这个操作的记录。
- 对没有操作权限的人不显示按钮。改为在操作行里说明卡片在等谁，头部的状态只写 Waiting。
- 说明保持中性色，永远不用警告色。
- 不要在操作行里放 Close 按钮：卡片不照做就结束，靠的是头部的 ×（[不照做就结束卡片](../../../../../design/patterns/cards-in-messages.md#ending-a-card-without-doing-it)）。
