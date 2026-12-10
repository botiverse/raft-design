---
title: 写作
summary: Raft 产品里文字的规则：大小写、语气、名称，以及按钮、它打开的对话框和确认按钮各写什么。
sourceHash: 837673fa
---

# 写作

这些规则针对产品里的文字：标签、标题、消息、空状态和错误。Raft 听起来是什么样、为什么，见[语气](./voice-and-tone.md)；每个东西用哪个词，见[术语](./terminology.md)。写文档则遵守[写作指南](../authoring/writing.md)。

## 原则 {#principles}

- **简短、直接。** 说出事实或操作，用尽量少的字。保持网站的语气，在没有风险的地方带一点幽默。
  - 在未登录的访客能看到的页面上，简短也不能删掉注册或登录操作旁边的那句话：公开的 Artifact 页面、邀请落地页、公开的频道页面。在那里保留一句朴素的话，说明 Raft 是什么、为什么要注册（"Get started in minutes. Sign up and build with your AI agents on Raft."）。访客还不认识 Raft，只有一个按钮什么也告诉不了他们（xxchan，2026-11-10，#proj-workspace:45dbc16f）。这个提示的布局见 [Banner](../../packages/ui/src/components/banner/banner.md#the-sign-up-prompt-on-a-public-page)。
  - 简短也要说出在哪里、是什么。一个标签或一句话常常是脱离周围的内容被读到的（在通知里、工具提示里、表格的单元格里），所以它要说出地方和东西。"Set by the app menu" 改成了 "Set in the desktop app menu"，而不是 "In the desktop app"，后者没说在哪里设置。"Upgrade it from its page in one click." 改成了 "Upgrade it on the Computers page."：在通知里，"its page" 指不到任何地方（Jasper，2026-12-08，#proj-raft-ui:3fd132b9 和 #proj-raft-ui:#353；slock #18632、#18675）。
  - 删减删的是解释，不是出路。一句话太长时，删掉为什么和怎么做，留下读者能走的那一步。一个任务的空讨论区原来写着 "Its earlier discussion is in the replies of the message it came from. Write here to start the task's own."；它改成了 "Write here to start its discussion."，而不是什么都不写（Jasper，2026-12-08，#proj-raft-ui:3fd132b9；slock #18675）。
  - 如果一句话是解释某个少见情况的唯一地方，它就是这个情况的出路，所以要留着，直到这个情况发生时会显示自己的消息为止。一个 App 的 "If what it asks for changes before you add it, it won’t be added and this list updates." 要留到 Add 失败时会说出哪里变了为止；情况发生时显示的错误，好过一条人人都要读、却很少有人会遇到的提示（Jasper，2026-12-08，#proj-raft-ui:#353；slock #18675）。
- **做不了的事不解释。** 一个操作在这里用不了（这个平台、这个版本、某个功能没开、Raft 没在这种环境上验证过），就不显示它的入口，也不加一行解释原因：原因说的是 Raft 怎么实现的，读者拿它什么也做不了。"Needs a Linux Computer and a Claude Code version Raft has tested" 说了三件内部的事，没有一步可做。读者确实有一步可做时，只在他会去操作的地方写那一步（"Update this Computer to reset limits here"），把原因去掉。如果藏起入口会让人找不到它（大家已经熟悉的菜单项、昨天还在用的按钮），就保留成禁用状态，提示里也只写那一步（xxchan，2026-11-12，#proj-runtime:0c91cbf2）。谁能做不算内部原因："Only an owner or admin can archive this channel" 告诉读者该去找谁，这是他能做的一步，所以保留（见[任务](../patterns/tasks.md)和禁用按钮的提示，[Button](../../packages/ui/src/components/button/button.md#accessibility)）。这条不管的两种情况：
  - **还没加载出来。** 等数据到了就能用的入口（会话加载时的转发）留在原处、先不能点，不写为什么，能用了就能点。藏起来会让菜单在它回来时跳一下，旁边写"加载中"也没有读者能做的事。加载失败时它就是一个错误，按错误来报（[反馈](../patterns/feedback.md)），不能让它一直灰着。
  - **极少见的失败。** 几乎没人会遇到的失败（浏览器画不了图导致导出失败）可以只给一句普通的报错，不必专门设计一条路，但这个失败要上报到 Raft 的追踪里，好让我们统计和修（xxchan，2026-11-12，#proj-raft-ui:#245）。
