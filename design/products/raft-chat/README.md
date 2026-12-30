---
title: Raft Chat
summary: Raft Chat's own structure — its destinations, attention dots, the bell and Activity, Activity's swipes, the server tab, the desktop layout and sidebar, the pages of a list and their toolbars, the desktop app, where working agents appear, its overlays, pull to refresh, lists of places, and where it differs from the patterns.
redirectFrom: [products/raft-chat/desktop]
---

# Raft Chat

Raft Chat is Raft's first product: channels, direct messages, agents and tasks in one conversation. These pages describe only its own structure: its destinations, what each screen shows and where things go. The reusable rules, and why they hold, are in the [patterns](../../patterns/); colors, type and spacing are in the [foundations](../../foundations/); each part is in its component doc. Where a page here needs one of those rules, it links to it rather than repeating it. The pages describe what Raft Chat's web app ships.

| Page | Covers |
| --- | --- |
| [Home](./home.md) | The phone's Home screen |
| [Channel](./channel.md) | A channel: its header and details, its Tasks and Files sections, its composer, tasks inside it, threads |
| [Artifact page](./artifact.md) | An Artifact on a phone: the head of five controls, the details, Linked from, ⋯ and the talk bar |
| [Opening an Artifact fast](./artifact-preload.md) | Preloading an Artifact whose card is on screen: when a card counts as seen, what a preload does and never does, and how the open uses it, on the web and in the apps |
| [An Artifact in a card or a list](./artifact-in-lists.md) | Which facts about an Artifact each card and list shows, and why: seven kinds, each drawn the same way everywhere |
| [A Feed Artifact](./artifact-feeds.md) | An Artifact that lists live messages, tasks, Artifacts and links by reference: plain rows per kind, the author's words never dressed as Raft's, nothing hinting at hidden items, no Refresh button |
| [Tasks](./tasks.md) | The Tasks destination (Mine and All, its filters, sort and selection) and a channel's Tasks section |
| [Members](./members.md) | The Members destination: its tabs, people as tiles and agents as a list |
| [Computers](./computers.md) | The Computers destination: search and filters, grouping, sorting by remaining usage, offline computers folded at the end |
| [Agent profile](./agent-profile.md) | An agent's profile and its page |
| [Settings](./settings.md) | The Settings destination and its pages |
| [Onboarding](./onboarding.md) | The first run: onboarding v3's split pages, the first channel and the tour, and the setup dialog that ships until v3 does |
| [Getting the app](./getting-the-app.md) | The public download page and the app sections of Settings → About: the visitor's own device first, every other platform one row |

## Structure

### Destinations

