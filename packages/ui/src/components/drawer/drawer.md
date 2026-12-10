---
title: Drawer
summary: A panel that slides in from the right for details and settings people look at for a while, and on a phone a bottom sheet for picking a place to go or reading a short explanation.
status: stable
aliases: [Sheet, BottomSheet]
layer: core
category: overlays
related: [dialog, form-section, dropdown-menu, preview-card, thread-panel]
redirectFrom: [decisions/0022-floating-drawers-and-sheets, decisions/0027-modal-drawer-scrim]
---

# Drawer

A drawer slides in from the right with details and settings that people look at for a while, scroll and edit apart from what is behind it, such as which of Linear's connections an agent uses (Linear for this agent). The page stays in place behind it, under a scrim. Details read together with a conversation, such as a channel's details, a thread or a profile, are not a drawer: they are a column beside the conversation, with no scrim, so the conversation stays in view and in reach while they are open (stdrc, 2026-11-10, #proj-raft-ui:dae8db07; [Page structure](../../../../../design/patterns/page-structure.md#sidebar-and-side-panel)). On a phone the same component rises from the bottom as a bottom sheet: to pick a place to go, or to read a short explanation with one button.

```example
drawer/compositions/responsive-placement
```

## When to use

| Situation                                                            | Use                                                                                                                                                                                                                                |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Details or settings people read, scroll and edit on their own        | Drawer, from the right                                                                                                                                                                                                             |
| Details read while talking: a channel's details, a thread, a profile | A column beside the conversation, not a drawer: a scrim would hide the conversation people read them with ([ThreadPanel](../thread-panel/thread-panel.md), [Panel](../panel/panel.md))                                             |
| A large form filled in one pass: registering or editing an app       | The wide [Dialog](../dialog/dialog.md), not a wide drawer ([Forms](../../../../../design/patterns/forms.md#the-large-form-dialog))                                                                                                 |
| Switching server, on a phone                                         | Not a drawer: a popover under the top bar ([Navigation](../../../../../design/patterns/navigation.md#servers)). Working now is a popover, on a phone too                                                                           |
| A sentence or two and one button, on a phone                         | A bottom sheet                                                                                                                                                                                                                     |
| Acting on one thing                                                  | A menu ([DropdownMenu](../dropdown-menu/dropdown-menu.md), [ContextMenu](../context-menu/context-menu.md)), never a bottom sheet                                                                                                   |
| Picking a value, such as sort order or status                        | The list of a [Select](../select/select.md), or radio items in a menu                                                                                                                                                              |
| A page of a list's filters, on a phone                               | A bottom sheet: the fields, then a field's values as a page pushed in it, with Back and Done ([FilterMenu](../filter-menu/filter-menu.md#on-a-phone))                                                                              |
| Confirming                                                           | A [Dialog](../dialog/dialog.md#variants) at `size="sm"`; [AlertDialog](../alert-dialog/alert-dialog.md) only for the confirmations a product lists ([Choosing a component](../../../../../design/components/overview.md#overlays)) |
| A glance on hover                                                    | [PreviewCard](../preview-card/preview-card.md)                                                                                                                                                                                     |

## Anatomy

- `Drawer`: the root. Its `swipeDirection` sets the edge it comes from. Required.
- `DrawerTrigger`: the button that opens it.
- `DrawerContent`: the surface, portaled, with the scrim (`DrawerOverlay`) behind it when the drawer is modal. Required. It is `layer-popover` with a `line-seam` edge and `shadow-float`, like every other popup, not an ink border and a hard shadow: every floating surface uses the same shadow ([Elevation](../../../../../design/foundations/elevation.md)). It is one surface from the grab handle down: the regions that span its width (a head, a list, a foot) paint no surface of their own, while cards and fields in them keep theirs. A [Panel](../panel/panel.md#rules) inside it, its `PanelHeader` and `PanelFooter` included, takes the drawer's `layer-popover` by itself, and `PanelHeader` keeps its `line-seam` (artin, 2026-11-25, #proj-workspace:f6de4a2b).
- `DrawerHeader`: the title row. In a drawer from the right it is the header height (44px on a desktop, 56px on a phone), with a `line-seam` under it and `DrawerClose` at its end.
- `DrawerTitle`: the title. Required, unless the content has an `aria-label`.
- `DrawerDescription`: a helper sentence under the title, only for a consequence (`consequence`), who sees it or whom it affects (`audience`), or how to recover (`recovery`). It takes only a `HelperText`, made with `helperText(content, { why, about })`, and renders its `why` and `about` as `data-why` and `data-about` ([Writing › Helper text](../../../../../design/content/writing.md#helper-text)).
- `DrawerBody`: the content. It scrolls between the header and the footer, which stay in place: natively in a bottom or top sheet, and in a drawer from the right natively, or under raft-ui's scrollbar with `unstable_scrollArea` ([Scrolling in a ScrollArea](#scrolling-in-a-scrollarea)).
- `DrawerFooter`: the bottom bar. In a drawer from the right it has a `line-seam` over it.
- `DrawerActions`: the buttons in the footer, in a row at the end in a drawer and stacked full width in a bottom sheet, where a ghost Cancel takes a frame ([Button](../button/button.md#which-color)).
- `DrawerClose`: closes the drawer. Without children it is the × icon button; with `render` it turns another button into a close button.
- `DrawerPortal` and `DrawerOverlay`: lower-level parts.

## Variants

| Variant                           | Use for                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------ |
| `swipeDirection="right"`          | The drawer: details and settings on desktop, at most 420px wide and the full window height |
| `swipeDirection="down"` (default) | The bottom sheet, on a phone                                                               |
| `snapPoints`                      | A bottom sheet that opens to a summary and expands to its full height                      |

```example
drawer/compositions/bottom-sheet
```

```example
drawer/compositions/snap-points
```

### Scrolling in a ScrollArea

In a drawer from the right, `DrawerBody` scrolls natively, so on Windows, and on a Mac set to always show scrollbars, a long body draws the platform's scrollbar, which takes room from the body's width when it appears. With `unstable_scrollArea` the body is a [ScrollArea](../scroll-area/scroll-area.md) instead: it scrolls the same way and draws raft-ui's scrollbar, which takes no room and looks the same on every platform and in both themes. The drawer at the top of this page uses it.

- It is opt-in for now and becomes the default in a later minor release, together with the same prop of [DialogBody](../dialog/dialog.md#scrolling-in-a-scrollarea). Nothing else about the body changes, so when it is the default, delete the prop.
- It applies to a drawer from a side (`swipeDirection="right"` or `"left"`) only. A bottom or top sheet ignores the prop, and `wrapperClassName` with it: its body is the same element with the same classes as without it. A bottom sheet is a phone surface, where the platform's scrollbar lies over the content, takes no room and shows only while scrolling, so raft-ui's scrollbar would add nothing there; and a downward drag at the top of a sheet's content has to start closing the sheet, which a ScrollArea's hold on the scroll at its ends could change. So a responsive drawer can pass the prop always: it takes effect only from a side.
- A bottom or top sheet's body scrolls natively by its own classes, so a sheet whose content grows past its 82% of the window needs no class for it ([Behavior](#behavior)). A body that already has `min-h-0 overflow-y-auto` of its own, or is a ScrollArea given through `render`, scrolls as it did, and the classes can be removed.
- The body is still the element with `data-slot="drawer-body"`. It takes `className`, `ref`, the native props, `render` and the children as before, and is still the flex column the children are laid out in, so a layout written on it (`className="gap-4"`) is unchanged, and nothing is put inside it beside its children. Its padding is still its own and scrolls with the content. It uses ScrollArea's [absolute gutters](../scroll-area/scroll-area.md#gutters-position): a frame, `data-slot="drawer-body-frame"`, is rendered around the body and holds the scrollbar.
- The frame, not the body, is the child of `DrawerContent`, between `DrawerHeader` and `DrawerFooter`. A class that sizes the body in the drawer (`max-h-*`, `h-*`, `flex-*`) goes in `wrapperClassName`, which is the frame's; padding and layout stay in `className`. `render` replaces the body, not the frame, which is always a `<div>`. A selector of your own that reaches the body as a child of the content (`[data-slot=drawer-content] > [data-slot=drawer-body]`) no longer matches: select the frame, or the body as a descendant.
- The body is a Tab stop only while it overflows and holds nothing that takes focus, as a native scroller is. A form adds no stop: Tab goes from the header to the first field, and the keyboard scrolls the body from whatever inside it has focus. A long text that is only read can be reached with Tab and scrolled with the arrow keys and Page Down. A `tabIndex` of your own wins.
- A scroll that reaches the body's end stops there, and a Mac trackpad or iOS still bounces the body (`overscroll="contain"`, as in a [Panel](../panel/panel.md#anatomy)).
- The body scrolls sideways too when something in it is wider than it (a wide table, a line that doesn't wrap, a `<pre>`, an image), as the native body does: the drawer, its header and its footer keep their width, and a horizontal scrollbar shows along the body's bottom edge, over the footer. A body with nothing wider than itself scrolls down only and draws no horizontal scrollbar. Sideways, the whole body moves, its fields with the wide part, so for a wide table prefer `TableScroll` ([Table](../table/table.md#wide-tables)) around it: then only the table scrolls.
- Swiping toward the drawer's edge still dismisses it from anywhere on the body, and a vertical drag on the body scrolls it without moving the drawer. While the body holds something wider than itself, a sideways drag is the body's first, with the prop and without it: a drag away from the edge scrolls it, and a drag toward the edge dismisses the drawer only while the body is at its start, and scrolls it back otherwise.
- The frame is a stacking context of its own, as every ScrollArea is: a popup given a `container` inside the body is drawn under the drawer's header. Leave popups where raft-ui portals them; they still stay under the header and above the drawer's bottom edge ([Behavior](#behavior)).

## Behavior

- A drawer slides in from its edge with `ease-slide`. It is the only overlay that moves, because the slide shows where it came from ([Motion](../../../../../design/foundations/motion.md#usage)).
- It slides in however it was mounted: opened after it mounted, or mounted already open (`open` or `defaultOpen`, a lazy or conditional mount, a fresh `key`). Base UI plays the enter only when `open` turns true after the root mounted, so `Drawer` mounts closed and opens one commit later, before the first paint; otherwise it would show at once, and with snap points at its full height before dropping to its snap point (#proj-frontend:#121). [Dialog](../dialog/dialog.md#behavior), [AlertDialog](../alert-dialog/alert-dialog.md#behavior) and [Lightbox](../lightbox/lightbox.md#behavior) wait the same commit, so surfaces mounted open together still stack in their order.
- A modal drawer puts the same scrim as a dialog over the rest of the page: the page can't be used while the drawer is open, and the scrim says so. A click on the scrim closes it. A bottom sheet has the scrim too.
- Swiping toward its edge dismisses a drawer.
- A drawer opened from a drawer stacks on top of it, and the one below steps back.
- On a phone, a drawer from the right fills the screen and works as a page: no ×, and Back at the top left.
- A bottom sheet rises to at most 82% of the window height, with `radius-dialog` on its top corners, and keeps clear of the home indicator.
- A sheet's body scrolls when its content is taller than that: the header stays at the top of the sheet and the footer at its bottom, and the body scrolls between them with the platform's scrollbar. A sheet with less content is as tall as its content and draws no scrollbar. A drag up on the body scrolls it. A drag down closes the sheet when the body is at its top, and scrolls the body back when it is not; a drag down on the header or the grab handle always closes the sheet. What you write in the body keeps its height when the body scrolls, in a sheet as in a drawer from a side: the body is a flex column, and its children don't shrink, so a row of a fixed height stays that tall. A child that is meant to shrink and scroll inside the body instead, such as a list under a fixed lead, takes `flex-1` (or `shrink`) with `min-h-0`; `min-h-0` alone no longer shrinks it.
- A sheet with `snapPoints` scrolls its body only at its full height (the snap point `1`). Below it the lower part of the sheet is under the window's edge, and a drag up on the body raises the sheet to its next snap point, so there the body is cut at the sheet's bottom edge and doesn't scroll. A sheet whose snap points don't include `1` never scrolls its body: keep its content within its tallest snap point.
- A Select or Combobox list, a menu or a popover opened from a field in a drawer stays under its `DrawerHeader` and above its bottom edge, or the top of the on-screen keyboard when that is higher: it flips and shrinks there instead of covering the head, as in a dialog's phone sheet ([Dialog](../dialog/dialog.md#popups-in-a-sheet)). Across, it keeps to the window, so a menu in a 420px drawer may still reach over the scrim. A popup anchored in the head, such as a tooltip or a menu on a head button, is left alone and keeps to the window as outside a drawer: it opens where it asks to, since held under the head it would cover the drawer's content. One anchored in the body is always bounded, however short the drawer: the list takes the larger side of its field and its rows scroll. A list let over the head would cover it, or, portaled into the drawer's scrolling body, be drawn under it, where its first rows can't be pressed. A `collisionBoundary` passed to the popup wins; `"clipping-ancestors"` opts it out.

```example
drawer/compositions/nested-close-callback
```

## Content

- Title it with the words of the button that opened it ([Writing](../../../../../design/content/writing.md#actions-and-their-dialogs)).
- In a bottom sheet, write the explanation in one or two sentences, as a `HelperText` in `DrawerDescription` when it names a consequence, who sees it or how to recover (otherwise as body text), and its button as one action in sentence case: Got it.

## Accessibility

- Drawer wraps the Base UI Drawer. It provides the `dialog` semantics, the focus trap of a modal drawer, Esc, swipe to dismiss, and focus return to the trigger.
- Give every drawer and bottom sheet a title: a visible `DrawerTitle`, or at least an `aria-label` on `DrawerContent`.
- The × of `DrawerClose` is labeled "Close". On a phone, give the Back button that replaces it an `aria-label` ("Back").
- The grab handle is hidden from assistive technology. Never make swiping the only way to close: keep ×, Back or a button in the sheet.

## Rules

- Keep a drawer to 420px at most. A form that needs more room is the wide [Dialog](../dialog/dialog.md).
- Make the × the same icon button as in a panel header, with the same icon size, and put it last in `DrawerHeader`: its icon box ends on the margin, and a Back that replaces it on a phone starts on it ([Alignment](../../../../../design/foundations/alignment.md#the-ends-of-a-header)).
- Keep a drawer's head to one line: the title and at most one item beside it on the same line, such as a tag (Default) or what it belongs to (the agent's handle in muted Space Mono, truncating before the title does). Never put a second line under the title: what would go there is in the body, where people read or edit it, so a drawer's head stays one line (stdrc, 2026-11-03).
- Put the buttons in the footer, never in the header. They are `size="lg"` (44px on a phone, 34px on a desktop): Cancel first, Save last ([Forms](../../../../../design/patterns/forms.md#forms-in-a-dialog)).
- Split a long form in a drawer into [FormSection](../form-section/form-section.md) parts, the same sections as in the wide dialog, and save them all together with the footer's Save.
- Under each yes-or-no checkbox in a drawer form, add a line that says what happens when it is unchecked. It is a checkbox, not a switch, because the form is saved ([Forms](../../../../../design/patterns/forms.md#forms-in-a-dialog)).
- Give every bottom sheet a grab handle at its top edge: a 36 × 4px bar in `line-seam` with round ends, as every platform draws one. `DrawerContent` draws it on every `swipeDirection="down"` sheet, content-sized or with snap points, so don't draw one of your own; before 2026-11-02 it drew it only with snap points, and a content-sized sheet had none (Ferry, onboarding v3) ([Shape](../../../../../design/foundations/shape.md#principles)).
- In a bottom sheet list, make each row 52px tall, with a 20px icon and the label in `text-body`, medium. Mark the current row with a check mark and bold text.