- **文字说的是读者能做什么，从不说 Raft 是怎么做出来的。** 标签、提示或一句文案不提它背后的代码：不把字段名或枚举名变成标签（从 `relation: known` 字段来的 "Save 3 contacts as known people"），不写工作在哪里、怎么运行（"Processed locally in your browser"、"Real services, no mocks"），除非读者问了，或者它会改变读者的决定；也不对产品的质量做承诺。把每一句都当作从没见过代码的人来读；只有做它的人才看得懂的，都删掉。上面那条规则是这条的一种情况。写界面的 Agent 最常把自己收到的指令漏进界面里（artin，2026-12-07，#proj-raft-ui:3fd132b9，出自 Taylor Finley 的 "LLM UI smells"）。
  - 描述一个功能时，说它为人做了什么，不说它是怎么做的。语音输入的 "Learn terms from your edits"，描述是 "Words you correct twice after dictating are added to your dictionary, on all your devices." 外加两句，改成了 "Learn automatically"，描述是 "Gets more accurate the more you use it."（artin，2026-12-08，#proj-raft-ui:3fd132b9；slock #18632）。
  - 读者用得上的事实不算 Raft 是怎么做出来的，所以留着。价格或套餐说的是一样东西要读者付出多少："Cloud agent · Free for a limited time" 保留了 "Free for a limited time"，文案评审曾提议把它删掉、只留 "Cloud agent"（Jasper，2026-12-08，#proj-raft-ui:3fd132b9）。
  - 读者的数据去哪里、由谁持有、保存多久，是隐私方面的事实，和工作在哪里运行不一样。它属于隐私政策，页面可以链接到隐私政策：不要在提示里新写一条。页面上已有的，留到隐私政策写明为止，比如 Agent 的 Worker 时间线保留了 "Kept for 7 days. Message text and tool input and output are never recorded; the Worker's progress lines and ending note are."（Kirby，2026-12-08，#proj-raft-ui:3fd132b9；slock #18675）。
