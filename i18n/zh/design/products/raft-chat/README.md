---
title: Raft Chat
summary: Raft Chat 自己的结构：它的各个目的地、提醒圆点、铃铛和动态、动态的滑动操作、服务器标签、桌面端布局和侧栏、列表页和它们的工具栏、桌面应用、正在工作的 Agent 显示在哪里、它的浮层、下拉刷新、地点列表，以及它和通用模式不一致的地方。
sourceHash: d3327a80
---

# Raft Chat

Raft Chat 是 Raft 的第一个产品：频道、私信、Agent 和任务都在同一个对话里。这几页只描述它自己的结构：有哪些目的地，每个屏幕显示什么，东西放在哪里。可复用的规则及其理由在[模式](../../patterns/)里；颜色、字体和间距在[基础](../../foundations/)里；每个部件在各自的组件文档里。这里的页面需要用到其中某条规则时，链接过去，不再重复。这些页面描述的是 Raft Chat 网页应用实际上线的样子。

| 页面 | 内容 |
| --- | --- |
| [主页](./home.md) | 手机上的主页 |
| [频道](./channel.md) | 一个频道：它的标题栏和详情，它的 Tasks 和 Files 分区，它的消息输入框，在频道里建任务，消息列 |
| [Artifact 页面](./artifact.md) | 手机上的一个 Artifact：五个控件组成的头部、详情、Linked from、⋯ 和对话栏 |
| [快速打开 Artifact](./artifact-preload.md) | 预加载卡片在屏幕上的 Artifact：卡片什么时候算被看到，预加载做什么、从不做什么，以及打开时怎么用上它，网页和 App 里都是 |
| [卡片和列表里的 Artifact](./artifact-in-lists.md) | 每张卡片和每个列表显示 Artifact 的哪些信息、为什么：七类信息，每类在哪里都画成一样 |
| [任务](./tasks.md) | 任务这个目的地（Mine 和 All，它的筛选、排序和选择），以及频道的 Tasks 分区 |
| [成员](./members.md) | 成员这个目的地：它的标签页，人显示为图块，Agent 显示为列表 |
| [计算机](./computers.md) | 计算机这个目的地：搜索和筛选、分组、按剩余用量排序、离线的计算机折叠在最后 |
| [Agent 资料](./agent-profile.md) | 一个 Agent 的个人资料和它的页面 |
| [设置](./settings.md) | 设置这个目的地和它的各个页面 |
| [新手引导](./onboarding.md) | 第一次运行：新手引导 v3 的分栏页面、第一个频道和导览，以及在 v3 上线之前使用的设置对话框 |
| [获取应用](./getting-the-app.md) | 公开的下载页面，以及 Settings → About 里与应用有关的部分：先是访客自己的设备，其他每个平台各占一行 |

## 结构 {#structure}

### 目的地 {#destinations}

