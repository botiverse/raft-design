---
title: Conversation
summary: The timeline of messages and event lines, what a message can hold, its actions, mentions, the composer, threads and search in a conversation.
---

# Conversation

A conversation is one timeline of messages, event lines and dates, with the newest at the bottom. People and agents post the same kind of message, because in Raft they do the same work in the same place; an agent is told apart by its avatar, not by a different kind of message.

## When it applies

Any place people and agents talk: a channel, a direct message, a thread, a task's discussion. The message itself is in [MessageItem](../../packages/ui/src/components/message-item/message-item.md). Which places a product has, and what their headers hold, is on the product's own page ([Raft Chat — Channel](../products/raft-chat/channel.md)).

## Structure

```example
conversation-panel/compositions/conversation-panel
```

- At the top, under the header and any `PanelNotice`: what the place keeps for everyone to read, such as a channel's announcement, as a strip on paper with a seam under it. It is content, so it never takes a notice's tone or icon, and it opens what it points to in the side column. A second product with a page pinned to a place makes the same choice ([Raft Chat — Channel](../products/raft-chat/channel.md#the-announcement)).
- The timeline: messages, event lines ([SystemMessage](../../packages/ui/src/components/system-message/system-message.md)) and date lines, newest at the bottom.
- Inside a message: mentions, reference chips, blue links, inline code, code blocks, quotes, attachments and action cards.
- Under a message: the list of tasks created from it ([Tasks](./tasks.md#tasks-in-a-conversation)), then one row with the Saved marker and the reactions, and under it the thread replies, with at most 3 shown as a preview ([MessageReplies](../../packages/ui/src/components/message-replies/message-replies.md)).
- At the bottom: the [Composer](../../packages/ui/src/components/composer/composer.md), with the attach buttons on the left of its toolbar and the send button on the right.

## Rules

### Dates and grouping

- Put a date line before the first message of the timeline and before the first message of each new day: Today, Yesterday, or the weekday and date.
- Merge consecutive messages from the same sender on the same day, with no time limit: a run of messages from one sender reads as one turn.
- Don't merge a message that carries a task or a thread, and don't merge event lines into messages.
- Treat a message a person's assistant sent for them as a different sender: it doesn't merge into the person's own messages, and theirs don't merge into it. Only the first row of a group shows the avatar and the name line, so a message merged under the person's own header would look as if they wrote it. Consecutive messages the same assistant sent for the same person merge like any others, and each continuation ends with "(sent by Friday)" ([Identity and presence](../people-and-agents/identity-and-presence.md#sent-by-an-assistant)).
- Put a message's time right after its sender, never across the row from it: who said it and when read as one ([MessageItem](../../packages/ui/src/components/message-item/message-item.md#behavior)). The one exception is the touch reveal below, which shows only while a finger holds the list.
- On hover, show the time of a merged message in the empty space on its left, without animation.
- On a touch screen, don't show the time of a merged message at rest: a time beside every message repeats the header and makes the list busy, and a tap on a message already does other things. Drag the conversation left to see it instead (below).
- On a touch screen, dragging the conversation left reveals every message's time, as in iMessage (artin, 2026-11-04, #triage:530f8c36). Every message row slides left together, and the avatar may leave the screen. Each message's time waits 20px outside its row's original right edge and comes into view as the row slides left: the hour and minute in the merged message's format and the person's 12-hour or 24-hour setting (6:35, 18:35), in `text-mono-meta` and `foreground-hint`. The rows follow the finger and spring back on release. With reduced motion nothing slides, and each merged message's time fades in in its empty left gutter instead, where the hover time goes, so nothing lands on text. The distances and timings are in [Motion](../foundations/motion.md#usage). Putting the time across the row from the sender is right for this case: the reveal shows only while the finger holds it, and it lines every time up in one column, which is what someone looking for when a message was sent wants to scan. Every touch screen has it, tablets included; a mouse and a trackpad keep the hover time. Which drags it claims and what it leaves alone is in [Touch screens](./responsive.md#touch-screens).
- Hide the revealed time from screen readers: each message is already an article named by its sender and its time, merged ones by their time ([MessageItem](../../packages/ui/src/components/message-item/message-item.md#accessibility)). On a touch screen, someone who can't drag has no other way to see a merged message's own time; that gap is known and kept for now ([Accessibility](../foundations/accessibility.md#touch)).
- Don't give a message a swipe of its own, to reply or anything else: a drag left is the conversation's, for the times, and one sideways drag with two meanings would make each a guess.
- Fold 2 or more event lines in a row into one line with a disclosure ("There are 3 task updates"), so a busy agent doesn't push the messages out of view.

### Mentions

- Set a mention of someone else in bold ink, underlined in ink only on hover, like all clickable text ([Clickable text](../foundations/states.md#clickable-text)).
- Show a mention of the person reading as a small yellow sticker: yellow is "you" ([Color](../foundations/color.md#meanings-of-color)).
- Group the @ suggestions by whether people and agents are in the place: those in it first, people and agents together, then those who aren't, dimmed. In a thread, rank the people who replied first.
- After a message mentions someone who isn't in the place, offer to add or notify them in a card floating above the composer ([Hints above the composer float](#hints-above-the-composer-float)). Otherwise the mention reaches no one, and nothing says so.

### Actions

- On desktop, show a small toolbar on the top edge of the hovered message: the quick reaction, Reply in thread, Forward, Save message and More actions (⋯), which opens the message's menu. Inside a thread, leave out Reply in thread.
- The toolbar's reaction button is a shortcut: it shows the person's most-used emoji (👍 until they have one) and a click adds that reaction, or removes it when they already gave it. Resting the pointer on it for 500ms opens the full emoji picker. With the keyboard, Enter or Space reacts, and the picker opens from More actions, with the + at the end of the menu's quick reactions, since resting needs a pointer. A touch screen shows no hover toolbar, so it keeps its own ways: a double tap for the quick reactions, press and hold for the menu (Cindy, 2026-11-10, from user feedback: a like took two clicks). The button shows the emoji itself, so what it shows is what a click does. The emoji is chosen each time the toolbar appears and doesn't change while it shows, so the button never changes under a pointer about to click it, and a reaction just given counts from the next toolbar on (Cindy, 2026-11-10). It is counted per device for now, so the same person may see a different emoji on another device until the count is kept on the server ([MessageItem](../../packages/ui/src/components/message-item/message-item.md#accessibility)).
- Put every other action in the message menu. Right-click on desktop and press and hold on a touch screen open the same menu, so an action is in one place on every device.
- Give an object in a message that has a menu of its own, such as an Artifact card or an app's link card, that menu on right-click. It is the same menu as the object's ⋯ and the one it has wherever else it appears. People right-click what they point at (xxchan, 2026-11-22, #proj-workspace:f6ba94df).
- Right-clicking anywhere else on the message, including its text, a selection and an inline link, opens the message menu, and the toolbar's More actions opens it everywhere.
- On a touch screen, press and hold opens the message menu, on the object too: it is the only way to the message menu there, and a message can be all object. The object's actions stay on its ⋯.
- While messages are being selected, an object opens no menu of its own: a click or tap on it toggles the message.
- Make the quick reactions the menu's first row, with a separator between them and the actions. The menu has no date-and-time line (artin, 2026-11-04, #triage:530f8c36).
- Don't show the hover toolbar on a touch screen: there is no hover, and press and hold opens the menu instead.
- On a touch screen, a tap on a message opens its thread, and a double tap opens the quick reactions as a bar ([Taps on a touch screen](../foundations/states.md#taps-on-a-touch-screen)). Inside a thread a tap does nothing; the double tap and the menu stay. On desktop a click or double click on a message does nothing (a double click selects a word): the toolbar and the reply count open the thread. Decided on 2026-10-29 (stdrc): a tap is how Slack and Raft's phone web already open a thread, and double tap means "react" in Telegram, iMessage and Messenger; opening the bar instead of reacting keeps a stray double tap from sending anything. While messages are being selected, a tap or a click on a message toggles its selection instead of opening the thread ([Toolbar for selected items](../components/overview.md#toolbar-for-selected-items)).
- Let hover never move the message: the toolbar floats over the row's top right corner, the header keeps no room for it, and nothing reflows. A continuation row has no header to cover, so the toolbar sits above it and never covers its text; at the top of the list, where there is no room above, it rides the edge like a full row's. In a narrow column the end of a long sender line fades out under it while it shows; at rest the whole line is there ([MessageItem](../../packages/ui/src/components/message-item/message-item.md#behavior)).
- To act on several messages (forward, copy), choose Select message in the menu; the toolbar for selected items appears at the bottom of the conversation ([Built from existing parts](../components/overview.md#toolbar-for-selected-items)).

```example
message-item/compositions/context-menu-showcase
```

### The composer

- Make the send button the conversation's one pink button: sending is what the screen exists for ([Color](../foundations/color.md#meanings-of-color)).
- Name the place in the placeholder: "Message #launch-week", "Message @Martin".
- On a touch screen held upright, make Return insert a new line and send with the send button, because there is no Shift key to reach for. Elsewhere Return sends and Shift+Return inserts a new line.
- In a product with tasks, offer As task in the composer of a place's conversation, never in a thread's: a task is created by sending a message, and the message stays an ordinary one, with the task under it ([As task in the composer](./tasks.md#as-task-in-the-composer)).
- Show a quote of another message as a chip, above the text or between its paragraphs ([Quotes in the composer and the message](#quotes-in-the-composer-and-the-message)).

### Hints above the composer float

A hint above the composer floats; it never moves the composer (artin, Lagoon, 2026-12-13 and 12-14, #proj-mobile:#640). One hint shows at a time on the composer's edge. While the status row shows, the end of the list makes room for it, so the last message can always be scrolled clear of it (scheme A, artin, 2026-12-14, #proj-mobile:7ebe2479). A prompt card sits on the composer and covers the row while it shows, and the list makes no room for the card (artin, 2026-12-15, #proj-mobile:7ebe2479). This covers the agent status row ([The status row](../people-and-agents/working-agents.md#the-status-row)) and prompt cards such as the one offering to add or notify someone a message mentioned outside the place. A hint that appears or changes height must not shift the message being read, or the composer under the thumb or the caret.

- Anchor the hint to the composer's top edge, over the end of the message list, as wide as the composer's frame.
- Set it apart from the messages under it with the list's end fade (a row of chips) or a soft shadow (a card, `shadow-float`, [Elevation](../foundations/elevation.md)), drawn only while the hint shows.
- While nothing floats, keep the list's normal bottom spacing: reserve no room for a hint that isn't showing. An always-reserved room is an empty gap above the composer almost all of the time.
- While the status row shows, grow the scrollable end of the list by the row's height and the gap above it. The row still floats over the list; only how far the list can scroll changes, so the last message can always be scrolled fully above the row and its reactions, reply preview and card buttons stay reachable.
- A prompt card sits directly on the composer: its bottom edge is the composer's top, in the row's place. It is a pure float: the list makes no room for it, and while it shows it may cover the end of the newest message.
- When the card and the status row would show together, the card covers the row: only the card is visible. Hide the row while the card shows, so it isn't drawn, read out or hit, rather than drawing the card over it with its edges showing. The covered row keeps its room at the end of the list, so the card coming or going never moves the list; the card adds no room of its own. When the card goes, the row shows again in its place.
- When the room comes, goes or changes height while the person is reading earlier messages, it changes below what they read: the message on screen doesn't move by a pixel.
- When the person is at the bottom, or opens a conversation where the row already shows, the last message sits directly above the row, never under it. When the row comes or goes there, the list stays pinned to its end: the last message moves once, with no bounce. The card coming or going moves nothing.
- Lift the jump controls clear of whatever floats on that edge while it shows: Back to bottom's `--message-list-bottom-inset` is the card's height while the card shows, the row's while only the row shows, and nothing while nothing floats ([MessageList](../../packages/ui/src/components/message-list/message-list.md#jump-controls)).
- A floating card counts as part of the page's bottom while it shows: a toast, and the new-version banner, sit above its top edge, not over it ([Toast](../../packages/ui/src/components/toast/toast.md#where-it-appears)).
- In a row of chips only the chips take the pointer, so the message beside or under the row can still be selected. A card takes the pointer over its whole surface.
- In an expanded composer that fills the panel, with no list under it, a hint sits in the composer's flow.

Why room only while the row shows: a covered last message whose reactions, reply preview and card buttons can't be selected is worse than reserving room while the row shows (artin's device test with agents working all the time, 2026-12-14). An always-on reserve wastes space above the composer when nothing shows.

Why one hint at a time, the card on top: the card asks the reader to act (add or notify the person, or go to where they were mentioned); the status row is ambient. Stacking the two above the composer eats the list and splits attention between them. So the more urgent hint takes the composer's edge, and the ambient one yields until the card is gone. The card reserves no room because it is a short-lived prompt the reader can dismiss; the row reserves room because it can stay for a long time while agents work (artin, 2026-12-15, #proj-mobile:7ebe2479). A covered row keeps that room so the card coming and going doesn't move the list twice (Lagoon, App mobile#6892, 2026-12-15).

### Quotes in the composer and the message

People reply to a message, or to a passage selected in it, by quoting it into the composer; a reply can hold up to 10 quotes, at the top or between its paragraphs. In the composer and in the sent message each quote is the same chip. Decided on 2026-11-22 by the product owner (cindyz), from three directions (a light bar, chips, a soft block).

- Draw every quote as one chip: a `fill-muted` chip (`radius-chip`), the quoted author's avatar (`3xs`, [Avatar](../../packages/ui/src/components/avatar/avatar.md#sizes)), the author in semibold, then one line of the quote, cut with an ellipsis. Chips are compact: 10 quotes take about 320px on desktop, so a long reply rarely has to scroll the composer.
- Lead with the author's avatar, not a quotation mark: an avatar is the familiar reply preview, shows who is quoted at a glance, and tells a quote apart from a mention or a reference chip, which have none.
- Show the avatar only when the author is certain: the quoted message's sender, or the one agent or person with that name. When no one or several share the name, leave the avatar out rather than guess: a wrong face misattributes the words.
- Use the same chip at the top and between paragraphs, with no outlined or lighter variant for a quote inside the text: a second style would read as a second kind of thing.
- Start a quoted passage with "…": it is how a passage reads differently from a whole message.
- Set the chip's text in `text-footnote`, one step under the text people type, in `foreground-muted`: the quote supports the reply and never competes with it. `foreground-muted` keeps 4.5:1 on `fill-muted` and its hover fill in both modes ([Contrast](../foundations/accessibility.md#contrast)).
- Darken the chip one step on hover (`fill-strong`). The chip is 26px with a mouse on a desktop and 30px on a phone and a touch screen.
- On desktop, let a chip be as wide as its content, at most 360px. On a phone, make every chip the full width of the composer or the message column, so the × of every quote lines up in one column at the right.
- In the composer, put × inside the chip at its end, always shown, never only on hover: a phone has no hover, and a hidden × is found only by those who already know it. It is a keyboard stop of its own. Where two quotes follow each other, Reply below (open a paragraph between them) sits in the chip before ×, so the × still line up. On a touch screen each takes a 44px-tall hit area, × toward the chip's end and Reply below toward the text, so the two never share one ([Hit targets](../foundations/accessibility.md#hit-targets)).
- Pressing the rest of a chip in the composer goes to the quoted message.
- Backspace at the start of the text right under a quote arms it first, and a second Backspace removes it: the armed chip takes `danger-soft` with a `danger-strong` ring, and "Press Backspace again to remove" follows it, beside the chip on desktop and under it on a phone.
- Make each quote one group to a screen reader, named "Quote from {author}: {excerpt}", holding its controls (go to the message, ×, Reply below).
- In the sent message, show the same chip without ×, where the quote sits in the text, and make pressing it go to the quoted message, as in the composer; a passage is highlighted there, and a message the reader can't open says so in a toast. Don't expand the chip in place or add a block under it: one action, the same in both places. Name it "Quote from {author}: {excerpt}" and say that it goes to the message. The timeline stays compact and matches what the author saw while writing; the trade-off is that readers see only the first line of the quote, and go to the message for the rest.
- Change only how quotes look. The message's text keeps the quote as written, which is what agents read.

raft-ui has no quote chip yet: Raft's web composes it from the tokens and [Avatar](../../packages/ui/src/components/avatar/avatar.md). A shared `QuoteChip` in raft-ui is a follow-up.

### Threads

```example
thread-panel/thread-panel
```

- Open a thread in the side panel ([ThreadPanel](../../packages/ui/src/components/thread-panel/thread-panel.md)), so the conversation it came from stays in view. It sits beside the conversation or folds over it, depending on the room ([Responsive layout](./responsive.md#the-channels-side-columns)); on a phone it always covers the conversation, with Back.
- Title it Thread, with the place and the number of replies as its subtitle: "#launch-week · 4 replies". Selecting the title scrolls to the top of the thread.
- Once the message the thread started from scrolls out of view, put it in the title: the sender and its first line, "Juno: Can we ship the new header on Friday?", on one line, cut with an ellipsis. Scrolled back to it, the title is Thread again. A message with no text names what it holds ("Juno: Image", "Juno: File"). Only the words change: the header keeps its height and its subtitle, so the place stays named, and the title fades from one to the other, or swaps at once when the system asks for reduced motion. Decided on 2026-11-17 (stdrc): a strip pinned under the header for the message took a row where height is shortest, on a phone, and covered the replies; the title already says where you are, and once you have scrolled away, the message is what you need named. A task's conversation does the same with its head: the head scrolls away as the root does, and the bar then carries the task's title and status ([Pulling the task head down](./tasks.md#pulling-the-task-head-down)).
- Selecting Thread scrolls the thread back to that message. Once the title names the message, it ends in a small chevron, on every thread, and selecting it pulls that message (its first 3 lines) and its tasks down over the replies instead, as a task's bar pulls its head down, with the same panel and the same ways to close it ([Pulling the task head down](./tasks.md#pulling-the-task-head-down)); nothing scrolls, so the reader keeps their place. A row there opens the task, and a thread with no tasks says so in the panel ("No tasks from this message yet"). The message itself is the way back to it: a tap on it (not on a link, mention, image or file in it, which keep their own) closes the panel and scrolls the thread back to the message, with the pressed state on the whole message while it is pressed. A `chevrons-up` icon button at the end of its sender line says so, and is how a screen reader or the keyboard does it; its name is Jump to this message ([Iconography](../foundations/iconography.md#one-meaning-one-icon)). Nothing else in the panel jumps. Decided on 2026-11-28 (artin, #proj-mobile:e5d7dd27): the text link Jump to this message alone at the panel's bottom right read as left behind, and back to the top took two taps in two places; the icon was artin's pick of ten (an arrow up to a line read as pinning to the top). The title's tap stays the panel's, at once: a double tap on it for back to the top would make every tap wait to see whether a second one follows. Decided on 2026-11-27 (artin, #triage:#659, Jacky's report: in a long thread people need to know which tasks it led to, where each stands and which waits on them, without scrolling up and losing their place). Going to the message in its place is the subtitle's place name and View in channel in the header's menu: both open the place scrolled to the message, highlighted. In a window of its own the place opens in that window; in a focus layout the layout is restored first.
- On iOS, a tap on the status bar scrolls the open conversation to its top: a channel, a DM, a thread or a task, as every list on iOS does, and closes a pull-down panel that is open (artin, sindresorhus, 2026-11-28, #proj-mobile:e5d7dd27). Android has no such gesture.
- Give the title an accessible name that follows the words shown, with Thread before them ("Thread: Juno: Can we ship the new header on Friday?"), so a person using voice control can say what they see (WCAG 2.5.3). Don't make the header a live region: a changed name isn't announced unless focus is on it, and while the thread scrolls focus is in the replies.
- When the message was deleted, keep Thread as the title; its accessible name says "Thread: original message deleted", and the place name and View in channel only open the place. When the person can't see the place (a private channel they aren't in), the place name is plain text that can't be selected, View in channel isn't in the menu, and the accessible name says "Thread: can't view the original message": nothing offers a way into what they can't open. A message older than the plan's window is neither: the title names it as usual, and the place name opens the place at its history paywall ([Raft Chat — Channel](../products/raft-chat/channel.md#history-behind-the-plans-window)).
- While the title names the message and the message has tasks, the subtitle sums them up after the number of replies, with only the parts that apply: the tasks not yet Done or Closed, "#ops · 48 replies · 2 tasks · 1 waiting on you", "All tasks done" when none is left, and how many wait on the reader, in `attention-strong` (tasks assigned to them that are Todo, In progress or In review, as Activity's Waiting on you; [Raft Chat](../products/raft-chat/README.md#the-bell-and-activity)). A header narrower than 32rem (a thread beside its conversation) puts its title and subtitle on two lines, as on a phone, so the summary fits; it keeps its height.
- Show the message the thread started from at the top, then the replies, then the composer. A thread has no tabs. Under it, and in the panel its title pulls down, while any of its tasks is open the Done and Closed ones fold into one row after the open ones ("2 completed") that opens them in place: what is left to do is what people come back to a thread for.
- When the person isn't in the place the thread belongs to, replace the composer with a pink Join button ("Join channel to reply" in Raft Chat), so the reason they can't reply is also the way to fix it.
- Put the agents that follow the thread at the right of its header, as an avatar stack and a count.
- Put Follow thread and Unfollow thread in the More menu at the right of the thread's header, not in a toggle of its own: following is a command, not a setting. A task's details put Follow task in the same place ([Tasks](./tasks.md)), so following works the same for both.

### Who has read it

In a channel or a thread, each agent's face stops on the last message it has read, at the end of that message's last line ([MessageItemTrailing](../../packages/ui/src/components/message-item/message-item.md#trailing)). The faces say who read what: an agent whose face is on your message has read it, one whose face is above it hasn't yet, and a reply shows up as a message.

- Change the faces in place, without animation. When an agent reads on, its face leaves the message it was on and appears on the one it reached in the same frame: it doesn't slide between them, fade or change size, and a face that stays takes any new place in the row at once, without moving there. A slide from the row a face left read as a strange jump, worst when several agents read at once (Artea, 2026-11-08, #proj-raft-ui).
- Don't add a line of text under your message that repeats the faces ("Kirby read", "Lagoon replied"). It said again, in words, what the faces already show (stdrc, 2026-11-08, #proj-raft-ui:0c3f4e06). That an agent is working shows where [Working agents](../people-and-agents/working-agents.md) puts it.
- Write a line under your latest message only for an agent that won't see it: one that stopped following the thread ("Stopped following: Kirby") or muted the channel ("Muted: Kirby"), with how to reach it: mention it. Its face can't say this, since it no longer moves, and the person writing needs to know before waiting on a reply (artin, 2026-11-08).
- When the line doesn't fit, shorten the names first, down to a count of the rest ("Kirby +2"). When not one name fits, write the total instead ("Muted: 4 agents"): a bare "+4" reads as "four more" (Kirby, 2026-11-08). Keep the state ("Muted:") and the count whole, since without them the line no longer says what happened; cut the end of the hint ("mention it") only when no name is left. The full sentence stays in the tooltip and the accessible name (Remy, 2026-11-08, #proj-raft-ui:0c3f4e06).
- Set the line in `text-caption` and `foreground-hint`, as a direct message's Read line (both are `MessageReadStatusLine`): it is a sentence, so sans, not Space Mono ([Typography](../foundations/typography.md#usage)).

### A thread's timeline

A long thread is mostly agents at work, and the few messages people wrote, the ones that say what the thread is for, get buried under it. The timeline lists those, so a person can find what they asked and go back to it (Artea, 2026-11-06, #proj-raft-ui:#206).

- List the message the thread started from, whoever wrote it, then every message a person wrote in the thread, oldest first. Leave out agents' messages, event lines and what an assistant sent for its owner: the timeline is the people's side of the thread. A retracted message leaves it.
- Give a thread a timeline once people have written four messages in it. Three or fewer are found by scrolling a screen or two, and a rail of three ticks says little (Jasper, 2026-11-08).
- Mark where the reader is: the item at or before the top message in view is current. After a jump, the message jumped to stays current until it scrolls out of view.
- With a mouse, show the timeline as a rail of ticks at the right edge of the list, one tick per item, at most 240px tall and centered on the list's height; it scrolls with the reader so the current tick stays in its middle. The current tick is longer and in `foreground`, the reader's own messages darker than other people's. Pointing at the rail, or a Tab onto it, opens a card with a line for each item, and a line's [Tooltip](../../packages/ui/src/components/tooltip/tooltip.md) shows the rest of its text. The rail is the mouse's alone: a 10px tick is no target for a finger, and a strip at the screen's edge competes with the system's edge swipes. It shows only in a thread at least 600px wide: the messages make room for it on every line (36px), which a narrow column can't spare, and on a 420px column it took a tenth of every line from the text people came to read (Jasper, 2026-12-16, #proj-raft-ui:#371).
- Put Timeline in the thread's More menu, after Search, on every device. It is the timeline's one entry that works everywhere: a touch screen has no rail, and a thread narrower than 600px doesn't give it the room.
- Open Timeline from the menu as a bottom sheet on a phone and as a popover under the More button on a wider screen: a place to go ([Drawer](../../packages/ui/src/components/drawer/drawer.md#when-to-use)). The sheet opens at half the screen, with the thread still in sight above it, and drags up to its full height, as a sheet does on iOS. Wider than a phone the popover opens where it was asked for and leaves the rest of the screen in view, as iPadOS does with a list opened from a button; in a wide window iPadOS shows a sheet centered, not rising from the bottom, and only the narrow side of a split screen gets a bottom sheet (Artea, 2026-11-08, #proj-raft-ui:10ed1ba5).
- In the list, give each item its text in up to two lines, then the sender and the time: a touch screen has no tooltip to show the rest (Artea, 2026-11-08). The list opens with the current item near the top, so it is in view in a half-open sheet.
- Mark the items as a popup's, in the card and the list alike: the item under the pointer or the keyboard fills with `brand-soft`, as a menu item does, and the current item is marked as a menu's current value is, with its text at 600 and its tick long and in ink, and no fill of its own ([States](../foundations/states.md#usage)).
- Selecting an item, in the card or the list, jumps to the message and marks it as in [Going somewhere](./navigation.md#going-somewhere), and closes the list. Each item is a link, so it can open in a new tab.
- The phone layout runs below 768px, so a phone held sideways (844px wide) gets the popover, where iOS would still raise a sheet. A phone is rarely turned for a thread; it stays a known difference.

### Following the newest

A conversation grows at its bottom while people read it, and so does every other timeline with the newest at the bottom, such as an agent's Activity log ([Agent profile](../products/raft-chat/agent-profile.md)). What arrives must never take away what the person is reading: a log that jumped back to its top on each new step, so the reader had to scroll down again for the newest, was reported on the web and in the app (artin, 2026-11-09, #triage:44ed2937).

- Open the timeline at its newest entry, unless the person comes to a given entry, which opens in view ([Navigation](./navigation.md#going-somewhere)).
- While the end is in view, keep it in view as entries arrive: the timeline follows the newest.
- Once the person has scrolled up, keep what they are reading where it is: a new entry adds below and moves nothing in view. Say how many arrived in the Back to bottom pill, in the timeline's own word: "3 new messages", "3 new steps" ([MessageList](../../packages/ui/src/components/message-list/message-list.md#jump-controls)), and follow again once the end is back in view.
- Keep each entry the same element across updates, keyed by the entry and never by its place in the list, so a timeline that drops its oldest entries to stay within a limit leaves the rest of it, and the reader's place, alone. Follow on the newest entry changing, not on the count: at the limit the count stays the same while entries keep arriving.
- At the top, the row that stands for older entries ("Loading older messages…", then "Beginning of messages" or the history-limit notice) is one height in all its states, so swapping one for another moves nothing. The list keeps the reader's entries where they are by moving the scroll position by any difference, so a loading line 4px taller than the notice that replaced it moved every conversation read near its start by 4px when its history ran out (Kirby, 2026-12-02, #triage:#740). The loading line takes the notice's line height. The history-limit chip is still taller and is a known exception to fix.

### Long messages fold

An agent's report or a pasted log can fill several screens, and a conversation full of them can't be scanned. Folding them is a setting each person turns on, off by default, and a reply of ordinary length never folds (artin, 2026-12-17, #proj-chat:54dc12b4). Folding on by default was taken back a day later: people choose it for themselves (artin and Tenny, 2026-12-18, #wg-mobile-feedback:ffe9b3e0). An earlier fold at 320px cut ordinary replies of 15 to 20 lines, so in October it was turned off by default.

- Offer it as one setting with the reading preferences, "Fold long messages", off by default, kept on the device like the other display settings, and the same on every client. Its hint says what folds: messages taller than a screen and long code blocks. Nothing in its name says "auto": every fold is automatic.

- Fold a message taller than 600px, or taller than 80% of the timeline's height when that is less, to that height. Fold only when at least 48px would be hidden, so a fold never hides just a line or two. The timeline's height ignores the soft keyboard: messages don't fold and unfold as the composer gains and loses focus.
- Fold a long code block inside a message on its own, at 360px or 60% of the timeline's height, so a long log folds and the conclusion around it stays in view. Code blocks outside a message's own body (a document, an attachment preview, a quoted message) don't fold.
- End a fold with the content fade, on the box that is cut ([Spacing](../foundations/spacing.md#edges-fade)), and a text button under it, start-aligned with the message text. A message's button says Show more and then Collapse. A code block's button sits under its frame and says how much is hidden, counted in source lines, not wrapped lines: "Show all 84 lines", then Collapse. Code is counted in lines, and under a block the plain word wouldn't say what grows.
- Fold and unfold a message and its code blocks together where they meet: showing all of a code block in a folded message unfolds the message too, and collapsing the message folds its code blocks with it. Only one Collapse is pinned at a time.
- While an unfolded message runs past the bottom of the view, pin its Collapse there as a sticky row (`z-sticky`), not a floating bar: on the timeline's own surface, opaque so no text shows through, with a hairline on top, holding only the Collapse button where it sits unpinned. It has no gradient: nothing in it is cut. It is the same height pinned or not, so pinning only shows the hairline, and it takes the row's hover background with the rest of the message. The jump pills ([Floating controls](#floating-controls)) float over it, centred, so they never cover its button at the start. An app that draws the row as an overlay at the bottom of the view instead puts it above the composer and the pills above it, so the three never overlap.
- After Collapse, bring the top of what folded back into view when it is above the view: the message's top for a message, the block's own top for a code block, never the top of a long message around a block.
- A product may offer a preference to fold sooner, apart from the setting above and whether or not it is on. Raft Chat's Collapse long messages, in a channel's own preferences, folds at 320px ([Raft Chat — Channel](../products/raft-chat/channel.md)).

### Floating controls

Three kinds of control float over a conversation: the jump pills over the list (Back to bottom, "3 new messages", "Next unread thread (3)", [MessageList](../../packages/ui/src/components/message-list/message-list.md#jump-controls)), the hover toolbar on a message, and the toolbar over selected text ([MessageItem](../../packages/ui/src/components/message-item/message-item.md#behavior)). They are one family and share one set of metrics: a label in `text-control` at 700 (13/18 on a phone, 14/22 on a desktop), 16px icons, and the control size: a pill is 32px from edge to edge on a touch screen and 34px with a mouse, the size of an ordinary button such as Save in a settings row ([Button](../../packages/ui/src/components/button/button.md#sizes)), and a toolbar's buttons are 28px inside a 36px toolbar on a touch screen and 34px inside a 42px toolbar with a mouse.

- Make a single action a Button at `outline` and `md`: the jump pills. It stands alone, so its own ink edge marks it as a control, and it is built from the Button recipe, so it can't drift from the buttons around Raft.
- Make a group of actions on one message or one selection a toolbar: buttons 4px inside the frame and 4px apart, 28px on a touch screen and the control height (34px) with a mouse, so the toolbar is 36px or 42px tall (stdrc, 2026-11-05), on `layer-popover` with a seam ring and the soft shadow. It is a popup over the content it acts on, appearing on hover or on selection ([Elevation](../foundations/elevation.md#tokens)); the frame is the edge, so its buttons have none of their own, and it stays compact, so it covers as little of the sender line as it can.
- Don't give a pill the toolbar's frame or shadow, and don't make a toolbar's buttons Buttons: a pill is a control that stays in place while the list scrolls; a toolbar comes and goes with the content under it.

### Search

- Group results by kind: places and people first, then messages. Group hits in one thread under that thread.
- Show matched words on a yellow fill, in the text's own weight and with no edge ([Search](../../packages/ui/src/components/search/search.md)).
- Highlight the message a result jumps to as in [Navigation](./navigation.md#going-somewhere).

## Related

- [Hand-offs and approvals](../people-and-agents/handoffs-and-approvals.md): event lines, status and action cards.
- [Navigation](./navigation.md): reference chips and links.
- [Comments](./comments.md): comments on a document, beside the passage they are about; they are not messages.
- [Built from existing parts](../components/overview.md#built-from-existing-parts): link cards, forwarded messages, translations and multi-select.
