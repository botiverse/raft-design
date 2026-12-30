---
title: InboxItem
summary: The row for something that happened elsewhere and that the person should see — a mention, an approval, a hand-off — with an attention dot while it is unread and its actions in the row.
status: stable
aliases: [Inbox]
layer: collaboration
category: inbox
related: [activity-inbox, notification-center, list-row, badge, checkbox]
---

# InboxItem

An InboxItem is one thing that happened elsewhere and that the person should see: someone mentioned them, an agent waits for their approval, work was handed to them. An unread item has a bold title and a pink attention dot; an action it needs sits in the row. It is the row of [ActivityInbox](../activity-inbox/activity-inbox.md).

```example
activity/compositions/activity-preview
```

## When to use

| Situation                                                              | Use                                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Something happened elsewhere that the person should see                | InboxItem, in Activity ([ActivityInbox](../activity-inbox/activity-inbox.md))        |
| The state of the whole server: a computer offline, a quota nearly full | A notification ([NotificationCenter](../notification-center/notification-center.md)) |
| The result of an action the person took                                | [Toast](../toast/toast.md)                                                           |
| Something to read before acting, in a dialog or form                   | [Banner](../banner/banner.md)                                                        |
| A channel, a direct message or a member in a list                      | The sidebar row ([Sidebar](../sidebar/sidebar.md))                                   |