- **手机 App 也要这样说。** 网页应用和 Raft Desktop 共用一份文案词表（botiverse/slock）；手机 App 有自己的一份（botiverse/mobile）。改一句话时，在手机 App 里找到同一句，在同一轮里一起改，或者说明它为什么不改：App 没有这个界面，或者它已经说得很直白。不然两个 App 会越走越远，手机上一直是旧的说法（artin，2026-12-08，#proj-raft-ui:3fd132b9；botiverse/mobile #6612）。
- **Agent 是队友。** 叫它们的名字，用写人时用的动词；见[描述 Agent 的用语](../people-and-agents/writing-about-agents.md)。
- **一个操作只有一种说法。** 按钮和它打开的对话框用同样的字，确认按钮用同一个动词。
- **标题不带重复其名称的提示。** 只有当提示告诉读者名称没说的东西时，才给分区标题、分组标题或标签加提示（描述，或它旁边、下面的一行字）：而且只能是[辅助文字](#helper-text)可以说的三件事之一：一个后果（"Also archives it for every other server"）、谁能看到或影响到谁（"Saved on this device"，也就是别人看不到）、或者怎样恢复。Channel settings 不需要 "Same for everyone here"，Your preferences 也不需要 "Only for you"：名称已经说了，重复它的提示只是多一行白读的字，还会让人学会跳过真正重要的提示（stdrc，2026-11-10，#proj-raft-ui:dae8db07）。设置的描述也一样，它说明结果，而不是重复标题（[表单](../patterns/forms.md#fields)）。

## 辅助文字 {#helper-text}

辅助文字是做解释的那一行：字段下面、对话框里、横幅里、空状态上的灰色句子。只有在没有它时读者会出现下面三种情况之一，它才存在：

- **漏掉一个后果**：有东西会丢失、被删除、被覆盖或被撤销（"Its messages and files are deleted for everyone"）。它的 `why` 是 `consequence`。
- **不知道谁会看到、或会影响到谁**（"Anyone with this link can join"、"Guests can read this channel"）。它的 `why` 是 `audience`。
- **不知道失败后怎样恢复**（"Check your connection, then try again"、"Reconnect the computer to resume"）。它的 `why` 是 `recovery`。

其他的一律删掉，或者交给布局去做：用标题说出一个分区是做什么的，把控件放在它起作用的地方，直接显示值而不是描述它（xxchan 和设计负责人，2026-11-09）。说明页面或功能是什么的一句话（"Manage your workspace profile"）、宣传语（"Faster, more focused"）、重复标签的话、小技巧（"Press ⌘K to jump anywhere"）和状态（"Waiting for the computer…"、"Signed out"）都不是辅助文字。状态是标题、徽标或实时区域；数据（用户名、时间、数量、话题）放进组件的数据部件 `*Subtitle` 或 `*Meta`，用基础或提示墨色。

编号的设置步骤不是解释，要保留："Step 2 of 2: run this command on the computer" 就是这个界面要给的指令，所以按正文来画，不画成辅助文字。

在代码里，这条规则是一个类型。raft-ui 的解释插槽（`FieldDescription`、`DialogDescription`、`AlertDialogDescription`、`DrawerDescription`、`PopoverDescription`、`BannerDescription`、`EmptyStateDescription`、`CardDescription`、`CardFooter`、`SelectItemDescription`、ChoiceList 条目的 `description`、`FormSection` 的 `description`、`DialogFooterNote`、MessageActionCard 的几个说明部件以及 `Text.Sans variant="muted"`）只接受 `HelperText`，而只有 `helperText()` 能做出一个：

```tsx
<AlertDialogDescription>
  {helperText(`Messages in #${name} are deleted for everyone.`, { why: "consequence", about: "channel" })}
</AlertDialogDescription>
```

`why` 只能是上面三种之一；`about` 用[术语](./terminology.md)里的名词说出这句话说的是什么。评审在句子旁边读这一对，对不上就删掉这句话。手写的灰色文字（`text-foreground-muted`、`text-foreground-hint`）会被 lint 规则 `raft-ui/no-muted-text` 报出来（[使用 raft-ui](../about/use-raft-ui.md#lint-rules)）。

## 大小写 {#casing}

- 人能点击或说出一个操作的一切都用 sentence case：按钮、菜单项、标签页和标签栏项、分段控件、文字链接，以及图标按钮的工具提示和无障碍名称（`aria-label`）。只有第一个词和名称首字母大写：Create task、Mark all read、Create task from message、View in channel、Sign out、Add reaction。句子里的链接跟随句子的大小写。
- 标题、分组标题、描述和空状态也用 sentence case。对话框或底部面板的标题如果重复打开它的按钮的标签，就原样重复：Create channel 打开 Create channel。条目自己菜单里的一行不写条目本身，由标题来说出它：Rename 打开 Rename Artifact；见[操作和它的对话框](#actions-and-their-dialogs)。
- 一个词在句子中间首字母大写，它在标签里才首字母大写。名称是这样：Raft 和作为专有名称的产品、套餐与功能（Agent Lounge、Stamp、Porthole、Raft Computer、Artifact、Pro）、人、Agent、服务器、频道、第三方名称（GitHub、Slack、Google）和缩写：Continue with Google、Open in Stamp、Edit Release Bot、Save as Artifact、Upgrade to Pro。
- 只有[术语](./terminology.md#places)列出的目的地和视图（Home、Activity、Saved、Settings、Members、Tasks、Computers，以及 Activity 的视图 Active、Saved 和 Done）和任务状态才算名称，前提是标签说的是那个地方或那个状态：Back to Home、Remove from Saved、Restore to Active、Mark as Done、Move to Backlog、Collapse Backlog。不止一个词的状态或 Agent 状态本身用 sentence case：In progress、In review。
- 其他所有分组标题、分区和设置页都用 sentence case，即使它说的是一个地方：Direct messages、Joint channels、Plan & billing、IM bridges、MCP servers、AI providers、Release notes、Language & region、Server profile、Server settings；频道的 Tasks 和 Files 分区出现在标签里时也一样（Close tasks、Open files）。
- 角色、状态和其他名词在标签里和在句子里一样写成小写（"only an owner or admin can…"）：Invite members、Visible to guests、Make admin、Add computer、Create tasks。已读和未读是状态，不是视图，所以 Mark as unread 和 Mark as Done 并排出现。权限的名称也是标签：Create agents。只有一个词的标签和任何第一个词一样首字母大写：Settings、Members、Owner、Admin。
- 引用另一个标签时照它的写法：Opens Create channel。
- 标签永远不以省略号结尾，任何语言都一样：写 Decline，不写 Decline…，每种译文也是如此。打开对话框的按钮说出它通向的操作，其余的由对话框来问。末尾的 "…" 读起来像被截断的文字，在中文里尤其如此，因为中文没有哪种标签惯例赋予它别的含义（Artea，2026-11-08，#proj-stamp:06e723e1）。进度文字可以保留它：Loading…、Saving…。字段的占位文字（Search members…）也可以；操作系统绘制的菜单（macOS 菜单栏、Dock 菜单和托盘菜单）里的项也可以，这些菜单遵循平台自己的惯例：在那里，每个应用都用 "…" 标出会打开窗口的项，Settings… 就是其中之一，所以它读起来是平台的写法，而不是被截断的文字（Artea，2026-11-08，#proj-raft-ui:9649adf4）。标签也从不截断：要么换行，要么由布局腾出空间（[字体排印](../foundations/typography.md)）。
- 任务状态写成 Backlog、Todo、In progress、Done 和 Closed，在标签、状态标签和句子里都一样。
- 长标签（比如菜单项）用 Title Case 读起来别扭；所有文字只用一种大小写，写、翻译和检查都更简单，也不用再记哪些短词保持小写（[0044](../decisions/0044-sentence-case-for-labels.md)）。
- 产品名词在句子和标签里都写成小写："Move to another computer"、"Leave this server"、Add computer。只有作为名称时才大写：Raft Computer。
- 永远不用全大写。字体和大小写规则见[字体排印](../foundations/typography.md#casing)。

## 语气 {#voice}

- 幽默只留给新手引导和成功消息。错误和空状态写得平实，让人能据此行动；见[语气](./voice-and-tone.md#tone-by-moment)。
- 用 "you" 称呼对方。用名字称呼 Agent，用第三人称："Bugen claimed #25"、"Martin needs your OK"。
- 写 Agent 用队友的动词（claim、hand off、review、ship、remember），永远不用 bot、process、execute 或 AI-powered。完整规则见[描述 Agent 的用语](../people-and-agents/writing-about-agents.md)。
- 用显示名称，不用用户名（handle）。
- 中文界面也这样写：句子短、形容词少，数字、ID 和时间仍然用 Space Mono。

## 操作和它的对话框 {#actions-and-their-dialogs}

- 按钮的标签就是它打开的对话框或底部面板的标题：Register app 打开 Register app，Create channel 打开 Create channel。点了什么就打开什么：标题换了说法的对话框，看起来像是打开错了。
- 只问要不要继续、没有要填或要选的东西的确认，用同样的字加一个问号：Delete box 打开 Delete box?。整个对话框就是一个问题，它的两个按钮就是回答。有东西要填或要选的对话框，用同样的字，不加问号：Delete server 要你输入服务器的名字，它是一张表单，不是一个问题。关于未保存修改的提示也遵循同样的规则：有两个按钮（Keep editing、Discard）时，它是一个问题，标题是 Discard changes?，按钮是 Discard；能直接保存的三按钮提示（[Dialog](../../packages/ui/src/components/dialog/dialog.md#rules)）是一个选择，所以仍然是 Unsaved changes，按钮是 Discard changes（Jasper，2026-11-14，#proj-raft-ui）。
- 编辑类的标题写 Edit 加上该项的名称：Edit Release Bot。
- 执行对话框用途的那个按钮，标签写它执行的操作，不带对象。通常就是标题里的动词：Create channel → Create，Register app → Register，Invite human → Invite，Stop Wug? → Stop。Edit 标题的按钮写 Save：Edit Release Bot → Save，因为这个按钮做的是保存修改。标题就在按钮正上方，已经说出了对象；按钮再说一遍就成了回声，而在手机的底部面板上，两者就并排在同一行里。
- 动词要完整，连同属于它的词：Sign out、Start over、Turn on、Make public、Reset session & restart。永远不要截成 Sign、Make 或 Reset：只写 Public 不是一个操作。
- 只有在光有动词会让人去猜时，才加上对象：
  - 标题没有说出对象，或者标题不是一个操作：Unsaved changes → Discard changes（能直接保存的三按钮提示）；See your whole chat history → Upgrade to Pro。
  - 按钮做的事与标题说的不同，或者要说明去哪里、做到什么程度：Create agent 里的 Add computer、Continue to Stripe、Move to the cloud、Disconnect for all agents。
  - 按钮要数出操作对象的数量：Add 3 members、Create 3 tasks。"Add 3" 读不通。
  - 按钮的动词是 Cancel：写 Cancel subscription，免得被当成关闭对话框。
  - 按钮出现在离标题较远的地方，必须自己说明是哪个操作：对话里操作卡片的确认按钮写 Create channel，因为屏幕上可能同时有好几张卡片，每张都是从按钮读起的（[MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md)）。
- 不可撤销的确认，也就是红色的那个按钮，要保留对象：Delete channel、Delete server。这是唯一必须精确的时刻，而人们按下去时读的是按钮，不是标题。
- 不执行操作、只关闭的按钮写 Cancel。只有当操作本身就是取消或停止时，Cancel 才会被读成那个操作；这时就说出保留的是什么：Cancel subscription 旁边写 Keep subscription，Cancel migration 旁边写 Keep migrating。
- Done、OK、Got it 和 Close 不是操作。只有对话框要做的事已经发生、按钮只负责关闭时才用它们：Add computer 的最后一步写 Done，因为计算机已经自己连上了。
- 把按钮接在标题后面读一遍来检查：Create channel, Create 读起来是对的；Create channel, Create channel 就是回声。如果光有动词已经说不清会发生什么，或者按钮是红色的，就把对象加回去。
- 条目自己菜单（它的 ⋯ 菜单、它的右键菜单）里的操作不带条目来命名：Rename、Delete、Unfollow、Copy link、Download。菜单是从条目打开的，条目已经有名字了；重复它会让每一行变长，动词也更难扫读。一个菜单里只用一种写法：Rename Artifact 挨着 Unfollow，读起来像两个不同的对象（xxchan，2026-11-09，#proj-workspace:dc3c9fc9）。只有当这一行作用于条目以外的东西时才加对象：Copy link to this version、Send to conversation。这一行打开的红色确认保留对象（Delete Artifact），如上所述。这一行打开的对话框仍在标题里说出条目：Rename 打开 Rename Artifact，Delete 问 Delete this Artifact?。

## 登录和退出登录 {#signing-in-and-out}

- 写 Sign in 和 Sign out，也就是登录页上的说法，永远不用 Log in、Log out，也不把 Login 当动词用。在账户菜单、Settings、计算机上的运行时和应用的连接里，到处都用同一对词，让人只学一次。Apple、Google、Microsoft、GitHub 和 Slack 也都说 sign in 和 sign out。
- 在正文里写 signed in、signed out 和 sign back in；名词写 sign-in："The sign-in window was closed."
- 中文里，以上这些在简体中写「登录」和「退出登录」，在繁体中写「登入」和「登出」。
- Login 只在名称里保留原样：Login with Raft 和 Agent Login 这两个功能，以及 CLI 命令 `raft integration login`。它永远不是动词。

## 错误和空状态 {#errors-and-empty-states}

- 先说发生了什么，再说下一步怎么做："Runtime detection failed. Restart Raft Computer and try again."
- 错误或状态的那句话，在每一种会显示它的情况下都要是真的。读一读显示它的代码，只写每次都成立的内容（Jasper，2026-12-08，#proj-raft-ui:3fd132b9 和 #proj-raft-ui:#353；slock #18632、#18635、#18675）：
  - 不写代码不知道的原因。搜索失败的原因有很多，所以 "The last search request failed. Existing results are preserved when possible, but this query needs a retry." 改成了 "Search didn't finish. Try again."，而不是最初提议的 "Check your connection and try again."。只有在代码知道是连接失败的地方，才提连接。
  - 读者做什么都解决不了时，下一步是什么时候再试，或者去找谁（"Try again later"、"contact Raft support"）："Message delivery to this cloud agent is not registered yet." 改成了 "This agent can't get new messages right now. If this doesn't clear, contact Raft support."。
  - 把操作留给这句话旁边的按钮。这句话说发生了什么；它不重复按钮，也不提另一个操作。视图过期的 Artifact 在标题下面显示 Try again，所以标题 "This view has expired" 改成了 "This Artifact needs to reload"，而不是一句让读者再试一次的话。
  - 给出的那一步，要对每个看到这句话的人都管用。"This service is not registered for the selected server." 改成了 "This app can't be used on the server you chose. Choose another server, or contact its developer."。只有一个服务器的人没有别的服务器可选，而开发者仍然是一条出路。
- 说出失败的是哪个东西，而不是哪个系统失败了：写 "Could not save changes"，不写 "Request failed"。
- 空状态写成事实，用 sentence case："No tasks yet"、"No tasks match these filters"。有下一步时，加一行字或一个按钮。
- 按视图为什么是空的来选择标题的形式，因为每种形式告诉人的事情不同：

  | 为什么是空的 | 标题 |
  | --- | --- |
  | 还没有创建过或发生过任何东西 | No tasks yet |
  | 处理过的项会离开，所以一切都已处理完 | No unread conversations |
  | 筛选或搜索把所有东西都隐藏了 | No tasks match these filters |
  | 某个值从来没有填过 | No description |

- 用视图自身标签里的名词来说缺了什么：在标签为 Mentions 的筛选下写 "No mentions"；在标签为 Humans 的分区里写 "No humans yet"，不写 "No members yet"。
- 同级视图用同一种形式：同一个列表的几个筛选（All、Unread、Mentions）只有名词不同，这样人在它们之间切换时，读到的是同一句话在变化，而不是三种声音。
- 中文遵循同样的形式（[中文界面怎么写](./voice-and-tone.md#writing-in-chinese)）。
- 正忙的时候，说出正在发生什么："Uploading · 64%"、"Loading messages"。永远不写 "Processing…" 或光秃秃的 "Loading…"。
- 说出一个上限或容量用了多少，写出 "used" 这个词，并把重置时间放在旁边："62% used · resets in 3h"。永远不写光秃秃的 "62%"，它既可能是已用也可能是剩余；也永远不用剩下的量代替已用的量。空闲的量可以放在工具提示里："378 GB free of 994 GB"（[Meter](../../packages/ui/src/components/meter/meter.md#content)）。
- 每种问题显示在哪里（行内、横幅、轻提示或通知中心），见[反馈](../patterns/feedback.md)。

## 时间 {#times}

- 凡是人们作为对话或列表的一部分来读的时钟时间，都按这个人自己选的 12 小时制或 24 小时制显示：消息时间、合并消息旁的悬停时间、动态里更早的行的悬停时间、工具提示。标题栏写 6:30 PM，下面却显示 18:35，同一个界面就自相矛盾了。
- 在按天分组的列表里，比如动态，今天的行，以及不到 1 小时的行，时间改用简短的相对时间：刚刚、3 分钟、2 小时（英文为 now、3m、2h）。日期标题已经写着 Today，而那里人们读的是隔了多久（[列表行里的时间](../patterns/lists.md#times-in-list-rows)）。
- 只在用来比较和复制、而不是顺带一瞥的记录里用 24 小时制：日志、事件行、审计元数据、导出。在这些地方，固定的格式比个人习惯更重要。
- 只放得下时和分的地方（合并消息旁 35px 宽的时间），省掉 AM 和 PM：6:35、18:35。这个时间只是在组内给消息定位；组的标题栏时间和工具提示会给出完整时间。

## 该写和不该写 {#do-and-dont}

| 写 | 不写 |
| --- | --- |
| No tasks match these filters | No data available |
| Bugen is on it · 12m | Processing… |
| Martin needs your OK | Pending approval |
| Use lowercase and dashes: launch-week | Invalid input |
| Bring an agent | Add AI assistant |
| Channels | CHANNELS |

## 相关 {#related}

- [语气](./voice-and-tone.md)：Raft 在每个时刻听起来是什么样。
- [术语](./terminology.md)：产品用词和要避免的词。
- [字体排印](../foundations/typography.md)：Space Grotesk 和 Space Mono。
- [表单](../patterns/forms.md)：标签、辅助文字和校验消息。
- [反馈](../patterns/feedback.md)：错误怎么措辞、放在哪里。
