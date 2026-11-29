---
title: Tab
summary: One object's tab in a pane's TabBar — its icon and title, with the front tab's ⌄ and ×; pinned, title only, new things, waiting to sign in, a task's reference and a site's domain.
status: experimental
aliases: [Object tab, Workspace tab, Editor tab, Browser tab]
layer: core
category: navigation
related: [tab-bar, pane, tabs, site-domain, context-menu]
---

# Tab

A Tab is one object open in a pane, in the pane's [TabBar](../tab-bar/tab-bar.md): it says what the object is, its icon and its title, and holds none of the object's actions. The front tab has a ⌄ beside its ×, the visible way into the tab's menu; a background tab's × shows on hover. It is built on `TabsTab`, so the bar is one tablist with roving focus and the arrow keys ([Tabs and panes](../../../../../design/patterns/tabs-and-panes.md)).

```example
tab/compositions/preview
```

## When to use

| Situation                                                                                      | Use                                                                                                                  |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| An object open in a pane beside a conversation: a document, a task, a file, an App, a web page | Tab, in a TabBar                                                                                                     |
| The sections of one page, each with its own content                                            | [Tabs](../tabs/tabs.md)                                                                                              |
| Another view of the same content                                                               | [SegmentedControl](../segmented-control/segmented-control.md)                                                        |
| What was opened from a list worked through one item at a time                                  | Not a tab: the pane beside it ([Tabs and panes](../../../../../design/patterns/tabs-and-panes.md#opening-an-object)) |

## Anatomy

- The tab: a `TabsTab` named by the tab's whole name (`tabAccessibleName`), holding:
  - its icon (16px), given by `icon`;
  - its title: `prefix` and `title` for an object, the domain drawn by [SiteDomain](../site-domain/site-domain.md) for a `site`, after Not secure on http and before its `pageTitle`;
  - what is new, a key while it waits to sign in.
- The front tab's ⌄ (Tab actions) and its ×, laid over the tab's end, out of the Tab order.
- The tab's menu: `menu`, the items of a [ContextMenu](../context-menu/context-menu.md).

## States

| State              | Prop                       | What shows                                                                                                                                                 |
| ------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| In front           | TabBar `value`             | The selected sticker; the ⌄ and the × always shown. Its widest is only the bar's room.                                                                     |
| In the back        |                            | The × on hover, no ⌄.                                                                                                                                      |
| Pinned             | `pinned`                   | First in the bar, its icon alone, no ⌄ and no ×. Read as "…, pinned".                                                                                      |
| New things         | `unread`, `unreadDot`      | An unread count ([Badge](../badge/badge.md), `accent`) for what can be counted; an attention dot ([Status](../status/status.md), `accent`) for what can't. |
| Waiting to sign in | `waitingSignIn`            | A key after the title until the tab is shown: a page in the back never signs in on its own.                                                                |
| Title only         | TabBar `density="compact"` | In a pane under 280px a background tab keeps its title alone, no icon and no ×.                                                                            |
| Dragged            | `dragging`, `shift`        | Its place stays at 40% (`data-drag-origin`); tabs after a drop point slide by `TAB_DROP_GAP`.                                                              |
| Squeezed           | `squeezed`                 | Another pane's tab after the bar's divider: no ⌄ or ×, dimmed while the bar's pane is maximized.                                                           |
| Opened again       | `located`                  | The located highlight, once ([States](../../../../../design/foundations/states.md#located)).                                                               |

```example
tab/compositions/title-only
```

```example
tab/compositions/dragging
```

## Behavior

- `source` says where the title and icon come from: `app`, the App's registered name and icon; `site`, the page's domain; `object`, the app's own object. A page never names its own tab: what it calls itself is `pageTitle`, after the domain, on the front tab only and only where there is room.
- The title and icon come from the object live, so a renamed object or a task's new status shows at once.
- A task's tab is its reference and its title. In a narrow tab the place gives way first (`#launch-week:`, `dm:@Martin:`), and the number stays with the start of the title; a place squeezed to a stub is dropped. A front tab that has to give way loses its icon before its title.

```example
tab/compositions/task-reference
```

- A site's domain is cut at its start, never its end, as SiteDomain does; on http, Not secure goes before it.

```example
tab/compositions/site
```

- The menu opens from the front tab's ⌄ (under the tab), a right-click (at the pointer), Shift+F10 or the context-menu key (under the tab, its first item highlighted), and a 500ms touch hold lifted without moving (under the tab). A hold that moves is a drag; the menu never opens while the finger is down, unlike other items with a menu ([States](../../../../../design/foundations/states.md#dragging-on-a-touch-screen)). When it closes, focus goes back to the tab, unless `menuHandsFocus` says the chosen item moved it on.
- `onClose` gets the tab's `value`: the ×, Delete or Backspace on the focused tab, and a middle click. A pinned or squeezed tab doesn't close.
- The front tab always stays in the bar: the width fit never hides it.
- TabBar sets each tab's width, which tab is in front (its `value`) and how much the tabs show (its `density`); a Tab never sizes itself beyond its caps (200px, 120px title only).

## Content

- The title is the object's own: a document's or a task's title, an App's registered name, the site's host as `URL.host` gives it. Never a page's own title in place of the domain.
- Write a task's reference as the app writes it: `#launch-week:#25`, `dm:@Martin:#3`.
- Pass translations as `messages`; the defaults are English ([UI writing](../../../../../design/content/writing.md)).

## Accessibility

- Each tab is a `role="tab"` in the bar's tablist ([Tabs](../tabs/tabs.md#accessibility)); its accessible name and tooltip are its whole name with its states: "#launch-week:#25 Ship the tab bar, 2 new", "docs.example.com, pinned", "Board, waiting to sign in".
- ArrowLeft and ArrowRight move between tabs, Enter or Space brings one to the front, Delete or Backspace closes it, Shift+F10 or the context-menu key opens its menu. The ⌄ and the × aren't in the Tab order: the keyboard reaches both through the tab.
- Closing the focused tab removes it: the app moves focus to the tab that comes to the front.
- The ⌄ is named Tab actions and has `aria-haspopup="menu"`; the × is named Close and the tab's name. The menu is named after the tab.
- The count, the dot and the key are hidden from assistive technology: the tab's name says them.
- The bar has no tab panels of its own. To link a tab to what it shows, give the Tab an `id` and `aria-controls`, and the pane's `PaneBody` `role="tabpanel"`, that `id`'s target and `aria-labelledby` the tab's `id` ([Pane](../pane/pane.md#accessibility)). A Tab puts `id`, `aria-controls` and `aria-describedby` on its `role="tab"` element; its other props go on its wrapper.

## Rules

- Put nothing of the object's on its tab but its icon and title: its actions go in its row's ⋯ or, for a page, at the top of the tab's menu.
- Give only the front tab a ⌄; it only ever opens the tab's menu.
- Never open the menu on a touch hold while the finger is down: it opens on lift, so a hold that moves can be a drag.
- Draw a site's domain only through `source="site"`, never as a plain title: a domain cut at its end can pass for another site.
