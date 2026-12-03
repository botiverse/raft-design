---
title: Lists
summary: How the rows of a list are drawn — no dividers, one inset rounded shape for hover, press, menu open, selection and focus, the content padded 12px inside that shape, rows spaced 2px apart by the list's gap, a scroller that keeps the shape even, where a row's time and hover actions go, and rows grouped by day.
---

# Lists

A row of a list is a cell. The row runs the full width of its list, and its states are drawn on one rounded shape inside the row, as tall as the row and inset 8px from each side. The list spaces its rows 2px apart with its `gap` and pads its top and bottom by 8px, as far as the shape sits from its sides, so two filled rows show 2px of the list between them, which separates them without a line: lists have no dividers. The row's content is padded from the shape, 12px inside it at both ends, so nothing in a row touches its shape.

## When it applies

Every list of rows in which each row is one thing to open or pick:

- Activity and notifications: [InboxItem](../../packages/ui/src/components/inbox-item/inbox-item.md).
- The sidebar, and the phone lists of places drawn with the sidebar row: [Sidebar](../../packages/ui/src/components/sidebar/sidebar.md).
- Search results: [Search](../../packages/ui/src/components/search/search.md) (`SearchEntityResult`, `SearchMessageResult`).
- Phone lists of places and people, and the entries into other pages: [ListRow](../../packages/ui/src/components/list-row/list-row.md) with `cell`.

It doesn't cover:

