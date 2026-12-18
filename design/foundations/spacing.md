---
title: Spacing and sizing
summary: The 4px spacing grid, hit targets, control and row heights, avatar sizes, header heights and layout widths.
redirectFrom: [decisions/0005-56px-headers-and-rail]
---

# Spacing and sizing

Raft spaces everything on a 4px grid and sizes everything people touch to at least 44px. Headers share one height across a screen, so the seams under them line up.

## Principles

- **Space on the 4px grid.** Use Tailwind's spacing scale: 4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px.
- **Touch targets are at least 44px.** A control that looks smaller is padded up to 44px by its hit area, not by its drawing.
- **Headers line up.** Every header on a screen has the same height, so the seam under each one runs as one line.
- **The same kind of thing is the same size across an app's tabs.** Size an element by what it is to the person using the app, not by the component that draws it ([The same kind, the same size](#the-same-kind-the-same-size)).

## Spacing

- Use the 4px steps for all spacing between and inside components.
- Inside small pieces (chips, the gap between a pixel and its word, tags) a half step of 2px is allowed: 6px and 10px.
- Inside a track that hugs its items, a segmented control or a toggle group, the items sit 3px from the track and 3px apart: the track's own inset, which the 4px grid doesn't divide.
- Inside a frame, siblings that can each show a fill (the buttons of a toolbar, the segments of a segmented control, the chips and buttons in a field) sit as far apart as they sit from the frame: 4px in a floating toolbar, 3px in a segmented control, 6px in a field. The toolbar for selected items holds standalone buttons instead: 4px apart with a mouse, touching by touch, where each 44px button is its own tap, with a head's air at its ends ([Shape](./shape.md#inside-a-frame)). A different gap between them would be one more distance for the eye to compare ([Shape](./shape.md#inside-a-frame)).

## Timeline rhythm

A conversation is read top to bottom, so the space between its lines is what tells a reader where one turn ends and where a new part of the conversation begins. The timeline uses three distances and no others, each measured from text to text (the last line of one thing to the first line of the next), because that is the gap the eye compares:

