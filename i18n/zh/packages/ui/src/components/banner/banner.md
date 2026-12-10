---
title: Banner
summary: 对话框或表单里一条浅色底的提示，让人在操作前先读到；作为 PanelNotice 时，是某个面板里出错时铺在面板标题栏下方的一整条。
sourceHash: ca308579
---

# Banner

横幅是一条人在操作前需要读到的简短提示：共享频道谁能看到、删除会移除什么或者快要达到的上限，以及怎么越过它。它放在对话框或表单的内容里，浅色底表明它的意图。某个面板里出了问题时，同样的提示改成面板标题栏下方的一整条；见[面板里的提示](#inside-a-panel)。

```example
banner/compositions/preview
```

## 何时使用 {#when-to-use}

消息涉及的范围越大，放的位置就越靠外；完整的表格见[反馈](../../../../../design/patterns/feedback.md#errors-by-scope)。

| 情况                                                                  | 用                                                                                                      |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 某一个输入无效                                                       | 输入框自己的错误提示（[Field](../field/field.md)），不用横幅                                             |
| 在对话框或表单里操作前需要知道的事                      | Banner，放在内容里                                                                                   |
| 列表页面顶部的一行提示，指向人们可能还不知道的功能 | 一条 `info` Banner，只有一句话，没有操作也没有 ×：它是提示，不是任务，而且比页面的主要操作更轻（cindyz，2026-11-10，#triage:b56acab7）。写明它什么时候撤下，比如这个人用过这个功能之后，或者上线几周之后：永远不撤下的提示，对每个已经知道的人都会变成噪音（Kirby） |
| 某个面板里出了错：Agent 启动不了、设置没保存上 | `PanelNotice`，放在面板标题栏下方（[Panel](../panel/panel.md)）                                       |
| 整个服务器的状态：计算机离线、配额快满了     | [NotificationCenter](../notification-center/notification-center.md)，不要在页面顶部放横幅 |
| 公开页面上未登录的访客：邀请注册     | 注册提示，不用横幅（[见下文](#the-sign-up-prompt-on-a-public-page)） |
| 手机自带的浏览器来到一个应用会打开的 Raft 地址：打开 Raft 应用 | 「在应用中打开」提议，不用横幅（[见下文](#the-open-in-app-offer)） |
| 刚刚做完的操作的结果                                | [Toast](../toast/toast.md)                                                                               |
| 必须马上做决定                                 | [Dialog](../dialog/dialog.md)；只有产品列出的那几个确认才用 [AlertDialog](../alert-dialog/alert-dialog.md) |
| 在列表某一行里做的改动被搁置，等人选择接下来怎么办 | 一条 `sm` 横幅，附在这一行下方（[见下文](#attached-to-a-list-row)） |

## 结构 {#anatomy}

- `Banner`：浅色底的容器。必需。它填满给它的宽度，并按这个宽度排布各部分，所以要给它一个宽度（或让它填满父元素）；不要用 `w-fit`，那会让它缩成一团。
- 图标：意图对应的 Lucide 图标（[变体](#variants)），作为直接子元素放在文字前面。Banner 把它设为 20px，与文字间隔 10px（`sm` 横幅里是 16px 和 8px），并对齐第一行的中线（[引导文字的标记](../../../../../design/foundations/alignment.md#a-mark-that-leads-text)）。某件事还在等待时，比如计算机还没有连上，用 `status="info"` 的横幅，并用一个 `Spinner` 代替图标：等待不是问题，所以既不用警告的底色，也不用警告图标。Banner 把加载指示器放在图标那一列，对齐第一行的中线，所以文字的起点和有图标时一样。不要用 `Status` 灯代替图标：状态灯从不说明这是哪一类提示（成功、信息、警告、错误）。状态灯保留它自己的含义：Agent、人或计算机是否在工作或在线，任务的状态，以及标出有事等待或未读的方形提醒圆点；讲的是其中某件事的提示，仍然可以在里面显示那件事的状态灯（[Status](../status/status.md#sizes)）。
- `BannerTitle`：可选的粗体第一行。
- `BannerDescription`：消息内容。它只接受一个 `HelperText`，用 `helperText(content, { why, about })` 生成，并把它的 `why` 和 `about` 渲染成 `data-why` 和 `data-about`；它只用于后果（`consequence`）、谁会看到或影响到谁（`audience`），或者怎么恢复（`recovery`）（[写作 › 辅助文字](../../../../../design/content/writing.md#helper-text)）。没有下一步的状态（「Waiting for the computer to connect…」）只用一个 `BannerTitle`、一条 Toast，或者什么都不放。行内的文字操作用 `TextLink variant="strong"` 放在里面，因为它处在一句话中（[TextLink](../text-link/text-link.md#variants)）。
- `BannerAction`：横幅的按钮；横幅可以关闭时，Dismiss 放在按钮前面。它位于右下角：文字和它能并排放在一行时，它在最后一行文字的末尾，对齐这一行的中线。有标题和描述时，这一行是描述的最后一行。文字在它旁边会换行时，或者横幅窄于 480px 时，它在文字下方单独占一行，靠末端对齐。这由 `BannerAction` 自己决定，不要手动摆放。宽度判断是对横幅内容区的容器查询：452px，也就是 `md` 下 480px 宽的横幅（`sm` 下 476px，`lg` 下 484px）。
- `BannerClose`：没有按钮的横幅上的 ×。一个无边框图标按钮，放在第一行末尾，对齐这一行的中线，图标框止于横幅的内边距，就像标题栏末端的无边框图标按钮（[对齐](../../../../../design/foundations/alignment.md#the-ends-of-a-header)）。它的标签默认是 "Dismiss"。不要和 `BannerAction` 一起用：有按钮的横幅用 Dismiss 关闭。如果两者都有，raft-ui 会在开发环境中给出警告，并把操作放到单独一行，让它们永远不会占用 × 的位置。

## 变体 {#variants}

`status` 属性决定底色。每种意图对应一个图标。

| 变体                | 用于                                                               | 图标            |
| ---------------------- | --------------------------------------------------------------------- | --------------- |
| `status="info"`        | 信息和上限                                                | `Info`          |
| `status="warning"`     | 需要留意但可以恢复的情况，包括错误       | `TriangleAlert` |
| `status="destructive"` | 无法撤销的后果，通常出现在删除确认里 | `OctagonAlert`  |
| `status="success"`     | 某件事完成了或保存了：只用一个 `BannerTitle`（成功没有 `why`），或者用一条 Toast | `CircleCheck`   |

```example
banner/compositions/info
```

```example
banner/compositions/action-variants
```

窄于 480px 时（所有手机都是），按钮放到文字下方，靠末端：

```example
banner/compositions/narrow
```

没有按钮的横幅用 `BannerClose` 关闭：

```example
banner/compositions/close
```

- 出了问题时用 `status="warning"`；`destructive` 只用于无法撤销的后果（[颜色](../../../../../design/foundations/color.md#meanings-of-color)）。
- raft-ui 还有一个用 `fill-muted` 的中性 `status="default"`。系统里的横幅总会表明一种意图，所以优先用上面四种之一。

### 尺寸 {#sizes}

`size` 只决定内边距和图标，从不决定字号：横幅的标题和描述在每个尺寸下都是 `text-callout`，手机上 14/20，桌面端 14/22（[字体排印](../../../../../design/foundations/typography.md#type-scale)）。

| 尺寸                  | 内边距（上下 × 左右） | 图标                    |
| --------------------- | --------------------- | ----------------------- |
| `size="sm"`           | 8px × 12px            | 16px，距文字 8px        |
| `size="md"`（默认）   | 12px × 14px           | 20px，距文字 10px       |
| `size="lg"`           | 14px × 16px           | 20px，距文字 10px       |

- 横幅的文字从不小于它按钮的文字。文字和按钮并排放着，而横幅的按钮只有一个尺寸，即 `md` 按钮（32px，用鼠标时 34px），它的文字是 `text-control`（桌面端 14px，手机上 13px）。文字比按钮的文字小，按钮就显得比横幅大了一号，所以 `sm` 横幅只收紧内边距和图标，从不缩小文字。
- 有按钮或 × 的 `sm` 横幅让它离上下边缘各 4px，对齐最后一行文字的中线，所以文字上下各留 (32px − 一行) / 2 + 4px。× 也需要同样的空间：不然它 32px 的悬停填充在 18px 的一行上会碰到横幅的边缘。

## 内容 {#content}

- 说明现在发生了什么，下一步该做什么（[写作](../../../../../design/content/writing.md)、[反馈](../../../../../design/patterns/feedback.md#errors-by-scope)）。
- 把主题放在 `BannerTitle`，把后果放在 `BannerDescription`："This channel is shared with Acme" / "People and agents from Acme will see what you post here."
- 按钮标签写它做什么，用 sentence case：See who、Retry、View logs。

## 无障碍 {#accessibility}

- `status="destructive"` 时，`Banner` 渲染一个带 `role="alert"` 的 `div`，其他意图用 `role="status"`，这样不紧急的提示不会打断读屏软件。
- 图标重复表达意图，只起装饰作用。标题和描述必须用文字说出意图。
- `BannerClose` 的标签是 "Dismiss"；页面上有不止一样可关闭的东西时，传一个说明是哪条提示的 `aria-label`。
- `BannerClose` 不会移动焦点。横幅消失时，应用把焦点移到横幅原来位置之后的下一个元素；没有的话，移到页面的标题；不要让焦点落回文档本身。
- 各部分按阅读顺序排列：图标、标题、带链接的描述，然后是 `BannerAction`（先 Dismiss，再按钮）或 `BannerClose`。Tab 键按这个顺序经过它们。

## 规则 {#rules}

- 同一个位置最多显示一条横幅。
- 把横幅放在它所涉及的东西里面：对话框、表单、面板、列表行。唯一浮动的横幅是网页应用在没有顶栏时（手机，768px 以下）的新版本横幅：它占据轻提示的位置，在消息输入框或标签栏上方，带浮起的阴影（`shadow-float`），轻提示叠在它上方（[反馈](../../../../../design/patterns/feedback.md#errors-by-scope)）。永远不要让横幅浮在页面顶部，那样会盖住顶栏。
- 关乎整个窗口、而不是窗口里某一个页面的横幅，放在顶栏下方横跨窗口的一条横条里，并且是扁平的：通栏宽，用它的浅色底，没有圆角，没有边框，下面一条 `line-seam`。它和上面的顶栏一样，是窗口外框的一部分，所以在一条自己的横条里放一个带圆角和边框的横幅，就成了盒子套盒子（Kirby，2026-11-12，slock #14493）。目前唯一这样的横幅是[提议打开 Raft Desktop](#the-open-in-app-offer)。
- 给横幅单独一行，横跨它所涉及的东西的整个宽度，旁边永远不要放按钮：不放页面的主要操作，也不放工具栏的按钮。横幅说的是它下方的内容，按钮说的是整个页面，所以两者并排时，这句话读起来像按钮的说明文字，窗口窄一些时它还会在按钮旁边折成好几行。在[列表页](../../../../../design/patterns/page-structure.md#a-page-of-a-list)上，添加操作留在工具栏末端，横幅放在工具栏和列表之间（cindyz，2026-11-12，#triage:b56acab7）。
- 最多一个按钮，横幅可以关闭时再在前面加一个 Dismiss；而且只在确实有解决办法时才放按钮（唯一的例外是[附在列表行下方的提示](#attached-to-a-list-row)）：32px 的墨色边框按钮（`variant="default" size="md"`）。不要用粉色按钮：横幅不是这个屏幕的主要操作。
- 把按钮放进 `BannerAction`，位于右下角，这样它排在它所作用的内容之后，并停在视线停下的地方，就像对话框的提交按钮。可以关闭又有按钮的横幅，把 Dismiss（`variant="ghost" size="md"`）放在按钮紧前面，同在一个 `BannerAction` 里。
- 只在没有按钮的横幅上用 `BannerClose`；不要把 × 放进 `BannerAction`，在那里它会被当成其中一个操作。
- 不要加墨色边框。横幅是浅色底，不是贴纸（[颜色](../../../../../design/foundations/color.md#soft-tints)）；它的边缘是容器圆角加一条细线。

## 面板里的提示 {#inside-a-panel}

某个面板里出了问题时（Agent 启动不了、频道设置没保存上），用 [Panel](../panel/panel.md) 里的 `PanelNotice`，不用 `Banner`。它是面板的一个区域，不是面板内容里的一张卡片：

- 把它直接放在面板标题栏下方，横跨面板的整个宽度。
- 不加圆角，不加细线。它上下各由一条接缝线（`line-seam`）封住；上面那条属于面板标题栏。
- 左右两边与面板的边距对齐（[间距](../../../../../design/foundations/spacing.md#layout-widths)）。
- 文字前面用意图对应的图标，和横幅一样（[变体](#variants)），不要用说明提示类别的状态灯。`PanelNotice` 保持图标的尺寸，并让它对齐第一行的中线（[引导文字的标记](../../../../../design/foundations/alignment.md#a-mark-that-leads-text)）。
- 在 `PanelNoticeContent` 里只写一条消息，最多 2 行（半粗体 `text-callout`）。这个限制针对的是你写的那句话。系统给出的原因（Agent 为什么启动不了）完整显示在你那句话下面，同在这个 `PanelNoticeContent` 里，不限行数：多长都折行显示，因为这正是对方修复问题所需要的，在手机上也一样。不要为了放下很长的原因改用 `Banner`：一个面板标题栏下的每条提示都是 `PanelNotice`。
- 把操作放在 `PanelNoticeActions` 里，位于右侧，对齐第一行文字的中线：一个小图标按钮（Copy details）或一个文字按钮（View logs）。32px 的按钮不会让这一条变高。
- 宽度不到 480px 时（所有手机都是），带文字的操作（View logs、Retry）换到文字下面单独一行，从文字的起点开始，这样原因能用满这一条的宽度，不必让出三分之一给按钮。它们和文字左对齐，而不是像横幅的按钮那样靠右，因为它们是对上面那段话的小后续（"复制它"、"看日志"），读完文字再看，而不是出口。第一个按钮按看得见的部分对齐：无边框图标按钮按图标框，无边框文字按钮按文字，而不是按钮的边缘（[对齐](../../../../../design/foundations/alignment.md)）。只有图标按钮（一个 ×）时，仍留在第一行末尾。`PanelNoticeActions` 自己完成这些（huxijin/Jasper，2026-12-05，#proj-mobile:217ddb05）。
- 需要修复的情况保留默认的 `status="warning"`；`destructive` 只用于无法撤销的情况。

## 公开页面上的注册提示 {#the-sign-up-prompt-on-a-public-page}

公开页面，比如共享的 Artifact 或公开频道，用一条提示邀请未登录的访客注册。它不是 `Banner`：横幅有一个按钮或一个 ×，从不两者都有，也没有居中的中性横条。用普通容器里的一个 `Button`（在手机上再加一个图标 `Button`）组合出来。上面的规则对横幅照旧：有按钮的横幅用幽灵按钮 Dismiss 关闭，从不用 ×。

在桌面端（`sm` 及以上）：

- 一条 48px 高的横条，横跨窗口的整个宽度，在页面标题栏上方。
- `fill-subtle`，没有边框。
- 那句话和一个 32px 的描边按钮（`variant="default" size="md"`）一起居中，相距 24px。从不用粉色按钮。
- 不能关闭。

在手机上：

- 页面标题栏下方的一块，用 `info-soft` 底色，文字用 `info-strong`。
- 那句话最多占 2 行，描边按钮放在它下面。
- 右上角一个 ×，点击区域至少 44px。在这台设备上记住它被关闭过。

规则：

- 只对未登录的访客显示，并且只在公开页面上显示；登录后的应用里从不显示。
- 一个页面上最多显示一条。
- 从不在它的位置上放状态：关于这个页面本身的情况（加载失败、只读、有改动）放到[何时使用](#when-to-use)规定的位置。
- 写一句话说明 Raft 能给访客带来什么，然后是操作："Make pages like this with Raft and your AI agents. Sign up now and start building." 按钮标签写 "Sign up or log in"。

## 「在应用中打开」提议 {#the-open-in-app-offer}

手机自带的浏览器（Safari、Chrome）来到一个应用会打开的 Raft 地址时（频道、私信、消息链接；那部手机上应用认领的任何地址），用一行提议改用 Raft 应用，让人可以到回复和通知本来就在的地方接着看。和注册提示一样，它是一个提议，不是一条提示，所以不是 `Banner`：用普通容器里的一个 `IconTile`、一个 `Button` 和一个图标 `Button` 组合出来。

- 一行，在页面底部，紧挨在占住底部的东西上方：对话页面上是消息输入框，一级页面上是标签栏。横跨整个宽度，扁平，用 `info-soft` 底色，上面一条 `line-seam`；图块从页面 16px 的边距开始。它排在页面里，所以不盖住任何东西。底部是拇指够得着的地方；手机的顶部很难点到（artin，2026-11-12，#proj-mobile:af0ad562）。它关乎的是窗口，而不是某一段对话，所以应用会打开的任何页面上都显示它，比如任务或主页，不只是在对话的消息上方。
- 屏幕键盘弹起时，这一行收起来，键盘关闭后再回来：正在打字的人不是为这个提议来的。
- 它算作页面底部的一部分。这一行显示时，轻提示和新版本横幅位于这一行顶边上方 16px，而不是它下面的消息输入框或标签栏上方，所以它们从不和它重叠（[Toast](../toast/toast.md)）。
- 从开头起：Raft 的 `IconTile`（`sm`），里面是 logo；一个标题 "Open in the Raft app"，用半粗体的 `text-callout`、`foreground`，只有消息链接才在下面加一行，用 `text-caption`、`foreground-muted`（"Go straight to this message"），各占一行，放不下就截断；然后是一个 32px 的描边按钮（`variant="default" size="md"`）Open，末尾一个 ×，点击区域至少 44px。从不用粉色按钮：主体仍然是它下面的页面。
- Open 是一个真正的链接，指向各个应用认领的那个域名（`open.raft.build`）上的同一个地址，让系统把它交给应用；页面从不自己启动任何东西。没有应用接住它时，那个域名带着一个标记把人送回来，页面就不显示这一行，而是在底部面板里提供下载（图块、"The Raft app isn't installed yet"、一行说明，然后是 Download Raft app 和 Keep using the web）。
- × 和 Keep using the web 在这次浏览器会话里收起它。不去判断应用有没有安装。

规则：

- 只在从外部来到一个已安装的应用会打开的地址的手机自带浏览器里显示，并且只在那个页面还在屏幕上时显示；应用不接的地址不显示提议，因为对装了应用的人来说，Open 最后会落到「未安装」。从不在 Raft 的各个应用、安装成应用的网页，或聊天应用的内置浏览器里显示，内置浏览器没法把链接交给应用（它有自己的底部面板，指向系统浏览器，不在这里规定）。
- 一个页面上最多显示一条。
- 在桌面端，同样的到达会提议 Raft Desktop，在那里它是一个 `Banner`（`status="info"`），因为它符合横幅的规则：Continue on web 是它的 Dismiss，Open in desktop app 是它唯一的按钮，在同一行上。手机的 390px 放不下提议的文字再加上一个 Dismiss 和一个按钮，所以手机上的提议有自己的形状。在桌面端：
  - 它是顶栏下方横跨窗口的那种扁平横条（见[规则](#rules)）：这个提议关乎的是窗口，而且鼠标够到顶部和够到别处一样容易，拇指则不然。
  - 桌面端的「从外部来到」指的是从另一个网站跟随过来的链接（Raft 自己的官网和文档 raft.build 和 docs.raft.build 也算其他网站：跟随它们的 Open Raft 或 Sign in to the web app 过来的人会被询问，这是官网通往 Raft Desktop 的途径，2026-11-15 与 huxijin 一起决定），或者在没有来源页（referrer）时，指向消息、消息列、任务或 Artifact 的链接。没有来源页时打开的频道、私信或工作空间页面，是有人从书签、起始页或地址栏回到网页版，不显示提议：生产环境里两天中，这类页面出现了 246 次桌面端提议，没有一次 Open（Remy，#proj-mobile:#128）。手机仍然把「没有来源页」算作外部，因为在聊天应用里点开的链接没有来源页，而这正是手机提议的主要场景。
  - 每个从外部来到的已登录的人都会看到它，因为页面无法判断应用有没有安装。标题问 "Open this message in Raft Desktop?"，其他页面问 "Open this page in Raft Desktop?"。
  - 说明是一行，写页面知道的情况：这个账户最近用过 Raft Desktop；这个浏览器之前被设置为用它打开链接；两者都没有时，写 "Don't have it yet?"，后面跟这台计算机对应的下载，做成文字链接（`TextLink`，strong）。下载从不做成第二个按钮。
  - 点了 Open in desktop app 之后，横条不是直接消失：它显示 "Opening Raft Desktop…"，加上 "Nothing happened?" 和文字链接形式的下载，操作按钮的位置换成一个 ×（没有按钮的横幅用 × 关闭）。页面无法知道应用有没有接住这个链接，否则没装应用的人只会看到提议消失，然后什么都没发生。
  - 未登录的人来到一个 Raft 地址时，在登录页上看到同样的提议，桌面端是顶部的横条，手机上是底部的那一行：应用里可能已经登录了，去那里比在网页上再登录一次好。在那里给出的回答在登录后仍然有效，不会再问一次。
  - "Remember my choice" 是两个操作前面的一个复选框。不勾选它就点 Continue on web，这个浏览器 7 天内不再显示提议，这样只用网页版的人不会每次访问都碰到它；勾选了就永久不再显示。

## 附在列表行下方 {#attached-to-a-list-row}

在列表某一行里做的改动，要等人做出决定才能生效时（给一个快捷键设了新的按键，而另一个命令已经在用这组按键），把问题放在紧贴这一行下方的一条 `sm` 横幅里，不放在对话框里：这一行留在视野里，而这个决定只关乎这一行。

- 用 `size="sm"`，意图跟着问题走，通常是 `status="warning"`：现在还没有丢失任何东西。
- 把主题放在 `BannerTitle`（"⌘/ is used by Open keyboard shortcuts"），把每个选择会做什么放在 `BannerDescription`（"Swap gives it this shortcut's old keys. Replace leaves it without a shortcut."），这样每个按钮只要一个词。
- 最多 3 个操作，全部放在 `BannerAction` 里：先是 Cancel，用幽灵按钮（`variant="ghost" size="md"`），然后是 1 或 2 个选择，用描边按钮（`variant="default" size="md"`）：Cancel、Swap、Replace。这和对话框底部的顺序一样，退路在前（先 Cancel，再提交按钮，[表单和设置](../../../../../design/patterns/forms.md)），也和横幅自己把 Dismiss 放在按钮前面一样，所以退路总在同一个位置，而选择停在视线停下的地方，排在它们回答的问题之后。幽灵按钮的 Cancel 和描边的选择按钮放在一起，已经分得出哪个是退路、哪些是回答；不需要留间隔，也不需要调换顺序。几个选择是同等的回答，所以都不用粉色。`BannerAction` 像摆放任何横幅的按钮一样摆放它们：文字能和它们并排放下时，放在最后一行的末尾；否则单独占一行，靠末端对齐。
- 超过 2 个选择，或者某个选择一个词说不清，就用 [Dialog](../dialog/dialog.md)。
- 横跨这一行的整个宽度，和这一行的高亮一样宽：高亮在两侧都超出这一行的内容，用鼠标时 8px，触屏上 12px（列表单元格的形状，[列表](../../../../../design/patterns/lists.md)），提示的起点和终点与高亮相同。这样它圆角的浅色底就像同一形状的第二块，排在高亮下面，读起来是那一行的一部分。只和这一行的内容一样宽的提示，会让高亮的边缘露在它自己的边缘外面，用鼠标时 8px，触屏上 12px，本该只有一条边的地方出现两条；更宽的提示则会超出其他每一行的高亮。在提示里面，`sm` 的内边距（12px）让图标用鼠标时比这一行的文字往里 4px，触屏上正好和文字对齐。
- 把它放在这一行下方 2px，即两个列表单元格之间的间距，两者之间不放任何东西。
- 一次只显示一条，放在它所搁置的改动所在的那一行下方；人做出选择、取消或离开这一行时，它就消失。

```example
kbd-button/compositions/shortcuts-panel
```

- 在 DOM 里把它紧接在这一行后面，让 Tab 下一步就到它的按钮。`Banner` 用不打断的方式播报它（`role="status"`）；在这一行上按 Esc 和按 Cancel 一样，都是取消。它消失时，应用把焦点移回这一行里的控件。