- Tables, which keep a hairline between rows because their columns are read across ([Table](../../packages/ui/src/components/table/table.md)).
- Settings lists: the rows of a settings card (`ListRowGroup` with `plain` ListRows) keep their dividers and row-wide fills. A settings card is one form read top to bottom, and the line ties each setting to the next; an inset rounded shape inside the card's own rounded border would draw a third edge for no gain (design review, 2026-10-26).
- The compact task and file rows under a message and in a side card, and the task rows of a page of tasks, which keep their lines for now ([Comfort](../foundations/comfort.md#separators); [Tasks](./tasks.md#the-list)).
- Popup menus and option lists, whose rows follow [Spacing](../foundations/spacing.md).
- Lists of cards (task cards, the files panel's cards): each card is an object with its own edge, the whole card is the target, and the gap between cards stays.

## Structure

```example
activity/compositions/activity-inbox
```

```example
list-row/compositions/conversations
```

The four row components share one recipe fragment, `listCell` (`packages/ui/src/lib/list-cell.ts`), so they can't drift apart, and the containers of rows share one gap and one padding:

| Part | Value |
| --- | --- |
| Row | Full width, no margin, no border, transparent. The whole row is the target. Its height doesn't change: a sidebar row is `row-height`, 34px on a desktop (38px on a touch screen from 768px, 44px on a phone). |
| State shape | The row's `::before`: as tall as the row, 8px from the start and end, `radius-control` (8px), under the row's content |
| Gap between two rows | 2px, the list's `gap` (`gap-0.5`), never a margin or an inset of the shape. At 4px the gap between two conversation rows read too big (design review, 2026-10-26). |
| The list's ends | 8px of padding at the top and bottom (`py-2`), so the first shape sits 8px below the list's top edge and the last 8px above its bottom, as far as every shape sits from the sides: a rounded shape is measured on all four sides, not only left and right (design review, 2026-10-26). |
| Containers | `SidebarList`, `SearchResultsList` and a search thread's messages are `flex flex-col gap-0.5 py-2`; `ActivityInboxViewport` is the same column, its bottom padding adding the safe area; `DialogNav` too. Any other list of cells is a `flex flex-col gap-0.5 py-2` column. |
| Heading → first row | 8px from the bottom of a heading's words to the first shape, in every list: a heading (a sidebar section header or group label, a search section heading, a search thread's header) has no bottom padding, and the list's own 8px is the whole space. A section's empty line (`SidebarSectionEmpty`) sits the same 8px under it. |
| Content | Padded from the shape, not from the list: 12px inside the shape at the start and at the end (`--cell-pad-x`), so 20px from the list's edges (8px inset + 12px) on a phone and a touch screen; with a mouse on a desktop 8px inside the shape, so 16px from the list's edges, the page inset the heads start on (stdrc, 2026-11-05). Leading avatars, icons and checkboxes start at the shape's inner start; trailing times, counts, the @ sticker, the muted mark and hover-revealed buttons (Mark as Done) end at its inner end. Top and bottom keep the row's own padding: 12px (`py-3`) for InboxItem, search results and ListRow; 8px with a mouse on a desktop for InboxItem and search results, so Activity and search read at the desktop's density; and 8px with a 56px minimum height on a touch screen for InboxItem, search results and a default ListRow; a sidebar row is the row height, 34px with a mouse and 38px on a touch screen from 768px, and centers its 20px line (7px, 9px). `listCell` sets the inline padding, so a row recipe sets none of its own. |

## One edge

A list sits in a column with a head over it, often a toolbar (Filter, Mark all as read, the search filters), and section headings. All of them start on one line, the line the rows' content starts on: **20px from the column's edge on a phone and a touch screen, 16px with a mouse on a desktop**. The rows put their content 8px (the shape) + 12px in, 8px + 8px with a mouse; the column's margin follows them.

| Part | From the column's edge |
| --- | --- |
| The head's title, or the shape at its start (the workspace button's avatar, the search field) | 20px (16px with a mouse) |
| A toolbar's first control, by its shape (the outlined Filter button), and its last, by its words or icon box | 20px (16px with a mouse) |
| Section headings, the summary, a section's empty line, a banner in the list | 20px (16px with a mouse) |
| A row's state shape | 8px |
| A row's leading avatar, tile or checkbox, and its trailing time, counts and buttons | 20px, 12px inside the shape (16px, 8px inside it, with a mouse) |

A phone's other columns keep their 16px ([Alignment](../foundations/alignment.md#usage)). The column's margin is the `--column-margin` variable, which every head, panel notice and footer pads by: 16px on a phone and 20px from 768px, and a column of list cells sets it to the rows' content edge: 20px on a phone and a touch screen, 16px (`--page-inset`) with a mouse on a desktop (`ActivityInboxPanel`, `SidebarRoot`, `SearchShellRoot`). A toolbar or banner of the app's own in such a column pads by `px-(--column-margin)`; an app's own column of cells sets `[--column-margin:20px] md:pointer-fine:[--column-margin:var(--page-inset)]` on its root, the value raft-ui's own columns set; a fixed `[--column-margin:20px]` would put its heads at 20 and its rows at 16 with a mouse.

Why not keep 16px on a phone: the rows would then need their content 8px inside the shape (it touches the shape when filled, the problem this page exists to fix), or the shape 4px from the screen's edge, where it reads as a misplaced full-width band. One margin for the whole column keeps the 8px shape and the 12px inside it at every width (design review, 2026-10-27).

## Times in list rows

A row that says when something happened puts its time at the end of its first line, the title's line, and nowhere else; the lines under it run to the row's end. In a list grouped by day, only today's rows, and any row less than 1 hour old, show their time at rest. These rules come from Activity, where the times and task numbers took so much of the row's width that the content was squeezed (stdrc, 2026-11-05, #proj-raft-ui:e09717fb: "the time shouldn't squeeze the content").

- **Put the time on the first line only.** A trailing column that holds the time over the marks is as wide as its widest part on every line, so a time like "2 hours ago" took its width from the preview as well as the title. On the first line the time costs only the title its width; the second line keeps the row's full width, less its own marks.
- **Put the row's status marks at the end of the second line**: a task's status chip, the draft mark, the @ sticker, the muted mark, the unread count. The first line holds the title and the time.
- **In a list grouped by day, show today's rows' time, and the time of any row less than 1 hour old, short and relative**, in Space Mono, `text-mono-meta` and `foreground-hint` ([Typography](../foundations/typography.md#type-scale)). Within today the gap is what people read (how long it has waited), and the day heading already says Today. The format, in full:

  | Time since | Shows |
  | --- | --- |
  | Under 1 minute, on any day | now |
  | 1 to 59 minutes, on any day | 3m, the minutes |
  | 1 hour or more, still today | 2h, the whole hours |

  No "ago" and no space between the number and its unit, so a time is 2 to 3 characters. Another language uses its own shortest words for the same three steps; the Chinese ones are in its translation of this page.
- **Show the time of a row less than 1 hour old even under Yesterday.** Just after midnight a row from 6 minutes ago falls under Yesterday, and with no time it would look as old as yesterday morning's rows; it shows 6m until it is 1 hour old, and only then follows the rule for older rows (Jasper, 2026-11-05, #proj-raft-ui:#196).
- **With a mouse, show an older row's time only on hover or keyboard focus.** A row from before today that is 1 hour old or more shows no time at rest: its day heading says when. While the pointer is on the row, or the row or a control in it holds keyboard focus, its time appears in the same place, without animation: the clock time, in the person's 12-hour or 24-hour choice (17:20, 5:20 PM; [Writing](../content/writing.md#times)). The heading gives the day, so the clock is enough. A time on every older row would put back the width the grouping saves.
- **On a touch screen, show an older row's time at rest.** Nothing hovers there, so a time shown only on hover is never seen: Activity on a phone had no time on any row from before today, and just after midnight on no row at all, which read as a bug (artin; Lagoon, 2026-11-19, #proj-raft-ui:204db1c9). Information shown on hover needs another way to it on a touch screen, and the day heading gives only the day. The time is the same as on hover, the clock time in the same place at the end of the first line; the title gives up about 5 characters for it. In Activity, whose rows show no Done at rest on a touch screen ([Rules](#rules)), the time ends on the content's edge, like the marks under it; in a row that keeps an action at rest, it sits 12px from that action (below).
- **Say the time in words in the row's accessible name**, on every row, shown or not: "2 hours ago", "yesterday at 17:20", "Tuesday at 9:05". Read aloud, "2h" is a letter, and a hidden time must still reach someone who can't see the heading.
- **Keep the time in view when the hover actions appear.** They take the row's end, and the time and the marks move left by their width plus 8px; they don't fade or hide (stdrc, 2026-11-05). The pointer is on the row when people check how old it is before clearing it. In InboxItem this holds for rows built from `InboxItemLine`s; a row that still uses `InboxItemTrailing` keeps fading the time and the marks out while the actions show, until it moves to the line layout ([InboxItem](../../packages/ui/src/components/inbox-item/inbox-item.md#rules)).
- **On a touch screen, leave 12px between an action shown at rest and the time.** In a row that keeps an action at rest there, an ink-outline small button, the time and the marks sit 12px from it, not 8px: the button's 44px target reaches 6px past each edge of its 32px box, so at 8px only 2px would separate the target from the time's text, which opens the row when tapped. 12px is also the space between two actions on a touch screen ([InboxItem](../../packages/ui/src/components/inbox-item/inbox-item.md#behavior); Jasper, 2026-11-05, #proj-raft-ui:#196).

## Rows grouped by day

A list ordered by time that people work through, such as Activity ([Raft Chat](../products/raft-chat/README.md#the-bell-and-activity)), groups its rows by day, newest first, under a heading for each day (stdrc, 2026-11-05, #proj-raft-ui:e09717fb, option C1).

- **Name the day as a conversation's date line does**: Today, Yesterday, then the weekday and date, Tuesday, October 20 ([Conversation](./conversation.md#dates-and-grouping)), with the year for an earlier year: Tuesday, October 20, 2025. Count days in the person's own time zone, by the time the row shows.
- **Draw the heading as a section heading, not a row**: `text-footnote` at weight 700, as every group heading ([Typography](../foundations/typography.md#sizes-by-use)), starting on the rows' content line, 20px from the list's edge (16px with a mouse) ([One edge](#one-edge)), with 8px from its words to the first row's shape ([Structure](#structure)). It has no hover, press or target.
- **Keep the current day's heading stuck to the top of the list while its rows scroll under it**, on the list's own surface so no row shows through it; the next day's heading pushes it up and out as it reaches the top. Make each day its own group, one wrapper holding its heading and its rows, and stick the heading inside it: a sticky heading stays only within its own group, so when the group's end reaches the top the heading leaves with it, and the next day's heading takes its place instead of stacking on top of it, as headings stuck in one shared list do. An older row shows only its clock, or with a mouse no time at rest, so its heading is the only thing on screen that says which day it is from; scrolled out of view, the rows would have no date.
- **Show a heading only for a day that has rows** in the current view: under a filter, a day with nothing left has no heading.
- **Mark the heading up as a heading one level under the list's title** (an `h3` under Activity's `h2`), so a screen reader can move from day to day.

## Rules

- **Draw no line between two rows of a list.** The 2px between two rows, the leading tiles and avatars, and the space under a section heading separate the rows. A line through a list also cuts through every rounded shape on it.
- **Split groups with a section heading and space**, never with a line. A heading starts where the row's content starts (20px from the list's edge, 16px with a mouse), not at the shape's edge.
- **Make the whole row the target.** A row's open button covers the row (`InboxItemTrigger`), or the row is the button itself, so every point of a row, up to its edges, lands on it. The 2px gap between two rows belongs to no row: a click there lands on the list. It is the price of spacing rows with the list's `gap` rather than inside the rows, and it is too narrow to aim at.
- **Space the rows with the list's gap, and pad its ends by 8px.** Put the rows straight in a column with `gap-0.5 py-2`. A margin on a row, or a shape inset from the row's top and bottom, would make each row draw its own share of the space. In a virtualized list, whose rows are placed one by one, add the 2px to the virtualizer's item spacing instead, since a `gap` doesn't reach rows positioned on their own.
- **Pad the content from the shape, never from the list.** A shape inset 8px with the content still 16px from the list's edge leaves 8px, or none once an app insets the shape further, and the trailing marks and the Mark as Done button sit on the shape's edge (design review, 2026-10-27: "the check icon and the unread count touch the edge on hover"). Inside the shape the content keeps 12px on both sides (8px with a mouse on a desktop), the same at the start and at the end, in every state: at rest, hovered (with the actions revealed), pressed, selected, located and focused. Nothing inside a row may reach into that 12px, except a ring a part draws outside its own box: a count's or the @ sticker's 1px outer edge leaves 11px between it and the shape. Give a part a slot as wide as its contents (the 20px selection checkbox has a 20px slot). A text that runs long truncates at the inner padding. The value matches the web sidebar's row, the reference the design review named: its shape sits 8px from the sidebar's sides and its trailing count 11.5px inside it (now 12, the same at the start, where it was 9.5).
- **Start the head, the toolbar and the headings on the rows' content line.** 20px from the column's edge at every width on a touch screen, 16px with a mouse ([One edge](#one-edge)). A toolbar at 16px over rows at 20px leaves two edges 4px apart, which reads as a mistake.
- **Don't move the shape or the content from outside.** An app that adds side padding to the scroller (`px-2`), or moves the shape's end (`before:right-4`), or sets a row's padding (`px-2.5`), undoes the rule: the shape no longer sits 8px from the list, or the content no longer 12px inside it.
- **Draw every state on the same shape.** The row stays transparent; hover, press, menu open, selection, the located highlight and keyboard focus fill or ring the shape, never the row's full rectangle:

  | State | Fill on the shape |
  | --- | --- |
  | Hover | `fill-cell-hover` |
  | Press | `fill-cell-press`, at once, with no fade in |
  | Menu open (a context menu, a long press) | `fill-cell-hover` |
  | Selected, open beside the list (an active InboxItem, a selected ListRow), located | `fill-cell-selected` |
  | Keyboard highlight in search | `brand-soft` |
  | Selected sidebar row | The yellow sticker: `selected`, its 1.5px ink edge inside the shape and the sticker edge around it |
  | Keyboard focus | The 2px inset ring in `foreground`, inside the shape (inside the sticker's ink edge on a selected sidebar row) |

- **Step the row states up in dark mode, rows only.** In light, `fill-cell-hover`, `fill-cell-press` and `fill-cell-selected` are `fill-subtle`, `fill-medium` and `info-soft`. In dark they are stronger (7.5% and 12% ink, the cyan at 38%), because a 3% fill on a small rounded shape barely shows on a dark surface. The global tiers don't change: other hover and press states keep them ([States](../foundations/states.md#hover-and-press)).
- **Press the same on a touch screen as with a mouse, from the moment the finger lands.** A finger's press shows `fill-cell-press` on the shape on touch-down, the same shape and color as a mouse; only hover is gated to devices that hover. Don't wait for the browser's `:active`: on a touch screen it comes only once the browser knows the touch isn't a scroll (about 100ms in Chrome on Android, or at the tap itself), so a quick tap flashed for a frame or showed nothing, and a tap on a row in a sheet read as nothing happening until the sheet closed (Artea, 2026-12-02, #proj-frontend:#120, after the App made the same change, #proj-mobile:#462). The press clears as soon as the finger moves more than 10px, the tap's slop: that is a scroll or a sheet's swipe, and a row must not stay lit under a scrolling finger. ListRow marks it itself (`data-pressing`, from `lib/touch-press.ts`); InboxItem, SidebarItem and the search results still show it at `:active` until they take the same hook. A long press that opens the row's menu shows `fill-cell-hover` while the menu is open, also while the finger is still down: the open menu wins over the press.
- **Don't let a selected or disabled row answer hover or press.** Its own fill stays.
- **Give a row that stands for two conversations one count per side.** An agent's or an App's row in the sidebar stands for its direct message and its Lounge. Each side with unread messages shows its own pink count, led by that side's icon (a lock for the direct message, a sofa for the Lounge), the direct message's first; a side with nothing unread shows nothing. A single total would say there is something to read without saying where, and the row opens one side only (Artea, 2026-11-27, after a row's count pointed at a direct message while the row opened the Lounge). Clicking the row opens the side the person was on last; the counts never redirect it. The conversation's own switcher carries the other side's count, so the person sees from inside it that the other side waits. Both counts follow the row's muted state together ([0014](../decisions/0014-pink-unread-with-ink.md)). When the row has unread messages that belong to neither side, it shows the plain total, with no icon, rather than nothing.
- **Keep the shape 8px from both edges of the list, whatever the scrollbar: make the scroller of list cells a [ScrollArea](../../packages/ui/src/components/scroll-area/scroll-area.md).** Its overlay scrollbar takes no room, so the shape sits 8px from the scroller's outer edge with the scrollbar showing and without it, on every platform. `ActivityInboxViewport`, `SearchShellViewport` and the Sidebar's `SidebarContent` are ScrollAreas; on a phone the Sidebar scrolls natively, where the platform's scrollbar overlays too. While the scrollbar shows, its thumb covers the last 2px of a row's shape (5px while the pointer is on it and it widens): the medium thumb rests 3px from the edge and is 7px wide, 10px when pointed at, so it reaches 10px and then 13px into the list, against the shape's 8px. That is intended: the thumb shows only while scrolling or pointed at, is translucent and moves nothing, and the Sidebar's medium thumb already sits so; don't give lists the small thumb to avoid it (Jasper, 2026-11-08, #proj-raft-ui:#209). A native classic scrollbar takes its width from the list when it appears, and the shape's end moves in by that much. For a native scroller you can't make a ScrollArea, the 8px list scrollbar (`scrollbar-list`) and `useScrollbarSize` keep the inset: the hook publishes the width the bar takes as `--scrollbar-size`, and the shape gives that much back from its end inset.
- **Put a list of cells straight in its scroller, with no side padding.** The row brings its own inset. Side padding on the scroller would add to it, and leave a strip at each side that belongs to no row.
- **Make a row's hover-revealed actions ghost buttons** (`variant="ghost"`; `InboxItemActions` with `reveal="hover"`), in every list of rows. An icon-only one is `icon-sm`, 28px with a 44px hit area ([Button](../../packages/ui/src/components/button/button.md#row-actions)). They appear on a row that already shows the hover fill, and an ink border on top of that fill is one more edge in two lines of text; frameless, the button reads as part of the row (stdrc, 2026-11-05, #proj-raft-ui:e09717fb: "Done can become a ghost button"). Its box ends 12px inside the shape like every trailing part: its padding doesn't hang outward as a frameless button's does at the end of a bar ([Comfort](../foundations/comfort.md#edges)), since in a row it would reach into the 12px.
- **Center the hover-revealed actions on the row's height**, not on its first line: they act on the whole row (stdrc, 2026-11-05: "on hover the Done button must be vertically centered"). The lines beside them make room for them while they show ([Times in list rows](#times-in-list-rows)).
- **Keep actions shown at rest ink-outline small buttons**: on a touch screen, where `reveal="hover"` shows them at rest, and in rows that wait on the person, such as a notice in [NotificationCenter](../../packages/ui/src/components/notification-center/notification-center.md). With no hover fill around it, a frameless icon at rest reads as a mark, not a button (Jasper, 2026-11-05, #proj-raft-ui:b4d8d24f).
- **On a touch screen, show no Mark as Done at rest on an Activity row, at any width.** Done is the row's left swipe and an item in its press-and-hold menu, on a phone and on a tablet alike; the row keeps the button for screen readers and keyboards, visually hidden, and shows it while it holds keyboard focus ([InboxItem](../../packages/ui/src/components/inbox-item/inbox-item.md#behavior)). A list that is mostly rows to clear reads as a column of buttons with one on every row, at any width, and the swipe and the menu reach Done on every touch screen (artin, 2026-11-30, #proj-mobile:#481; web follows (Kirby, #proj-raft-ui:295d143e)). With a mouse the hover-revealed ghost Done is unchanged.

## An agent's two conversations

An agent has two conversations with you: your private chat with it, which only the two of you see, and its Lounge, which everyone on the server can read and take part in. A list that lets you choose where something goes (the Forward picker, sending an Artifact to a conversation, a list that jumps to a conversation) shows them as two rows, each saying where it lands, drawn as the sidebar and the conversation's head draw them.

| Row | Face | Name | Hint at the row's end |
| --- | --- | --- | --- |
| Private chat | The agent's face with the lock mark | The agent's name | "Private chat" |
| Lounge | The agent's face with the sofa mark | "{Name}'s Lounge" | "Visible to everyone" |

- **Say where it goes on the row, not after it is chosen.** On a phone a press on a row goes straight on to the note and Send, with nowhere left to warn. huxijin couldn't tell whether a forward to an agent went to the private chat or the Lounge (2026-12-02, #proj-chat:60474c8f): the row named the agent and nothing else.
- **While Lounges are on, every agent's private chat says so**, not only the ones whose agent has a Lounge listed: a row that doesn't say would leave people guessing which kind it is. A person's direct message is unchanged; people have no Lounge.
- **While Lounges are off for the person, show neither.** With no second place there is nothing to tell apart: no Lounge row, and the private chat is drawn as before, with no lock and no hint. When Lounges are turned on, the rows appear with no other change.
- **Find the agent, find its Lounge.** A Lounge belongs to its agent: one per agent, there whether or not the person ever opened it. So wherever a search finds an agent, its Lounge is found with it, right after the agent's private chat, also when this app has never loaded that Lounge or it hasn't been made yet; choosing it opens it (making it the first time). A Lounge that only turned up once the person had opened it could not be found by anyone who hadn't: searching Forward for "Kate" under the Lounge filter found nothing (Artea, 2026-12-03, #proj-chat:60474c8f). A deleted agent and a personal assistant have no Lounge and get no row.
- **Order them as the sidebar counts them.** In search the Lounge sits right after its agent's row, the private chat first; Recent lists each where it was last used.
- **Name them the same way in words**: "{Name}'s Lounge" and "{Name} (private chat)" in "Send to …", a screen reader's label and the outcome toast. A Lounge's own channel name is a reserved slug and is never shown.
- **Where a list only shows where something is**, not a choice of where to send it (an Activity row, a draft, a quote card, a saved message, a search hit), the Lounge carries its sofa mark and its title, and a private chat adds no lock: there is one place to show, not two to tell apart.
- **Let the Forward picker filter by kind of destination**: private chats (a person's or an agent's), channels, threads and tasks, Lounges (only while Lounges are on). It is one filter under the search, the DS filter of several values ([TagFilter](../../packages/ui/src/components/tag-filter/tag-filter.md), as [Select › Filters](../../packages/ui/src/components/select/select.md#filters)): unset it says "Destinations"; applied, a tag for each kind chosen, each with its ×, and a × that clears it; its menu draws each kind with the same icon as its rows (the lock, the channel's #, the thread mark, the sofa); on a phone it opens the same list, not a bottom sheet. None chosen shows every kind. It works with the search, and it only hides rows: a destination already ticked stays ticked and counted. When it leaves nothing, the list says so and offers Clear filter. It lasts as long as the dialog (Artea chose one filter button over four chips, 2026-12-02, #proj-chat:60474c8f).
- The mobile App follows the same rows and the same switch (Lagoon, #proj-chat:#58).

## Where a list's options come from

A list of conversations to choose from takes its options from what the choice is for, never from what the app happens to have loaded. What is loaded depends on where the person has been, so a list built from it shows or hides places by accident: a Lounge holding a person's tasks could not be picked in the Tasks filter because they had never opened it (Artea, 2026-12-03, #proj-chat:60474c8f: "think from first principles").

- **A filter's options come from the content it filters.** A filter splits what is already there by conversation (the Tasks page, the threads inbox), so every conversation that holds one of its items is an option, whatever its kind (a channel, a private chat, a Lounge), and one that holds none isn't: choosing it would only show an empty list. This needs the options from the server, which knows all of the person's items: the Tasks page's channel filter doesn't have that yet. It still lists the channels and direct messages this app has loaded, items or not, and adds the Lounges that hold the tasks the page has read; until the server answers the options, that is a gap, not the rule.
- **Never give two options the same name.** A Lounge known only by its reserved channel name is named from it: its agent's "{Name}'s Lounge" when the app has the agent, else the name the slug was made from; two that would still read alike are told apart. The slug itself is never shown, and neither is a bare "Lounge" that two options could share.
- **A destination's options come from where the person can put it.** A picker that puts something into a conversation (Forward, sending an Artifact, the channel of a new task, an action card's channel) offers every conversation the person may post into there, and finds the rest by search: a found agent brings its Lounge ([An agent's two conversations](#an-agents-two-conversations)). A picker with no search can only list what is already in reach (the Create task select and an action card's channel list the Lounges the person has open in the app after the channels); that is a gap, not the rule: give such a picker a search before it has to offer more.

## Wide and narrow

The shape, the content's 12px inside it, and the column's 20px margin are the same at every width on a touch screen; with a mouse on a desktop the content is 8px inside the shape and the margin 16px ([One edge](#one-edge)). On a phone the sidebar row grows to 44px for a finger, and its shape with it; the 2px between two rows stays. On a phone, too, the shape is 8px from both edges of the screen: the scrollbar overlays the list and takes no room ([Rules](#rules)).

- **In a row narrower than 360px, show a status by its color mark only.** A status chip keeps its pixel, in the status's color, and drops its word; the word goes to a tooltip on the pixel and into the row's accessible name. At that width the word ("In progress") takes about a third of a second line already shortened by its marks (stdrc, 2026-11-05, #proj-raft-ui:e09717fb). Measure the row, not the window: Activity's column narrows to 320px on any screen ([Switch on the region's width](./responsive.md#switch-on-the-regions-width)). On touch a tooltip opens only on a press and hold, which few people try; there the word is still in the row's name and in what the row opens.
- **In a wider row, show a status by its color mark only when its word would leave the message too little.** The message keeps at least its place, its sender and the first letters of what was said; with less it reads as "#launch-week · Mira:…", which says nothing ([InboxItem](../../packages/ui/src/components/inbox-item/inbox-item.md#rules)). Decide on the row's line, never on the message's own width, which the status sets: on the message the mark would give it room, and the word would come back.

## Related

- [States](../foundations/states.md#hover-and-press): the hover and press tiers, and the located highlight.
- [Shape](../foundations/shape.md#radii): `radius-control`.
- [Comfort](../foundations/comfort.md#separators): where lines are still drawn.
- [InboxItem](../../packages/ui/src/components/inbox-item/inbox-item.md), [ListRow](../../packages/ui/src/components/list-row/list-row.md), [Sidebar](../../packages/ui/src/components/sidebar/sidebar.md), [Search](../../packages/ui/src/components/search/search.md).