Which message goes where is in [Choosing a component](../../../../../design/components/overview.md#telling-people-something).

## Anatomy

- `InboxItem`: the row. Required.
- `InboxItemTrigger`: an invisible button that covers the whole row and opens the item. Required.
- `InboxItemSelection`: a [Checkbox](../checkbox/checkbox.md) for selecting several items. Optional.
- `InboxItemLeading`: a 35px leading visual (the avatar column, `avatar-column-size`) before the text: the person's or agent's avatar, or an [IconTile](../icon-tile/icon-tile.md) holding a channel's icon or a thread's or task's mark. Optional.
  - `InboxItemLeadingBadge`: the badge in the bottom-right corner of the avatar or tile, holding one icon: on a thread or task in a channel, the channel's own icon; on a thread in a direct message, `ThreadIcon` ([Icons](../../../../icons/src/icons.md)), or Lucide's `list-todo` on a task. Only on a thread or task row ([The leading image](#the-leading-image)). Optional; experimental, from `@botiverse/raft-ui/wip`.
- `InboxItemContent`: the text column. Required.
  - `InboxItemContext`: where it happened: a channel, a task, a computer.
  - `InboxItemHeading` with `InboxItemTitle`: what happened, with an optional 14px icon before it.
    - `InboxItemTimestamp`: the time, after the title, in a compact row with `InboxItemLine`. Optional. It takes the pointer there, so it can be a tooltip's trigger with no wrapper, and a click on it still opens the item. With `reveal="hover"`, with a mouse, it is hidden at rest and shows in the same place while the row is hovered or it or a control in it holds keyboard focus; on a touch screen, where nothing hovers, it shows at rest.
  - `InboxItemSubtitle`: a second line of context, such as "Thread in #launch-week".
  - `InboxItemBody` or `InboxItemMessage`: the excerpt, starting with `InboxItemSender`.
    - `InboxItemLocation`: where a thread or a task is, "#launch-week ·", in `foreground-hint`, at the start of the `InboxItemBody`, before `InboxItemSender`. Optional; experimental, from `@botiverse/raft-ui/wip`.
  - `InboxItemLine`: the excerpt's line in a compact row with no trailing column: the excerpt, which takes the room, then `InboxItemMarks`. It is what puts the row in this layout, with both lines running the full width. On a phone, and from md up in a list narrower than 380px, the excerpt takes up to two lines ([Variants](#variants)): the line measures its marks and the excerpt's first line ends short of them. Optional; experimental, from `@botiverse/raft-ui/wip`.
  - `InboxItemMetadata`: chips for the task, replies and mentions.
  - `InboxItemHoverTarget`: wraps a badge that has a tooltip, so the pointer reaches it (the rest of the text lets the pointer through to the trigger). A click on it still opens the item.
  - `InboxItemActions`: last in the content, in a compact row with `InboxItemLine`. With `reveal="hover"` it centers on the row, and `InboxItemContent` ends both lines short of it by `--inbox-item-actions-room` (40px with a mouse, 44px on a touch screen): room for one button. For more, set that variable on the row.
- `InboxItemTrailing`: `InboxItemTimestamp`, `InboxItemActions` and, while unread, the attention dot. Left out of a compact row with `InboxItemLine`.
  - `InboxItemMarks`: marks at the end of the excerpt's line: a mention, muted, an unread count. In `InboxItemLine` in a compact row that has it. Optional.
    - `InboxItemStatus`: a task's status, in the marks. Its `status` and its word as `children`. In a row with `InboxItemLine` it shows the status's pixel, with the word in a tooltip, when the row is narrower than 360px or when the word would leave the message too little room ([Rules](#rules)); it measures its line for that when the line's text, children, classes or width change. Pass it an `id` to name the word in the trigger's `aria-labelledby`. Optional; experimental, from `@botiverse/raft-ui/wip`.
      - `InboxItemStatusWord` and `InboxItemStatusPixel`: the two halves of `InboxItemStatus`, the chip with its word and the pixel, for a status that needs more than a word and a tooltip repeating it: a tooltip of its own on the word, a longer name for a screen reader beside the word on screen, its own `id` or data attributes. Use them in place of `InboxItemStatus`, always together, both in the `InboxItemMarks` of an `InboxItemLine`. The pixel is what measures the line: a word without its pixel is never measured, so it keeps its word however little room it leaves the message, and in a row narrower than 360px it hides with nothing in its place. Name the pixel with `aria-label`. Either can be a `TooltipTrigger`'s `render`, and either takes a `render` of its own: give the word `<InboxItemHoverTarget />` so it takes the pointer, as the pixel does by default. The word's classes and `data-inbox-item-status-word`, and the pixel's classes, `role="img"` and `data-slot="inbox-item-status-pixel"`, stay whatever their props or their `render` say. Optional; experimental, from `@botiverse/raft-ui/wip`.
- `InboxItemListGroup`: one day's or one group's heading and rows, straight in the list's column. A sticky heading stays inside its parent, so with a group per day the next heading pushes the last one out. Optional; experimental, from `@botiverse/raft-ui/wip`.
  - `InboxItemListHeading`: the group's heading, an `h3` by default. To keep it in view while its rows scroll, the list makes it sticky and gives it the list's surface. Optional; experimental, from `@botiverse/raft-ui/wip`.
- `InboxItemSkeleton`, in an `InboxItemSkeletonList`: a row that stands in for an `InboxItem` while the list loads ([Loading](#loading)). `line` matches compact rows with `InboxItemLine`. Optional; experimental, from `@botiverse/raft-ui/wip`.

### The leading image

The leading image shows what the row is. A channel or a direct message leads with itself. A thread or a task in a channel leads with its own mark, and the channel it lives in moves to the corner badge: the row reads as a thread or a task first, and still says what kind of channel it is in. A thread in a direct message keeps the other side's face, with the thread mark in the corner (cindyz, stdrc, 2026-10-30; the same on web and in the app):

| Row                          | Leading image                                                            | Badge                              | Second line                      |
| ---------------------------- | ------------------------------------------------------------------------ | ---------------------------------- | -------------------------------- |
| A channel                    | The channel's IconTile, with the channel's own icon                      | None                               | The latest message: "Avery: …"   |
| A direct message             | The other person's or agent's avatar; an agent's with its presence light | None                               | The latest message               |
| A thread in a channel        | An IconTile with `ThreadIcon`                                            | The channel's own icon             | "#launch-week · Mira: …"         |
| A task in a channel          | An IconTile with Lucide's `list-todo`                                    | The channel's own icon             | "#launch-week:#46 · Mira: …"     |
| A thread in a direct message | The other person's or agent's avatar, with no presence light             | `ThreadIcon` (a task: `list-todo`) | "Lagoon: …", without "@Lagoon ·" |

```example
inbox-item/compositions/thread-rows
```

- **A channel shows its own icon**, from the same source as the sidebar and the channel header, so a channel reads the same on every surface (cindyz, 2026-11-10): the icon that says who can read the channel: `hash` for the server, the private lock (ricons `PrivateIcon`) for its members only, `users-round` for people outside the server too (every joint channel included), a chat app's mark for a connected channel and `globe` for one readable on the public page ([Raft Chat channel](../../../../../design/products/raft-chat/channel.md#rules)). It is on the tile of the channel's own row and in the badge of its threads' and tasks' rows. A bare `#` on a joint or private channel says it is an ordinary one, on its own row and on its threads' and tasks' rows alike.
- **A thread or a task in a channel leads with its own mark**: `ThreadIcon` or Lucide's `list-todo`, the same marks the rest of the product uses for a thread and a task, in the same IconTile a channel's row uses. The channel's icon goes to the badge, at the badge's size; swap the two, never add a third mark or a new size.
- **In a direct message, show the face, not a channel shape.** A `#` anywhere on a thread in a direct message would say the thread lives in a channel. The avatar says who the conversation is with, and it is the face the person already knows from that direct message, so it stays the leading image and the thread mark goes to the badge.
- **The badge is the same on a tile and on an avatar**: the same size, in the same corner; only its icon changes.
- **On an avatar, the badge takes the presence light's corner.** One corner holds one mark ([Avatar](../avatar/avatar.md#the-status-corner)). The row is about the thread, not about how the agent is doing now, so the badge wins and the thread row shows no presence light. The light stays on the direct message's own row.
- **The second line doesn't repeat the leading image.** In a direct message the avatar already names the other side, so "@Lagoon · Lagoon: …" says the name twice; the line starts with the latest message. A tile doesn't name its channel, so a channel thread keeps "#channel ·" before it.
- **A screen reader still hears where the thread is.** The row's trigger `aria-label` keeps the conversation's name ("Thread in a direct message with Lagoon: …") even though "@Lagoon ·" is no longer on screen, so someone who doesn't see the avatar still knows which direct message the thread belongs to.
- **Until the direct message has loaded, lead with an `IconTile` holding `DirectMessageIcon`, with `ThreadIcon` in the badge**, never a `#` tile or a `#` badge: the row must not claim a channel it isn't in, even for a moment.
- **The thread follows its conversation's settings.** A thread in a muted direct message is muted too, the same as a thread in a muted channel.

## Variants

| Variant             | Use for                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default             | Items to read: up to 2 lines each for the title and the excerpt, with metadata chips                                                                                            |
| `density="compact"` | A conversation list: one line each for the title and the latest message (up to two for the message on a phone, or in a list narrower than 380px), next to an `InboxItemLeading` |

In `density="compact"`, in a row built from `InboxItemLine`s (the line layout), the time sits at the end of the title's line and `InboxItemMarks` at the end of the latest message's line, each taking room on its own line only ([Times in list rows](../../../../../design/patterns/lists.md#times-in-list-rows)). A row that still uses `InboxItemTrailing` keeps the time and the marks in that column, one beside each line, until it moves to the line layout. The unread count there says the row is unread, so `data-unread` only makes the title bold and there is no attention dot. Leave `data-unread` off a muted conversation and show a muted mark in place of its count.

In the line layout the latest message may take two lines, with an ellipsis at the end of the second, and the row grows by that line. On a phone, below md (768px, the breakpoint where the row's padding changes), it always may, whatever the width, as the app's phone Activity rows do (artin, 2025-11-25, the phone Activity row (option A, #proj-mobile:#372; mockup https://app.raft.build/artifacts/LXfuG4PkKh33uSKTxomPEk)). From md up it may only in a list narrower than its default 380px; from 380px it stays one line, so a list on a desktop gets no longer ([Wide and narrow](../../../../../design/patterns/lists.md#wide-and-narrow)). The time stays on the title's line and the marks at the end of the message's first line; the message's second line runs the full width of the content. From md up the row decides by its own width, a container query, not the window's: inside its padding a 380px list's row is 380 − 2 × (8 + 12) = 340px, and 380 − 2 × (8 + 8) = 348px with a mouse on a desktop. In every density the leading avatar or tile is top-aligned, its top on the top of the title's line, not centred on the row: in a three-line row a centred one would sit between the title and the message (artin, Jasper, 2026-12-16, #proj-raft-ui:#371). A row that still uses `InboxItemTrailing` keeps the message on one line.

```example
activity/compositions/activity-conversation-list
```

## States

| State                                 | Look                                                                                                                                                                                                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unread (`data-unread` on `InboxItem`) | The title in `foreground` at weight 700, and a pink attention dot on the right                                                                                                                                                                           |
| Read                                  | The title in `foreground-muted` at weight 600; no dot                                                                                                                                                                                                    |
| `active`                              | The item open beside the list: `fill-cell-selected` on the inset shape (`info-soft` in light, a stronger cyan in dark)                                                                                                                                   |
| Menu open                             | `data-popup-open` on `InboxItem`, or a menu open from a button in it: `fill-cell-hover` on the inset shape, the same fill as the hover; an `active` item keeps its fill ([Hover and press](../../../../../design/foundations/states.md#hover-and-press)) |
| `disabled`                            | No hover, no press; the trigger can't be pressed                                                                                                                                                                                                         |

### Loading

While the list loads, show `InboxItemSkeleton` rows in an `InboxItemSkeletonList`. Each one is an `InboxItem` built from the loaded row's parts, with a bar in each line in place of its text, so it has the loaded row's padding and line heights and nothing moves when the items arrive ([Feedback](../../../../../design/patterns/feedback.md#empty-loading-and-failed)). Give it the shape of the rows it stands for: `context` for a context line, `leading` for an avatar or tile, and the same `density`. The list shows its rows only once the wait passes 1 second, and is empty until then: a list skeleton is only for a slow load, so it waits by default ([Feedback](../../../../../design/patterns/feedback.md#empty-loading-and-failed)). Pass `delay={0}` to show them at once. Mark the region that stays when the items arrive, such as the panel or the viewport, `aria-busy` while the list loads.

```example
activity/compositions/loading-activity
```

```example
activity/compositions/loading-conversation-list
```

## Behavior

- The trigger covers the whole row. Buttons in the row sit above it, and each one can be pressed on its own.
- Draw no line between items. An item is a list cell ([Lists](../../../../../design/patterns/lists.md)): it runs the list's full width, and its hover, press, menu-open and `active` fills, the located highlight and the focus ring sit on one rounded shape as tall as the item and inset 8px from each side. Put the items straight in their scroller (`ActivityInboxViewport`), with no side padding: it is a column with a 2px gap and 8px at its top and bottom, so two filled items show 2px between them and the first and last sit 8px from its ends. A list inside another container is a `flex flex-col gap-0.5 py-2` column.
- Pad the content from the shape: 12px inside it at the start and at the end, 20px from the list's edges (with a mouse on a desktop 8px inside it, 16px from the edges), and 8px at the top and bottom with every pointer and at every width (`list-row-inset`, shared with the apps), as a search result; on a touch screen the item is also at least 56px tall (`list-row-min-height`) ([Lists](../../../../../design/patterns/lists.md#rules)). A narrow window with a mouse had 12px, a breakpoint's accident, not a decision (Kirby, 2026-11-23, #proj-raft-ui:#293). The avatar or tile and the selection checkbox start at the shape's inner start; the time, the marks (the muted mark, a count, the @ sticker), the attention dot and Mark as Done when it shows on hover end at its inner end, so none of them touches the shape, hovered, pressed, `active` or focused. Don't set the item's inline padding or move its shape (`before:right-*`) from outside; a long title or preview truncates at the padding.
- A press shows the press fill at once, on a touch screen the same as with a mouse.
- With a mouse, show Mark as Done only while the row is hovered, holds focus, is `active` or has a menu open: give `InboxItemActions` `reveal="hover"`. A list where every row shows its button reads as a wall of buttons, and the row itself is the main target. While the actions show, in the line layout (`InboxItemLine`) the time and the marks move left to make room and stay in view, and the attention dot steps aside ([Lists](../../../../../design/patterns/lists.md#times-in-list-rows)); in a row that still uses `InboxItemTrailing` the time, the marks and the dot step aside, fading out, until it moves to the line layout.
- On a touch screen, show Mark as Done at rest and put it in the press-and-hold menu too; a swipe may add a shortcut but never replace it ([Responsive layout](../../../../../design/patterns/responsive.md#touch-screens)). `reveal="hover"` does this: on a touch screen the button shows at rest, and the rest of `InboxItemTrailing` moves over to make room for it.
- On a touch screen, at any width, Activity rows leave it out at rest: Mark as Done is the first of the buttons the left swipe uncovers, and the press-and-hold menu's item (stdrc, 2026-10-23, for a phone; artin, 2026-11-30, #proj-mobile:#481; web follows (Kirby, #proj-raft-ui:295d143e), for every touch width), so leave `InboxItemActions` out of the row there, but keep the button for screen readers, visually hidden (`sr-only`) at the end of the row. A screen reader can't swipe a row, and the web has no way to give a row an action of its own; as a hidden button it is the next thing after the row. Name it after its row ("Mark #launch-week as Done"), so a list read aloud doesn't repeat one name, and show it while it has keyboard focus (`focus-visible:not-sr-only`), so Tab on a touch screen with a keyboard never lands on something unseen. With nothing at rest at the row's end, the time and the marks end on the content's edge. It is the same button a mouse reveals on hover, and pressing it does the same. The swipe's buttons (Done in solid `success` with ink, the row's other actions in `fill-muted`), its distances (open past half the buttons, Done past 60%), its tick on Android and its 8-second Undo are in [Responsive layout](../../../../../design/patterns/responsive.md#touch-screens). raft-ui has no swipeable row yet; until it does, the product draws the swipe around the row.

- In the line layout (`InboxItemLine`), the time takes room only on the first line of `InboxItemContent`, and the marks only on the line they end; every other line runs the full width ([Times in list rows](../../../../../design/patterns/lists.md#times-in-list-rows)). A column beside several lines takes the width of its widest part from each of them, which made a phone's narrow rows wrap more and grow taller. While the hover actions show, centered on the row, the lines beside them make room for them.

- `data-unread` turns on both the bold title and the attention dot. In the default density the dot is how an unread item reads; keep it. In `density="compact"` the unread count in `InboxItemMarks` takes its place, so the dot is off.
- The text lets the pointer through to the trigger, so a badge there gets no hover. Wrap a badge that has a tooltip in `InboxItemHoverTarget`.
- On a touch screen (`pointer: coarse`, at any width) each action in `InboxItemActions` keeps a 44px target and the actions spread 12px apart so their targets don't overlap; with a mouse they stay 32px, 2px apart.

```example
activity/compositions/activity-hover-actions
```

## Content

- Write the context line as where it happened: #launch-week · task #25.
- Write the title as who did what, with a teammate verb: "Martin needs your OK", "Bugen handed off #25" ([Writing](../../../../../design/content/writing.md#voice)).
- Keep the excerpt to at most 2 lines.
- On a thread or task row in a channel, start the second line with the channel, in `InboxItemLocation`: "#launch-week · Martin: …". Use the task's address ("#launch-week:#46 · Martin: …") only where the product shows task numbers in its rows; Raft Chat's Activity doesn't on a server with task v2 conversations ([Raft Chat](../../../../../design/products/raft-chat/README.md#the-bell-and-activity)). The badge says the channel's kind, not its name. In a direct message, start it with the latest message: "Bugen: …" ([The leading image](#the-leading-image)).

## Accessibility

- The parts render native elements through Base UI's `useRender`. `InboxItemTrigger` is a native `button`; with `disabled` it gets `aria-disabled` and ignores clicks.
- Give the trigger an accessible name that names the item: `aria-label="Open Martin needs your OK"`. Set `aria-current` on the trigger of the open item.
- Name the selection checkbox and every icon-only action: `aria-label="Select activity item"`, `aria-label="Mark as Done"`.
- Actions with `reveal="hover"` stay in the tab order while hidden, and show as soon as focus reaches the row or them.
- When a jump started from the keyboard lands on an item, such as Back to the list the item was opened from, move focus to its `InboxItemTrigger`, not to the row ([Located](../../../../../design/foundations/states.md#located)): the trigger is already a focusable button with the item's name, and the row draws the inset ring around it, so the row needs no `tabIndex` of its own.
- The attention dot is drawn in CSS and isn't announced. Say "unread" in the trigger's name, or add a visually hidden word.
- An `InboxItemTimestamp` with `reveal="hover"` isn't announced while it is hidden. Say the time in the trigger's name.
- `InboxItemStatus`'s word isn't on screen while the status shows only its pixel. Add its `id` to the trigger's `aria-labelledby`: a label reads a hidden element it names directly.
- With `InboxItemStatusWord` and `InboxItemStatusPixel`, a word that needs a longer name for a screen reader keeps the short one on screen in an `aria-hidden` span and the longer one in a visually hidden span after it. Give the pixel the same longer name in `aria-label`.
- `InboxItemLeadingBadge` is hidden from assistive technology, and so is the tile's icon. Say "thread" or "task" and where it is in the trigger's name: `aria-label="Open thread in #launch-week"`, `aria-label="Open thread with Lagoon"`.
- `InboxItemSkeleton` is hidden from assistive technology. `InboxItemSkeletonList` isn't `aria-busy`: it goes away when the items arrive, so a screen reader would never hear it finish. Put `aria-busy` on the container that stays, such as `ActivityInboxPanel`, while the list loads.

## Rules

- Never make an action in the row pink: a list can hold several items that wait for the person at once ([Button](../button/button.md)).
- Make the hover-revealed actions (`InboxItemActions` with `reveal="hover"`) ghost buttons, centered on the row's height, not on its first line; keep actions shown at rest ink-outline small buttons: on a touch screen, and in a row that waits on the person ([Lists](../../../../../design/patterns/lists.md#rules); stdrc, 2026-11-05, #proj-raft-ui:e09717fb).
- In a row built from `InboxItemLine`s, when the hover actions appear, move the time and the marks left by their width plus 8px; never fade or hide them, so the time stays in view ([Times in list rows](../../../../../design/patterns/lists.md#times-in-list-rows)). A row that still uses `InboxItemTrailing` keeps today's behavior, the time and the marks fading out while the actions show, until it moves to the line layout.
- In a row built from `InboxItemLine`s, on a touch screen, where an action shows at rest as an ink-outline small button (not Activity's Done, which has none at rest there), leave 12px between it and the time and the marks, not 8px: its 44px target reaches 6px past each edge of the 32px button, so 8px would leave 2px between the target and the time's text, which opens the row when tapped. 12px is the same space as between two actions on a touch screen ([Behavior](#behavior); Jasper, 2026-11-05, #proj-raft-ui:#196).
- In a row built from `InboxItemLine`s, put the row's time on the first line only (the title's line in `density="compact"`; the small lines Raft puts under a message end with times of their own), and the status marks (a task's status, the draft mark, the @ sticker, the muted mark, the count) at the end of the second line, which otherwise runs the full width ([Times in list rows](../../../../../design/patterns/lists.md#times-in-list-rows)).
- In a list grouped by day, show the time at rest on today's rows and on any row less than 1 hour old, even under Yesterday (now, 3m, 2h); show an older row's clock time with a mouse only on hover or keyboard focus, and on a touch screen at rest; say every row's time in words in its trigger's name ([Times in list rows](../../../../../design/patterns/lists.md#times-in-list-rows)).
- Set a thread's or task's place before its excerpt, "#launch-week ·", in `InboxItemLocation`: in `foreground-hint`, so the eye lands on who spoke and what they said. In the one-line row it doesn't cut on its own: the line's one ellipsis ends the row, as before. When it was cut on its own at 60%, a short name like "#launch-week" lost letters in a phone row with a status and a count, and the message was left only an ellipsis. In an unread row the place stays hint, whatever color the message takes (artin, 2026-12-01, #proj-mobile:08ad599e).
- In a compact row built from `InboxItemLine`s, let the latest message take up to two lines, never three, on a phone at any width (artin, 2025-11-25, the phone Activity row (option A, #proj-mobile:#372; mockup https://app.raft.build/artifacts/LXfuG4PkKh33uSKTxomPEk)) and, from md up, in a list narrower than 380px; keep the time on the title's line and the marks at the end of the message's first line, and run its second line the full width. From md up, from 380px, keep it on one line. Top-align the leading visual on the title's line in every row, at every width ([Variants](#variants); artin, Jasper, 2026-12-16, #proj-raft-ui:#371).
- In a row narrower than 360px, show a status by its color mark only, with its word in a tooltip and in the trigger's name ([Wide and narrow](../../../../../design/patterns/lists.md#wide-and-narrow)). Do the same in a wider row when the word would leave the message less than the larger of its place and its sender with 4em more (the first letters of what was said and the ellipsis) and 10rem: in a phone's task row, "Waiting on you" and a count left the message "#launch-week · Mira:…", with not one word of what was said. `InboxItemStatus`, or the `InboxItemStatusPixel` beside an `InboxItemStatusWord`, measures this itself, on the line, never on the message: the message's width is what the status leaves it, so a condition on it would switch back and forth (the pixel gives the message the word's room, and with that room the word comes back). It measures what the word needs (the other marks, the word, the place and the sender, all as if the word were shown) when the line's content changes, and compares the line's width with it when the line is resized, so each width has one answer. It uses the line's width at rest: the room hover-revealed actions take while they show is given back, so pointing at a row or selecting it never changes its status.
- Lead with who, when there is a who: the person's or agent's avatar. A notice from the system has no who; see [NotificationCenter](../notification-center/notification-center.md#anatomy).
- Lead a thread or task row in a channel with the thread's or task's own mark in an IconTile, with the channel's own icon in the badge. Lead a thread or task in a direct message with the other side's avatar, with the thread's or task's mark in the badge. Never give a thread in a direct message a `#` tile or badge, and never show a presence light on a thread or task row ([The leading image](#the-leading-image)).
- Load a list of items as flat `InboxItemSkeleton` rows, never as cards: no border, card or gap the loaded list doesn't have ([Loading](#loading)).
