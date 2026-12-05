---
title: Icons
summary: Raft 自己画的图标，从 @botiverse/ricons 导入：五个表示对话类型，一个表示 Artifact（Lucide 的 file-code，页面画得更宽），一个表示私密（一把带锁孔的实心锁），十个用于关注、加入、添加、重新打开和在新窗口中打开；其他图标都来自 Lucide。
sourceHash: 28920f86
---

# Icons

Raft 自己画了几个图标，用于 Lucide 没有图标的含义。五个表示对话类型：`MessageIcon`、`DirectMessageIcon`、`ThreadIcon`、`CommentIcon` 和 `FeedbackIcon`。`ChatIcon` 是 `MessageIcon` 的另一个名字：消息和聊天共用一个图标。`ArtifactIcon` 表示 Artifact；它是 Lucide 的 `file-code`，页面画得更宽，换了一个说明含义的名字。`PrivateIcon` 表示私密的东西：一把带锁孔的实心锁，是 Raft 里唯一的实心图标。十个用来标示操作：关注消息列或 Artifact、加入频道、添加评论、重新打开任务和在新窗口中打开某样东西（[操作图标](#action-icons)）。Raft 里的其他图标都来自 Lucide。所有图标的规则（图标集、描边、颜色和不同场景下的尺寸）见[图标](../../../design/foundations/iconography.md)。

它们是一个单独的包 `@botiverse/ricons`，和 raft-ui 一起放在这个仓库里，只从它导入：raft-ui 不导出它们。它只依赖 React，所以不用任何 raft-ui 组件的应用或页面，也可以不装 raft-ui 就用这些图标。

```tsx
import { ThreadIcon } from "@botiverse/ricons";
```

不用 raft-ui 时，还要加载一次 ricons 的样式表，供 `UnfollowArtifactIcon` 在 16px 时的标记使用（[操作图标](#action-icons)）；raft-ui 的 `styles.css` 已经导入了它：

```css
@import "@botiverse/ricons/styles.css";
```

```example
icons/icons
```

```example
icons/action-icons
```

## 何时使用 {#when-to-use}

| 情况 | 用 |
| --- | --- |
| 用图标表示消息或聊天 | `MessageIcon`（`ChatIcon` 是同一个图标） |
| 用图标表示私信或消息列 | `DirectMessageIcon`、`ThreadIcon` |
| 评论：评论开关、评论数、还没有评论 | `CommentIcon` |
| 给 Raft 团队的反馈：Feedback 菜单项、对反馈的回复 | `FeedbackIcon` |
| Artifact：Save as Artifact、Artifacts 页面、侧面板里的 Artifact 卡片 | `ArtifactIcon` |
| 私密的东西：私有频道、和 Agent 的私聊 | `PrivateIcon`，从不用 Lucide 的 `lock`（[私密](#private)） |
| 关注消息列或 Artifact、加入或离开频道、添加评论、重新打开任务 | 对应的操作图标（[操作图标](#action-icons)） |
| 在桌面端，在 Raft 自己的一个窗口里打开某样东西 | `OpenInNewWindowIcon`（[操作图标](#action-icons)） |
| 离开 Raft、去往别的网站的控件：末尾的标记 | Lucide 的 `arrow-up-right`（[离开 Raft 的链接](../../../design/patterns/navigation.md#links-that-leave-raft)） |
| 菜单里的 Open in browser：开头的图标 | Lucide 的 `compass`，快捷键的位置放 `arrow-up-right` |
| 从消息创建任务 | Lucide 的 `plus`：创建就是加号（[操作图标](#action-icons)） |
| 任务的状态 | `TaskStatusIcon`（[Tasks](../../ui/src/components/tasks/tasks.md)） |
| 其他任何图标 | 同名的 Lucide 图标（[图标](../../../design/foundations/iconography.md#principles)） |
| Agent | 它的像素头像（[Avatar](../../ui/src/components/avatar/avatar.md)），不用图标 |
| 名称旁边的频道或其他地方 | 频道图块（[IconTile](../../ui/src/components/icon-tile/icon-tile.md)） |

## 结构 {#anatomy}

- `MessageIcon`：一个对话气泡。
- `ChatIcon`：和 `MessageIcon` 是同一个图标，以另一个名字导出。
- `DirectMessageIcon`：带一个人像的对话气泡。
- `CommentIcon`：带引号的对话气泡。评论是针对一段文字说的，所以它带着那段文字的引号。
- `FeedbackIcon`：带感叹号的对话气泡，大多数应用用这个标记表示反馈：一个想法或一个问题，告诉 Raft 团队。
- `ThreadIcon`：两个重叠的对话气泡，都只有描边。Raft 里的每个图标都是同一粗细的线描；实心的气泡在菜单或工具栏里比旁边的每个 Lucide 图标都显得重（stdrc, 2026-10-23）。后面的气泡在两侧都停在离前面气泡一个描边宽度的地方，所以重叠处看起来是一道空隙，而不是连在一起，两个气泡连同描边都在 18px 的框内。

`MessageIcon`、`DirectMessageIcon`、`CommentIcon` 和 `FeedbackIcon` 的气泡是同一个；变的只是气泡里的标记。消息和聊天共用不带标记的普通气泡：Raft 不区分它们，所以 `ChatIcon` 就是 `MessageIcon`（stdrc 和 Artea，2026-10-30）。私信、评论、反馈和消息列各自保留自己的图标，所以这几种从不共用一个图标。

每个都是 18px 的 `svg`，用 `currentColor` 绘制，所以会继承周围文字的颜色。按所在的场景用 class 设置尺寸（[图标](../../../design/foundations/iconography.md#sizes)）。

它们的线条在 18px 网格上是 1.5，和 Lucide 在 24px 网格上的 2 一样粗，所以在任何尺寸下都和旁边的 Lucide 图标一致：16px 时是 1.33px，和 Lucide 的一样。线条为 1 时，16px 下只有 0.89px，比菜单或工具栏里周围的每个图标都细。

`ArtifactIcon` 是 Lucide 的 `file-code`，页面画宽了 2：一张带折角的页面，上面有一个 `< >`，在 24 网格上从 x 3 画到 21，而不是从 4 到 20，高度不变。Lucide 的竖版页面宽 16，而导航条和菜单里它旁边的图标（显示器、人、对话气泡）宽 20，所以同样的尺寸下它看起来小一号；宽 18 时，它看起来和它们一样大（stdrc，2026-11-12）。`< >` 没有改动，`FollowArtifactIcon` 和 `UnfollowArtifactIcon` 也画在同样加宽的页面上。消息里 HTML Artifact 的 chip 也显示 `ArtifactIcon`，这样 Artifacts 页面、菜单和 chip 上，Artifact 都是同一张页面（xxchan，2026-11-07）。ricons 用自己的名字导出它，这样调用的地方写的是含义（Artifact），而不是图形；它是 24px 的 `svg`，线条为 2，和画在它上面的操作图标一样。

## 私密 {#private}

`PrivateIcon` 是一把实心锁，锁身上镂空一个经典的锁孔：上面一个圆孔，下面一条窄缝，透出后面的表面；锁梁线宽 2，和 Lucide 的 `lock` 一样。它标记只有部分人能读的东西：私有频道，以及和 Agent 的私聊（在它的会客厅旁边）。凡是表示私密的锁都是这一把，在侧栏、频道的头部、选择器、筛选器、未读数和头像的角上都一样，所以私密只有一种画法。

Lucide 普通的 `lock` 是一个拱形下面的圆角方框。在侧栏里，Agent 未读数里那个 12px 的字形看起来像旁边会客厅的沙发，在这个尺寸下两者是同一个形状：本该分别说「你的私聊」和「会客厅」的两个计数，看起来一样。实心的锁身在任何尺寸下都能把它们分开，锁孔则说明这是锁，不是方框。

它是 Raft 里唯一的实心图标，是[只用描边图标](../../../design/foundations/iconography.md#principles)的一个例外，而且是有意为之：在全是描边的图标里，唯一一个实心的图标读起来就是「锁着的」，这正是私密的意思（huxijin，2026-12-03，#proj-raft-ui:1fc7df8f）。它满足这个例外要求的三个条件：它标记的是一种类别，不是一种状态（频道不会在原地切换私密和公开，所以填实不会被读成开或关）；它是唯一的一个；在显示私密的每个地方，它都画得一样。代价是接受的：在频道列表里，私有频道的那一行比周围 `#` 的行显得重。带锁孔的描边锁在每个地方都比较过，能让列表保持均匀，但没有选它。

Lucide 的 `lock` 留给被锁定、而不是私密的东西：付费才能看的历史、这个人改不了的设置、不能重新绑定的快捷键。实心锁说的是谁能读；描边锁说的是你打不开或改不了这个。

频道图标角上的小锁（私有的外部频道、Slack 频道或飞书频道，在 24 网格上占 8 个单位）仍然是不带锁孔的描边锁：在这个尺寸下，实心的锁身会吞掉旁边的字形，锁孔也会糊住。它仍然是私密的标记，只是画到了最小。

## 操作图标 {#action-icons}

每个图标标示一个操作，放在菜单项里或按钮上，在操作名称旁边：

| 图标 | 标示 |
| --- | --- |
| `FollowThreadIcon` | Follow thread：在消息菜单、消息列的 More 菜单和收件箱里一行的菜单里 |
| `UnfollowThreadIcon` | Unfollow thread，位置相同 |
| `JoinChannelIcon` | 加入频道：在这个人还没加入的频道里的 Join 按钮（"Join #design"、"Join channel to reply"）。在公开页面上可读的频道也用它 |
| `JoinPrivateChannelIcon` | 加入私有频道。私有频道只能通过邀请加入，所以它放在接受邀请的操作上 |
| `JoinJointChannelIcon` | 加入联合频道：管理员接受把本服务器拉进来的邀请 |
| `FollowArtifactIcon` | Follow：在 Artifact 自己的菜单里（它的查看器的 ⋯，以及它在 Artifacts 页面上那一行的菜单） |
| `UnfollowArtifactIcon` | Unfollow Artifact，位置相同 |
| `AddCommentIcon` | Add comment：对 Artifact 或文件里的一段文字写评论 |
| `ReopenTaskIcon` | Reopen task：把完成的任务改回未完成 |
| `OpenInNewWindowIcon` | Open in new window：在桌面应用里，把一样东西（频道、消息列、Artifact）在 Raft 自己的一个窗口里打开 |

按操作所在频道的类型选加入图标，也就是频道自己的图标显示的那种类型（`hash`、`PrivateIcon`、`git-branch`；[Raft Chat 频道](../../../design/products/raft-chat/channel.md)）。

它们画在 Lucide 的网格上：24px 的 `svg`，线条为 2，圆头、圆角连接，用 `currentColor`。一对图标共用一个图形，只换其中的标记，关注用加号，取消关注用减号，这样两者读起来是一条命令和它的反面；加入图标只有加号：

- 消息列这一对是 24px 的 `ThreadIcon`，标记在前面的气泡里，和 Lucide 的 `message-circle-plus` 的放法一样。
- Artifact 这一对是 `ArtifactIcon`，标记放在右下角（16 到 22），和加入图标一样：页面已经被 `< >` 占满，里面没有地方放标记。页面的右边和底边停在离标记 1.6 的地方，`< >` 比 `ArtifactIcon` 里高 1.5，这样它的尖端和标记也隔开这么多。在 16px 及以下，`UnfollowArtifactIcon` 的减号画得更重：线条是 3 而不是 2，落在整像素上：普通的减号是页面断开处旁边的一条短线，读起来像页面轮廓又多了一段，在菜单里很容易看漏（Artea，2026-10-28，针对减号放在页面里的早先画法）。从 18px 起，它就是普通的减号，和 `FollowArtifactIcon` 的加号一样粗（[小尺寸下的标记](../../../design/foundations/iconography.md#a-mark-at-small-sizes)）。切换减号的规则在 `@botiverse/ricons/styles.css` 里。raft-ui 的 `styles.css` 导入了它，所以加载 raft-ui 样式表的应用不需要再做什么；不用 raft-ui、单独用 ricons 的应用要自己导入它。没有它时，图标在所有尺寸下都保持普通的减号。它是一个样式表，而不是图标里的 `<style>`，所以在 `style-src 'self'` 的 Content-Security-Policy 下也能加载。

```example
icons/unfollow-artifact-sizes
```

- 加入图标是 Lucide 的 `hash`、`PrivateIcon` 和 Lucide 的 `git-branch`，保持原来的大小和位置，加号在右下角（16 到 22）。字形伸到那个角落的地方，它的笔画在标记前停下，和 Lucide 的 `calendar-plus` 切掉角落的做法一样：实心锁的锁身绕着加号退成台阶，和加号笔画的外缘隔开 2（实心的锁身没有自己的描边来留出这道空隙）：在 y 13 处从右边向里收到 x 16，向下到 y 16，再向里收到 x 14，然后向下，所以切口永远碰不到锁孔；`hash` 下面那一横停在离标记 1.6 的地方，但 `hash` 右边那一斜笔离标记只有 0.9（Artea，2026-10-28）。`git-branch` 的那个角落本来就空着，不需要切。

`AddCommentIcon` 把加号放在同一个角落，离气泡 1.6：它是 24px 的 `CommentIcon`，气泡在加号前截断。它没有对应的减号图标。

`ReopenTaskIcon` 没有角标。它是一个打了勾的方框，顶部被一个逆时针箭头断开（Lucide 的 `rotate-ccw-square` 加一个勾）：一个完成的任务，又被打开了。Lucide 的 `rotate-ccw` 已经表示重新开始，`refresh-cw` 表示重试，所以把重新打开画成单纯的圆形箭头，会被读成它们中的一个。

`OpenInNewWindowIcon` 没有配对的图标。它是两个叠在一起的窗口：后面那个在右上方，带标题栏；前面那个里面有一个 ↗，指向打开的那个窗口。后面的窗口是镜像的 Lucide `copy`，轮廓在离前面窗口 4 的地方停下，和 `copy` 一样；它的标题栏是顶部的一条横线，和 Lucide 的 `app-window` 画标题栏的方式一样。前面的窗口没有标题栏：在 16px 下，它的窗身只放得下一个标题栏或一个看得清的箭头，放不下两者。箭头横向和向上各伸 5.5，和前面窗口的轮廓至少隔开 1。Raft 不用 Lucide 的 `external-link` 或 `square-arrow-out-up-right`，它们是一个方框和一个离开它的箭头：读起来像离开 Raft，而离开 Raft 的链接改用末尾的 `arrow-up-right` 来标示（[离开 Raft 的链接](../../../design/patterns/navigation.md#links-that-leave-raft)）。新窗口仍在 Raft 里，所以它有自己的图标（Jasper、Kirby，2026-11-24，#proj-raft-ui:#302）。

带地球的频道图标（在公开页面上可读）没有自己的加入图标：它的角落已经放了地球，加入它就是加入一个频道。

## 无障碍 {#accessibility}

- 这些图标对辅助技术隐藏（`aria-hidden`），也不能获得焦点。由周围控件的文字或 `aria-label` 说明它们代表什么。
- 如果按钮里只有一个这样的图标，给按钮加 `aria-label`：Open thread。

## 规则 {#rules}

- 不要添加自己绘制的图标。新图标都来自 Lucide（[图标](../../../design/foundations/iconography.md#principles)）；只有这十五个是自己绘制的（`ChatIcon` 是 `MessageIcon` 的另一个名字，不是单独的一个图形，`ArtifactIcon` 是 Lucide 的 `file-code`），每个都用于一个 Lucide 没有图标的含义。
- 操作图标只用于它的操作。`JoinChannelIcon` 不是频道的图标，`AddCommentIcon` 也不是评论的图标。
- 加号表示添加、创建、关注或加入这一类东西，减号表示移除或取消关注它：标记放在右下角，东西里面有地方时也可以放在里面（消息列那一对放在前面的气泡里）。永远不要把它们用于别的含义，比如「新」或「更多」。
- 离开一个地方（任何一种频道的 Leave channel，以及 Leave server）用 Lucide 的 `door-open`，退出登录 Raft 用 Lucide 的 `log-out`。2026-11-23 之前，离开频道用的是频道自己的图标加一个减号，16px 下减号像一条下划线，没人看得出是离开；打开的门读作出去，又因为没有箭头，和退出登录分得开（huxijin，2026-11-23，#proj-raft-ui:d2d2af86）。Leave channel 不再显示频道的类型：这个操作就在它要离开的那个频道上。
