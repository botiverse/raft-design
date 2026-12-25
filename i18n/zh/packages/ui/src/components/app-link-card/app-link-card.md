---
title: AppLinkCard
summary: 应用的应答列出时画在消息本身里的应用链接卡片：Raft 的标题栏写明是哪个应用，用应用的话写条目，按钮用键盘和触屏都能按。
sourceHash: e3ea2ab1
---

# AppLinkCard

画在消息里的应用链接卡片，在链接所在段落的后面，用于应答的 `items` 里列出一个 `placement: "block"` 的 `card` 的时候（协议第 3 版）。它显示条目的方式和悬停卡片一样（[PreviewCard](../preview-card/preview-card.md#item-card)），顶上是 Raft 写明应用的标题栏；点标题打开条目，按钮可以就地按，鼠标、键盘、触屏都行。卡片从不替换链接：链接照应答列出的样子画，列了 `inline` 就是标签片，没列就是作者写的普通链接。应答能列出什么、卡片放在消息的什么位置、什么时候 Raft 不画卡片，见[导航](../../../../../design/patterns/navigation.md#block-cards)。

```example
app-link-card/compositions/with-actions
```

## 何时使用 {#when-to-use}

| 场景 | 用法 |
| --- | --- |
| 应答列出块卡片的应用链接，在消息本身里 | AppLinkCard |
| 同一个应答，Raft 正从缓存重新获取时 | `AppLinkCardPlaceholder` |
| 应答列出 `inline`，不管链接画在哪里 | 标签片（[MessageItem](../message-item/message-item.md#app-links)） |
| 应答列出悬停卡片 | 条目卡片（[PreviewCard](../preview-card/preview-card.md#item-card)） |
| 没有应用预览的网页链接 | 链接卡片（[MessageEmbed](../message-embed/message-embed.md)） |

## 结构 {#anatomy}

所有部件都是实验性的，从 `@botiverse/raft-ui/wip` 导出。

- `AppLinkCard`：卡片本身，用链接卡片的细线外框。必需。
- `AppLinkCardHeader`：顶上 Raft 的一行，下面一条细线。必需：它说明这是谁的卡片。
  - `AppLinkCardIcon`：应用注册的图标，16px。
  - `AppLinkCardName`：应用的名称。
  - `AppLinkCardHost`：链接的主机名，前面一个 "·"。
- `AppLinkCardBody`：条目，离卡片边缘 12px，和消息里的每张卡片一样（[消息里的卡片](../../../../../design/patterns/cards-in-messages.md#one-frame-one-inset)）。
  - `AppLinkCardEyebrow`：应用给条目的编号，浅色 Space Mono，一行。
  - `AppLinkCardTitle`：应用给的标题，`text-subhead`，最多 2 行，然后是省略号。里面放一个指向条目的链接：点标题打开条目。
  - `AppLinkCardMeta`：一个状态，后面是一行浅色详情。放不下时换行。
    - `AppLinkCardBadge`：状态，用应用的话：一个按它的 `variant` 显示的浅色底 Badge，应用发来颜色时用应用的颜色（`fill`，[应用的颜色](#the-apps-color)）。
- `AppLinkCardActions`：应用的按钮，在卡片底部的末端。
- `AppLinkCardPlaceholder`：应答加载时代替 `AppLinkCard`。里面放标题栏，条目的几行和一个按钮画成灰条。

正文就是悬停卡片的：同样的部件、同样的顺序、同样的字体和颜色，出自同一个 recipe（`messageCard`），看过一张的人，读另一张也一样，改其中一张就是两张一起改。有三处不同，因为这张卡片就在页面里：标题是指向条目的链接；指向条目本身的无边框链接放进 ⋯，不占按钮的位置；按钮行不管是什么，都取应用的前两个按钮，而悬停卡片的按钮行只取应用的操作（没有操作时取它的第一个链接），Refresh 和其他链接放进 ⋯（[PreviewCard](../preview-card/preview-card.md#item-card)）。悬停卡片只在指针下打开，让人看一眼能在那里决定什么；这张卡片就在原处读、原处用，键盘和触屏也能用，所以按钮行按应用自己的顺序显示它的按钮，只有指向条目的链接让出位置，因为标题已经能打开它；应用把它画成有边框、表示这就是卡片要人做的事时除外（[内容](#content)）。两张卡片上的状态是一样的：应用发来颜色时，状态用应用的颜色（[应用的颜色](#the-apps-color)）。

```example
app-link-card/compositions/default
```

## 状态 {#states}

Raft 正在获取一个它缓存里已有、而且列出了块卡片的应答时，立刻在链接所在段落的后面画 `AppLinkCardPlaceholder`，里面带上应用的标题栏。灰条用的是它们所代表部件的行高，所以它和一张标题两行、带一排按钮的卡片一样大，换上来的卡片让消息尽量少动。没有缓存的应答时，Raft 要等应答回来才知道链接有没有块卡片：在那之前链接和其他应用链接一样画，应答列出块卡片时再在段落后面加上卡片。链接本身从不移动，也从不被卡片替换（[导航](../../../../../design/patterns/navigation.md#block-cards)）。

```example
app-link-card/compositions/loading-placeholder
```

应用标为不可用的按钮仍然显示，处于不可用状态，和悬停卡片一样。

## 应用的颜色 {#the-apps-color}

应用可以为条目的状态发来一个颜色，一个 `#RRGGBB`，放在状态的 `tone` 旁边。把它作为 `fill` 传给 `AppLinkCardBadge`；徽标用这个颜色，卡片上的其他东西都不用。

```example
app-link-card/compositions/app-colors
```

- 只有填充色变。徽标保持 Raft 的形状、尺寸、圆角、字体和内边距，所以带颜色的状态在每张卡片上仍然被读作同一种小标签。
- 文字用黑色或白色，取和填充色的 WCAG 2 对比度更高的那个。两者之一总能达到 4.58:1，所以应用不管选什么颜色，上面的字都看得清，应用也不需要再发一个文字颜色。
- 填充色在浅色模式和深色模式下都一样：它是应用的颜色，Raft 不去改它。在当前模式下，它和卡片表面（`layer-card`）的对比度低于 1.5:1 时，徽标加一圈细线（`line-hairline`），也就是细线徽标的边，这样它仍然看得出是一个形状：白色卡片上的浅黄色，深色卡片上的近黑色。徽标根据 token 的值算出这一点，不测量页面。
- 应用链接打开的悬停卡片用同样的方式取这个颜色：`AppLinkCardBadge` 放在它的 `PreviewCardMeta` 里，带 `surface="popover"`，这样细线圈按悬停卡片的表面来判断（`layer-popover`，在深色模式下比卡片浅一级）（[PreviewCard](../preview-card/preview-card.md#item-card)）。
- 在强制颜色模式下，以及应用没有发来颜色时，徽标就是按它的 `variant` 显示的浅色底 Badge，和以前一样。不是 `#RRGGBB` 的值当作没有颜色；无效的颜色、或应用没有声明过的颜色，服务器已经丢掉了。
- `tone` 仍然说明状态是什么意思；颜色只负责画出来。读屏软件读出状态的文字，从不读它的颜色。

## 行为 {#behavior}

- 卡片是条目卡片（`MessageEmbed size="item"`）：和悬停卡片一样宽，400px，并且不超过消息的宽度。在手机布局里（768px 以下）它占满消息的宽度，让按钮有手指需要的空间。
- 它和正文里的表格、图片留一样的间距，在消息的最上面和最下面不留。
- 标题最多换到 2 行，然后以省略号结尾；被截断时，应用给它包一个 [Tooltip](../tooltip/tooltip.md) 显示完整标题，和悬停卡片一样。
- 主机名放不下时，丢掉的是开头，绝不是结尾：结尾（`…review.attacker.example`）才说明链接去哪里。
- 标题里的链接保持标题的墨色，不用链接蓝，悬停时加下划线，和发送者的名字一样：整个标题就是链接，不需要靠颜色来说明。

```example
app-link-card/compositions/phone
```

## 内容 {#content}

- 标题栏用 Raft 为这个应用保存的信息来填：注册的图标和名称，然后是链接的主机名。绝不用应答里的内容。
- 正文里用应用发来的原话，应用没发的部分就不显示，不要用 Raft 自己的话补上。
- 卡片上最多放两个按钮：按应用的顺序取它的前两个按钮，不管是什么（操作、Refresh、像 View changes 这样的链接），只有指向条目本身的链接除外，它有自己的规则（见下一条）；无边框的在前，有边框的放最后，靠末端；其他的都按应用的顺序放进它们左边的 More 菜单（⋯），绝不换到第二行，也绝不丢掉。按钮行里的链接在按钮结尾图标的位置带离开标记（↗），菜单里的链接是链接项，在快捷键的位置带 ↗（[离开 Raft 的链接](../../../../../design/patterns/navigation.md#links-that-leave-raft)）。
- 把标题做成指向条目的链接，在新标签页打开，这样从卡片打开条目和从标签片打开一样。指向条目的无边框（`ghost`）链接，比如 Stamp 的 Open in Stamp，放进 ⋯：标题已经能打开条目，按钮行的两个位置留给应用的其他按钮。有边框（`default`）的，是应用在说打开条目就是这张卡片要人做的事，比如 Vault 的 Add the key in Vault：按钮行里没有别的有边框按钮、而且还有空位时，其中第一个放进按钮行，排在最后；否则也放进 ⋯。Raft 自己加的打开链接始终放进 ⋯。指向条目本身的链接，是地址就是这个链接自己的地址、也就是标题打开的那个地址的链接按钮：两者都按 URL 解析后（即 `new URL(…).href` 得到的结果）是同一个地址。指向其他地址的链接，比如 View changes，算其他按钮。唯一的按钮是指向条目的无边框链接时，卡片只有 ⋯。

## 无障碍 {#accessibility}

- `AppLinkCard` 是一个 `group`。用 `aria-labelledby` 指向它的 `AppLinkCardTitle` 的 id 作为标签：用 Tab 走到 Approve 的人，就能听到它批准的是哪个条目，而不是消息文字中间一个孤零零的按钮。
- 和悬停卡片不同，这张卡片就在页面里：标题里的链接、⋯ 和按钮都是真正的链接和按钮，按这个顺序排在消息的 Tab 顺序里，也就是它们从左到右的位置（⋯ 在按钮左边），用键盘和触屏都能用。
- 标题栏在 DOM 里排在最前面，所以读屏软件先读出应用的名称，再读应用的话。
- `AppLinkCardPlaceholder` 带 `aria-busy`，灰条对辅助技术隐藏；里面的标题栏照常读出。

## 规则 {#rules}

- 一律显示标题栏，由 Raft 根据它为这个应用保存的信息来画，绝不从卡片内容里取。卡片在消息里，就在人们自己的话旁边，按钮在那里也能按：没有 Raft 写明应用的外框，应用的卡片可能被当成系统消息或某个人的话。
- 标题栏开头放应用注册的图标，绝不用应用发来的地址上的图片：每次查看都从应用那里取图，等于告诉应用谁在什么时候读了这条消息；应用也可能画一个冒充 Raft 自己图标的图标。
- 条目的状态只显示一次，用应用的话，放在一个 `AppLinkCardBadge` 里。它的填充色是卡片上唯一属于应用的颜色，而且只在应用发来颜色时才有（[应用的颜色](#the-apps-color)）：外框、标题栏、应用名称、标题和 Raft 自己的标记上都不用。Raft 的外框说明这是谁的卡片，所以它保持是 Raft 的；状态的颜色是应用自己的话的一部分，比如用应用的绿色显示已合并的 pull request，熟悉这个应用的读者看到这个颜色，比看中性灰色读得更快。2026-11-06 在 #proj-apps:#51 决定（Tenny 负责协议，Kirby 负责画法）。
- 颜色只用在徽标的填充色上：文字、细线圈和形状都是 Raft 的，这样应用没法把一个状态冒充成 Raft 的贴纸，也没法把它画得看不清。应用以自己的身份发送的消息里的卡片（RFC 082），徽标保持中性。
- 在桌面上卡片保持悬停卡片的 400px 宽。和消息一样宽的卡片在宽窗口上会把两行的标题拉成长长的一行，也和消息里其他卡片都不一样。

### Raft 没有审核过的应用的确认 {#the-confirmation-for-an-app-raft-hasnt-reviewed}

有人在 Raft 没有审核过的应用（在服务器里做的，不是官方应用）的卡片上按下会执行操作的按钮时，Raft 先用自己的确认框确认这次按下，然后才调用应用；确认框是 `size="sm"` 的 [Dialog](../dialog/dialog.md#variants)，和所有确认一样。带撤销时限的按钮也包括在内。

- 对话框正文的第一行，在标题下方，放 Raft 的「Run by {App}」那一行：应用注册的图标（`AppLinkCardIcon`，在卡片的外框里），然后是小号半粗体的「Run by {App}」。这一行截断，不换行。它和正文其余部分之间留 12px。
- Raft 没有审核过的应用，每个会执行操作的按钮都显示这一行，带撤销时限的按钮也一样。官方应用从不显示。
- 正文以 Raft 的一行结尾，说明这个应用是在这个服务器里做的、没有经过 Raft 审核、会拿到这个人的名字（「{App} was made in this server and isn't reviewed by Raft. It gets your name and acts with its own access.」）。
- 这两行都根据 Raft 为这个应用存储的信息来绘制，从不取自应用的回应。标题和两行之间的正文由应用来写，所以应用可能把这些写得像是 Raft 说的。只有这两行能让这个人知道 Raft 没有审核过这个应用、它会拿到自己的名字（Tenny，2026-11-10，#proj-apps:#60）。在网页应用里，这是 slock #13956，`LinkCardActions.tsx`（`LinkCardConfirmDialog`），它目前仍然画成 AlertDialog。
