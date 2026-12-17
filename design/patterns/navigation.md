---
title: Navigation
summary: How people reach destinations, see where they are, follow links, go back, close things, switch servers and switch between the views of one place.
redirectFrom: [decisions/0007-workspace-switcher-sheet]
---

# Navigation

A product's destinations are on the tab bar on a phone and on the rail on desktop. Where you are on paper is always yellow, in every theme (`selected`: [Themes](../foundations/themes.md#signals)); on the frame, the rail's selected item takes the theme's frame colors ([Where you are](#where-you-are)). Going back follows the history; a popup closes with ×, Esc or a press outside it. People move between many places and many servers in a day, so every product puts these in the same spots and marks them the same way.

## Principles

Every navigation rule on this page and on the pages that link to it follows from these three. Decided on 2026-10-21 by stdrc; Lagoon owns the navigation spec they come from.

1. **One structure, each platform's own look.** Phone web, iOS and Android have the same destinations, in the same order, at the same levels, with the same attention-dot rules; only three things look native: the tab bar, the system Back gesture and the page transitions ([What each platform draws](#what-each-platform-draws)). Which places are on the tab bar and the rail, and in what order, is the person's own, ordered apart on the phone and on desktop; every place stays reachable on both ([The person's places](#the-persons-places)). People carry where things are from one device to another, not how a bar is drawn, and each platform's own tab bar and gestures are what its people already know.
2. **One "where am I" per page.** A tab's top-level page says where you are with the tab bar; a pushed page says it with Back. On a phone's horizontal bars a page never shows both, because the tab bar says which part of the product you are in and Back says where you came from: shown together, they give two ways out that lead to different places. A foldable phone's system column is the one exception: it has the height for both, so a pushed page keeps the tab bar there under Back ([Going back](#going-back); Kirby, Lagoon, 2026-12-17, #proj-mobile:7ac7017e).
3. **Pages of the same kind look the same.** Every top-level page has one kind of top, and every pushed page has one kind of top ([Page structure](./page-structure.md#phone)). A change to one of them changes the whole kind, so people never have to relearn a page of a kind they already know.

## When it applies

Every Raft product. Which destinations a product has and in which order is on its own page ([Raft Chat](../products/raft-chat/README.md#destinations)).

## Structure

| Need | Phone | Desktop |
| --- | --- | --- |
| Destinations | The tab bar at the bottom, at most 5 slots, on top-level pages only ([MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md)) | The rail, icons only: the person's places in their order, then More; Help and Settings at its bottom, and the bell above them when there is no web top bar ([AppRail](../../packages/ui/src/components/app-rail/app-rail.md), [The person's places](#the-persons-places)) |
| Server | The last tab of the tab bar is the current server; it opens the server list and the server's own pages as a popover above the bar. The first top-level page's top bar has the server switcher too ([Servers](#servers)) | The workspace button and the strip of server avatars at the left of the web top bar ([Page structure](./page-structure.md#the-web-top-bar)) |
| Search | The Search tab on the tab bar, a top-level page like the others (no Back, the bar stays). It is the only way in to searching everything ([Search on a phone](#search-on-a-phone)) | The search field in the center of the web top bar |
| Notifications | The bell at the right of the first top-level page's top bar, and on no other top-level page | The bell at the right of the web top bar; without the top bar, at the bottom of the rail, above Help |
| Open an item from a destination's list (an agent, a person, a computer) | A pushed page with Back | The side panel beside the list, the item selected in the list ([Opening an item](#opening-an-item)) |
| Open an Artifact or a Raft App, from any entry (the tab bar or the rail, a link or a card in a conversation, search) | From its own tab: the tab's top-level page, with the tab bar and no Back. From any other entry (a link or a card, a bot's button, search, a notification): a pushed page from the right with Back, the same from each of them ([How a phone opens things](#how-a-phone-opens-things)) | The main area from the rail; from a conversation, a column beside it |
| Close a side panel (a thread, a profile) | Back: on a phone a thread is a pushed page, and a profile covers the page like one | × beside the main area, Back when it covers it ([Closing](#closing)) |

In Raft Chat the first top-level page is Home ([Raft Chat — Home](../products/raft-chat/home.md)).

## Rules

### What each platform draws

Principle 1 keeps three things native: the tab bar, system Back and the page transitions. Pull to refresh is the platform's own in the iOS and Android apps and drawn by raft-ui on phone web, where the browser has none ([Refreshing](#refreshing)). Everything else is drawn by Raft and is the same on phone web, iOS and Android.

- Keep the destinations, their order, their levels and the attention-dot rules the same on phone web and in the iOS and Android apps.
- Draw the tab bar in each platform's own way: phone web uses raft-ui's [MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md) edge bar, iOS the system tab bar, Android its bottom navigation bar. Don't imitate one platform's look on another, such as a floating glass bar on web or a floating pill anywhere.
- Use the platform's own system Back: the edge swipe on iOS, the system Back button on Android, the browser's Back on the web. What each one does is in [Going back](#going-back).
- Use the platform's default transition when a page is pushed or popped ([Motion](../foundations/motion.md#usage)).
- Use the platform's own pull to refresh in the iOS and Android apps, and raft-ui's [PullToRefresh](../../packages/ui/src/components/pull-to-refresh/pull-to-refresh.md) on phone web, on the pages that have one ([Refreshing](#refreshing)).
- Draw the top bars, Back, the titles and the filter rows with Raft's own parts ([Page structure](./page-structure.md#phone)), never with a platform's navigation bar. Their rules, such as no large title, are Raft's own and don't change with a platform's default.

### Refreshing

Decided on 2026-10-23 by stdrc. A page that updates by itself never asks people to refresh it: if a pull were needed to see what is new, people could never trust that what they see is current, and would pull every page to be sure. So a page fed by realtime updates stays current on its own, and pull to refresh is only for pages that load a snapshot and have no other way to catch up.

- On a phone, put pull to refresh only on pages that load a snapshot when they open and don't update themselves. Which pages these are in Raft Chat is in [Raft Chat](../products/raft-chat/README.md#pull-to-refresh).
- Never put it on a page fed by realtime updates, such as messages and threads. These stay current on their own, and catch up when the app comes back to the foreground or reconnects, as [Freshness](./freshness.md) describes; a page that falls behind is a bug in its updates.
- In the iOS and Android apps, use the platform's own pull to refresh control, in Raft's look.
- On phone web, and in the installed web app, use raft-ui's [PullToRefresh](../../packages/ui/src/components/pull-to-refresh/pull-to-refresh.md): the browser has no pull to refresh inside a page's scroll container, nor any in standalone mode.
- Make a pull feel the same everywhere, with the numbers the mobile team set for the iOS app (mobile #3553), approved by the product lead: a release refreshes once the pull, damped by a 0.55 rubber band, has passed 100px; the indicator holds at 60px while refreshing and never goes past 140px, so a long drag can't push the list off a small screen. Except on Android, the threshold latches, as with iOS's `UIRefreshControl`: once passed, a release refreshes even if the finger moved back up, so someone who eases off still gets the refresh they asked for. After the release, and when the refresh ends, the indicator goes back in 300ms with an ease-out and no overshoot or bounce, which would read as a second pull; with reduced motion, at once.
- On Android, follow Material 3: the indicator travels down over the content, which stays still, and the phone ticks once (a 10ms vibration) when the pull passes the threshold. There is no latch: moving back above the threshold before release disarms the pull, and the release doesn't refresh. Material 3 lets a pull be taken back; iOS commits once armed. On the web, other platforms don't vibrate; the apps vibrate as [Haptics](../foundations/haptics.md#where-raft-vibrates) says.
- On Android web, the indicator is Android's own: Material 3's progress arc on a small disc, which grows with the pull, is faint until the pull is armed and again once it is disarmed, turns while refreshing and scales away when the refresh ends (decided by stdrc on 2026-10-23, overriding for Android the earlier rule of the Spinner on every platform). On Android a pull is known by that arc, in Chrome and in every app, so phone web draws the same one ([PullToRefresh](../../packages/ui/src/components/pull-to-refresh/pull-to-refresh.md#on-android)).
- Everywhere else, iOS included, the indicator is the design system's loading icon, the [Spinner](../../packages/ui/src/components/spinner/spinner.md), never a platform's own spinner (decided by artin). While pulling it stands still and shows how far the pull has come; while refreshing it spins.
- Don't put a Refresh button on a phone: pulling is the one way to refresh there. A Retry button in a failed load's error state stays, because it recovers from the failure rather than refreshing content ([Feedback](./feedback.md#empty-loading-and-failed)).
- A snapshot shown where nothing can be pulled (a popover, a menu, a card in a dialog, such as a computer's usage in the agent migration dialog) reads what the server holds each time it opens (a normal read, not a new check on the computer), and may keep an explicit Refresh icon button (`ghost`, `icon-md`, with a tooltip that names what it refreshes) for the heavier "check again now", at every width, phones included: the rule above is about pages, where a pull is there to use (Scout, 2026-12-17, #triage:#892).
- When a refresh fails, keep the content on screen and show a `warning` toast with the same message as a failed first load, not a banner: what is on screen is still useful, only not the newest.

### Where you are

- Mark the current place with a yellow sticker on paper: sidebar rows, segmented controls, tabs. Yellow means "you" everywhere, so where you are and what calls you share one color ([0011](../decisions/0011-yellow-navigation-selection.md)).
- On the tab bar, the sticker wraps only the icon: a whole yellow cell at the bottom of the screen would read as a second frame ([MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md#states)).
- On the rail, the selected item is a white sticker on the yellow frame in light mode and a yellow sticker in dark mode, where the frame is neutral ([0012](../decisions/0012-yellow-rail-selection-in-dark-mode.md)). The rail is part of the frame, so in another theme its selected item takes that theme's frame colors (`layer-frame-active`), gray in Boring Gray ([Themes](../foundations/themes.md#signals)).
- Put a yellow location tile beside the title of the place the person is in, such as a channel ([IconTile](../../packages/ui/src/components/icon-tile/icon-tile.md)).
- Name a rail item in a tooltip to its right. The rail shows no labels, so that it stays narrow: 48px with a mouse, 56px on a touch screen, plus its seam ([Spacing](../foundations/spacing.md#heights)).
- Show an attention dot on a destination when something in it waits for the person ([States](../foundations/states.md)). Which destinations carry one is on the product's page.
- Never show the dot on the selected destination, with no exception for any destination or product: the person is already there, and fewer rules are easier to keep.
- Put only the dot on a destination's icon, never a number ([Badge](../../packages/ui/src/components/badge/badge.md#rules)): the count belongs inside the page, next to what it counts.

### The person's places

Decided on 2026-11-24 (xxchan, AppFather, Lagoon, Kirby, #proj-workspace:#415); on 2026-11-25 xxchan ordered the phone and desktop apart (#proj-workspace:#415). The rail and the tab bar hold the places people return to and work in: Chat, Tasks, Artifacts, an App such as Stamp. People move between these all day, and the shorter and steadier the move, the less it breaks their focus, so the bar answers "where is my work", not "what does the product have". People who review code open Stamp all day and rarely Computers; an admin does the opposite. One order chosen for everyone suits only the average person, so each person chooses the places and their order. The rail and the tab bar together are the navigation bar ([Terminology](../content/terminology.md#places)).

- Keep each person's places per server, and order the phone and desktop apart: a few tabs and a tall rail don't hold the same places, so editing on one device changes only that one (xxchan). The product's own places and installed Apps with a page are equals: to the person each is a place to open, work in and come back to, and who made it doesn't change how it sits on the bar. The places are per server because each server has its own Apps (AppFather).
- A product may keep a place on the bar that everyone needs whatever their work. People can't remove it: it has neither a Remove in its menu nor a × in Edit navigation bar, and dragging it onto More is a refused place that says why ([Drag and drop](./drag-and-drop.md#refused-places)). Which places those are, and where they start, is on the product's page ([Raft Chat](../products/raft-chat/README.md#the-persons-places)).
- Start everyone on the default list, the product's destinations in their order, so a person who never edits it sees what they saw before, plus More. Raft Chat's is on its page ([Raft Chat](../products/raft-chat/README.md#destinations)).
- Show on the bar as many places as it has room for, and the rest, in the same order, where the way to the rest leads: on desktop as many as the window's height allows, the rest in More ([AppRail](../../packages/ui/src/components/app-rail/app-rail.md#behavior)); on a phone under the server tab ([The server tab on a phone](#the-server-tab-on-a-phone)). Which tabs follow the person's order is on the product's page. A place that doesn't fit, or that the person takes off the bar, stays reachable there: moved, never dropped.
- Put More last, always there and never removable, since it is the way to every place not on the bar: on the rail its last item, on a phone under the server tab before Settings, where it opens a pushed page. It holds what doesn't fit the window, More places (what isn't on the list, Raft's own and Apps together; choosing one opens it) and Edit navigation bar. Don't add a + at the rail's end: the rail holds places to go, not actions, and More already reaches every place that isn't on it.
- Add a place from More, from an App's ⋮ on the Apps page and from the App's details, all with Add to navigation bar. Offer it only for an installed App that has a page: an App that is only a bot has nothing to open (AppFather). A place already on the list offers Remove from navigation bar instead.
- Reorder by dragging, from the rail item's menu (Move up, Move down) and in Edit navigation bar. Remove from the rail item's menu (Remove from navigation bar), from a selected App tab's menu on a phone ([Going back](#going-back)) and in Edit navigation bar.
- Add and remove by dragging between the bar and More too, because people expect to move a place the way they put it in order (xxchan, 2026-11-25, #proj-workspace:b4839a22). More's menu holds two kinds of place: places on the list that didn't fit the window, and places not on the list. Dragging either out of the menu onto the bar puts it where it is let go: a place that didn't fit only moves (a place that can't be removed too, when it folded into More); a place not on the list is added. The menu stays open while the place is in the hand, the bar makes room live, and when the bar is full, the place takes the spot it is let go on and the bar's last place folds into More. A place on the bar held over More opens the menu after a short pause; once the menu is open, letting go on the menu or on More removes the place, with Undo, as Remove from navigation bar does. Let go on More before the menu opens and the place only moves to the end of the bar. Letting go outside the bar and the menu cancels, and so does dragging a place out of the menu and back into it. A place that can't be removed doesn't open the menu when held over More: only its refusal shows. Edit navigation bar is the keyboard's and the screen reader's full path, because a context menu can't be reached from the keyboard ([ContextMenu](../../packages/ui/src/components/context-menu/context-menu.md#accessibility)).
- Apply a removal at once and offer Undo in a toast: "Removed Notes from your navigation bar" ([Feedback](./feedback.md#confirming)).
- On a phone, open Edit navigation bar as a full-screen dialog, not a bottom sheet: dragging rows to reorder would fight dragging the sheet down to close it ([How a phone opens things](#how-a-phone-opens-things)).
- Open a place from the rail in the main area, and from its own tab as the tab's top-level page. An App opened this way fills the main area with no Raft head over it while its page is on the App's own origin, so the rail item or the tab, with the App's icon, is what says which App it is; on another origin a head names the site (desktop link rule 6 under [Where Raft isn't signed in](#where-raft-isnt-signed-in)) (AppFather; [AppRail](../../packages/ui/src/components/app-rail/app-rail.md#rules), [Page structure](./page-structure.md#phone)).
- When an App is uninstalled, or the person can no longer use it, take it off the person's places at once, on every device, with no dead entry left; the places after it move up (AppFather). If it is open, stay where you are and show an empty state in the main area ("Stamp isn't on Raft HQ anymore", Go to Apps): moving away at once would take away what the person was looking at. An App installed again doesn't come back to the bar by itself.
- Give an App's item no attention dot until Apps can report one: an App's notifications reach only agents' inboxes today (AppFather). Raft's own places keep their dots ([Where you are](#where-you-are)).

### Collapsing the sidebar

On desktop, people can hide the sidebar to give the main area the whole width, and bring it back the same way.

- Put the toggle in the rail, as the first item of its footer, above Help and Settings. It belongs to the frame rather than to a page, so it stays in one spot whatever the main area shows ([AppShell](../../packages/ui/src/components/app-shell/app-shell.md#variants)). A foldable phone's inner screen held sideways has no rail: there the toggle is second in the system column, under Back ([Page structure](./page-structure.md#the-inner-screen)).
- Show `panel-left-close` while the sidebar is shown and `panel-left-open` while it is hidden: the icon shows what pressing it does.
- Name it in a tooltip to its right, like every rail item: Collapse sidebar or Expand sidebar, then the shortcut as a `KbdShortcut` with the keys `mod` and `\` ([Kbd](../../packages/ui/src/components/kbd/kbd.md)): two caps, ⌘ \ on macOS and Ctrl \ elsewhere, never Ctrl+\ in one cap. The shortcut works anywhere in the app, also while focus is in a text field.
- Remember the state on the device, like the sidebar's width: the sidebar comes back the way it was left, after a reload too.
- Show the toggle, and accept the shortcut, only where the sidebar is the navigation column beside the main area. A phone has no sidebar beside the main area, and on a page without a sidebar there is nothing to hide; the remembered state waits for the next page that has one.

### Going somewhere

- Link to places and items in running text with reference chips: a soft pink chip for a channel, a soft cyan chip for a thread, a computer or another piece of content. A link that an app previews is a piece of content too, a cyan chip ([App links](#app-links)). Link to the rest of the web with a blue link.
- Mark the message someone jumped to as located: `info-soft` at once, fading out by 2 seconds, long enough to find it and short enough not to look selected ([Located](../foundations/states.md#located)). The same goes for every jump: to a reply in a thread, to a file comment's passage, to an Activity item.

#### App links

An app connected to a server, such as Stamp for code review, can preview its own links: when someone posts the address of a pull request, a document or a run, the app supplies a title and details for it. The link stays where it was written, in the sentence, as a cyan reference chip with the app's icon and the app's title; the details open on hover. Which of these the app wants, a chip, its hover card or a card in the message, it lists in its answer ([What an app's answer lists](#what-an-apps-answer-lists)).

```example
message-reference/compositions/app-links
```

- Draw an app link as the app's answer lists it ([What an app's answer lists](#what-an-apps-answer-lists)): a chip in the text (`MessageReferenceChip variant="info"`) when it lists `inline`, a card after the paragraph only when it lists a block card, and the author's plain link otherwise. Raft doesn't decide on its own to draw a card: a card moves the link out of its sentence to the bottom of the message, so it appears only where the app asks for one.
- Draw a message that is only a link the same way: one link is one item whether or not words surround it.
- Write the app's `title` in the chip exactly as the app sends it. Don't compose a format of Raft's own, such as "repo#number · title": the title says what the app wants to say, in its own product's terms, and Raft doesn't interpret what an app's item is.
- Cap the chip and truncate a long title at the end, so each link takes at most one line ([MessageItem](../../packages/ui/src/components/message-item/message-item.md#app-links)).
- Lead the chip with the app's registered icon, the image Raft stores for the app and serves itself. Never show an image from an address the app sends with the preview: an image fetched from the app on every view tells the app who read the message and when, and an app could draw an icon that passes for one of Raft's own.
- Show no state on the chip, in its icon or its color. Which states an item has is the app's concept, not Raft's, and the status colors mean task and presence states: a lime "done" on a merged pull request would read the opposite of what developers know from GitHub, where merged is purple and green is open. The state is in the app's words, on the hover card.
- While the preview loads (it is fetched for each reader after the message appears), show the link as `MessageReferencePending`: a gray chip with the address shortened to its host and path, capped at the same width. When the preview arrives only the icon and the words change, so the text around the chip moves as little as it can.

```example
message-reference/compositions/app-link-pending
```

- When the reader hasn't allowed the app yet and the server asks whether to show its previews, keep the gray chip with the shortened address (`MessageReferenceChip variant="muted"`), as a button, not a link: a link would open the address at the same click and skip the question. It opens no card. Clicking, tapping or pressing Enter on it asks first, the same on every device, in a [Popover](../../packages/ui/src/components/popover/popover.md): Open link goes without previews, Show previews allows them. A card can't ask: it is read-only.
- On desktop, when the answer lists a hover card, hovering or focusing the chip opens the app's item card with the details: the id, the title, a state and a line of details in the app's words, its actions, and the app's name and host ([PreviewCard](../../packages/ui/src/components/preview-card/preview-card.md#item-card)). Raft puts no colors of the app's on it.
- On phone web, tapping the chip opens the link. A preview card doesn't open on touch, so make the chip a real link (`render={<a href="…" target="_blank" rel="noopener noreferrer" />}`) that opens in a new tab, leaving the conversation where it was.
- In the iOS and Android apps, tapping a chip whose answer lists a hover card opens the card instead, so its buttons, such as Stamp's Approve and Merge, can be pressed on a phone (artin, 2026-10-26, #proj-raft-ui:8a63c3cc). The card covers the chip there, so it takes over what the chip does on desktop, where the card opens beside it (sindresorhus and Kirby, 2026-11-27, #proj-mobile:1d2cc507):
  - Its title opens the link, as a block card's title does: the card closes first, and the link opens by [where it leads](#where-raft-isnt-signed-in), so Stamp opens inside Raft, signed in. Only the title: a tap on the body or on empty space does nothing.
  - The link to the item goes in ⋯, never in the button row, as on a block card: the title already opens the item, so an Open link such as Stamp's Open in Stamp would only repeat it, and the row keeps its two places for the app's other buttons ([AppLinkCard](../../packages/ui/src/components/app-link-card/app-link-card.md#content)).
  - Its footer leads the app's name with the app's icon, the chip's 16px icon, 4px before the name.
  - A disabled button's reason is in its tooltip, opened by a long press ([Button](../../packages/ui/src/components/button/button.md#accessibility)), never a line printed under the buttons.

#### What an app's answer lists

An app answers for a link with a list of `items` (protocol version 3), and Raft draws them in the list's order. The app states every way its link is drawn, and Raft infers none: an item it doesn't list is not drawn.

```json
{
  "version": 3,
  "title": "PR 123: Fix sign-in",
  "items": [
    { "type": "inline", "title": "PR 123", "badge": { "text": "Review", "tone": "review" } },
    { "type": "card", "placement": "block", "title": "…", "card_revision": "r1", "business_revision": "b1", "card": {} },
    { "type": "connect_account", "connect_url": "…" }
  ]
}
```

- `inline`: the link is drawn as the chip, with the item's `title`. Its `badge` is never drawn on the chip, which shows no state (above); a state is drawn on the cards.
- `card` with `placement: "hover"`: the chip's hover card ([PreviewCard](../../packages/ui/src/components/preview-card/preview-card.md#item-card)).
- `card` with `placement: "block"`: the card drawn in the message, after the link's paragraph ([Block cards](#block-cards)). The link itself is never replaced.
- `connect_account`: the reader connects an account to the app first. Raft draws it as before: the chip's card says so in Raft's own words, with one button to the app's `connect_url`.
- A `badge`, on an `inline` item or in a card, has the state's `text` and a `tone`, which says what the state means. A card's badge may also have a `color`, `#RRGGBB`, the app's color for it. The server drops a color that is invalid or that the app didn't declare, so a client gets a valid color or none. Raft draws it only as the fill of the state's badge, in a block card ([Block cards](#block-cards)) and in the hover card the chip opens ([PreviewCard](../../packages/ui/src/components/preview-card/preview-card.md#item-card)): the same badge on both, since many apps, Stamp among them, send only hover cards (the hover card was added on 2026-11-14, when no Stamp link on production showed its color). An `inline` badge has no `color`: the chip shows no state (above), and a field nothing draws would only be dropped.

| The answer lists | Raft draws |
| --- | --- |
| `inline` | The chip, with no hover card |
| `inline` and hover card | The chip, with its hover card |
| Block card | The author's plain link, and the card after its paragraph |
| `inline` and block card | The chip, with no hover card, and the card after its paragraph |
| `connect_account` | The chip's card asking the reader to connect, as before |
| Nothing (`[]`) | The author's plain link |

- An answer lists at most one item of each kind for now: one chip and one card. The server refuses an answer with two of a kind (two `inline`, two cards, or a card beside `connect_account`) and the link stays plain (RFC 076 §14), so a client never has to choose between them.
- Skip an item whose `type` Raft doesn't know. Raft passes a client only the types it declares it can draw: a block card only to a client that declares `block.v1`.
- A client that reads only version 2 draws an `inline`-only answer as a plain link. A hover card, `connect_account` and an empty list look as they did. A block card is drawn as above where the client declares `block.v1`; elsewhere the link is a chip with the card on hover, the chip taking the card's title when the answer has no `inline`. The phone app reads only version 1 and is not affected.

#### Block cards

A `card` with `placement: "block"` is drawn in the message itself, after the link's paragraph, such as Stamp's approval card, whose buttons have to be pressed where the reader is: a hover card opens only on hover, its buttons can't be reached by keyboard, and on phone web a tap opens the link instead. The iOS and Android apps open the hover card on a tap (above), but a block card is still needed: phone web and the keyboard still can't reach a hover card, and a block card is in the message without a tap. Raft draws it as an [AppLinkCard](../../packages/ui/src/components/app-link-card/app-link-card.md): the item, under Raft's header naming the app, with buttons that work by mouse, keyboard and touch. A block is the app's request, not a promise: in every case below Raft draws no card, and the design system may add cases without changing the protocol.

```example
app-link-card/compositions/in-message
```

- Leave the link where the author put it, and never replace it with the card, whether it is inside a sentence or alone in its paragraph. Taking a link out of a sentence leaves the sentence a word short, and a link that turned into a card only when it stood alone would make the same answer look different by where it was written.
- Draw the link as its answer lists it. With `inline`, it is the chip, and the card is drawn after its paragraph: both. Without `inline`, it stays the author's plain link, with the card after its paragraph: the app asked only for the card, and a chip of Raft's own guessing would put words in the app's mouth.
- A link alone on its line whose answer lists `inline` and a block card shows the chip right above the card, so the title is there twice. That is accepted: the app chose both, and an app that doesn't want it leaves out `inline`, so the author's plain link stays above the card.
- A chip opens a hover card only when the answer lists one. A chip whose card is drawn below it has none, since an answer holds one card: a second copy floating over the first would only cover the message. Clicking the chip still opens the link.
- Add the card right after the link's paragraph, never gathered at the bottom of the message: a card at the bottom is the matching back the rules above avoid. The message keeps its order.
- When several links in a paragraph have a block card, put their cards after it in the links' order, so they read in the order the sentence names them.
- In a list item, put the card inside the item, after its text: it belongs to that item, not to the list. In a table cell, a heading or a quote the author wrote, draw no card and leave the link as it would be without one: a card can't fit in a cell, would turn a heading into a block, or would break up the quoted words.
- Draw at most 3 block cards in a message, counted in the message's order; later links get no card. A message with more would be a column of cards with the words lost between them.
- When the same address is in a message more than once, give only the first a card; the others don't count toward the 3. The same card twice says nothing new.
- Show the card only in the message itself. Quotes, forwards, notifications, search results and Activity show the link as they would without a block card: they are about the message, and a card's buttons there would act on the item from somewhere it isn't.
- A reader who hasn't allowed the app sees the gray chip and its question, never the card: a block card doesn't decide for the reader whether to show the app's previews. A failed, slow, limited or invalid answer falls back to the chip or the plain link, as any app link does.
- A link the author gave words to (`[text](url)`) stays the author's link, card or no card.
- While the answer loads, draw the link as for any app link: Raft knows a link has a block card only from its answer. When the answer lists one, add the card after the paragraph; the link doesn't move. When Raft already holds an answer for the same address that listed a block card, draw a placeholder of the card's size there at once (`AppLinkCardPlaceholder`), with the app's header in it, so the text under the paragraph moves as little as it can.
- Always show the app's icon and name in Raft's header on the card, drawn by Raft from what it stores for the app, never taken from the card's content. The card sits beside people's own words and its buttons work there: without Raft's frame it could pass for a system message or for someone's words.
- Put at most two buttons on the card, with ⋯ for the rest ([AppLinkCard](../../packages/ui/src/components/app-link-card/app-link-card.md#content)). The card's title opens the item, so a plain Open link, such as Stamp's Open in Stamp, goes in ⋯ and leaves the two places to the app's other buttons, the first two in its order, links such as View changes included.
- Make the card 400px wide, the hover card's width, and never wider than the message. On a phone it takes the message's width, so its buttons have the room a finger needs. Its frame, widths, inset and title are every card's in a message ([Cards in messages](./cards-in-messages.md)).
- Draw the state's badge in the app's color when its answer has one (`AppLinkCardBadge fill`), and color nothing else: not the frame, the app's name, the title or Raft's own marks. Only the fill is the app's: the type is black or white, whichever has the higher WCAG 2 contrast with it; the fill is the same in light and dark mode; it gets a hairline ring where it is below 1.5:1 against the card; and in forced colors, or with no color, the badge is its tone's ([AppLinkCard](../../packages/ui/src/components/app-link-card/app-link-card.md#the-apps-color)). A state is the app's own word, and a reader who knows the app reads it faster in the app's color, such as its green for merged; Raft's frame around it stays Raft's, so the card still can't pass for one of Raft's own. A card that an app sends as a message of its own (RFC 082) keeps its badges neutral. Decided on 2026-11-06 in #proj-apps:#51.

### Links that leave Raft

A control that takes someone to another site ends in ↗, so they know before they press it that they will leave Raft. Docs, pricing, terms and privacy, an outside app's homepage, TestFlight, Stripe and GitHub all count.

- Use one mark: Lucide's `ArrowUpRight`, never the box with an arrow (`ExternalLink`, `SquareArrowOutUpRight`). It is in the text's color.
- Put it at the end:
  - TextLink: `TextLinkExternalIcon`, 0.857em of the text (12px at 14px), 2px after the text, centered on the cap height; the underline stops at the text ([TextLink](../../packages/ui/src/components/text-link/text-link.md#leaving-raft)).
  - Button: in the trailing icon's place, at the button's icon size.
  - Menu item: where the shortcut goes, so it lines up with the other items' shortcuts.
  - Sidebar row: in the row's trailing slot, in `foreground-hint`.
- Open it in a new tab (`target="_blank" rel="noopener noreferrer"`), and give the mark a label a screen reader reads after the text, "(opens in a new tab)". On desktop the same link opens in the system browser and looks the same.
- A link to a Raft App installed on the current server (its homepage, an agent row's View service) ends in ↗ on the web, where it opens a new browser tab on another site. In the desktop app and the native app it opens inside Raft, as the App's tab or a pushed page ([Where Raft isn't signed in](#where-raft-isnt-signed-in)), so there it takes no ↗ and no "(opens in a new tab)": the person hasn't left Raft (Jasper, Kirby, 2026-11-24, #proj-raft-ui:939addff).
- Stripe checkout and the billing portal stay in the same tab, because they come back to Raft by themselves when payment is done. They still end in ↗; the label says where they go ("(goes to Stripe)").
- No ↗ on:
  - sign-in round trips (Google, GitHub, an app's sign-in): they come back by themselves, and nobody needs to know they changed sites;
  - downloads: they take the download icon and don't leave the page (a TextLink ends in `TextLinkDownloadIcon`, [TextLink](../../packages/ui/src/components/text-link/text-link.md#downloads));
  - links people write in messages: they are already visibly links, show their address on hover, and an arrow on every one would be noise (app link chips follow [MessageItem](../../packages/ui/src/components/message-item/message-item.md#app-links));
  - anything inside Raft. To open a Raft place in a new tab, people use the browser's own gestures; never mark an internal link with ↗.

#### Where Raft isn't signed in

A Raft place opens only where the person is signed in. A new browser tab keeps the session, so the web's ↗ and "Open in new page" are fine there. The desktop app, the native app and a web app added to the home screen (`display-mode: standalone`) have no such tab: their "new page" is the system browser, which isn't signed in to Raft, so people had to sign in again to see what they were already looking at (xxchan, 2026-11-23, #proj-workspace:e1759e73).

- There, offer no "Open in browser", "Open in system browser" or "Open in new page" for anything of Raft's, an Artifact's page included: drop the item from menus and the ↗ from cards. Someone who wants it elsewhere uses Copy link or Share; the share sheet lists the browser. The apps are where people work and the web only a fallback, so nothing of Raft's should need the browser (xxchan, 2026-11-25, #proj-mobile:388d92ed). Someone who reads an Artifact while talking to the agent that made it talks to it from the page's own talk bar ([Comments](./comments.md#on-a-phone)), not from a browser beside the app.
- The desktop app's Open in new window (`OpenInNewWindowIcon`) stays: it opens a Raft window of its own, signed in ([Title bars](title-bars.md)).
- In the native app, open each link by where it leads:
  1. **Raft's own things** (an Artifact, a message, a channel, a task, settings) open natively and never leave the app.
  2. **Raft Apps** (a link to an App installed on the current server, from a card, a bot's button, a message or the Apps page) open as a pushed page, as an Artifact does: Back at the top left, the App's icon and name in the head, signed in as the person. They never ask to sign in again ([How a phone opens things](#how-a-phone-opens-things)). While the App's page is on another origin than the App's own (a sign-in page, a payment step), the head shows that site's domain instead of the App's icon and name, in ASCII (punycode) form and with no sign-in, as for another site, so a page outside the App never shows under the App's name (Lagoon, Kirby, 2026-11-25, #proj-workspace:#415).
     - A link inside the App to anywhere outside the App's own domain opens as another site's page, pushed over the App's. The page's head carries the App's name and the person's sign-in, so another site kept in it would look like part of the App (AppFather, 2026-11-24, #proj-workspace:a4c18816).
     - An App link card asking to connect an account (`connect_account`) opens its `connect_url` in the system browser: connecting an account at a third party is a sign-in there, which needs the person's own browser, its passwords and passkeys, and comes back by itself.
  3. **Other sites** open as a pushed page too, with no identity: the site's domain in the head where an App's name would be, and Open in browser in its ⋮, the way out for a site that needs its own sign-in (xxchan, 2026-11-24, #proj-workspace:a4c18816).

  The two kinds of web page keep their storage apart: on iOS two `WKWebsiteDataStore`s, on Android two WebView profiles. Where the system WebView is too old to have the `MULTI_PROFILE` feature, other sites open in the system browser instead, never sharing Raft Apps' cookies.
- In the desktop app, where a link to another site opens is decided once, in two steps, for every link that opens a web page: a link in a message, a card's button, an action card's button, a link on an App's page or an agent's row, a link out of an App, a link in an Artifact, an attachment's preview or an agent's workspace, and the link's right-click menu. Every entry asks the same one place; none decides for itself, so a new entry can't skip the person's setting (xxchan, Kirby, 2026-12-07, #proj-workspace:#506).
  1. **Where.** The person's setting for web links (How web links open) answers only one question: does another site open in Raft or in the system browser. A Raft App opens in Raft on a plain click whatever it says (rule 1 below), Raft's own things open as themselves, and Cmd, Ctrl or Alt with the click sends any link to the system browser, a link in text to one of Raft's own things (an Artifact's or a message's address) included. One exception, an object's own opener: something Raft draws for an object, such as an Artifact card's title, is that object, not an address someone wrote, so Cmd or Ctrl with the click opens the object in its own window, as a ⌘ click on a thread does. Where Raft has no window for it (a kind of object without one), the click is a link's again and goes to the browser. Alt still sends it to the system browser, as for any link. Where it has a window, its right-click menu therefore offers no ⌘-click shortcut to the browser. Today the Artifact card's title is the one such opener; a task card or a message reference that gets a window of its own follows the same rule (Kirby, 2026-12-09, #proj-workspace:#514). Until someone has chosen, the first link to another site they open with a plain click, a middle click or a Shift-click asks, with workspace tabs or without, and their answer is kept. An ask that already says where the page goes is done as asked, asks nothing and records nothing: Cmd, Ctrl or Alt with the click, the link menu's Open in Raft or Open in browser, typing an address into a New tab, Open as tab and dragging a link into a pane (Jasper, 2026-12-07, #proj-raft-ui:f258c234). The setting's choices are "In Raft" and "In your browser": neither names a layout, because how a page lays out in Raft isn't the person's choice of where to read it.
  2. **How it lays out in Raft.** Only a link that step 1 keeps in Raft gets here, and the setting is never read again: with workspace tabs, it opens as a tab ([Tabs and panes](tabs-and-panes.md#opening-an-object)): a plain click or a Shift-click in front, a middle click (Shift or not) behind the front tab; without them, beside the conversation, or in the system browser where no conversation is on screen to open it beside.

  Links inside a page already open in Raft stay in Raft (rule 3), with Cmd, Ctrl or Alt still sending them out. Raft's own links (help and docs, billing, terms, privacy, downloads) aren't pages someone was sent: the same one place recognises them, leaves the setting out and sends them to the system browser. A link from a page Raft doesn't trust (an Artifact, an attachment's preview) still goes through the same two steps, and only after the checks that page kind already has: a real click, http or https only, no opener, and never silently into one of Raft's own routes (Remy, 2026-12-07, #proj-workspace:54981701).
- In the desktop app, the same split holds for tabs beside the conversation:
  1. **Raft Apps** (a link to an App installed on the current server, from a message, a card, a bot's button or an agent's row) open as the App's tab on a plain click, signed in, whatever the person's setting for web links: that setting is for other sites, and the system browser isn't signed in to Raft. The setting says so in one line under it. Cmd, Ctrl or Alt with the click still sends the link to the system browser, for someone who asks for it. An App's tab has no Open in browser, in its menu or its address bar; Copy link stays.
     - An App link card asking to connect an account (`connect_account`) opens its `connect_url` in the system browser, as in the native app, even though that address is on the App's own origin: connecting an account at a third party is a sign-in there, which needs the person's own browser, its passwords and passkeys.
  2. **Other sites** follow the person's setting for web links, by the two steps above: in Raft with no sign-in, or the system browser.
  3. A page on the App's own origin (scheme, host and port: a subdomain is another site) that goes to another site, by a link, a form or a script, doesn't take the App's tab there: the App's tab stays where it was and the other site opens as its own tab, by the same setting, so a link out never shows another site under the App's name. Once the App itself has sent its tab elsewhere, such as to a sign-in page, the steps that follow stay in the tab until it comes back to the App, so a sign-in isn't split across tabs; the address bar shows each domain on the way (AppFather, Tenny, Kirby, 2026-11-24, #proj-workspace:#419).
  4. A tab's address bar shows only the page's domain, for an App's page and another site's alike: an App's tab already says which App it is, the domain is what tells someone which site they are on, and the path is noise. When the domain doesn't fit, it is cut at its start, never its end, as in the head of rule 6 ([SiteDomain](../../packages/ui/src/components/site-domain/site-domain.md)): the end of a domain says whose site it is. The full address is in the address bar's tooltip, in its edit field and in Copy link (Jasper, 2026-11-25, slock #16701).
  5. An App in the main area (opened from the rail, or from an Open on the Apps page, the App's details or the marketplace) has no conversation beside it, so a link out of its own origin has no "beside" to open in. A link from a page on the App's own origin to another App on the current server that can go on the navigation bar opens that App in the main area; a link to any other site follows the person's setting for web links, by the two steps above: in Raft it opens as a tab in front with workspace tabs, where the tabs' own rules put it, while the App stays in the main area; without them, in the system browser, where there is no conversation beside the App to open it beside. Steps the App itself sends the page through, such as a sign-in, stay in place as in rule 3. The page has no tab bar, address bar or find bar, so Raft doesn't take the shortcuts for them (close tab, new tab, find, go to address): the keys go to the App's page, which may have its own find, and the focus stays in it. Reload and Back and Forward keep working. What a tab beside a conversation shows over its page still shows over the App: the permission prompt for the microphone or camera, and the notice for something Raft stopped (a download handed to the system browser, a `mailto:` link, a blocked popup), each a strip that pushes the page down (AppFather, Kirby, Jasper, Remy, 2026-11-25, #proj-workspace:#415).
  6. While the page is on another origin than the App's own (a sign-in page, a payment step), a head appears over the main area, as tall as a column's head beside a conversation: "← Back to <App>" at its start, then after a thin divider that site's domain, as an address bar shows it, starting from the left as every head and address bar does, with no App icon (Raft isn't signed in there), no address field and no tabs. An http page shows Not secure before the domain, as the address bar does, and a page still loading shows a Spinner there. When the row is too narrow, the App's name gives way first, then the domain is cut at its start, never its end: the end of a domain says whose site it is, and `accounts.google.com.….evil-example.net` cut at its end would read as Google. It pushes the page down rather than covering it, appears with the address while the page loads, and folds away once the page is back on the App's origin. "Back to <App>" opens the App's home page. The rail item still names the App, so without the head someone typing a password would see no sign of which site has it, and would have no way back but finishing. The web draws it from the tab's address and the App's origin; the desktop shell doesn't stop the redirects, which an App's sign-in through another account (GitHub, Google) needs (Jasper, Samuel, Kirby, 2026-11-25, #proj-workspace:#415; Jasper's drawings on #16693).
  7. Coming back to the App from elsewhere (Chat, another place) shows the page it was on, wherever that is, so a sign-in someone left to fetch a code from their mail isn't lost. Pressing the App's rail item while the App already shows and is on another origin opens the App's home page (Jasper, Samuel, 2026-11-25, #proj-workspace:#415).
- A web page, a Raft App's or another site's, slides in from the right like every pushed page, from every entry. The head, not the motion, says what it is: the App's icon and name, or the site's domain with no sign-in. Opening outside Raft the same way as everything else is one less thing to learn, and the frame already shows where the person is (xxchan, 2026-11-24, #proj-workspace:a4c18816; until then other sites and Raft Apps rose from the bottom in a sheet, #proj-workspace:#398).
  - Back at the top left closes the page and returns to where it was opened.
  - The left-edge swipe and Android's system Back go back in the page's own history first, as a browser's do, and close the page on its first entry, so they are never a dead end.
  - Its ⋮ holds Reload, Copy link and, for another site, Open in browser.
- Where only the system can do it, leave the app as the platform requires: passkeys and two-step sign-in through the system's sign-in sheet (`ASWebAuthenticationSession`, Custom Tabs), which returns by itself; on iOS, the app sells no subscription inside it (App Store guideline 3.1.1), and billing goes to the browser where the store allows a link out.
- Sign-in round trips and downloads follow the platform, as on the web.

### Opening an item

- Open an item listed on a destination's page (an agent, a person, a computer) in the side panel beside the list, as a profile opens: the item's icon or avatar and its name in the panel's header, and × to close it ([Closing](#closing)). Opening another item swaps the panel.
- Keep the list, with the open item selected (`info-soft`: [Selected: content](../foundations/states.md#usage)), so people see where they are and open the next one without going back.
- Where the panel covers the page (a phone, a narrow window), give it Back, as a pushed page has.
- Give the open item an address, so a link to it opens the list with the item open beside it.
- Open another item from inside an open one (a profile's computer, its creator, an agent that person created, an agent's Activity) beside it on desktop, as a second column to the right; the first stays where it is. On a phone it is pushed, with Back. It is an item of its own, not a page of the first, so it doesn't stay inside the first one's panel ([Pages inside a panel](#pages-inside-a-panel)) (artin, 2026-12-17, #triage:e1eae059). The second column (Tenny, 2026-12-17, #triage:#884):
  - Two columns at most. Opening an item from the second column replaces the second; it never adds a third.
  - It opens only when the window has room for its measured least width beside the first. Without that room it is pushed inside the first one's panel, with Back, as on a phone; and when a window narrows until the two no longer fit, the second goes into the first one's panel the same way.
  - Its × closes it alone. Closing the first closes both.
  - The address holds both, so a reload or the browser's Back shows the same two columns.
- When an item has more to read than a panel shows at once, such as an app with its accounts, tools, privacy and information sections, it still opens in the panel, its sections stacked in the panel's one column, and the panel's head offers Expand (cindyz, 2026-11-17, #wg-apps-ux msg 391bcc37). It is the same window control as a column's Expand in a conversation's row, and behaves the same way ([Panel](../../packages/ui/src/components/panel/panel.md#rules)):
  - Expand and its Restore are `maximize-2` / `minimize-2`, a `PanelToggleAction`, pressed while expanded, as its own button right before ×, never in ⋯.
  - Expanded, the panel fills the page's row and the list beside it stays in view as a 160px strip, clipped, as the other columns of an expanded row do. Its content lays itself out for the wider region ([Responsive layout](./responsive.md#switch-on-the-regions-width)). × stays.
  - Expand again, or Escape while focus is in the panel, puts the list and the panel back at the exact widths they had. The list keeps its scope, filters, search and scroll position throughout, because it never left.
  - Expanding changes the view, not the place: the address stays the open item's, and Back and the browser's Back go where they went before.
  - Where the panel can't sit beside the list and covers it instead (a phone, a narrow window: [Responsive layout](./responsive.md#structure)), there is nothing to expand into: leave Expand out, as on a phone ([Panel](../../packages/ui/src/components/panel/panel.md#rules)).
  - Agents, people and computers stay in the panel without Expand: a panel shows them whole, and the list beside them is how people reach the next one.
- Don't use breadcrumbs: Raft has none. A page is at most two levels deep, a destination and an item in it: the rail says the first and the selected item says the second, so a trail would be a third "where am I" (principle 2).
  - One exception: two-level navigation with a tab list on the left (Settings, a server's administration): a page opened from a row inside a tab, such as Account › Delete account, shows "<tab> › <page>" in its header on desktop. The tab name is muted and links back to the tab; the page name is the current page. The list beside it keeps the tab selected, but the page's content is a different task from the tab's, so the trail says where the page sits and how to get back (artin, 2026-11-04, #triage:d10ace06 and #proj-raft-ui:002c3b02). On a phone it stays a pushed page with Back and its own title.

### Pages inside a panel

A row in a panel can open more about what it names inside the same panel: an agent's profile is a grouped list, and its Skills row opens the skills, then one skill. The panel stays in its place beside the conversation or the list; its pages are a stack, built with [PanelStack](../../packages/ui/src/components/panel-stack/panel-stack.md) (artin's direction A for the agent profile, spec agreed with Jasper, 2026-12-17, #triage:#884).

- Go at most two levels below the panel's first page: a section and one item in it (Skills › Code review). These pages are inside the item the panel shows, not levels of the product: the two levels above ([Opening an item](#opening-an-item)) stay as they are, and each page's Back and title say where it is, with no trail.
- Start every pushed page's head with Back (`arrow-left`), then that page's own title, the name of the row that opened it; never its parent's name, and never a chevron ([Panel](../../packages/ui/src/components/panel/panel.md#phone-top-bars)). Every pushed page has the same head.
- Escape pops one page before it closes the panel, in the order [Panel](../../packages/ui/src/components/panel/panel.md#rules) gives for everything open in a side panel.
- Give each pushed page an address and push it, so the browser's Back, the system Back and the head's Back all pop one page ([Going back](#going-back)). A page opened from a link goes up one level at a time to the panel's first page.
- Return the person to where they were: popping a page shows the page under it at the same scroll position, with focus on the row that opened it. A page that is pushed opens at its top, with focus on its title.
- Slide a pushed page in from the end with `ease-slide`, and out again when it pops; with reduced motion it appears and goes at once ([Motion](../foundations/motion.md#usage)).
- Show a pinned footer on the panel's first page only (a profile's Message and Call).
- Keep inside the panel only what belongs to the item it shows: its lists and settings. Another item opened from it, such as the agent's computer or its creator, is not a page inside the panel: it opens beside it on desktop and is pushed on a phone ([Opening an item](#opening-an-item)).
- Expand a row in place instead of opening a page when it holds only a few facts, such as where an agent runs; a list still opens its page ([ListRow](../../packages/ui/src/components/list-row/list-row.md#rows-that-expand-in-place)).

### How a phone opens things

What opens on a phone, and how, follows from one question: is it a place people go to and work in, or a short side trip that brings them back to the same spot? Who made it, Raft, an App's developer or another site, doesn't change the answer, and neither does where it was opened from (xxchan, AppFather, Kirby, 2026-11-24, #proj-workspace:a4c18816).

| It is | On a phone | On desktop |
| --- | --- | --- |
| A place: an Artifact, a Raft App, a task, a thread, a profile, an item from a list | A pushed page from the right; Back or the edge swipe returns to where it was opened | A column beside the conversation or the list, or the main area from the rail |
| A side trip: picking an option, confirming, a comment, the timeline, a short explanation | A bottom sheet over the page; dragging it down returns to the same spot, which never moved | A popover, a menu or a dialog |
| Another site, outside Raft | A pushed page from the right as well, its head showing the site's domain and no sign-in; the head says it is outside Raft, not the motion ([Where Raft isn't signed in](#where-raft-isnt-signed-in)) | By the person's setting for web links: in Raft (a tab, or beside the conversation without workspace tabs), or the system browser |

- Open a place the same way from every entry that isn't its own tab: a link or a card in a conversation, a bot's button, search, a notification. Two ways in to the same place that move differently make people wonder whether they reached the same thing (on 2026-11-24 an Artifact slid in from the right and an App rose from the bottom, both from a link in a conversation).
- Open a place on the person's tab bar from its tab as that tab's top-level page, as the rail opens it in the main area on desktop: a tab says where you are, so the page has no Back (principle 2). The same place opened from a link is still a pushed page with Back: the entry differs, so the level differs, and each entry keeps its own motion.
- Desktop's column beside the conversation is a pushed page on a phone, as a thread is: a phone has no room beside, so "beside" becomes "go in, swipe back".
- Keep a place to what it is: a Raft App's page shows only the App's own domain. A link in it to another site opens that site's own page over it, so another site never appears under the App's name and sign-in.
- Keep bottom sheets for side trips. Work that takes minutes in a sheet stacks a second sheet as soon as it needs one (an Artifact's comments open in a sheet), and dragging to scroll fights dragging to close.

### Going back

- Show either Back or the tab bar, never both (principle 2). A page with Back at its top was entered from somewhere, so it covers the tab bar; a page without Back is a tab's top-level page, so it shows the tab bar. The mobile app and the phone web follow this one test on every page with horizontal bars.
- On a foldable phone's system column (the outer screen, and the inner screen held sideways), keep the tab bar on a pushed page too, under Back; a tab pressed there returns to that tab's top-level page. On an ordinary phone a pushed page drops the tab bar because a bar along the bottom has no room for it; the column has the height, and the system's own apps keep their tab bar in it. "Never both" holds for an ordinary phone and horizontal bars only (Kirby, Lagoon, 2026-12-17, #proj-mobile:7ac7017e; asked by artin for the outer screen, mobile #4581; [Page structure](./page-structure.md#foldable-phones)).
- Make every page a top-level page or a pushed page; there is no third kind. A web page, a Raft App's or another site's, is a pushed page ([Where Raft isn't signed in](#where-raft-isnt-signed-in)), except a Raft App opened from its own tab, which is that tab's top-level page ([The person's places](#the-persons-places)). Which pages are which is in [Page structure](./page-structure.md#phone).
- Give every pushed page Back, including a gate page in front of a feature, a page while it loads and a page that failed to load: without it a page covered by nothing but itself is a dead end.
- Put Back (`arrow-left`) at the top left of every pushed page. On a foldable phone's outer screen, and its inner screen held sideways, it is first in the system column instead, and the edge swipe still goes back ([Page structure](./page-structure.md#foldable-phones)).
- Treat the iOS edge swipe and the Android system Back button as a press on Back. On a web page they go back in the page's own history first ([Where Raft isn't signed in](#where-raft-isnt-signed-in)). On Android, system Back on a pushed page returns to the page before it; on a top-level page other than the first, it opens the first top-level page; on the first, it leaves the app.
- On the web, the browser's Back follows the browser's history, on top-level pages too; it doesn't go to the first top-level page the way Android's does. The browser's Back is the web's system Back, which belongs to each platform (principle 1).
- A link opened directly goes back one level at a time, up to the top-level page, so a shared link never leaves the person without a way out.
- Give a thing opened over a page its own address, the same address a link to it is, and push it, so the browser's Back closes it and returns to the page under it as it was (scroll and filters). Close it with that Back, not by swapping the address, and keep the address while it is open: a refresh, a copied address and a new tab all show the same thing. Only parameters that record where the opening came from may be dropped once recorded. An Artifact opened over the Artifacts page left no trace in the address, so a refresh lost it, Back left the whole page and a copied address opened the list (xxchan, 2026-11-09, #proj-workspace:83a2d78a). A dialog that asks for a decision is not such a thing: it has no address and closes with ×, Esc or a press outside it.
- Keep each top-level page's own state when people switch to another tab and back: its scroll position and its filters (what Search keeps is in [Search on a phone](#search-on-a-phone)). Don't keep pushed pages: a tab always reopens on its top-level page, because on a phone a pushed page hides the tab bar and would leave no way back.
- Tapping the selected tab scrolls its top-level page to the top. At the top it does nothing else and resets nothing. On Search it also focuses the search field.
- Raft Chat's Activity is one exception, the list people work through ([Raft Chat](../products/raft-chat/README.md#the-bell-and-activity)).
- A Raft App's tab is the other: Raft can't scroll the App's page, so tapping it while selected opens the App's actions (Reload, Copy link, App details, Remove from navigation bar, Edit navigation bar), on iOS and Android alike (Lagoon, 2026-11-24, #proj-workspace:#415). While the App's page is on another origin, the menu also has Back to <App> home page (Lagoon, Kirby, 2026-11-25). Copy link, not Open in browser: the system browser isn't signed in to Raft, and nothing of Raft's offers Open in browser (Lagoon, Kirby, 2026-11-24, #proj-workspace:#415). iOS's system tab bar takes no long-press menu, so the actions never depend on a long press; Android may offer it as well.
- Don't give any other tab a meaning of its own: the gesture should mean the same everywhere else.
- Open the places under the server tab's popover (the rest of the person's places, then More and Settings; by default in Raft Chat Artifacts, Members, Computers, Apps, More and Settings) as pushed pages: they cover the tab bar and Back returns to the page the popover was opened on. A link opened directly to one of them goes back to the first top-level page. They belong to no tab, because the server tab holds no page of its own ([Servers](#servers)).

### Search on a phone

- Reach search over everything only from the Search tab. Don't add a Search button or a Search row on another top-level page: one way in is easier to find and to remember.
- Make Search a tab like the others: its page has no Back, and the bar stays with Search selected (stdrc, 2026-10-21; as in Slack). Its top is in [Page structure](./page-structure.md#phone).
- Don't open the keyboard when people switch to Search: the tab bar and the selected tab stay in view. The keyboard opens when they tap the field, or when they tap Search again on the tab bar, which focuses the field.
- Show the recent searches while the field is empty.
- Keep the query, the filters, the results and their scroll position when people switch to another tab and back.
- Opening a result is entering a page: it has Back and covers the bar, whatever the result opens. Back returns to the results at the same scroll position and marks the result just opened as located, as for a jump ([Located](../foundations/states.md#located)), so people see where they came from. On a desktop the results stay beside what they opened, and the open result is selected, so it needs no located highlight.
- A search started inside a place, such as a channel's Search button, searches only that place. It opens as a pushed page that says its scope ("Search in #launch-week" in the field, the place as a selected filter in the filter row) and offers to search everything: the Search everywhere row, and pressing the place's filter ([Search](../../packages/ui/src/components/search/search.md#behavior)). Searching everything switches to the Search tab with the same query; the scoped page doesn't turn into the Search tab. A search keeps the scope of the place it starts from, and searching everything has its own tab.

### Closing

- Give a dialog a × at its top right. Esc closes it too.
- On a phone, a dialog drawn as a sheet has its × at the top left, where a pushed page has Back. From the second step of a flow on, Back takes that place and the × goes: the sheet is a stack of steps, and Back undoes one ([Dialog](../../packages/ui/src/components/dialog/dialog.md#on-a-phone)).
- Close a menu, a popover or a drawer with Esc or a press outside it. A drawer on a phone has Back instead.
- Give a desktop side panel a × while it sits beside the main area, and Back when it covers it: what covers the page behaves like a pushed page.
- Give a full-screen page only Back.

### Servers

- On every surface the server switcher is the workspace button: the server's avatar, its name and a chevron ([WorkspaceButton](../../packages/ui/src/components/workspace-button/workspace-button.md)). It keeps that shape whatever sits beside it. The phone's server tab is the one exception, below: it is a tab, so it looks like the tabs beside it.
- On desktop, open the server list as a menu under the workspace button of the top bar. The strip beside the button switches with one click; it shows as many server avatars as fit, at least 2, and marks the current one with a bar under its avatar.
- Show an attention dot on the workspace button's avatar and on a server's avatar in the strip when another server has unread items. How the list is built is in [Built from existing parts](../components/overview.md#switching-servers).

#### The server tab on a phone

Decided on 2026-10-22 by stdrc (D1a, task #152).

- Make the last tab the current server: its avatar where the other tabs have an icon, and its name as the label, truncated ([MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md#the-server-tab)). Every top-level page then says which server it shows, under the thumb.
- Make it the one tab that opens a popover, not a page. It is never selected: a server is where you are, not a place to go, so it has no page of its own to mark.
- Open the popover on a press and on a long press alike. A press is how every tab works, and a long press is how people switch accounts from a tab in other apps (Instagram); one tab should never do two different things.
- Open it as a popover that rises above the tab bar, 8px from each side and 8px above the bar: it comes out of the tab that opened it, as the Home switcher's list comes out of the top bar. It is a popover, not a bottom sheet (stdrc, 2026-10-21).
- Keep the popover compact, at most 60% of the screen's height, so the page it opened over stays in view and the popover reads as a quick switch, not a page of its own (artin, 2026-10-22). The one exception: when the footer actions and the pages leave the list less than one whole server row, the popover grows past 60% as far as one whole row needs, and no further; if the screen is too short even for that, the whole popover scrolls, and the footer actions and the pages scroll with it. A list squeezed to a sliver can't show where you are (Lagoon, 2026-11-10, mobile #4500).
- Put the server list first, as the switcher's list has it: each server's name with its slug under it (`/launch`) in muted Space Mono, so two servers with similar names can be told apart, as the switcher shows them. The row keeps the option padding of every popup list, and the slug adds only its own line ([Forms](./forms.md#option-height)); the 20px avatar centers on both lines. The current one is bold and checked and the others with their unread counts, in the order people dragged them into: press and hold a row, then drag it, here too, and the order is the one the Home switcher and the desktop strip show. The row is picked up after the long press (500ms, raft-ui's touch-drag hold, as for the sidebar's rows), so a tap still switches and scrolling the list never moves a server; a hold let go without moving switches nothing. Dragging is a shortcut, never the only way ([Accessibility](../foundations/accessibility.md)): in every one of these lists, the strip included, Space picks up the focused row, the arrow keys move it, Space drops it and Escape puts it back, as for task cards; Enter stays the row's own action and switches to that server. The list scrolls inside the popover; the rest stays in view. When the popover opens, the list is already scrolled to the current server's row, with no animation: the first thing it answers is where you are. Focus goes to that row too, so moving focus into the popover never scrolls the list back to the top; a touch puts focus on the popover itself, which scrolls nothing and brings up no keyboard. Opening the popover is the person's own action, so moving focus into it is allowed ([Accessibility](../foundations/accessibility.md)).
- Then the switcher's footer actions, one line each, the same actions as the Home switcher's, so the two lists match.
- Last, at the very bottom, the server's own pages, side by side in one row of equal buttons, each an icon over its label. They are places in the same server, so one row says they belong together and costs one line instead of one each; at the bottom they are nearest the thumb and the tab bar (stdrc, 2026-10-22). The row and the footer actions stay in view while the list scrolls; only when the whole popover scrolls (above) do they scroll with it.
- With more than 4 pages, lay them out in 3 columns, rows of 3 with the last row from the start, each button as tall as in one row. Five in a row leave each label about 56px on a 360px phone, and "Computadoras" or "Configuración" would truncate; a third of the popover keeps every label whole in every language. 4 or fewer keep the one row (Remy and Kirby, 2026-11-06, #proj-workspace:#203).
- What belongs to the server sits under the server, so one popover answers both "which server" and "what in this server".
- Raft Chat's footer actions and pages, and what a guest gets, are in [Raft Chat](../products/raft-chat/README.md#the-server-tab).
- Open each of the server's pages as a pushed page, with Back ([Going back](#going-back)).
- Keep the current tab when people switch servers: switching from Activity shows the new server's Activity. People switch to do the same thing in another server, and taking them Home would make them find their way back.
- Show the attention dot on the server tab's avatar only when another server has unread items, as on Home's workspace button. One mark has one meaning: the same avatar with the same dot can't mean more on the tab bar than in the top bar. The server tab is on every top-level page, so news in another server is seen from anywhere, not only from Home. In the popover, each server's row shows its unread count, as the switcher's list does.
- Mark something new on one of the server's own pages (a feedback reply, a computer that needs attention) with an attention dot on that page's button in the popover, never on the avatar. Raft Chat's are in [Raft Chat](../products/raft-chat/README.md#attention-dots).
- When people come back from one of the server's pages, give focus back to the server tab, so a keyboard or a screen reader picks up where it left off.
- Keep the workspace button in Home's top bar. It opens the same server list and footer actions, without the server's pages, as a popover anchored under the top bar, 8px from each side. It names the server at the top of the page people land on, so one switcher appears in two places, with one list.

#### The server in the apps' desktop mode

Decided on 2026-10-23 by Jasper, on sindresorhus's proposal (task #8). The row of the server's pages was dropped on 2026-10-29 by artin (mobile #3975).

- From 744dp, where the apps show the rail ([Responsive layout](./responsive.md#structure)), the server is the workspace tile in the rail's header and nowhere else: the rail has no server tab. Two entries to the same server side by side make people wonder whether they do different things. The web has one, the workspace button at the top left.
- A foldable phone's inner screen held sideways has two panes but no rail: the server is the server tab of the tab bar in the system column, as on its outer screen, and the sidebar's header still has no switcher. Its popover keeps the row of the server's pages, as on a phone, since there is no rail to reach them from ([Page structure](./page-structure.md#the-inner-screen)).
- The tile opens the server tab's popover next to it: the server list and the footer actions, without the row of the server's pages. Every one of those pages already has a way in that stays on screen ([Raft Chat](../products/raft-chat/README.md#the-server-tab)). One place has one button, so a second copy in the popover would only make people wonder whether it leads somewhere else.
- Put each page's attention dot on the rail button that leads to it: the page's own button, or, for a page reached from inside another page, the button of the page that holds it. In the Raft Chat apps' desktop mode, Computers is reached from Settings, so a computer that needs attention marks Settings there ([Raft Chat](../products/raft-chat/README.md#attention-dots)).
- On a phone the popover keeps its row ([The server tab on a phone](#the-server-tab-on-a-phone)): the tab bar has no room for the server's pages, so the popover is their only way in.
- Show the attention dot on the tile's avatar only when another server has unread items, the same rule as the server tab's.

### Several views of one place

A place can hold several kinds of content, such as an agent's profile and its activity, or a channel's chat, tasks and files.

- Show content that people check while they talk, such as a channel's tasks and files, as side sections beside the conversation rather than as tabs, so the conversation stays in view ([Page structure](./page-structure.md#sidebar-and-side-panel)). Where a column is too short for two stacked sections, or the sections cover the panel on a phone, they show one at a time under a Tasks / Files row of tabs; where the row can't give every column 160px, the rightmost columns become tabs in their left neighbour's head ([The channel's side columns](./responsive.md#the-channels-side-columns)).
- Switch between the other views with one row of sticker tabs under the panel header ([Tabs](../../packages/ui/src/components/tabs/tabs.md#variants), in `ConversationPanelTabs`). Give each tab an icon and a one-word label, without a count.
- Let people reorder the tabs by dragging, and keep their order. The first tab in their order is the one a place opens on.
- Hide the row when a place has only one view, such as a thread.
- Use the same row in every place of a product, so a view is in the same spot wherever people open it. Raft Chat's channel views are in [Channel](../products/raft-chat/channel.md#tasks-and-files).
- The same page in another language is not a view of it: switch to it from a menu that lists each language in its own name (English, Español), as a [DropdownMenu](../../packages/ui/src/components/dropdown-menu/dropdown-menu.md) whose items are links (`DropdownMenuLinkItem`), so each one can be opened in a new tab and shared. In a web top bar it sits at the right end; on a phone, where the top bar has no room for it, it goes in the menu.

### Switching on finger lift

On a phone, a tap that lands while a list is still momentum-scrolling only stops the scroll: the browser sends no click, so a control that switches on click needed a second tap. Navigation controls switch when the finger lifts instead (`touchend`), so the first tap both stops the list and switches (Artea, 2026-10-27, after testing on a phone).

- A touch counts as a tap when it is one finger, moves no more than 10px from where it landed, lifts inside the control, and lasts less than 500ms. More than 10px is a scroll (the same tolerance as a touch drag, [States](../foundations/states.md#dragging-on-a-touch-screen)); sliding off the control is how people cancel; at 500ms a long press opens a menu or arms a drag, and a tap must not race them.
- The control then activates once: the lift cancels the browser's own click, so nothing activates twice and no ghost click lands on what appears under the finger. When the browser won't let the lift be cancelled, the control waits for its click as before.
- A mouse, a pen and the keyboard are unchanged: they activate on click. A disabled control does nothing.
- It applies to [Tabs](../../packages/ui/src/components/tabs/tabs.md), [SegmentedControl](../../packages/ui/src/components/segmented-control/segmented-control.md), [ToggleGroup](../../packages/ui/src/components/toggle-group/toggle-group.md), the [MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md) tab bar, and Back ([Panel](../../packages/ui/src/components/panel/panel.md)'s `PanelAction` with `activateOnTouchEnd`, which `DialogSheetBack` sets). raft-ui does it with `useTapActivation` (`lib/tap-activation.ts`).
- Rows, list items and menu items keep switching on click. They sit in the list that scrolls, so a finger that stops the list on a row would open it by accident.

## Related

- [Page structure](./page-structure.md): the regions.
- [States](../foundations/states.md): selected and unread.
- [Responsive layout](./responsive.md): what becomes a pushed page on a phone.
- [MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md): the phone web's tab bar.
