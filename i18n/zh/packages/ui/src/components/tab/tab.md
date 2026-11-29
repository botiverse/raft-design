---
title: Tab
summary: 一个对象在一格的 TabBar 里的标签页：它的图标和标题，前面那个标签页带 ⌄ 和 ×；固定、只剩标题、新东西、等待登录、任务的写法和网站的域名。
sourceHash: 997385a5
---

# Tab

Tab 是开在一格里的一个对象，放在这一格的 [TabBar](../tab-bar/tab-bar.md) 里：它说明对象是什么，即图标和标题，不放对象的任何动作。前面那个标签页的 × 旁边有一个 ⌄，是标签页菜单看得见的入口；后面的标签页的 × 悬停时才出现。它建在 `TabsTab` 上，所以整个标签栏是一个 tablist，带漫游焦点和方向键（[标签页与分栏](../../../../../design/patterns/tabs-and-panes.md)）。

```example
tab/compositions/preview
```

## 何时使用 {#when-to-use}

| 场景 | 使用 |
| --- | --- |
| 开在对话旁边一格里的对象：文档、任务、文件、App、网页 | Tab，放在 TabBar 里 |
| 同一页面的各个部分，每个部分有自己的内容 | [Tabs](../tabs/tabs.md) |
| 同一内容的另一种视图 | [SegmentedControl](../segmented-control/segmented-control.md) |
| 从要一条条处理的列表里打开的东西 | 不是标签页：开在旁边那一格（[标签页与分栏](../../../../../design/patterns/tabs-and-panes.md#opening-an-object)） |

## 结构 {#anatomy}

- 标签页：一个 `TabsTab`，名字是标签页的完整名字（`tabAccessibleName`），里面有：
  - 图标（16px），由 `icon` 给出；
  - 标题：对象是 `prefix` 和 `title`；`site` 是 [SiteDomain](../site-domain/site-domain.md) 画的域名，http 时前面有「不安全」，后面跟着 `pageTitle`；
  - 新东西，以及等待登录时的钥匙。
- 前面那个标签页的 ⌄（「标签页操作」）和 ×，叠在标签页末端，不在 Tab 顺序里。
- 标签页菜单：`menu`，[ContextMenu](../context-menu/context-menu.md) 的菜单项。

## 状态 {#states}

| 状态 | 属性 | 显示什么 |
| --- | --- | --- |
| 在前面 | TabBar 的 `value` | 选中的贴纸；⌄ 和 × 一直显示。最宽只受标签栏宽度限制。 |
| 在后面 | | 悬停时显示 ×，没有 ⌄。 |
| 固定 | `pinned` | 排在最前、只剩图标、没有 ⌄ 和 ×。读作「…，已固定」。 |
| 新东西 | `unread`、`unreadDot` | 数得清的用未读数（[Badge](../badge/badge.md)，`accent`）；数不清的用提醒点（[Status](../status/status.md)，`accent`）。 |
| 等待登录 | `waitingSignIn` | 标题后面一把钥匙，直到标签页显示出来：后台的页面从不自己完成登录。 |
| 只剩标题 | TabBar 的 `density="compact"` | 不到 280px 的一格里，后面的标签页只剩标题，没有图标和 ×。 |
| 拖动中 | `dragging`、`shift` | 原位留着、透明度 40%（`data-drag-origin`）；放下点之后的标签页让开 `TAB_DROP_GAP`。 |
| 被挤掉的 | `squeezed` | 跟在分隔线后面的别的格的标签页：没有 ⌄ 和 ×，这一格最大化时变淡。 |
| 再次打开 | `located` | 定位高亮，一次（[状态](../../../../../design/foundations/states.md#located)）。 |

```example
tab/compositions/title-only
```

```example
tab/compositions/dragging
```

## 行为 {#behavior}

- `source` 说明标题和图标从哪里来：`app` 是 App 注册的名字和图标；`site` 是页面的域名；`object` 是 App 自己的对象。页面从不给自己的标签页命名：页面自己的标题是 `pageTitle`，跟在域名后面，只在前面那个标签页上、只在有空间时显示。
- 标题和图标从对象实时取，所以对象改名或任务换状态会立刻显示出来。
- 任务的标签页是它的写法加标题。标签页变窄时位置先让（`#launch-week:`、`dm:@Martin:`），编号和标题的开头一直在；被挤成残段的位置直接去掉。前面那个标签页不得不变窄时，先去掉图标，再截标题。

```example
tab/compositions/task-reference
```

- 网站的域名和 SiteDomain 一样从开头截，从不截结尾；http 时前面有「不安全」。

```example
tab/compositions/site
```

- 菜单的打开方式：前面那个标签页的 ⌄（开在标签页下面）、右键（开在指针那里）、Shift+F10 或菜单键（开在标签页下面，第一项高亮），以及触屏按住 500ms 不动再抬手（开在标签页下面）。按住后移动是拖动；手指没抬起时菜单从不打开，这一点和其他带菜单的项不同（[状态](../../../../../design/foundations/states.md#dragging-on-a-touch-screen)）。菜单关上后焦点回到标签页，除非 `menuHandsFocus` 说选中的项把焦点交给了别处。
- `onClose` 收到标签页的 `value`：×、有焦点时按 Delete 或 Backspace，以及中键点击。固定的和被挤掉的标签页不能关。
- 前面那个标签页总留在标签栏里：宽度规则从不把它收起来。
- 每个标签页的宽度、哪个在前面（它的 `value`）、显示多少（它的 `density`）都由 TabBar 决定；Tab 自己最宽只到上限（200px，只剩标题时 120px）。

## 内容 {#content}

- 标题是对象自己的：文档或任务的标题、App 注册的名字、`URL.host` 给出的网站主机名。从不用页面自己的标题代替域名。
- 任务的写法照 App 的写法：`#launch-week:#25`、`dm:@Martin:#3`。
- 译文通过 `messages` 传入；默认是英文（[UI 文案](../../../../../design/content/writing.md)）。

## 无障碍 {#accessibility}

- 每个标签页是标签栏 tablist 里的一个 `role="tab"`（[Tabs](../tabs/tabs.md#accessibility)）；它的无障碍名称和提示是带状态的完整名字：「#launch-week:#25 Ship the tab bar, 2 new」「docs.example.com, pinned」「Board, waiting to sign in」。
- ← 和 → 在标签页之间移动，Enter 或空格把它放到前面，Delete 或 Backspace 关掉它，Shift+F10 或菜单键打开它的菜单。⌄ 和 × 不在 Tab 顺序里：键盘通过标签页本身用到它们。
- 关掉有焦点的标签页会移除它：由 App 把焦点移到到了前面的那个标签页。
- ⌄ 名叫 Tab actions，带 `aria-haspopup="menu"`；× 名叫 Close 加标签页的名字。菜单以标签页命名。
- 未读数、提醒点和钥匙对辅助技术隐藏：标签页的名字已经说出它们。
- 标签栏自己没有 tab panel。要把标签页和它显示的内容连起来，给 Tab 一个 `id` 和 `aria-controls`，给那一格的 `PaneBody` 加 `role="tabpanel"`、作为 `aria-controls` 指向的目标，并用 `aria-labelledby` 指向标签页的 `id`（[Pane](../pane/pane.md#accessibility)）。Tab 把 `id`、`aria-controls` 和 `aria-describedby` 放在它的 `role="tab"` 元素上；其他属性放在外层。

## 规则 {#rules}

- 标签页上只放对象的图标和标题：对象的动作放在它那一行的 ⋯ 里，页面的放在标签页菜单最上面。
- 只给前面那个标签页 ⌄；它只打开标签页菜单。
- 触屏按住时，手指没抬起就不要打开菜单：抬起时才打开，这样按住后移动可以是拖动。
- 网站的域名只通过 `source="site"` 画，从不当成普通标题：从结尾截掉的域名可能被当成别的网站。