| Step | Distance | Between |
| --- | --- | --- |
| Row | 8px | Two rows of one turn: a continuation row under the row it continues ([MessageItem](../../packages/ui/src/components/message-item/message-item.md#behavior)). |
| Message (`timeline-gap-message`) | 16px | Two turns: a message and the next sender line, a message and an event line ([SystemMessage](../../packages/ui/src/components/system-message/system-message.md)), two event lines. |
| Section (`timeline-gap-section`) | 24px | A boundary: either side of a date line, measured to its rule; from the top of the list to its first line; from the last line to the composer's frame. |

- **One step per kind of break.** Within a turn is tighter than between turns, and a boundary is one step wider than both, so a date line reads as a new day and not as one more message. The steps sit on the 4px grid, each one 8px wider than the last.
- **A boundary is the same on both sides.** A date line sits 24px from the text above it and 24px from the sender line below it. When the space under a line was larger than the space over it, the line looked attached to the message above.
- **The last message never sits on the composer.** The composer is a heavy frame; at the message step it read as touching the last line. From the last line to the composer's frame is a section step, the same as from the top of the list to the first line.
- **Every row carries its own insets, and a boundary takes them back.** A row keeps the row inset (`timeline-row-inset`, 4px) above and below its text: the reach of its hover and selected highlight. The first row of a turn adds 8px above that, a transparent border the highlight doesn't paint, so every turn starts 12px above its text (`spacing-timeline-lead`). A date line subtracts the inset of the row above it and the lead of the row below it from its own padding, so a row never has to know what comes next, and the distances stay right whatever sits on either side.
- **The edge the messages scroll under fades.** Wherever content scrolls under an edge, the edge fades instead of cutting it ([Edges fade](#edges-fade)). The list's bottom edge, over the composer, fades from the panel's color to transparent over the section step, 24px, at all times (`MessageListEndFade`, [MessageList](../../packages/ui/src/components/message-list/message-list.md)): a message scrolled under it softens, and at the end of the list it lies over the empty end and shows nothing. The line of who is about to post sits on the same fade and has none of its own.
- **A line that floats over the end of the list doesn't move it.** The line of who is working or about to post adds its own height to the end of the list while it shows, so the last message stays whole above it ([Working agents](../people-and-agents/working-agents.md#who-is-working-here)); Back to bottom shows only while the end is out of view, so it never covers the last message.
- **Products don't write these numbers.** Components read the timeline tokens; a product that builds its own list top or end uses only `pt-timeline-start` above the first row (the section step less the lead every row brings, the history notice included) and `pb-timeline-end` (the section step less the last row's inset) under the last row. `timeline-turn` and `timeline-lead` are for the components; adding them up in a product is how the old gaps drifted.

```tokens
timeline
```

## Edges fade

Where content is cut, by a fold, by the edge of a strip that scrolls or by a column narrower than its content, its edge fades out instead of stopping on a hard line, so the cut reads as "there is more" and not as a clipped line. A fade has two lengths and no others:

| Length | Value | Utility | For |
| --- | --- | --- | --- |
| Content (`fade-content`) | 48px, about two lines | `mask-fade-b`, `mask-fade-t` | Content cut across its height: a long message or a forwarded bundle folded, a glimpse of hidden history |
| Edge (`fade-edge`) | 24px | `mask-fade-x`, `mask-fade-b-edge`, `mask-fade-t-edge` | The sides of a strip that scrolls sideways (tabs, a row of slots), a fold too short to give 48px to the fade, and a clipped column's end: the content of a column narrower than its content's minimum, under its head ([The channel's side columns](../patterns/responsive.md#the-channels-side-columns)) |

- **A fade is a mask, never a color gradient.** The utilities fade the content itself (`mask-image`), so whatever lies behind it, a row's hover or located fill, a card, a tint, shows through the fade unchanged. A gradient from the surface's color to transparent only matches one background, and bands over every other.
- **A fade shows the cut box's own color, never what lies behind it.** A clipped column fades into the column's own color, the fill it lays under its content: the mask goes on the content inside the column, never on the column, so nothing behind the column (the window, the next column) shows through. (artin and Lagoon, 2026-11-19, mobile #5016, #proj-raft-ui:#270)
- **A web view or a preview that fills its section is cut, never faded.** An Artifact, an App or a file preview, and an image or a video previewed on its own, stop on a hard line at the cut: their own edge already reads as cut, and a fade over them only lays a band of the surface across them, a glow on dark media. They are the layer the column masks, so they opt out of the mask. Images and videos inside content (a message, a list) are part of that content and fade with the text around them into the column's color, and so does an Artifact drawn as text (Markdown), which is not a web view. (artin and Lagoon, 2026-11-19, mobile #5016, #proj-raft-ui:#270)
- **A column cut by the screen's end edge is cut, never faded.** A clipped column fades where it gives way to the next column; the last column in the row, against the window's end edge, stops on a hard line there, text and lists too. The screen's edge is itself an edge the reader sees, so the cut already reads as cut; a fade there only dims the content. (artin and Lagoon, 2026-11-19, #proj-mobile:63e3c4b4)
- **`mask-fade-x` fades only the side that hides something.** It reads `data-overflow` on the same element, `start`, `end` or `both`, and draws no mask without it, so a strip that fits has no fade. The component that scrolls sets the attribute with `useOverflowEdges` (Tabs does); never measure the overflow again in an app, nor write the fade as an inline gradient.
- **Put the mask on the box that is cut.** `mask-fade-b` goes on the element with the fold's `max-height` and `overflow-clip`, not on a layer laid over it.
- One exception: the end of a message list fades with `MessageListEndFade`, a layer of the panel's color over the list's bottom edge ([Timeline rhythm](#timeline-rhythm)). It lies beside the scrolling list, on the panel's own color, under the jump controls, and a mask on the list's viewport would fade its scrollbar too.

## Hit targets

- Make every touch target at least 44px in both directions.
- Extend a control that looks smaller than 44px, and a text button, with a transparent pseudo-element to 44px.
- Don't extend inline links and reference chips in running text: they follow the line of text.
- The rows of a popup list are the one exception: an option of a Select, a Combobox or a ComboboxSelect, an item of a DropdownMenu or a ContextMenu, and a row of the server tab's popover on a phone ([MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md#the-server-tab)) are 36px with one line on a touch screen and 34px with a mouse, the desktop row height ([Forms](../patterns/forms.md#option-height)). They touch each other edge to edge, so their hit area can't reach past the row to 44px. They stay that short because:
  - Each row spans the whole width of the popup, so a tap a few pixels off still lands on a row.
  - A tap on the wrong row only moves the highlight or chooses the neighbor, which people see and can change. It never does anything that can't be put back: a menu item that deletes, stops or removes something opens a confirmation first ([Feedback](../patterns/feedback.md#confirming)). Keep such an item apart from the others, after a separator.
  - Rows of 36px (34px on a desktop) keep more of the list in view.
- Desktop controls used only with a pointer may be smaller. A desktop has one row height, 34px (`row-height`): sidebar rows 2px apart, their state shape as tall as the row ([Lists](../patterns/lists.md)), menu options and compact task and file rows. Rail items are 36px, the floating toolbars (the message hover toolbar, the text-selection toolbar) 42px high with buttons at the control height, 34px, 4px inside ([Button](../../packages/ui/src/components/button/button.md#inside-a-floating-toolbar)), and an icon button in a bar 28px (`bar-button-size`: a head's actions and its ×, the composer's icons), the size of the header's icon tile, so a head's tile and buttons share one size and one centre line. Their hit area still reaches 44px.
- A row's actions are 28px with every pointer: an icon-only action on a line of a row or a card, such as a comment header's More or a list row's trailing action, is a Button at `icon-sm` (`row-action-size`), the bar button's size with a mouse. It stays 28px on a touch screen too, since a 44px or 32px box would push a line of text apart, and its hit area reaches 44px with a transparent `::after` ([Button](../../packages/ui/src/components/button/button.md#row-actions)). A line has at most one, at its end: its target reaches 8px past each side, so a second row action beside it would overlap, and goes in its More (⋮) instead.
- On a desktop, a default control is 34px, read with a pointer from further away, and it is the one desktop size of a field, a select, a Button, a tab, a selected segment, a menu or popover option, a sidebar row, a compact list row and a floating toolbar's buttons, so they line up wherever they meet (stdrc, 2026-11-04; Feishu's 32px before). A desktop here is a screen from 768px (where the desktop layout begins) whose main pointer is a mouse or a trackpad, `(width >= 48rem) and (pointer: fine)`: density follows the input, not the width. A tablet used by touch keeps the phone's 44px controls and 16px field text, which also keeps iOS and iPadOS from zooming into a field on focus; an iPad with a trackpad reports a fine pointer and gets the desktop sizes. A button at 34px still overhangs to a 44px hit area (`after:-inset-y-control-hit`, plus its 1.5px border, because an overhanging `::after` is measured from inside the border), because a laptop can have a touch screen too; a field doesn't, since it is wide and its height is the target. A field in a toolbar row is the exception by touch, where it is 32px: its input reaches 44px like a button's hit area ([Heights](#heights)).

## The same kind, the same size

Someone moving between an app's tabs compares what they see. Two lists that look like the same kind of thing but are sized differently read as a mistake, whatever each one's reason was. So within one app, elements of the same kind on the screens someone reaches from the tab bar or the rail are the same size: the same height, type size and icon size. Which kind an element is follows what it stands for, not where it appears or which component draws it ([Rows](../components/overview.md#rows)).

- In Raft Chat several phone lists are one kind, a list of places, drawn with one row ([Raft Chat](../products/raft-chat/README.md#lists-of-places)): change one and you change them all.
- The rule holds within one app, not across them. Another app with different interaction may size the same component differently: an app built around its settings can give a settings row more room than Raft Chat does. A size belongs to the app's context; a component's doc gives the size it has where the app uses it.
- So the heights below are what Raft Chat uses today. Before changing one, find every screen in the app that shows the same kind of element and change them together.
- Pin a shared size with a test that compares the screens, not with a fixed number.

## Heights

| Element | Height |
| --- | --- |
| Control, default (`control-height`): Input, InputGroup on its own (a form, a dialog), Select, Combobox, Button at `lg` and `icon-lg`, a panel action on a phone and a touch screen (on a desktop a panel action is a 28px bar button) | 44px on a phone and a touch screen, 34px on a desktop |
| Row action (`row-action-size`): Button at `icon-sm`, an icon-only action on a line of a row or a card | 28px with every pointer, its hit area 44px |
| Control, small: Button at `md` and `icon-md`, a filter trigger, a field in a toolbar or a filter row (InputGroup at `md`), a tab, a segment of a segmented control, a floating toolbar's button | 32px on a phone and a touch screen; the control height (34px) on a desktop |
| Full-width call to action (`control-height-cta`, Button at `xl`) | 52px on a phone and a touch screen, 40px on a desktop |
| Phone list of places (Home, Members, the Settings list): the sidebar row | 44px |
| Row with an avatar and a preview: a conversation, a person, an agent ([ListRow](../../packages/ui/src/components/list-row/list-row.md); a search result and an Activity or Inbox item, [InboxItem](../../packages/ui/src/components/inbox-item/inbox-item.md), are the same kind) | At least 56px on a phone and a touch screen, and 8px above and below its content with every pointer (`list-row-min-height`, `list-row-inset`, shared with the apps): the whole row is the target, so it needs no air of its own past 44px, and about one more conversation fits on a phone screen. With a mouse a row has no floor, so a two-line one is 56 to 60 (stdrc, 2026-11-04, for Activity and search). ListRow's own rows are the same kind and follow it: they kept 64px and 12px with a mouse only because nobody had ruled, and one kind of row at two densities on one desktop read as two kinds (Jasper, 2026-12-10, #proj-raft-ui:#293) |
| Settings row inside a settings page ([ListRow](../../packages/ui/src/components/list-row/list-row.md) `plain`) | 12px (`settings-row-inset`) above and below its tallest part: 46px with one line and a switch on a desktop, 54px on a phone |
| Radio row | At least 44px |
| Selection control: a switch; a checkbox and a radio | A switch is 50 × 30px on a phone and a touch screen and 38 × 22px on a desktop, macOS's regular switch (`switch-width`, `switch-height`); its strokes and the 1px of track around its knob are the same at both sizes. A checkbox and a radio are 20px everywhere. On its own, a checkbox's or radio's hit area is 44px tall on a touch screen; in a `<label>` row it reaches half the gap to the next option, and the label is the target. Centered on the label's first line; at the end of a settings row, on the whole row ([Alignment](./alignment.md#a-control-and-its-label)) |
| Option in a popup list, menu item (`option-height`) | 36px with one line on a touch screen, 34px with a mouse ([Hit targets](#hit-targets)); taller with more, at the same padding ([Forms](../patterns/forms.md#option-height)) |
| Header (`header-height`): the phone top bar row, panel header, sidebar header, rail header, drawer header, a dialog's bar, a side section's head (also when the section is folded to it) | The control height plus the header air: 6px above and below on a phone (56px), 5px on a desktop (44px). By touch from 768px (a tablet, an unfolded foldable, a phone held sideways that wide; the apps from 744pt) 48px: a 36px bar button with 6px above and below (artin, #wg-mobile-sync:#265; Raft 1.29). One line (a title and at most one item beside it) |
| A line of the toolbar over a list ([Page structure](../patterns/page-structure.md#a-page-of-a-list)) | On a desktop the header height, 44px with its seam: 5px air, the 34px controls, 4px air and the seam. On a phone and a touch screen 49px: 8px air, the 32px controls, 8px air and the seam. A second line adds 8px and a control: 86px for two lines on a desktop, 89px on a phone. The air is measured on the controls: a segmented control's segments are the control and its track a tint behind them, so the track's 3px takes 3px of the air above and below, and Board / List keeps the line at 49px, not 55 (Jasper, 2026-12-10, #proj-raft-ui:#293: segments the size of every other tab and a toolbar the height of every other list's) |
| Web top bar, desktop app title bar | 44px, the desktop header: 34px items (`frame-item-height`, the control height) with 5px above and below |

- **A field in a toolbar or a filter row takes the row's button height** (InputGroup `size="md"`): 32px on a phone and a touch screen, like the `md` buttons and filter triggers beside it. Every touch control keeps a 44px tap area; an `md` field keeps it with its input, which takes taps 6px past the box above and below, so keep at least 6px between it and the controls above and below it, as with a Button at `md`. A PickerTriggerButton and a segment of a SegmentedControl keep theirs as a Button at `md` does, with a transparent `::after` 6px past the box above and below. A segment's reaches up and down only, 3px past its track, because the segments sit 3px apart and their tap areas must not overlap. With a mouse they are the control height, 34px, and take no taps past the box. A field on its own, in a form or a dialog, keeps the control height. On a tablet held landscape, a 44px search field next to 32px filter triggers and a view switch read taller and heavier than everything else in Raft Artifacts' filter row (xxchan, 2026-11-06, #proj-workspace:68999338): a row is read as one line of controls, so they share one height, and the tap area, not the drawing, is what keeps the field easy to hit ([Hit targets](#hit-targets)). Its text stays 16px, so iOS still doesn't zoom into it on focus.
- **Make a phone's toolbar line 49px, not a header's 56px.** It is a row of controls, not a header: 32px controls with 8px above and below make a 48px row to touch, as Material's chip rows are 48dp. And a phone's toolbar often takes two lines, 89px rather than 97px, which leaves one more row of the list in view (stdrc asked Jasper to decide from research, #proj-raft-ui:f9756e85, 2026-11-10; it was a header, 57px with its seam, before).
- Size a default control with the control tokens (`h-control`, `size-control`, `size-control-icon` for its icon), never with a breakpoint of its own: they switch once, in the token layer. A metric that follows the control and has no token, such as its padding or the margin that puts its glyph on an edge, switches on the same query, `md:pointer-fine:`, never on `md:` alone: `md:` would give a touch screen from 768px the desktop's 34px.

```tokens
control
```


- The rail has its own width (`rail-width`), not the header's: 49px with a 1px seam and 36px items on a desktop, 57px with 40px items on a touch screen. It shows icons only: a labeled rail needs 68px to fit names such as Computers. Under the top bar the rail has no head; without it, the rail header is as tall as every other header.
- **A wide touch screen's head is 48px, not the phone's 56px.** From 768px by touch (744pt in the apps, where their wide layout begins) a head is the 36px bar button, the frame item's size, with the header air above and below: 36 + 2 × 6 = 48, the rail's head and every column's seam with it. A wide touch screen has room for more of the content, not for taller heads, and a 44px button with 2px above and below would crowd the head; the button still takes taps to 44px. A phone held upright keeps 56px, and a mouse 44px (artin, #wg-mobile-sync:#265; mobile #5576 and #5583, Raft 1.29). This follows the width and the input, not the window's height: the 600px threshold below is unchanged.
- When a window held sideways is shorter than 600px (`@media (orientation: landscape) and (max-height: 600px)`; a desktop window that short is one), every header shrinks together, to 40px on a desktop (a 28px bar button with 6px above and below, `header-height-short`) and to 48px on a touch screen. The rail is already 49px wide with 36px items on a desktop; on a touch screen it shrinks to that size; see [Responsive layout](../patterns/responsive.md). One row keeps 44px there: a line of a list's toolbar (TasksPanelToolbar) holds a 40px segmented track and its seam, which don't fit in 40, so it stays at the desktop header height.
- **A phone held upright has the 56px head; held sideways, 48px.** In the phone layout (below 768px; below 744pt in the apps) the head follows how the screen is held, not how tall it is. Upright, every phone has 56px, an iPhone SE (667) and a foldable's outer screen (678) as much as a phone of 844, so the head is the same height on every page and every phone, and a browser's own bars, which shorten the window, never shrink it. Sideways, where the height is short, every header takes `header-height-short`, 48px. The name and the line under it (17/22 and 12/16) still fit in 48, so the line stays; where it doesn't fit, the head shows the name alone. The wide layout keeps its 48px whichever way it is held (above). artin set this on 2026-12-18 (#proj-mobile:158c7b17), replacing the rule that a screen shorter than 700px took 48px (Kirby, 2026-12-08). In CSS the conditions are one variant, `short-head:`.

### The size chain

The sizes that follow the control are written as one chain in the token layer, so a change to one step moves every size built on it, and each step changes in one place:

- **Air** (`control-air`, 6px): between a label, its control and its help, and around a control in a bar.
- **Header** (`header-height`): the control height plus the header air (`header-air`) above and below; by touch from 768px, the bar button plus the header air (48px). Every header reads it: a panel, sidebar, thread or rail head, a dialog's bar, a drawer's head, and with a mouse a line of a list's toolbar. In a window held sideways (the phone layout in landscape, or a landscape window shorter than 600px), `header-height-short` (`short-head:`).
- **Bar button** (`bar-button-size`, `bar-button-radius`, `bar-icon-size`): an icon button in a bar, a head's actions and its ×: 44px with a 22px icon on a phone, 36px with a 20px icon by touch from 768px (as the apps draw it, Raft 1.29), 28px with an 18px icon on a desktop. The composer's icons take it only with a mouse; by touch they are the 32px `icon-md`. Its hit area reaches 44px whatever its size.
- **Row action** (`row-action-size`): an icon-only action on a line of a row or a card (Button `icon-sm`), 28px with every pointer, written as the bar button's size on a desktop so the two stay one size with a mouse.
- **Frame item** (`frame-item-height`): the top bar's and the title bar's buttons, the workspace button and the search box.
- **Corner** (`control-radius`): a control at the control height, about a quarter of it: 10px at 44 on a phone and a touch screen, 8px at 34 with a mouse on a desktop.
- **Switch** (`switch-width`, `switch-height`): the track; the knob is the height less 8px and travels the width less the height.
- **Rows** (`row-height`, `option-height`): a sidebar row from 768px, and an option of a popup list or a menu item.
- **Forms** (`field-gap`, `section-gap`, `settings-row-inset`, `page-inset`, `page-top`): two airs between fields and around a settings row's tallest part, the gap between two form sections, the inset of a column's content and a drawer's body (16px at both densities), and the space from a head's seam to the first thing under it: the page inset on a phone and a touch screen, 12px with a mouse, so the content sits close under its compact head (stdrc, 2026-11-05).
- **Rail** (`rail-width`, `rail-item`; `rail-width-short`, `rail-item-short`): the rail has its own size; it no longer follows the header. The short window's rail, 49px with its seam and 36px items, is also the rail a desktop with a mouse always has.
- **Insets and axes** (`--surface-inset`, `--sidebar-glyph-axis`, `--sidebar-text-axis`): CSS variables in `styles.css`, next to `--column-margin`, not tokens. `--surface-inset` is a surface's own padding (a dialog, a drawer, a panel section): 20px on a touch screen, the value `px-5` gave it, and the page inset (16px) with a mouse; as one variable, a caller's `px-0` still replaces it. `--sidebar-glyph-axis` (the page inset, 16px) and `--sidebar-text-axis` (24px further, 40px) are where the sidebar's glyphs and text start with a mouse ([Sidebar](../../packages/ui/src/components/sidebar/sidebar.md#rules)).

A component reads these tokens and never writes the number.

```tokens
header
```

```tokens
bar-button
```

```tokens
row-action
```

```tokens
switch
```

The chain switches at the root (`:root` and `.light`, under the desktop query). A subtree that sets its own `--control-height` changes that control only: the header, the bar buttons and the other steps were already worked out at the root, so they don't follow it.

## Avatar sizes

Avatars come in 19px, 27px, 35px, 51px and 99px: a multiple of 8 plus two 1.5px edges. See [Avatar](../../packages/ui/src/components/avatar/avatar.md).

## Layout widths

| Region | Width |
| --- | --- |
| Phone content margin | 16px on each side; 20px in a column of list cells ([Lists](../patterns/lists.md#one-edge)) |
| Desktop main area, panel header, sidebar header, drawer margin, settings page | The page inset (`page-inset`), 16px with a mouse, on each side, above and below as well; a surface's padding (`--surface-inset`) and a column's margin (`--column-margin`) follow it with a mouse and are 20px on a touch screen from 768px. Under a head the content starts 12px below its seam with a mouse (`page-top`) (stdrc, 2026-11-05; 20px before) |
| Rail | 48px plus a 1px seam on a desktop, 56px plus the seam on a touch screen; the labeled rail is 68px, plus a 1px seam |
| Sidebar (every page that has one: Chat, Members, Settings, a server's public page) | 240px, resizable from 200px to 400px |
| The Activity and Search results list, beside the item picked from it | 380px, resizable from 320px to 640px |
| Thread panel | 400px, resizable from 160px, its content kept at 360px and clipped under it. In a conversation's row it is one of the row's columns (below); elsewhere it grows until the conversation beside it is down to its 360px |
| Profile (a person, an agent, a computer) and task side panel | 400px, resizable from 160px, the content kept at 320px and clipped under it. In a conversation's row a profile is one of the row's columns (below), and on the Tasks page the task is one of the page row's columns, growing until the list is down to 160px, the list's content keeping 360px ([The Tasks page's row](../patterns/responsive.md#the-tasks-pages-row)); elsewhere it grows until the main area beside it is down to its 360px |
| An agent's file tree | 256px, resizable from 180px to 480px |
| Main area, between the columns | At least 360px; in a conversation's row, its content keeps 360px and the column goes down to 160px (below) |
| Comment margin beside a document | 280px, 24px from the document ([Comments](../patterns/comments.md#wide-and-narrow)) |
| The columns of a conversation's row (the conversation, the thread, Tasks, Files, the Artifact, a profile) | Every column down to 160px, resizable on every seam. Its content keeps its own minimum, clipped under it: the conversation and the thread 360px, Tasks and Files 280px, the Artifact 480px, a profile 320px; a stack the widest of its sections'. At first the thread 400px, Tasks over Files 360px, the Artifact 480px, a profile 400px, and the conversation what they leave, at least 400px, until a seam beside it is first dragged. Stacked sections share the column's height, each at least 160px. How they give way, fold and become tabs: [The channel's side columns](../patterns/responsive.md#the-channels-side-columns) |

How things land on these margins is in [Alignment](./alignment.md). Breakpoints are in [Responsive layout](../patterns/responsive.md).

### Resizing columns

On a desktop every column with a range above can be dragged on its seam, within that range; two stacked side sections are dragged on the seam between them. In a conversation's row every seam trades width between its two neighbours, and past 160px goes on taking from the next column further out (stdrc, 2026-11-03, #proj-raft-ui:#189; [The channel's side columns](../patterns/responsive.md#the-channels-side-columns)). The comment margin keeps its 280px, because the cards are laid out against it ([Resizable](../../packages/ui/src/components/resizable/resizable.md)). The ranges come from what each column holds: the sidebar's names, counts and marks start to crowd under 200px and gain nothing past 400px; a results row keeps two or three words of a thread's title at 320px and only shows more of a one-line preview past 640px.

A panel on the right of the main area (a thread, a profile or task side panel, a column of a conversation's row) has no width of its own at which it stops. What it holds, a conversation or a task, reads better the wider it is, and a fixed maximum (640px, 720px) stopped it at about half of a 1280px to 1440px window, though people wanted it to take three quarters while they worked in it (2026-10-23). In a conversation's row it grows until every column on its other side is down to 160px, their content clipped; the conversation is a column like the others there, so a drag takes it to 160px too (stdrc, 2026-11-03). Elsewhere it grows until the area left of it is down to that area's 360px minimum, the same minimum the main area keeps when the window narrows.

- Remember each width in each browser, not per server or account, except a channel's side sections: where each section stands and the width of each column without the Thread are kept for the person in each server, so they follow them to another browser. The thread's column keeps the thread panel's width, and the conversation's width, once a seam beside it has been dragged, is kept in each browser too. The sidebar is one width on every page that has one, so it doesn't jump when people move between Chat, Members and Settings. The profile panel and the task side panel share one width too.
- When the window is too narrow for the remembered widths of a conversation's row, the columns give way in the row's order: above their content's minimums first, then the thread folds over the conversation, then they clip down to 160px, then the rightmost become tabs ([The channel's side columns](../patterns/responsive.md#the-channels-side-columns)). Elsewhere, draw the columns narrower, starting with the rightmost, down to their minimums, and keep the main area at least 360px; a side panel that still doesn't fit covers the main area ([Responsive layout](../patterns/responsive.md)). The remembered widths don't change, so a wider window brings them back. The sidebar keeps its width for a conversation's row: it is not one of the row's columns, and collapsing or opening it changes the row's room as the window does. A sidebar that gave way would jump each time the thread opens or folds. Elsewhere, a column left of the main area narrows for a side panel only while that still puts the panel beside the main area; when it can't, the column keeps its width and the panel covers the main area.
- Draw a remembered width outside a column's range at the nearest end of the range; don't reset it, so a change to a range doesn't throw away a person's choice.

## Related

- [Page structure](../patterns/page-structure.md): how the regions are arranged.
- [Shape](./shape.md): radii and stroke widths.
- [Visual comfort](./comfort.md): how spacing, insets, lines and surfaces work together.