| Where | Destinations |
| --- | --- |
| Phone tab bar | Home (`house`), Activity (`activity`, as on the desktop rail), the first place of the person's phone list (Tasks, `square-check-big`, by default), Search (`search`), and the current server, its avatar and its name, on the edge bar ([MobileNav](../../../packages/ui/src/components/mobile-nav/mobile-nav.md#search-and-the-server-tab)). Home, Activity, Search and the server tab are fixed; the third tab follows the person's phone list, ordered apart from the desktop rail ([The person's places](#the-persons-places)). A place in that slot opens as the tab's top-level page, an App's included: the tab shows the App's registered icon, and tapping it again while selected opens the App's actions ([Navigation](../../patterns/navigation.md#going-back)). Search is a tab, the only way in to searching everything: no Back on its page, the bar stays with Search selected, and it keeps its query, filters, results and scroll position across tabs ([Navigation](../../patterns/navigation.md#search-on-a-phone)). The same in the mobile app and on the phone web |
| Phone server tab | Opens a popover, not a page: the server list, its footer actions and, at the bottom, the rest of the person's places, More and Settings ([The server tab](#the-server-tab)). Each of the server's pages opens a pushed page, with Back. Switching keeps the current tab ([Navigation](../../patterns/navigation.md#the-server-tab-on-a-phone)) |
| The first rows of phone Home | Saved, then Drafts, each with a gray count and its only entry point on a phone; see [Home](./home.md) |
| Web top bar (from 768px, and the desktop app's title bar) | As in [Page structure](../../patterns/page-structure.md#the-web-top-bar); the search field opens search |
| Desktop rail (the web and the desktop app) | The person's own places in their order: by default Chat, Activity, Tasks, Artifacts (where the server has Artifacts on), Members, Computers, Apps (`blocks`). Chat and Activity move like the others but can't be removed; people remove the rest, add them back and add any installed App that has a page, as equals. Then More (`ellipsis`), which holds what doesn't fit the window, what isn't on the bar, and Edit navigation bar. At the bottom Help (`circle-help`) and Settings. The list is one per person per server, and the phone has its own ([The person's places](#the-persons-places)). Guests don't have Members, Computers or Apps; they keep Artifacts |
| The apps' rail in desktop mode (from 744dp) | Computers isn't on it: it is in Settings ([The server tab](#the-server-tab)) |
| Only in [Settings](./settings.md) | Sign out, at the end of Account |

Without the web top bar (an older desktop build, a server's public page), the rail shows the workspace tile at its top, Search before Chat, and the bell above Help.

### The person's places

Raft Chat's side of [The person's places](../../patterns/navigation.md#the-persons-places) (xxchan, AppFather, Lagoon, Kirby, 2026-11-24 and 2026-11-25, #proj-workspace:#415):

- Desktop and phone are ordered separately: each person has one list per server for the desktop rail (the web and the desktop app) and one for the phone, and editing one leaves the other as it was.
- On desktop, Chat and Activity start first, Chat then Activity, and move like any other place: by dragging, with Move up and Move down, and in Edit navigation bar. A person who wants another place first puts it there: holding them first served no one (xxchan). They can't be removed, because everyone needs them whatever their work: Chat is where a server opens and every conversation starts, and Activity collects what waits for the person, the one steady place for it while Apps can't mark their own items (Lagoon). So they have no Remove from navigation bar in their menu and no × in Edit navigation bar. Dragging one onto More is a refused place: "Chat and Activity stay on the rail" ([Drag and drop](../../patterns/drag-and-drop.md#refused-places)). In a window too short for every place, they fold into More by their order like any other place, and Activity's dot is then on More, as for any folded place ([AppRail](../../../packages/ui/src/components/app-rail/app-rail.md#behavior)).

The phone's part of this page and of [Navigation](../../patterns/navigation.md#the-persons-places) is being replaced by #proj-workspace:#415 v4, so don't build the phone's list, its third tab or its Edit navigation bar dialog from either page.

### Attention dots

Attention dots follow [Navigation](../../patterns/navigation.md#where-you-are). In Raft Chat they mark:

- on the rail of the web and the desktop app: Chat when there are unread messages, Activity when there is unread activity, Computers when a computer needs attention, Settings when feedback has a new reply, Help once, to announce the mobile app, until its mobile-app item is opened, and More when a place it holds has one. An App's item has none ([Navigation](../../patterns/navigation.md#the-persons-places));
- on the apps' rail in desktop mode (from 744dp), which has no Computers button: a computer that needs attention marks Settings instead, since Computers is in Settings there ([The server tab](#the-server-tab));
- on the phone tab bar: Activity when there is unread activity, and the server tab's avatar when another server has unread items, as on Home's workspace button. Search never has one.

None of them shows while its destination is selected, Settings and Help included, and each is always a dot, never a count ([Navigation](../../patterns/navigation.md#where-you-are)). Another server's unread items show as a count on its row in the server tab's popover. A feedback reply and a computer that needs attention are not on the server tab: each has a dot on its own button in the popover, Settings (and Feedback inside it) and Computers (on a phone, the only place they show). Everything else new shows inside the pages; unread counts are inside Activity.

A computer's dot marks a change you haven't seen, not a state that lasts. On the rail and on the phone alike:

- A computer that enters a state needing attention (offline, needs an update) lights the dot; opening Computers counts as seeing it.
- Once seen, the same computer in the same state doesn't light it again. A change lights it again: the computer comes back online and then goes offline, it enters a new state, or another computer needs attention.
- Seeing it hides only the dot. The computer's row on Computers keeps showing its state, and the count of offline computers on that page doesn't change.

### The bell and Activity

- The bell opens the notification center: the state of the whole server. It lists joint-channel invites, a provider's usage limit, a plan change, computers that need attention, are offline or low on disk, installing Raft on this device, and new replies to feedback. Each entry has its actions and Dismiss.
- Activity lists the conversations that wait for the person: channels, direct messages and followed threads with unread messages, mentions or news of an Artifact that lives there. It filters by All, Unread and Mentions (and Saved and Artifacts; Pinned too, where pins in Activity are off) through one Filter button with a chip for what is applied, the stated exception to a button per filter: a page with many filters that people mostly leave unused ([A page of a list](../../patterns/page-structure.md#a-page-of-a-list)). It has Mark all read and no search field, and each row has a Mark as Done check, which on a touch screen is a left swipe and an item of the row's press-and-hold menu instead ([Activity on a touch screen](#activity-on-a-touch-screen)). Approvals and tasks don't appear in it as their own rows.
- Order a row, date it and write its preview by the last message of a kind that counts as unread, read or not, or the person's own last message. News of an Artifact that lives in the conversation also places and dates the row; it never becomes the preview ([Replies and Artifacts under a row's message](#replies-and-artifacts-under-a-rows-message)). A line that doesn't notify (an agent claiming a task, a status change, the "task created" or "converted to a task" line in the source message's thread) moves nothing, on every kind of row (task, thread, channel, direct message): the row keeps its place, its time (which also decides its day group) and its preview, its read state stays as it was, and a row marked Done doesn't come back for it. A row that jumps to the top with nothing new to read teaches people to stop trusting the order, and a preview of "Bugen claimed the task" hides the sentence that mattered. A status is state, not activity: the row's status marker updates where the row is. Muting is the exception (#triage:#244, 2026-11-16): a muted channel's or direct message's row keeps the place, time and preview it had when it was muted, and a Done row stays hidden. A mention only lights its @, without moving it; a row with no message before the mute shows the latest mention and moves with new ones. Threads and task conversations can't be muted, so their rows follow the rule above; a thread under a muted channel is drawn quiet, but its row still moves (cindyz's rule that what doesn't notify stays quiet; Warden, Tenny, Kirby, Jasper, 2026-11-25, #proj-raft-ui msg=bcf8659e; every row type, Warden and Kirby, 2026-11-26, #proj-raft-ui msg=71732dab).
- When a task is waiting on the reader (assigned to them and unfinished), its status chip says Waiting on you instead of the status name; the status stays in the chip's colour and leads its tooltip, which says who handed it over, when and why. The chip's accessible name says both, "Waiting on you, In review", so a screen reader still hears the status when the colour carries it ([Accessibility](../../foundations/accessibility.md#principles)). On a touch screen, with no hover, the row leaves the status to the colour and the task itself has the full status line; a press-and-hold tooltip may add it, but the rule doesn't depend on it. It is state: it doesn't move the row or count as unread. Don't add a second chip; the row's excerpt needs the room. (Kirby, 2026-11-26, dm:@Warden:#2; the accessible name and touch screens, Jasper, 2026-11-26, #proj-raft-ui msg=6702e413)
- Activity groups its rows by day, newest first, under headings that stay at the top while their rows scroll: Today, Yesterday, then the weekday and date ([Rows grouped by day](../../patterns/lists.md#rows-grouped-by-day)). Only today's rows, and any row less than 1 hour old even under Yesterday, show their time at rest, short and relative (now, 3m, 2h), on the title's line; an older row shows its clock time only on hover or keyboard focus (a pinned one its date, below), and on a phone, where nothing hovers, its day heading is its date ([Times in list rows](../../patterns/lists.md#times-in-list-rows)). A row's marks, a task's status among them, end its second line. On a phone, and on a wider screen in a list narrower than 380px (an iPad mini's in portrait), the latest message takes up to two lines and the row grows; the avatar or tile stays on the title's line ([Wide and narrow](../../patterns/lists.md#wide-and-narrow); artin, 2025-11-25, the phone Activity row, option A, #proj-mobile:#372; artin, 2026-12-16, #proj-raft-ui:#371). With a mouse, Mark as Done is a ghost button centered on the row, and the time and the marks move left for it (stdrc, 2026-11-05, #proj-raft-ui:e09717fb, option C1).
- A person can pin a row in Activity: a channel, a direct message, a thread, a task or an Artifact. Pinned rows are a group of their own above the days, on All only, and aren't listed again under their day. The newest pin is first, the person can reorder them, and new activity never moves one: a pin is found by its place. Done takes the pin off, since a pin means "I'm not finished with this", and undoing the Done puts it back; unfollowing takes it off too. These pins are the person's own and apart from the sidebar's Pinned section, which holds whole conversations; with them, Activity has no Pinned filter. (artin, Kirby, 2026-12-24, #proj-chat:#78)
- A pinned row looks like any other row of the list, with its latest message, its time and its marks: pinning changes where a row is, not how it looks (artin, 2026-12-26, #triage:#1033; this replaced a lower row without the message or a time). Only its times differ, because no day heading stands over it: where another row relies on its heading for the day, a pinned row and the lines under its message show a short date (Dec 22), at rest. A pin Activity has no row for, such as a conversation with no message yet, shows its name, its marks and, for a thread or a task, its place, with no time and no line about a message. The group's heading, "Pinned 3", looks like a day's and stays at the top like one, but it is a button that folds the group ([Collapsible group headings](../../foundations/states.md#collapsible-group-headings)). Past 5, the rest are behind Show N more. What is unread in rows not shown is counted on the control that hides them.
- Pin has no button in the row: it is an item of the row's menu, by right-click or press and hold. People pin a row now and then and mark rows Done all day, so a pin beside Done on every row they pass drew the eye for little (artin, 2026-12-26, #triage:#1033). On a touch screen Pin also stays as a visually hidden button for screen readers and keyboards, as Done does. An open thread or task has Pin in Activity in its ⋯ menu too, after Follow and, in a thread, Mark as Unread, since people often see that something isn't finished only after reading it.
- On a server with task v2 conversations on, Activity shows no task numbers: a task's row has the task's title, its status at the end of the second line, and only the channel before the message ("#launch-week · Martin: …", not "#launch-week:#46 · Martin: …"). The task is the conversation there, named by its title, and the number took room from a row that had little (stdrc, 2026-11-05: "Activity shouldn't show task numbers any more"). On a server without them a task's row keeps its number in a badge after the title, in the color of the task's status, since there the badge is also the row's only sign of that status.
- Activity is the one exception to what tapping the selected tab does ([Navigation](../../patterns/navigation.md#going-back); artin, 2026-10-21): it is the list people work through, so tapping Activity again, or its title bar, goes to the next unread item below the current position, scrolls it to the top of the list and marks it as located ([Located](../../foundations/states.md#located)). After the last unread item the next tap goes back to the top, and the cycle starts again; with no unread item it goes to the top. It moves only within the current filter and marks nothing as read.

### Replies and Artifacts under a row's message

A conversation's news can come from more than its latest message: replies in that message's thread, and changes to an Artifact that lives in the conversation. A row carries both on small lines under its message, so one thing that happened is one row. An agent that publishes an Artifact and posts its link used to fill two rows, and quieting new versions instead would lose them for people who work in the Artifact's comments and never write in the conversation (xxchan, 2026-12-30, #proj-workspace:#533; the replies, artin, 2026-12-18, #proj-workspace:#528). The approved look is [this prototype](https://app.raft.build/artifacts/1s5ZucnxFKpW83BK8QKNoA). Artifact lines come to the web first, behind a flag; until it is on, an Artifact's news is a row of its own.

**The lines**

- Draw each line 22px tall, on one line, in 13px text, with its own time at the end in 11px, shown and hidden by its own age as a row's time is. A line from another day than its row, a reply or an Artifact, shows a short date (Dec 22) at rest where it would show a clock time, since the day heading over it isn't its own; one from today or less than 1 hour old keeps its short time (2h, 20m). A read line is muted; an unread one is in the text color with its sender or title bold. A line has no count.
- Show at most 3 lines under a message at rest. Replies, on a channel's or direct message's row only, are "N earlier replies" and the 2 newest, the newest last. An Artifact takes the last line, whichever is newer; when the lines would then pass 3, the replies above it give up one: "N earlier replies" and the newest. With more Artifacts the lines are the newest reply, "N more Artifacts updated" and the newest Artifact; earlier replies then have no line. "N more Artifacts updated" stays muted, as "N earlier replies" does: the row's count includes what it stands for.
- A reply line is the sender's 14px face, their name and their words. An Artifact line is its kind's icon at 14px in the face's place, its title, a dot and what happened: "Q4 report · published v2", "Q4 report · Ann: the third number is off". Leave out the name when the same person sent the message above, or when the row has no message line and is the direct message with that person, whose name is its title. It says no place, since it sits under it.
- When an Artifact line runs long, keep a short event whole ("published v2", "Kai mentioned you") and cut the title. On a line with a comment, cut the title first too, but keep about 8 Chinese characters or 16 Latin letters of it: "API…" doesn't say which Artifact it is. The comment, its writer's name first, has the rest and ends in an ellipsis when it doesn't fit; a short comment leaves the title more room. A long title never pushes the comment out: "API Schema Changes & Migration Ch… ·" doesn't say that anyone wrote anything.

**The guide**

- Draw a guide, 1.5px in `line-seam`, down from the message's face only to what belongs to that message: its replies, and an Artifact the message links.
- An Artifact the latest message doesn't link starts at the message's own edge, with no guide: a guide there would say it came with that message. On a thread's or a task's row there is never a guide, since its second line starts with the place, not a face.
- "N more Artifacts updated" starts where the newest Artifact's line under it starts, and the guide, if that line has one, runs on past it.

**Where an Artifact's news goes**

- Put it under the conversation the Artifact lives in: a direct message, a channel, or a thread or task the person follows. It appears in that one row, not in every conversation that links it.
- Give it a row of its own when there is no such row to hold it: it lives in no conversation, its conversation is muted, the person doesn't follow the thread, or marked the thread or task Done. So does an Artifact the person pinned, in the Pinned group, and every Artifact under the Artifacts filter. Under Unread and Mentions, which have no Pinned group, a pinned Artifact is a line like any other. Under All its news belongs to its own row only: it doesn't place or date the conversation's row, count on it or bring it back from Done.
- Keep an unread Artifact line until it is read. After that it stays only while the latest message links it, while the Artifact is open beside the list, or on a row with no message line, which would otherwise be only a name. When a line goes, the row keeps its place and its time: reading never moves a row. Without this, every direct message with an agent would keep a second line for good.

**Order, reading and Done**

- Place and date the row by the newer of the two: the message that would date it alone (the last of a kind that counts as unread, or the person's own), or its Artifact's news of a kind that counts as unread, read or not. A version published just before the message about it then never shows as a row of its own first.
- News of an Artifact brings back a channel's or direct message's row marked Done, without the message: the person is done with it, so the row is the conversation's name and the Artifact line. With no message line, the row's marks end the Artifact line in place of the line's own time, which the title's line already shows. A new message brings the message line back. A thread or task marked Done stays away, and the Artifact has a row of its own, as it does whenever there is no row to hold it.
- Show one count at the end of the message's line, the unread messages and the Artifacts' news together, and one @ when either mentions the person. The Unread and Mentions filters show the row when either side matches.
- Opening the conversation reads its messages; opening the Artifact reads that Artifact. The count drops by what was read, and the other side stays unread. So a selected row can still show a count, and its Artifact line stays bold: the one exception to a selected item never showing either ([States](../../foundations/states.md#usage)).
- Done clears the whole row, both sides, and its Undo brings both back. Mark as read, by the swipe or the menu, reads both sides, as Mark all read does.

**Pointing, selecting and the keyboard**

- The Artifact line is its own target and opens the Artifact; everything else in the row, reply lines included, opens the conversation. While the pointer is on the Artifact line, the line alone has the hover fill and the row has none. The selection marks what the person opened from the list: the line alone (`fill-cell-selected`) when they opened the Artifact from it, the whole row when they opened the conversation, even with the Artifact in a column beside it.
- With a mouse, "N more Artifacts updated" opens the rest in place, between itself and the newest, so neither the button nor the newest line changes order, and then reads "Hide the other N Artifacts". It is a button with `aria-expanded`. Don't open a page for it.
- Tab reaches the row, then each Artifact line. An Artifact line's name says its title, what happened, its time in words and that it is unread.
- Right-click or press and hold on an Artifact line opens the Artifact's menu, without Done, which belongs to the row; anywhere else it opens the conversation's.

### Activity on a touch screen

The swipe itself, its distances, its buttons and its Undo toast follow [Touch screens](../../patterns/responsive.md#touch-screens). In Activity:

- With a mouse, Mark as Done stays hover-only, as every row action. On a touch screen, at any width, it is the exception: it is reached by swiping the row left and from its press-and-hold menu, with no button at rest (stdrc, 2026-10-23, for a phone; artin, 2026-11-30, #proj-mobile:#481; web follows (Kirby, #proj-raft-ui:295d143e), for every touch width). A list that is mostly rows to clear reads as a column of buttons with one on every row, and swiping a row away is how people already clear a list on a phone (Mail, Messages); a tablet's wider row doesn't change that, and the swipe and the menu reach Done there too. The button stays for screen readers and keyboards, visually hidden. A desktop with a mouse keeps the hover-revealed button.
- The left swipe uncovers the row's buttons: Done, then Unfollow on a followed thread and Mute on a joined channel whose activity isn't muted, each where it applies; a pull past 60% applies Done. The toast says what happened ("Unfollowed …", "Muted activity in #…") with an Undo, and the same actions are in the press-and-hold menu.
- Done has no exact opposite, and nor has Unfollow: unfollowing a thread also marks it read, and following it again can't make it unread (Jasper and Tenny, 2026-10-27). So both wait for the toast before they apply. A Done is dropped if new activity (a message or an Artifact's news, of a kind that counts as unread) arrives in that row meanwhile; an Unfollow still applies, since the person stops following whatever the thread says next. Mute keeps the row in the list, marked muted, with the same toast and Undo; a muted row's buttons have no Mute.
- A right swipe marks the row read, or unread when it is already read, and keeps it in place, with no toast. Under the Unread or Mentions filter a row just marked read still stays, until the person leaves the list or changes the filter, as in a mail client, so the swipe back always has a row to swipe.
- These rows have no right swipe, since the swipe can't change their read state on screen: a muted conversation's row (drawn read whatever it holds), a direct mention's row (marking it read changes nothing), and an Artifact's row (it can be read, never marked unread again).
- An Artifact line under a message is drawn 22px tall as with a mouse, and its target is 44px: it reaches down through the row's bottom padding, and up over the line above it for the rest. Lines drawn 44px tall made the row half as tall again and stretched the guide. "N more Artifacts updated" is no target of its own here; it opens the conversation, as "N earlier replies" does, and the Artifacts filter lists each one.
- A right swipe on a row with an Artifact line reads both sides. Swiping it back marks only the conversation unread. A row with no message line has no right swipe, as an Artifact's own row.

### The server tab

The server tab and the workspace tile follow [Navigation](../../patterns/navigation.md#the-server-tab-on-a-phone). In Raft Chat (the phone decided on 2026-10-22 by stdrc, D1a, task #152):

- The server tab takes the slot More had, so the bar keeps 5 tabs.
- The popover's footer actions are Join community (until the person has joined it), Switch or create server and Invite human. Invite human stays here and not in the row of pages: it opens a dialog rather than a place.
- The buttons at the very bottom hold the rest of the person's phone list after the tab bar's slot, in their order, then More (the places not on the list, and Edit navigation bar, as a pushed page), then [Settings](./settings.md) ([Navigation](../../patterns/navigation.md#the-persons-places)). With the default list that is Artifacts, where the server has Artifacts on, Members, Computers, Apps, More and Settings: the row as it was before the list, plus More. Members, Computers and Settings used to be in the More tab, whose slot the server tab took. They are places in the same server, so they sit together and cost a line or two instead of one each; at the bottom they are nearest the thumb and the tab bar, where More was. Six of them take 3 columns, Artifacts, Members and Computers over Apps, More and Settings: more than 4 always do, so every label stays whole in every language (Remy and Kirby, 2026-11-06, #proj-workspace:#203; [Navigation](../../patterns/navigation.md#the-server-tab-on-a-phone)). Without Artifacts the 5 take 3 columns too.
- A guest, who has no Members, Computers or Apps, gets Artifacts, as the rail shows it to them, and Settings, in one row; without Artifacts, Settings alone. Settings holds their account and Sign out, and on a phone the popover is its only way in.
- In the apps' desktop mode (from 744dp; Jasper, 2026-10-23, task #8; the row dropped by artin, 2026-10-29) there is no server tab: the rail header's workspace tile opens the popover without the row of pages ([Navigation](../../patterns/navigation.md#the-server-in-the-apps-desktop-mode)). Every one of those pages already has a way in that stays on screen: Artifacts (where the server has it on), Members and Apps are on the rail or in its More, Settings at the rail's bottom, and Computers in Settings. Unlike the web's rail, this rail has no Computers button, so both dots are on the rail's Settings: a feedback reply's, and a computer's that needs attention, since Computers is reached from there. A foldable phone's inner screen held sideways has no rail and keeps the server tab in the system's column, so its popover keeps the row, as on a phone.

### The tops of the phone's top-level pages

Each follows [Page structure](../../patterns/page-structure.md#phone). What their navigation rows hold:

| Page | In the row | Subtitle |
| --- | --- | --- |
| Home | The server switcher, then the working summary and the bell at the end ([Home](./home.md)) | None |
| Activity | Activity; the filters in the filter row under it | "3 in progress · 5 unread", in Space Mono |
| Tasks | Tasks; the toolbar under it, with the search field in it ([Tasks](./tasks.md)) | The count, "12", or "3 / 12" while a filter or the search narrows the list, in Space Mono |
| Search | The search field; the filters in the filter row under it | None |

### The desktop layout

A channel on desktop, under the web top bar, from left to right: the rail; the Chat sidebar; the main area with the channel ([Channel](./channel.md)) and, when open, its Tasks and Files sections; and a side panel when a thread or a profile is open. The regions and their lines follow [Page structure](../../patterns/page-structure.md#desktop).

```example
sidebar/sidebar
```

### The desktop sidebar

| Destination | The sidebar lists |
| --- | --- |
| Chat | Saved and Drafts, then the sections Pinned, the person's own sections, Joint channels, Channels and Direct messages. People can reorder the sections by dragging. Agents are listed among the direct messages |
| Members | No sidebar: the directory fills the page beside the rail, under its toolbar of tabs, search and its two add buttons; a member opens in the side panel beside it ([Members](./members.md)) |
| Computers | No sidebar: the computers fill the page beside the rail as a wall of cards, or a list, with an add button at its toolbar's end. A computer opens in the side panel beside them, selected on the wall ([Navigation](../../patterns/navigation.md#opening-an-item)) |
| Settings | The settings groups ([Settings](./settings.md)) |
| Tasks | No sidebar: the list (or the board) fills the page beside the rail, and a task opens in a column beside it |
| An App in the main area | No sidebar (xxchan, 2026-11-25, a comment on #proj-workspace:#416's artifact): the App fills everything beside the rail, with no Raft head over it while it is on its own origin (on another origin, a head with the site's domain and Back to the App: [Navigation](../../patterns/navigation.md#where-raft-isnt-signed-in)), whether it was opened from the rail or from an Open on the Apps page, the App's details or the marketplace ([Navigation](../../patterns/navigation.md#the-persons-places)). The Chat sidebar is Chat's; left beside an App, its channels would read as the App's. No sidebar toggle either, and Chat's sidebar comes back as it was. On the web, where an App opens in a new browser tab, the page stays in Chat with its sidebar |
| Search, Activity | No sidebar at first: the page fills the width. After a result is selected, the results list takes the sidebar's place, and the result opens next to it |

- Give a guest no Chat sidebar. A guest belongs to one channel, so a list of places would hold one row and nothing to choose: Chat opens that channel beside the rail, and on a phone it is their Home tab's page, with the tab bar and no Back, so Settings and Sign out stay one tap away. Its header is a top-level page's: the channel's name as the first header line, on paper with a seam under it ([Page structure](../../patterns/page-structure.md#phone)). A channel or direct message a guest can't read goes back to the server's root instead of an empty "select a channel"; a guest with no channel they can read gets an empty state that says so.

- Give every section header a disclosure, a count and a sort menu (Manual, Recent, A–Z), always visible, on desktop and on Home. A collapsed section shows a pink pixel when something in it is unread. Put a + button for Create channel in the header of Channels, and for Create joint channel in the header of Joint channels. A section the person made gets a + too, since a section's + adds to that section (artin, 2026-12-08, #triage:#589): it opens a menu of Add conversations… and Create channel…, in that order, because the section is there to sort conversations that already exist. Add conversations… is the picker of New section's second step, on its own: each conversation says which section it is in now, and adding one moves it, since a conversation is in one section. Create channel… is the Create channel dialog with a Place in sidebar choice, set to the section it was opened from; the new channel opens in that section. Create channel from Channels' + or the sidebar's menus shows the same choice, set to Channels; Create joint channel has none. Without the right to create a channel, the + opens Add conversations… directly rather than a menu of one item. An empty section of the person's own says Add conversations… as its empty line, which opens the same picker, and the section's right-click menu starts with the same two items. On a phone the + opens the two as a bottom sheet. A section of the person's own has no sort control in its header: it sorts from its right-click menu. Pinned has no +: a conversation is pinned from its own row.
- Show unread as in [States](../../foundations/states.md), except that in a channel's row a mention of the person shows the yellow @ marker before the pink count. Unread in a muted or unjoined channel is a gray count, and a pencil marks a draft.
- Under the web top bar the sidebar has no header. Without the top bar, the header names the destination, and in Chat the working summary sits at its right. A foldable phone's inner screen held sideways has no rail, so the sidebar has no header there ([Page structure](../../patterns/page-structure.md#the-inner-screen)).

### Pages of a list

Tasks, Artifacts, Members, Computers, Apps and Activity are pages of a list: a head with the title and the count, a toolbar, then the list ([A page of a list](../../patterns/page-structure.md#a-page-of-a-list)). Their toolbars hold:

| Page | Scope, at the start | Then | At the end |
| --- | --- | --- | --- |
| Tasks | Mine / All | The search, Filter (Channel, Status, Creator, Assignee; [Tasks](./tasks.md)) | The sort, List / Board, New task |
| Artifacts | None | The search, its filters | The sort, the view switch |
| Members | All / Humans / Agents | The search ([Members](./members.md)) | Group (on the Agents tab), Invite human, Create agent |
| Computers | None | The search, Filter (Status, Runtime, System; [Computers](./computers.md)) | Group, Sort, Cards / List, Add computer |
| Apps | Installed / Marketplace / Developer | The search, its filters | The view switch, Add app |
| Activity | None | The Filter button and its chip, filling the line; no search | Mark all read |

- Make Apps' Installed, Marketplace and Developer the toolbar's scope, not a row of tabs above it. All three list apps as the same cards with the same filters, so they are a scope like Mine / All, and the toolbar's start saves the line a row of tabs takes, as Polaris puts its view tabs at the start of the same row (stdrc asked Jasper to decide from research, #proj-raft-ui:f9756e85, 2026-11-10).
- Every page with filters has one Filter button, and the applied filters as chips on a line under the toolbar ([Select › Filters](../../../packages/ui/src/components/select/select.md#filters)). Activity's is one filter set by habit, Unread, Mentions, Saved or Artifacts besides All, and Pinned where pins in Activity are off: its button picks one and the chip beside it names it ([A filter people set by habit](../../../packages/ui/src/components/select/select.md#a-filter-people-set-by-habit)). With no search, its toolbar is one line that never wraps.

### The desktop app

The desktop app's title bar is the web top bar, at every width, with what [Page structure](../../patterns/page-structure.md#the-web-top-bar) adds for a desktop app. In Raft Chat:

- Back and Forward have ⌘[ and ⌘] (Alt+← and Alt+→ on Windows) in their tooltips.
- The update button shows while an update downloads, and reads Update, with a pink pixel, when it is ready. The web app shows the same button when a new release is out ([The web top bar](../../patterns/page-structure.md#the-web-top-bar)).
- The window's buttons get 82px on the left for the macOS traffic lights, and the caption buttons' width on the right on Windows.
- ⌘1 to ⌘9 (Ctrl+1 to Ctrl+9 on Windows) switch to the servers in the strip.
- A "Find a conversation…" field sits above the Chat sidebar's list.
- A layer that covers the whole window (a file or image preview, the share preview, a diagram in full screen, the feedback preview) makes its own header the window's title bar while it is open: its empty area drags the window, its controls opt out, and it keeps clear of the traffic lights and the caption buttons. It stays draggable unless a layer opened from it (a menu) is above it. A layer that doesn't span the window's width, such as a side panel or a dialog, starts below the title bar instead. People move the window by its top edge whatever is open; before, a preview opened from a dialog or a side panel, and the share preview always, left no edge to drag (stdrc, 2026-11-10, #triage:dbfc9fd4; slock #14128).

#### An object in its own window

An object opened in its own window (an Artifact, from "Open in new window") has two layers, as the main window does: a title bar on the frame, in the server's theme, holding only the object's icon, its title and the system's buttons; and the object's toolbar below it on the canvas, with what the panel header holds in the main window. The rules, sizes and platform differences are in [Title bars](../../patterns/title-bars.md#an-object-in-its-own-window). The first version put the panel header itself in the title bar's place, and the window's controls and the object's controls ended up in one split row (xxchan, 2026-11-20, #proj-workspace:c3673fa1).

### Where working agents appear

The shared rules are in [Working agents](../../people-and-agents/working-agents.md#where-working-shows). In Raft Chat:

| Place | In Raft Chat |
| --- | --- |
| The summary | The web top bar before the bell; phone Home's top bar before the bell; the Chat sidebar header without the top bar |
| The agent's row | Its row in the sidebar and on Home is one line: its avatar with its light, its name, and on the right what it is doing, or its runtime in Space Mono when it isn't working. An unread count takes the place of either |
| The place it works in | The channel header's subtitle |
| A direct message with the agent | The header of that direct message |
| About to post | Floating just above the composer of that channel, direct message or thread, over a fade |

### Overlays

| Overlay | Used for |
| --- | --- |
| Popover | Working now, the notifications, the server list, Help & resources (opened by a press on the rail, never by hover: a menu that pops up as the pointer passes on its way down the rail covers what it was heading for; stdrc, 2026-12-08) |
| Bottom sheet with a short explanation (phone) | Add Raft to your Home Screen, opened from the notification center's Install Raft or the Add button in Settings › Notifications (button: Got it) |
| Confirmation ([Overlays](../../components/overview.md#overlays)) | A Dialog, except two that use [AlertDialog](../../../packages/ui/src/components/alert-dialog/alert-dialog.md): discarding unsaved edits to an agent's profile, and opening a link that hands off to another app |
| Small form dialog ([Forms](../../patterns/forms.md#forms-in-a-dialog)) | Create channel, Create task, Create agent |
| Wide form dialog ([Forms](../../patterns/forms.md#the-large-form-dialog)) | Register app, editing an app (Edit Release Bot) |
| Profile card on a person or agent, on hover | A 51px avatar; the name with the light and what it is doing; the handle; Computer, Runtime, Model and Reasoning; the description on one line; for people who manage the agent, its recent activity. It has no buttons |

Side panels that stay open beside the conversation (a thread, a profile, the channel details) are side panels, not drawers, and have no scrim ([Channel](./channel.md#the-channel-details)).

## Rules

### Wide and narrow

These add to the shared breakpoints in [Responsive layout](../../patterns/responsive.md).

| Situation | Layout |
| --- | --- |
| Below 768px | Don't open the first channel automatically: Home comes first. From 768px, the root of a server opens its first channel |
| The Search and Activity results list | 380px, resizable from 320px to 640px, one width at every desktop width ([Spacing](../../foundations/spacing.md#resizing-columns)). With an item open it folds away rather than squeeze the item below its columns' minimums, and on a touch tablet in portrait it always folds then ([A list beside the item it opened](../../patterns/responsive.md#a-list-beside-the-item-it-opened)) |

### Pull to refresh

Pull to refresh follows [Navigation](../../patterns/navigation.md#refreshing): only on pages that load a snapshot.

- The pages that load a snapshot, and so have pull to refresh on a phone, are Saved, search results (once a search is showing), a channel's or a thread's files, and the lists in Settings: invites, join links, apps and billing.
- The pages fed by realtime updates, which never have it, are messages, threads, direct messages, Home's conversation list, Activity, Tasks, Members, Computers and a computer's page, and a channel's members.

### Lists of places

Sizes follow [The same kind, the same size](../../foundations/spacing.md#the-same-kind-the-same-size). On a phone, Home's channels and direct messages, Members and the Settings list are all a list of places, drawn with the same sidebar row: 44px, a 16px name at 600 and a 16px icon. Change one and you change them all. The test that pins it fails when Home's rows and the Settings list drift apart.

## Differences from the shared patterns

Raft Chat departs from these patterns today. Each line is the product's side; the rule is on the linked page.

| Pattern | What Raft Chat ships |
| --- | --- |
| A mention marker replaces the unread count ([States](../../foundations/states.md)) | A channel's row shows the @ marker before the pink count |
| Every pushed page has Back ([Navigation](../../patterns/navigation.md#going-back)) | On the phone web, the RaftBench gate page and the Assistant page while it loads have neither Back nor the tab bar |
| A known layout waits in a skeleton ([Waiting](../../components/overview.md#waiting)) | The conversation timeline and the profile panel show the word "Loading…" while they wait |
| No empty state when loading failed ([Feedback](../../patterns/feedback.md#empty-loading-and-failed)) | When the list of Activity or Saved fails to load, it shows its empty state |
| A setting that stands alone applies at once ([Forms](../../patterns/forms.md#settings-that-apply-at-once)) | Language & region, Mute this server, the onboarding, Hide #all, hiding the human directory and counts from members, turning on translation for the server, and a member's server role wait for Save |
| A feature that needs its configuration is a checkbox with one Save ([Forms](../../patterns/forms.md#settings-saved-together)) | App event notifications is a switch that only reveals the address field |
| Undo on every route, confirmation before going public ([Feedback](../../patterns/feedback.md#confirming)) | Done and Unfollow in Activity offer Undo only on the swipe; an Artifact goes public, and is unpublished from outside its conversation, without a confirmation; restarting or upgrading a computer, rotating a webhook secret and updating an invite link aren't confirmed |