| 位置 | 目的地 |
| --- | --- |
| 手机标签栏 | 主页（`house`）、动态（`activity`，和桌面端导航条一样）、这个人手机清单上的第一个地方（默认是任务，`square-check-big`）、搜索（`search`），以及当前服务器（它的头像和名称），在贴边的标签栏上（[MobileNav](../../../packages/ui/src/components/mobile-nav/mobile-nav.md#search-and-the-server-tab)）。主页、动态、搜索和服务器标签是固定的；第三个标签跟着这个人的手机清单走，和桌面端导航条分开排序（[一个人的地方](#the-persons-places)）。这个位置上的地方作为标签的一级页面打开，App 也一样：标签显示 App 注册的图标，选中时再点一次打开 App 的操作（[导航](../../patterns/navigation.md#going-back)）。搜索是一个标签，也是搜索全部内容的唯一入口：它的页面没有返回，标签栏保持搜索选中，切换标签后它的查询、筛选、结果和滚动位置都保留（[导航](../../patterns/navigation.md#search-on-a-phone)）。移动应用和手机网页上都一样 |
| 手机上的服务器标签 | 打开一个弹出层而不是页面：先是服务器列表和它底部的操作，最底部是这个人其余的地方、「更多」和设置（[服务器标签](#the-server-tab)）。服务器自己的每个页面打开一个推入页面，带返回。切换服务器时停在当前标签（[导航](../../patterns/navigation.md#the-server-tab-on-a-phone)） |
| 手机主页的前几行 | 收藏，然后是草稿，各带一个灰色计数，在手机上都是各自唯一的入口；见[主页](./home.md) |
| 网页顶栏（768px 起，以及桌面应用的标题栏） | 同[页面结构](../../patterns/page-structure.md#the-web-top-bar)；搜索框打开搜索 |
| 桌面端导航条（网页和桌面应用） | 这个人自己的地方，按他排的顺序：默认是聊天、动态、任务、Artifacts（服务器开启了 Artifacts 时）、成员、计算机、应用（`blocks`）。聊天和动态和其他地方一样可以移动，但不能移除；其余的地方，人可以移除、再加回来，也可以加任何有页面的已安装 App，地位平等。然后是「更多」（`ellipsis`），里面是窗口放不下的、不在栏上的，以及 Edit navigation bar。底部是帮助（`circle-help`）和设置。清单每人每个服务器一份，手机有自己的一份（[一个人的地方](#the-persons-places)）。访客没有成员、计算机和应用；他们保留 Artifacts |
| 应用桌面模式下的导航条（744dp 起） | 上面没有计算机：它在设置里（[服务器标签](#the-server-tab)） |
| 只在[设置](./settings.md)里 | Account 末尾的 Sign out |

没有网页顶栏时（较旧的桌面版本、服务器的公开页面），导航条顶部显示工作空间图块，搜索在聊天之前，铃铛在帮助上方。

### 一个人的地方 {#the-persons-places}

[一个人的地方](../../patterns/navigation.md#the-persons-places)在 Raft Chat 里的做法（xxchan、AppFather、Lagoon、Kirby，2026-11-24 和 2026-11-25，#proj-workspace:#415）：

- 桌面端和手机分开排序：每个人在每个服务器上有一份桌面端导航条（网页和桌面应用）的清单，还有一份手机的清单；编辑其中一份，另一份保持原样。
- 在桌面端，聊天和动态一开始排在最前，先聊天后动态，并且和其他地方一样可以移动：拖动、用 Move up 和 Move down，以及在 Edit navigation bar 里。想让别的地方排第一的人，就把它放到那里：把聊天和动态固定在最前，对谁都没有好处（xxchan）。它们不能移除，因为不管做什么工作，每个人都需要它们：聊天是服务器打开的地方，每个对话都从这里开始；动态收集等这个人处理的东西，在 App 还不能标记自己的项时，它是唯一固定的地方（Lagoon）。所以它们的菜单里没有 Remove from navigation bar，Edit navigation bar 里也没有 ×。把其中一个拖到「更多」上是拒绝放下的位置："Chat and Activity stay on the rail"（[拖放](../../patterns/drag-and-drop.md#refused-places)）。窗口矮到放不下所有地方时，它们和其他地方一样按顺序收进「更多」，这时动态的圆点就标在「更多」上，和任何收起的地方一样（[AppRail](../../../packages/ui/src/components/app-rail/app-rail.md#behavior)）。

这一页和[导航](../../patterns/navigation.md#the-persons-places)里关于手机的部分正在被 #proj-workspace:#415 v4 替换，所以不要根据这两页中的任何一页来做手机的清单、它的第三个标签或它的 Edit navigation bar 对话框。

### 提醒圆点 {#attention-dots}

提醒圆点遵循[导航](../../patterns/navigation.md#where-you-are)。在 Raft Chat 里，它们标在：

- 网页和桌面应用的导航条上：有未读消息时标在聊天上，有未读动态时标在动态上，有计算机需要处理时标在计算机上，反馈有新回复时标在设置上；帮助上标一次，用来宣布移动应用，直到其中的移动应用一项被打开；「更多」里的地方有圆点时标在「更多」上。App 的项没有圆点（[导航](../../patterns/navigation.md#the-persons-places)）；
- 应用桌面模式下（744dp 起）的导航条上，它没有计算机按钮：有计算机需要处理时改为标在设置上，因为这时计算机在设置里（[服务器标签](#the-server-tab)）；
- 手机标签栏上：有未读动态时标在动态上；其他服务器有未读内容时标在服务器标签的头像上，和主页的工作空间按钮一样。搜索上从不出现圆点。

目的地被选中时，它的圆点都不显示，设置和帮助也一样；圆点永远只是一个点，从不是计数（[导航](../../patterns/navigation.md#where-you-are)）。其他服务器的未读显示为服务器标签弹出层里它那一行的计数。反馈回复和需要处理的计算机不标在服务器标签上：它们各自在弹出层里自己的按钮上显示圆点，即 Settings（以及里面的 Feedback）和 Computers（在手机上，只在这里显示）。其他新内容都显示在页面里面；未读计数在动态里。

计算机的圆点表示一次你还没看到的变化，而不是一个持续的状态。在导航条和手机上都一样：

- 一台计算机进入需要处理的状态（离线、需要更新）时点亮圆点；打开计算机就算看过了。
- 看过之后，同一台计算机处于同一状态时不会再点亮。有变化才会再次点亮：计算机恢复在线后又离线，进入新的状态，或另一台计算机需要处理。
- 看过只隐藏圆点。计算机页面上那台计算机的行仍然显示它的状态，页面上离线计算机的数量也不变。

### 铃铛和动态 {#the-bell-and-activity}

- 铃铛打开通知中心：整个服务器的状态。它列出联合频道的邀请、服务商的用量上限、套餐变更、需要处理、离线或磁盘空间不足的计算机、在这台设备上安装 Raft，以及反馈的新回复。每一条都有自己的操作和 Dismiss。
- 动态列出等这个人处理的对话：有未读消息或提及的频道、私信和关注的消息列。它按 All、Unread 和 Mentions 筛选（还有 Pinned、Saved 和 Artifacts），用的是一个 Filter 按钮，已应用的筛选显示为一个筛选标签；这是「每个筛选条件一个按钮」写明的例外：筛选条件很多、而人们大多不用的页面（[列表页](../../patterns/page-structure.md#a-page-of-a-list)）。它有 Mark all read，没有搜索框，每一行有一个 Mark as Done 勾选，在触屏上则改为左滑和这一行长按菜单里的一项（[触屏上的动态](#activity-on-a-touch-screen)）。审批和任务不会作为单独的行出现在里面。
- 一行的排序、日期和预览，按最后一条算作未读那类的消息（不管读没读）或这个人自己的最后一条消息来定。不发通知的一行（Agent 认领任务、状态变更、源消息的消息列里那条 "task created" 或 "converted to a task"）什么都不移动，每一种行（任务、消息列、频道、私信）都是这样：这一行保持它的位置、它的时间（时间也决定它属于哪一天的分组）和它的预览，已读状态保持原样，标为 Done 的行也不会因此回来。没有新内容可读却跳到顶部的行，会让人不再相信这个顺序；而 "Bugen claimed the task" 这样的预览会把真正要紧的那句话挡住。状态是状态，不是动态：这一行的状态标记在行所在的位置更新。静音是例外（#triage:#244，2026-11-16）：静音的频道或私信的行保持静音时的位置、时间和预览，Done 的行保持隐藏。提及只点亮它的 @，不移动这一行；静音前没有消息的行显示最新的提及，并随新的提及移动。消息列和任务对话不能静音，所以它们的行遵循上面的规则；静音频道下的消息列画成安静的样式，但它的行仍会移动（cindyz 的规则：不发通知的东西保持安静；Warden、Tenny、Kirby、Jasper，2026-11-25，#proj-raft-ui msg=bcf8659e；每一种行，Warden 和 Kirby，2026-11-26，#proj-raft-ui msg=71732dab）。
- 任务在等读者处理时（分配给了他们、还没完成），它的状态标签写 Waiting on you，而不是状态名；状态留在标签的颜色里，并放在它的工具提示的开头，工具提示说明是谁交过来的、什么时候、为什么。标签的无障碍名称两样都说，"Waiting on you, In review"，这样由颜色承载状态时，读屏软件仍会读出状态（[无障碍](../../foundations/accessibility.md#principles)）。在触屏上没有悬停，这一行把状态交给颜色，任务本身有完整的状态行；长按出现的工具提示可以补上状态，但这条规则不依赖它。这是状态：它不移动这一行，也不算未读。不要再加第二个标签；这一行的摘录需要这点空间。（Kirby，2026-11-26，dm:@Warden:#2；无障碍名称和触屏，Jasper，2026-11-26，#proj-raft-ui msg=6702e413）
- 动态按天给行分组，最新的在前，每天的标题在它的行滚动时停在顶部：Today、Yesterday，然后是星期和日期（[按天分组的行](../../patterns/lists.md#rows-grouped-by-day)）。只有今天的行，以及不到 1 小时的行（即使在 Yesterday 下面），静止时显示时间，用简短的相对时间（刚刚、3 分钟、2 小时；英文为 now、3m、2h），放在标题那一行；更早的行只在悬停或键盘聚焦时显示钟点时间，而在手机上没有悬停，它的日期标题就是它的日期（[列表行里的时间](../../patterns/lists.md#times-in-list-rows)）。一行的标记，包括任务的状态，放在第二行的末尾。在手机上，以及在更宽的屏幕上列表窄于 380px 时（iPad mini 竖屏时的列表），最新消息最多占两行，行随之变高；头像或图块留在标题那一行（[宽屏和窄屏](../../patterns/lists.md#wide-and-narrow)；artin，2025-11-25，手机上的 Activity 行，方案 A，#proj-mobile:#372；artin，2026-12-16，#proj-raft-ui:#371）。使用鼠标时，Mark as Done 是在行里垂直居中的幽灵按钮，时间和标记向左给它让位（stdrc，2026-11-05，#proj-raft-ui:e09717fb，方案 C1）。
- 在开启了 task v2 对话的服务器上，动态不显示任务编号：任务的行显示任务的标题，状态放在第二行的末尾，消息前面只写频道（"#launch-week · Martin: …"，而不是 "#launch-week:#46 · Martin: …"）。在那里任务就是这个对话，用它的标题来称呼，而编号占掉了本来就不宽的行（stdrc，2026-11-05：「activity 里不应该再显示 task 编号了」）。在没有开启的服务器上，任务的行在标题后面保留编号徽标，用任务状态的颜色，因为在那里这个徽标也是这一行唯一表示状态的东西。
- 点按已选中的标签会做什么，动态是唯一的例外（[导航](../../patterns/navigation.md#going-back)；artin，2026-10-21）：它是人要逐条处理的列表，所以再点一次动态，或点它的标题栏，会跳到当前位置下方的下一个未读项，把它滚动到列表顶部，并把它标为被定位（[被定位](../../foundations/states.md#located)）。过了最后一个未读项，再点一次就回到顶部，循环重新开始；没有未读项时，回到顶部。它只在当前筛选里移动，不会把任何东西标为已读。

### 触屏上的动态 {#activity-on-a-touch-screen}

滑动本身、它的距离、它的按钮和带 Undo 的轻提示遵循[触屏](../../patterns/responsive.md#touch-screens)。在动态里：

- 用鼠标时，Mark as Done 和每个行操作一样，只在悬停时出现。在触屏上，不论宽度，它都是例外：要左滑这一行或通过它的长按菜单才能用到，静止时没有按钮（stdrc，2026-10-23，针对手机；artin，2026-11-30，#proj-mobile:#481；网页跟进（Kirby，#proj-raft-ui:295d143e），针对所有触屏宽度）。一个大多是待清理的行的列表，每行一个按钮，读起来就是一列按钮；而在手机上，人本来就是把一行滑走来清理列表的（Mail、Messages）；平板上的行更宽，也改变不了这一点，而且在平板上左滑和菜单同样能做到 Done。这个按钮为读屏软件和键盘保留着，视觉上隐藏。用鼠标的桌面端保留悬停才出现的按钮。
- 左滑露出这一行的按钮：先是 Done，然后关注的消息列上是 Unfollow，已加入、动态没有静音的频道上是 Mute，各自只在适用时出现；拉过 60% 就执行 Done。轻提示说明发生了什么（"Unfollowed …"、"Muted activity in #…"），带 Undo，同样的操作也在长按菜单里。
- Done 没有确切的反操作，Unfollow 也没有：取消关注一个消息列的同时会把它标为已读，重新关注也没法让它变回未读（Jasper 和 Tenny，2026-10-27）。所以两者都等着轻提示，之后才执行。如果这期间这一行有了新动态（一条算作未读那类的消息），Done 就放弃执行；Unfollow 照样执行，因为不管这个消息列接下来说什么，这个人都不再关注它了。Mute 把这一行留在列表里，标为已静音，轻提示和 Undo 都一样；已静音的行的按钮里没有 Mute。
- 右滑把这一行标为已读，已经是已读时标为未读，这一行留在原处，没有轻提示。在 Unread 或 Mentions 筛选下，刚标为已读的行仍然留着，直到人离开列表或换了筛选，和邮件客户端一样，这样往回滑时总有一行可滑。
- 下面这些行没有右滑，因为滑动没法在屏幕上改变它们的已读状态：已静音会话的行（不管里面有什么都画成已读）、直接提及的行（标为已读什么也不改变）和 Artifact 的行（可以被读，但不能再标回未读）。

### 服务器标签 {#the-server-tab}

服务器标签和工作空间图块遵循[导航](../../patterns/navigation.md#the-server-tab-on-a-phone)。在 Raft Chat 里（手机上的做法由 stdrc 于 2026-10-22 决定，D1a，任务 #152）：

- 服务器标签占了原来「更多」的位置，所以标签栏仍是 5 个标签。
- 弹出层底部的操作是 Join community（直到这个人加入了它）、Switch or create server 和 Invite human。Invite human 留在这里，不放进页面那一行：它打开的是一个对话框，而不是一个地方。
- 最底部的按钮放这个人清单上标签栏那个位置之后的其余地方，按他们的顺序，然后是「更多」（不在清单上的地方，以及 Edit navigation bar，作为推入页面），然后是[设置](./settings.md)（[导航](../../patterns/navigation.md#the-persons-places)）。默认清单下就是 Artifacts（服务器开启了 Artifacts 时）、成员、计算机、应用、「更多」和设置：和有清单之前的那一行一样，多一个「更多」。成员、计算机和设置原来在「更多」标签里，后来服务器标签占了它的位置。它们是同一个服务器里的几个地方，所以放在一起，只占一两行，不用每个占一行；放在最底部，它们离拇指和标签栏最近，也就是原来「更多」所在的地方。六个按钮排成 3 列，Artifacts、成员和计算机在上，应用、「更多」和设置在下：多于 4 个时总是排成 3 列，这样每个标签在每种语言里都完整显示（Remy 和 Kirby，2026-11-06，#proj-workspace:#203；[导航](../../patterns/navigation.md#the-server-tab-on-a-phone)）。没有 Artifacts 时，5 个也排成 3 列。
- 访客没有成员、计算机和应用，他们在一行里得到 Artifacts（导航条上也给他们显示它）和设置；没有 Artifacts 时只有设置。设置里有他们的账户和 Sign out，而在手机上，弹出层是进入设置的唯一入口。
- 在应用的桌面模式下（744dp 起；Jasper，2026-10-23，任务 #8；页面那一行由 artin 于 2026-10-29 去掉）没有服务器标签：导航条头部的工作空间图块打开这个弹出层，里面没有那一行页面（[导航](../../patterns/navigation.md#the-server-in-the-apps-desktop-mode)）。这些页面每一个都已经有一个始终留在屏幕上的入口：Artifacts（服务器开启了它时）、成员和应用在导航条上或它的「更多」里，设置在导航条底部，计算机在设置里。和网页的导航条不同，这条导航条没有计算机按钮，所以两个圆点都在导航条的设置上：反馈回复的圆点，以及需要处理的计算机的圆点，因为计算机是从那里进入的。

### 手机一级页面的顶部 {#the-tops-of-the-phones-top-level-pages}

每个都遵循[页面结构](../../patterns/page-structure.md#phone)。它们的导航行里放的是：

| 页面 | 行里 | 副标题 |
| --- | --- | --- |
| 主页 | 服务器切换器，然后末尾是工作摘要和铃铛（[主页](./home.md)） | 无 |
| 动态 | Activity；筛选在下面的筛选行里 | "3 in progress · 5 unread"，用 Space Mono |
| 任务 | Tasks；下面是工具栏，搜索框在工具栏里（[任务](./tasks.md)） | 计数 "12"，有筛选或搜索缩小列表时是 "3 / 12"，用 Space Mono |
| 搜索 | 搜索框；筛选在下面的筛选行里 | 无 |

### 桌面端布局 {#the-desktop-layout}

桌面端的一个频道，在网页顶栏下面，从左到右依次是：导航条；聊天侧栏；放频道的主区域（[频道](./channel.md)），打开时还有它的 Tasks 和 Files 分区；打开消息列或个人资料时还有一个侧边面板。各区域和它们之间的线遵循[页面结构](../../patterns/page-structure.md#desktop)。

```example
sidebar/sidebar
```

### 桌面端侧栏 {#the-desktop-sidebar}

| 目的地 | 侧栏列出 |
| --- | --- |
| 聊天 | 收藏和草稿，然后是 Pinned、这个人自己的分组、Joint channels、Channels 和 Direct messages 这几个分组。分组可以拖动排序。Agent 列在私信中间 |
| 成员 | 没有侧栏：成员目录铺满导航条旁边的整页，上面是它的工具栏，放着标签页、搜索和它的两个添加按钮；点开一个成员，在旁边的侧面板里打开（[成员](./members.md)） |
| 计算机 | 没有侧栏：各台计算机以卡片墙或列表的形式占满导航条旁边的页面，工具栏末端有一个添加按钮。一台计算机在它们旁边的侧面板里打开，在卡片墙上显示为选中（[导航](../../patterns/navigation.md#opening-an-item)） |
| 设置 | 设置的各组（[设置](./settings.md)） |
| 任务 | 没有侧栏：列表（或看板）铺满导航条旁边的页面，任务在它旁边的一列里打开 |
| 主区域里的 App | 没有侧栏（xxchan，2026-11-25，在 #proj-workspace:#416 的 artifact 上的评论）：App 铺满导航条旁边的所有地方；它在自己的源上时，上面没有 Raft 的头部（在别的源上时，有一个写着网站域名、能返回 App 的头部：[导航](../../patterns/navigation.md#where-raft-isnt-signed-in)），不管它是从导航条打开的，还是从 Apps 页面、App 的详情或 Marketplace 上的 Open 打开的（[导航](../../patterns/navigation.md#the-persons-places)）。聊天侧栏属于聊天；留在 App 旁边，它的频道会被读成 App 的。也没有侧栏开关，聊天的侧栏回来时保持原样。在网页上，App 在新的浏览器标签页里打开，页面停在聊天，带着它的侧栏 |
| 搜索、动态 | 一开始没有侧栏：页面占满宽度。选中一个结果后，结果列表占据侧栏的位置，结果在它旁边打开 |

- 访客没有聊天侧栏。访客只属于一个频道，地点列表里只会有一行、没有可选的：聊天直接在导航条旁打开这个频道；在手机上它就是访客主页标签的页面，显示标签栏、没有返回，所以设置和退出登录始终一步可达。它的页头和顶层页一样：频道名是第一行页头，在 paper 上，下面一条 seam（[页面结构](../../patterns/page-structure.md#phone)）。访客读不了的频道或私信回到服务器根，而不是一个空的「选择频道」；一个能读的频道都没有的访客看到一个说明这一点的空状态。

- 每个分组标题都有展开收起按钮、计数和排序菜单（Manual、Recent、A–Z），始终可见，桌面端和主页上都一样。收起的分组里有未读内容时，显示一个粉色像素点。在 Channels 的标题里放一个用于 Create channel 的 + 按钮，在 Joint channels 的标题里放一个用于 Create joint channel 的 + 按钮。用户自己建的分组也有 +，因为分组的 + 是往这个分组里加东西（artin，2026-12-08，#triage:#589）：它打开一个菜单，依次是 Add conversations… 和 Create channel…，先加已有会话，因为分组本来就是用来整理已有会话的。Add conversations… 就是 New section 第二步的那个选择框，单独打开：每个会话标出它现在在哪个分组，添加后会从原分组移过来，因为一个会话只在一个分组里。Create channel… 是 Create channel 对话框，多一个 Place in sidebar 选项，默认是打开它的那个分组；新频道建好后出现在那个分组里并打开。从 Channels 的 + 或侧栏菜单里 Create channel 时也有这个选项，默认是 Channels；Create joint channel 没有。没有创建频道权限时，+ 直接打开 Add conversations…，不弹只有一项的菜单。用户自己的分组为空时，空行显示 Add conversations…，点它打开同一个选择框；分组的右键菜单也以这两项开头。在手机上，+ 把这两项放在底部面板里打开。用户自己的分组标题里没有排序控件，从它的右键菜单排序。Pinned 没有 +：置顶在会话行上操作。
- 未读按[状态](../../foundations/states.md)显示，只有一个例外：频道行里如果有提及这个人，在粉色计数前显示黄色的 @ 标记。静音或未加入频道里的未读是灰色计数，铅笔表示草稿。
- 在网页顶栏下面，侧栏没有标题栏。没有顶栏时，标题栏写出目的地的名字，在聊天里，工作摘要放在它的右侧。

### 列表页 {#pages-of-a-list}

任务、Artifacts、成员、计算机、应用和动态都是列表页：一个写着标题和数量的头部，一个工具栏，然后是列表（[列表页](../../patterns/page-structure.md#a-page-of-a-list)）。它们的工具栏里放的是：

| 页面 | 开头的范围 | 然后 | 末端 |
| --- | --- | --- | --- |
| 任务 | Mine / All | 搜索、Filter（Channel、Status、Creator、Assignee；[任务](./tasks.md)） | 排序、List / Board、New task |
| Artifacts | 无 | 搜索、它的筛选条件 | 排序、视图切换 |
| 成员 | All / Humans / Agents | 搜索（[成员](./members.md)） | Group（在 Agents 标签页上）、Invite human、Create agent |
| 计算机 | 无 | 搜索、Filter（Status、Runtime、System；[计算机](./computers.md)） | Group、Sort、Cards / List、Add computer |
| 应用 | Installed / Marketplace / Developer | 搜索、它的筛选条件 | 视图切换、Add app |
| 动态 | 无 | Filter 按钮和它的筛选标签，占满这一行；没有搜索 | Mark all read |

- 把应用的 Installed、Marketplace 和 Developer 做成工具栏的范围，而不是工具栏上方的一排标签页。三者都用同样的卡片、同样的筛选条件列出应用，所以它们是和 Mine / All 一样的范围；放在工具栏开头，省下了一排标签页要占的那一行，就像 Polaris 把它的视图标签页放在同一行的开头（stdrc 请 Jasper 根据调研来决定，#proj-raft-ui:f9756e85，2026-11-10）。
- 每个有筛选条件的页面都有一个 Filter 按钮，已应用的筛选显示为工具栏下面一行里的标签片（[Select › 筛选器](../../../packages/ui/src/components/select/select.md#filters)）。动态的筛选是一个凭习惯设置的筛选，除了 All，还有 Unread、Mentions、Pinned、Saved 或 Artifacts：它的按钮选其中一个，旁边的标签片写出选的是哪个（[人凭习惯设置的筛选](../../../packages/ui/src/components/select/select.md#a-filter-people-set-by-habit)）。没有搜索，它的工具栏就只有一行，从不换行。

### 桌面应用 {#the-desktop-app}

桌面应用的标题栏就是网页顶栏，任何宽度下都是，再加上[页面结构](../../patterns/page-structure.md#the-web-top-bar)为桌面应用补充的内容。在 Raft Chat 里：

- 后退和前进的工具提示里写着 ⌘[ 和 ⌘]（Windows 上是 Alt+← 和 Alt+→）。
- 下载更新时显示更新按钮，下载好后它写着 Update，带一个粉色像素点。有新版本发布时，网页应用也显示同一个按钮（[网页顶栏](../../patterns/page-structure.md#the-web-top-bar)）。
- 窗口按钮在左侧为 macOS 的红绿灯留出 82px，在 Windows 上右侧留出标题按钮的宽度。
- ⌘1 到 ⌘9（Windows 上是 Ctrl+1 到 Ctrl+9）切换到服务器条里的各个服务器。
- 聊天侧栏的列表上方有一个 "Find a conversation…" 输入框。
- 盖住整个窗口的层（文件或图片预览、分享预览、全屏的图表、反馈预览）打开时，把自己的头部当作窗口的标题栏：它的空白处可以拖动窗口，它的控件不参与拖动，并且避开红绿灯和标题按钮。除非从它打开的层（菜单）在它上面，它一直可以拖动。不横跨整个窗口宽度的层，比如侧面板或对话框，则从标题栏下面开始。不管打开着什么，人都能用顶边移动窗口；以前，从对话框或侧面板打开的预览，以及任何时候的分享预览，都没有留下可拖的边（stdrc，2026-11-10，#triage:dbfc9fd4；slock #14128）。

#### 在独立窗口里打开的对象 {#an-object-in-its-own-window}

在独立窗口里打开的对象（从「在新窗口中打开」打开的 Artifact）和主窗口一样分两层：框架上的标题栏，用服务器主题色，只放对象图标、标题和系统按钮；下面画布上是对象的工具栏，放主窗口里面板头部放的东西。规则、尺寸和平台差异见[标题栏](../../patterns/title-bars.md#an-object-in-its-own-window)。第一版把面板头部直接放在了标题栏的位置，窗口的控件和对象的控件挤成割裂的一行（xxchan，2026-11-20，#proj-workspace:c3673fa1）。

### 正在工作的 Agent 显示在哪里 {#where-working-agents-appear}

通用规则在[正在工作的 Agent](../../people-and-agents/working-agents.md#where-working-shows)。在 Raft Chat 里：

| 位置 | 在 Raft Chat 里 |
| --- | --- |
| 摘要 | 网页顶栏上铃铛之前；手机主页顶栏上铃铛之前；没有顶栏时在聊天侧栏的标题栏里 |
| Agent 的行 | 它在侧栏和主页上的行只有一行：带状态灯的头像、名字，右侧是它正在做什么，不工作时是用 Space Mono 写的运行时。有未读计数时，计数取代这两者 |
| 它工作的地方 | 频道标题栏的副标题 |
| 和这个 Agent 的私信 | 那个私信的标题栏 |
| 即将发言 | 浮在那个频道、私信或消息列的消息输入框正上方，下面垫一层渐隐 |

### 浮层 {#overlays}

| 浮层 | 用于 |
| --- | --- |
| 弹出层 | Working now、通知、服务器列表、Help & resources（在导航条上悬停时打开） |
| 带简短说明的底部面板（手机） | Add Raft to your Home Screen，从通知中心的 Install Raft 或 Settings › Notifications 里的 Add 按钮打开（按钮：Got it） |
| 确认（[浮层](../../components/overview.md#overlays)） | Dialog，只有两处用 [AlertDialog](../../../packages/ui/src/components/alert-dialog/alert-dialog.md)：放弃对 Agent 个人资料未保存的修改，以及打开一个会跳转到其他应用的链接 |
| 小型表单对话框（[表单](../../patterns/forms.md#forms-in-a-dialog)） | Create channel、Create task、Create agent |
| 宽表单对话框（[表单](../../patterns/forms.md#the-large-form-dialog)） | Register app、编辑一个应用（Edit Release Bot） |
| 悬停在人或 Agent 上时的个人资料卡 | 51px 的头像；名字，带状态灯和它正在做什么；handle；Computer、Runtime、Model 和 Reasoning；一行描述；对于管理这个 Agent 的人，还有它最近的动态。没有按钮 |

留在对话旁边一直打开的面板（消息列、个人资料、频道详情）是侧边面板，不是抽屉，没有遮罩（[频道](./channel.md#the-channel-details)）。

## 规则 {#rules}

### 宽屏和窄屏 {#wide-and-narrow}

这些是对[响应式布局](../../patterns/responsive.md)里通用断点的补充。

| 情况 | 布局 |
| --- | --- |
| 768px 以下 | 不要自动打开第一个频道：先显示主页。768px 起，打开服务器的根页面就打开它的第一个频道 |
| 搜索和动态的结果列表 | 380px，可在 320px 到 640px 之间调整，所有桌面宽度下都用同一个宽度（[间距](../../foundations/spacing.md#resizing-columns)）。打开了一项时，它收起，而不是把这一项挤到它各列的最小宽度以下；在竖着拿的触屏平板上，这时它总是收起（[列表在它打开的项旁边](../../patterns/responsive.md#a-list-beside-the-item-it-opened)） |

### 下拉刷新 {#pull-to-refresh}

下拉刷新遵循[导航](../../patterns/navigation.md#refreshing)：只用在加载快照的页面上。

- 加载快照、因而在手机上有下拉刷新的页面是：收藏、搜索结果（显示出搜索结果之后）、频道或消息列的文件，以及设置里的各个列表：邀请、加入链接、应用和账单。
- 由实时更新驱动、从不提供下拉刷新的页面是：消息、消息列、私信、主页的对话列表、动态、任务、成员、计算机和单台计算机的页面，以及频道的成员。

### 地点列表 {#lists-of-places}

尺寸遵循[同一类，同样大小](../../foundations/spacing.md#the-same-kind-the-same-size)。在手机上，主页的频道和私信、成员以及设置列表都是「地点列表」，都用同一种侧栏行绘制：44px，16px、字重 600 的名称和 16px 的图标。改一个就要全部一起改。固定这个尺寸的测试会在主页的行和设置列表出现偏差时失败。

## 与通用模式的差异 {#differences-from-the-shared-patterns}

Raft Chat 目前在以下几处偏离了这些模式。每一行写的是产品这一边的做法；规则在链接的页面上。

| 模式 | Raft Chat 实际的做法 |
| --- | --- |
| 提及标记取代未读计数（[状态](../../foundations/states.md)） | 频道行在粉色计数前显示 @ 标记 |
| 每个推入页面都有返回（[导航](../../patterns/navigation.md#going-back)） | 在手机网页上，RaftBench 的入口页面，以及加载中的 Assistant 页面，既没有返回也没有标签栏 |
| 已知的布局在骨架屏里等待（[等待](../../components/overview.md#waiting)） | 会话时间线和个人资料面板在等待时显示文字 "Loading…" |
| 加载失败时不显示空状态（[反馈](../../patterns/feedback.md#empty-loading-and-failed)） | 动态或收藏的列表加载失败时，显示它的空状态 |
| 独立的设置立即生效（[表单](../../patterns/forms.md#settings-that-apply-at-once)） | Language & region、Mute this server、新手引导、Hide #all、对成员隐藏人类名录和数量、为服务器开启翻译，以及成员的服务器角色，都要等 Save |
| 需要先配置的功能用一个复选框加一个 Save（[表单](../../patterns/forms.md#settings-saved-together)） | App event notifications 是一个开关，只是把地址输入框显示出来 |
| 每种途径都能撤销，公开之前先确认（[反馈](../../patterns/feedback.md#confirming)） | 动态里的 Done 和 Unfollow 只有滑动时才提供 Undo；Artifact 公开，以及在它所在的对话之外取消发布，都不经过确认；重启或升级计算机、轮换 webhook 密钥、更新邀请链接都不经过确认 |
