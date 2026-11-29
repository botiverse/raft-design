---
title: Pane
summary: One pane beside a conversation — its TabBar, the front object's row of buttons with its one ⋯, and its content.
status: experimental
aliases: [PaneRoot, PaneToolRow, PaneBody, Editor group, Tool row]
layer: core
category: layout
related: [tab-bar, pane-grid, fit-toolbar, panel, dropdown-menu]
---

# Pane

A pane holds one object at a time from its tabs: its [TabBar](../tab-bar/tab-bar.md), then the front object's row of buttons (only where the object has buttons of its own), then its content. `PaneRoot` is the pane, `PaneToolRow` the row and `PaneBody` the content ([Tabs and panes](../../../../../design/patterns/tabs-and-panes.md)).

```example
pane/compositions/preview
```

## When to use

| Situation                                                   | Use                                                             |
| ----------------------------------------------------------- | --------------------------------------------------------------- |
| An object open beside a conversation, with tabs             | Pane                                                            |
| A side panel with a header of its own (a thread, a profile) | [Panel](../panel/panel.md)                                      |
| Several panes side by side or stacked                       | [PaneGrid](../pane-grid/pane-grid.md), with a Pane in each cell |

## Anatomy

- `PaneRoot`: the pane, a column. `focused` marks the pane the keyboard and the app's shortcuts act on (`data-focused`).
- A `TabBar`.
- `PaneToolRow`: the front object's row. Its buttons are a [FitToolbar](../fit-toolbar/fit-toolbar.md) named by `label`; the object's ⋯, from `menu`, sits after it. Optional.
- `PaneBody`: the content, which fills the rest. A page laid over the pane from a fixed layer takes this box.

## Behavior

- The row holds the object's own buttons, as its row has them today, nothing invented, then one ⋯ at its end with the object's actions, for every kind of object. A page's row (an App's or a web page's) is its head bar of today, an App's included, or its address row, and its ⋯ holds the page's actions: Copy link address, Open in browser, Reload, and Mute or Unmute. The tab's menu holds none of them.
- The row never holds the pane's controls: Maximize is on the TabBar, Close and Move in the tab's menu.
- As the pane narrows, the buttons give way in the order the module gives them, labels first, then into the toolbar's More, as FitToolbar does. The ⋯ never folds.
- When the ⋯ closes, focus goes back to it, unless `menuHandsFocus` says the chosen item moved it on: a dialog, a panel, a find bar.
- A pointer press anywhere in a pane is the app's to turn into focus, with `onPointerDownCapture` on `PaneRoot`; opening a menu doesn't move it.

## Content

- Name the row after its object: "Document tools", "Page tools", "Task tools".
- Name the ⋯ as the object's ⋯ is named today: More actions by default, Task actions for a task.

## Accessibility

- The row is a toolbar: one Tab stop, the arrow keys inside ([FitToolbar](../fit-toolbar/fit-toolbar.md)). The ⋯ is the next Tab stop, a button with `aria-haspopup="menu"` and a tooltip.
- Moving between panes (F6 and Shift+F6) is the app's; it sets `focused` and marks the pane once.
- `PaneBody` is a plain box. While it shows the front tab's content, give it `role="tabpanel"`, the `id` the tab's `aria-controls` names, and `aria-labelledby` the tab's `id` ([Tab](../tab/tab.md#accessibility)).

## Rules

- Put at most one ⋯ in a pane, at the end of its row, with the object's actions only.
- Leave the row out for an object with no buttons of its own; don't draw an empty row.
- Never put Maximize, Close or Move in the row.
