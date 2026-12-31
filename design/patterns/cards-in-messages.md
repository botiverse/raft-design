---
title: Cards in messages
summary: How every card in a message and every item popover is drawn from one set of recipes — one frame with a 12px inset, two widths, a source row, a 2-line title, a row of state and details, and one row of at most two buttons at the bottom end — so changing one card changes them all; how a card with a preview says its title once at the top and its details in one line at the foot; and how a card that asks for something lives and ends: its phases, who can act, an outcome with one tone each, the folded record line, one primary button and a 1.5s undo; and how a card whose state people share draws an operation on its way, a refusal, a conflict and a locked stage, all drawn by the host, never the author; and what a card may draw outside its frame: no dialog of its own, popovers with the host's source caption, tooltips of plain text.
---

# Cards in messages

A message can carry many kinds of card: an app link's block card, an Artifact, an action card waiting for approval, a forwarded bundle, the replies to it. Read one after another in a conversation, they are one family: the same frame, the same inset, the same title, the same place for the state and the buttons. A reader who has learned one reads the next without looking for where things are, and a card from an app can't stand out from Raft's own by its shape.

They stay one family because they are drawn from one place. The frame and its two widths are [MessageEmbed](../../packages/ui/src/components/message-embed/message-embed.md)'s recipe, and the parts inside, the source row, the title, the details, the buttons and the inset, are the `messageCard` recipe beside it (`packages/ui/src/components/message-embed/message-embed.recipe.ts`). A card component takes its styles from them and writes none of its own, and a test fails on a card that does ([One place for the styles](#one-place-for-the-styles)). Change a value there, and every card and every item popover follows.

## When it applies

Every card drawn in a message, under its text: [AppLinkCard](../../packages/ui/src/components/app-link-card/app-link-card.md), [MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md), [MessageForwardedBundle](../../packages/ui/src/components/message-forwarded-bundle/message-forwarded-bundle.md), a link card or an Artifact card on [MessageEmbed](../../packages/ui/src/components/message-embed/message-embed.md), and a new kind of card. And the popovers about an item ([Popovers](#popovers)): the item card a link opens on hover ([PreviewCard](../../packages/ui/src/components/preview-card/preview-card.md#item-card) `size="item"`) and the question an app's link asks before it shows previews ([Popover](../../packages/ui/src/components/popover/popover.md) `size="item"`), which draw the same parts in their own popover frame.

[MessageReplies](../../packages/ui/src/components/message-replies/message-replies.md) takes a content card's width but not its frame: it is a filled, borderless block, 10px from its sides and 8px from its top and bottom, not a framed card with a 12px inset. It is a summary of the thread under the message, read as part of the message, not an item of its own: a hairline and a card's inset would make every message with replies look as if it carried a second card, and the fill alone already sets it apart and shows that it opens (stdrc, 2026-11-10).

It doesn't cover a file or an image ([MessageAttachment](../../packages/ui/src/components/message-attachment/message-attachment.md)): a file is a tile with its name, not a card with a title, and media keep the gallery's sizes. A quoted message is a bar beside the text, not a card ([MessageQuotedPreview](../../packages/ui/src/components/message-quoted-preview/message-quoted-preview.md)). A profile card is about a person, not an item, and keeps its own layout. A [Card](../../packages/ui/src/components/card/card.md) on a page is not a card in a message: don't put one in a message.

## Structure

From top to bottom, each part optional except the frame and the title:

1. **The frame**: `MessageEmbed`, a `line-hairline` border, `radius-container` and `layer-card`, no shadow. A cover or an excerpt that runs to its top or bottom takes its inner corner ([Inside a frame](../foundations/shape.md#inside-a-frame)).
2. **The source row**: where the card comes from, the app's icon and name, then "·" and the host, under a hairline (`AppLinkCardHeader`).
3. **The body**, 12px from the frame's edges: an id line in Space Mono, then the title, then a row with the state and the details.
4. **The buttons**, on one row at the bottom end of the card.

A card that shows a preview of what it opens, such as an Artifact card, keeps the frame and the inset and orders its body differently: the title row, the preview, then one meta line ([A card with a preview](#a-card-with-a-preview)).

```example
app-link-card/compositions/in-message
```

## Rules

### One frame, one inset

- Build every card on `MessageEmbed`: its frame is the only one a card in a message has. Not a [Card](../../packages/ui/src/components/card/card.md), and no frame of a card's own: a second frame would differ in a pixel of radius or a shade of line, and the family would come apart.
- Keep 12px between the frame's sides and everything in it, and 12px above and below the body and the buttons (`messageCard`'s `body`, `actions` and `inset`). The source row and a card's header and footer rows keep 12px at the sides and 8px above and below: they are one line of caption, not a block. A card that sets 16px on the same frame looks emptier than the one above it for no reason; 12px is what the action cards and forwarded bundles already had, and the tightest that still lets a two-line title breathe.
- Don't put a card inside a card. A card that needs to ask a question in a popover draws its question in the popover, with the same parts.

### Two widths

A card has one of two widths, set with `MessageEmbed`'s `size`, and never a width of its own:

| The card | `size` | Width |
| --- | --- | --- |
| Opens one thing: an app link, an Artifact, an action or approval, a web page | `item` | At most 400px; the message's width on a phone |
| Shows other messages: a forwarded bundle, the replies | `content` | As wide as the message's text, at most 560px |

- An item card is as wide as the item popover, so the same item reads the same in the message and on hover. It doesn't grow with the window: a two-line title stretched across a wide message reads as one long line, and the buttons drift away from it.
- On a phone an item card takes the message's whole width, so its buttons get the room a finger needs. It switches at the page shell's 768px, not on a container query: below 768px the shell lays out the phone's conversation, whose message column is the window less its gutters, so there the window's width is the column's ([Switch on the region's width](./responsive.md#switch-on-the-regions-width)). It doesn't switch on touch: a tablet over 768px is touch, but its message column is a desktop's, where a 400px card already leaves its buttons the 44px target every button has.
- A content card holds text, so it runs with the text it sits under, and stops at 560px, where a line of 14px text reaches about 70 characters: past that a line gets too long to read, and the eye loses the start of the next one.

### Source

- Give a card that shows another party's content a source row: the app's registered icon and name, then the host. Raft draws it from what it stores for the app, never from the card's content, so an app's card can't pass for a person's words or for Raft's own ([Block cards](./navigation.md#block-cards)).
- The host loses its start when it doesn't fit, never its end: the end says where the link goes.
- A card Raft draws itself, such as an action card, has no source row.

### Title

- The title is `text-subhead`, bold, in ink, up to 2 lines and then an ellipsis (`messageCard`'s `title`). Every card's title is the same size, so none outranks the message it sits in, and two cards side by side line up.
- The title opens the item: put the link in it. Its link keeps the title's ink and is underlined on hover, like a sender's name.
- A card with no buttons opens as a whole (`MessageEmbed interactive`): it hovers and presses like a file card, and its title's link covers it. Its picture (a screenshot, a cover) is a `MessageEmbedCover`, so the hover and the press step over the picture too, not only the rows around it ([Media in a pressable card](../foundations/states.md#hover-and-press)).

### State and details

- Put the state under the title, in a neutral soft [Badge](../../packages/ui/src/components/badge/badge.md), then the details in `foreground-muted`, wrapping when they run out of room (`messageCard`'s `meta`). The state is the app's word for where the item stands, not one of Raft's status colors. One exception: on an app's link card, in a message or on hover, the badge's fill is the app's own color when the app sends one, and nothing else on the card is ([AppLinkCard](../../packages/ui/src/components/app-link-card/app-link-card.md#the-apps-color)).
- A card with a preview puts its details in one line at its foot instead, its new activity in that line, and its state after its title ([A card with a preview](#a-card-with-a-preview)).
- [MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md) keeps its state at the end of its header, its status pixel and word: the card folds to its header once it is resolved, and the state has to stay in view then. Its state is not the app's word but Raft's own, one per phase and outcome, and its pixel takes the outcome's tone ([A card that asks for something](#a-card-that-asks-for-something)).

### A card with a preview

A card that shows a preview of what it opens, an Artifact card first, is compact: it names the item once and shows only enough to decide whether to open it. **A card in a conversation exists to help decide whether to open it; everything else is read after opening** (artin, 2026-11-28, #proj-mobile:8518431c). Before, an Artifact card on a 390px phone drew the document's start with its own `# heading`, then the same title again beside a 40px file tile and the version, then the channel's tag in that same channel, the author, the time and the comments: about 330px, close to half the screen, and the title twice. The rules below are sindresorhus's, with the version moved to the meta line and the width-independent rules applied to the desktop too (Kirby), and the channel tag and the latest version taken off (xxchan); together they bring that card to about 190px. Which facts about an Artifact each place shows, and why, is in [An Artifact in a card or a list](../products/raft-chat/artifact-in-lists.md).

- **Title row, preview, one meta line**, in that order. Nothing goes above the title.
- **The title appears once, at the top.** The title row is the item's type, then its title. The type is the chip for a type in a line of text (`FilePreviewBadge` with `placement="inline"`, [FilePreview](../../packages/ui/src/components/file-preview/file-preview.md)) with the label the 40px file tile had: MD, HTML, CSV, PDF. It stands before the title, centered on its first line, so the row is no taller than the title; an item with no type label keeps its 16px icon (an Artifact's is `ArtifactIcon` from `@botiverse/ricons`). The type helps decide whether to open it, a page to read or a table to sort, and a generic icon in its place said nothing: artin asked for it back when the first compact card dropped it (2026-11-28). The 40px tile itself stays gone: it took a third of the row's height in front of the title. Then the title, up to 2 lines (`messageCard().title()`), then the item's state, which wraps under the title before it gets narrower than 8rem; Open in a new page last, on the web only ([Where Raft isn't signed in](./navigation.md#where-raft-isnt-signed-in)).
- **The preview never repeats the title.** When the document starts with a level-1 heading, the preview leaves it out, whatever it says, and starts from the body: the title row has just said it. A screenshot or a cover runs to the frame's sides, cut from the top (the page's first screen), with no line above or below it, as in the card's design: the title, its picture and the meta line are one item, and a line splits the card into bands (artin, 2026-11-29). Its foot is a cut, so it fades out, over the edge length, 24px, as a fold too short for the content length (at most 120px tall on a phone) and as a text excerpt's foot does (`mask-fade-b-edge`, [Edges fade](../foundations/spacing.md#edges-fade)): a mask, so the card's own color shows through in either theme; its top is the page's top, not a cut, and doesn't fade (artin, 2026-11-29). A text excerpt sits 12px in, like the title. With neither, the description, at most 2 lines; with none of them, no preview.
- **One meta line at the foot**, small and muted on one line (`messageCard().metaLine()`): author · time · comment count. The comment count opens the comments. What is new to the reader is on this line too, as the Artifacts home page draws it: new comments join the count as one accent [Badge](../../packages/ui/src/components/badge/badge.md) (the comment icon, then "5 · 2 new"), and a newer version is an accent "Updated" after the time. A badge by the title took its own line, so a card with news was taller than one without (artin, 2026-11-28); on the meta line a badge is pulled into the line's leading (`-my-0.5`), so a card with news is as tall as one without. The author's name gives way first; the time, the news and the version keep their words.
- **The version only when the card is behind.** A card that points at an older version while a newer one exists ends its meta line with both: `v2 · latest v4`, so the reader knows they will open an old one. A card of the latest version says nothing about its version: "v3" alone doesn't help decide whether to open it, and the opened page's head shows it (xxchan, 2026-11-28, #proj-mobile:#440). The version is a detail, never beside the title: there it took a badge's width, and on a phone a two-line title fits more words without it.
- **No channel tag.** A card doesn't say where the item lives, in its own conversation or another: in its own channel the tag repeated the channel the reader is in, and elsewhere where it lives is read after opening, while the message around the card already says why it is there (xxchan, 2026-11-28). The same goes for the server-wide and public pills, which say who can see it: Share and the details say that (Remy, 2026-11-28). Of the item's state only Settled stays after the title. Places that list items from many places say it instead ([An Artifact in a card or a list](../products/raft-chat/artifact-in-lists.md)).
- **Below 768px** (the page shell's switch, [Two widths](#two-widths)), a text preview is at most 4 lines and an image or a page's screenshot at most 120px tall (192px wider up). The title once, the meta line, the version rule and no channel tag hold at every width, the desktop's included.
- The facts of a kind (pages, rows × columns, size) and a description beside a preview aren't on the card: they are read after opening.
- The widths and the 12px inset are the family's ([One frame, one inset](#one-frame-one-inset), [Two widths](#two-widths)).

Link, action and forwarded cards keep their own order for now; they take this one once the Artifact card is settled on the web and in the App (#proj-mobile:#439, #440).

### Buttons

- Put the buttons on one row at the bottom end of the card (`messageCard`'s `actions`), at most two: the frameless one first, the bordered one last. A third action and every further one go in a More menu (⋯) to the left of the two; the card's author supplies that menu (a [DropdownMenu](../../packages/ui/src/components/dropdown-menu/dropdown-menu.md) on an icon button), and the row draws none of its own. Three buttons side by side don't fit a 400px card in most languages, and a second row of buttons reads as a second card.
- An action card's note (`MessageActionCardActionsNote`) is always a line of its own above the buttons, not beside them: in a 400px card a note beside two buttons had about 150px and pushed the confirm button onto a line of its own.
- When the row runs out of room, things give way in this order: a status line beside the buttons, such as an app's "Working…", goes onto a line of its own first; the buttons stay on one line whenever the card has room for them; only in a column narrower than the two buttons does the bordered one go under the frameless one, whole. A button is never truncated: at the narrowest the buttons wrap whole, as in a dialog's footer ([When a row runs out of room](./responsive.md#when-a-row-runs-out-of-room)), because a cut label can't be read. Put a status line beside the buttons in `messageCard`'s `actionGroup` around the buttons, so it is the line that wraps.
- Don't use the brand's primary button on a card: a card sits among people's words, and a pink button there shouts over them. The one that confirms is the bordered one, and it is the card's one primary button ([Buttons on a card that asks](#buttons-on-a-card-that-asks)).

### Web preview

An agent can send a page for people to look at while they keep talking, such as a preview of a site it built. The page opens beside the conversation, in the side area's place where an Artifact opens, and works the same way there.

**Where it comes from**

- **Only from a card an agent sends.** A card message's button with `open: "beside"` opens its page in the web preview; every other button, and every link in a message's text, opens a new tab as before. People did not ask for a preview of every link, and a control after every link in an agent's message full of links turns the text into a row of icons. A page sent as a card is one the agent chose to show (stdrc, 2026-11-10).
- **The button says where it opens.** It ends in the panel icon (`panel-right`) instead of ↗, and its accessible name says "opens beside the conversation". It is still a link to the page: a modified or middle click opens a new tab, as any link does.
- **One domain per address.** A card button shows its link's domain after its label. When several of a card's buttons open the same address (New tab and Open preview on one page), only the last of them shows it; the others show their label alone (Jasper). The same host twice in one row reads as two places, and its second copy takes the room the labels need. Every button keeps the domain in its accessible name.
- **When it can't open beside,** it opens a new tab, never nothing: with the web preview off, in a page Raft doesn't frame (Raft's own addresses), with no conversation beside it to open next to, or for an address with a user name or password in it. The mobile app has no web preview yet: there the button opens its page as any link does.

**The panel**

- It takes the Artifact's place in the side area: the one opened last of the two shows, and closing it gives the other back. It keeps that place's width memory, resize handle and Expand in the row; on a phone it covers the conversation as a page of its own (Back closes it, the system Back too).
- **Head:** the address, host as the title (bold), the rest as the description (muted); both truncate on their own and can be selected and copied. Then its own actions, Open in new tab (`arrow-up-right`), the width toggle and Refresh (`refresh-cw`), then the window controls, Expand and Close. The address shown is the one opened: the page is another site, so where the person navigates inside it can't be read.
- **Width is one button in the head,** not a segmented control under it, so the head stays one line (Jasper, 2026-11-10). Its icon and its name are the width it switches to: Phone width (`smartphone`), a 390px frame centred on `fill-subtle`, or Desktop width (`monitor`). A phone has no width button: the page is already the whole screen.
- **The way out is always on screen.** Many sites refuse to be shown inside another site (X-Frame-Options, CSP frame-ancestors); the frame then stays blank and the app can't tell. One quiet line at the foot says "Page not showing? Open in new tab", in `caption`, muted, with a muted text link, for every page.
- **An http:// page is never framed** (the browser blocks it as mixed content): an empty state says the page can't be shown here, with one button, Open in new tab; the button is the way out, so the cause needs no sentence of its own. (A card button only opens https pages today; the rule holds for anything that opens the panel.)
- **Focus** moves into the panel when it opens; Close and Escape close it and put focus back on the button that opened it.
- **A head that runs out of room:** Refresh steps out first, then the width button, then Open in new tab (the foot's line still opens one); Expand and Close always stay.

**Why it is safe to show**

The page runs in a sandboxed frame with only what an ordinary page needs (scripts, its own origin's storage, forms, popups that open as normal tabs, downloads), never top navigation, modals or any device permission (`allow=""`), no referrer, and in Chromium without the person's cookies (`credentialless`). It is another origin than Raft's, so it can never read or change Raft.

### Popovers

A popover belongs to the family of what it is about, not to the family of popovers. A popover about an app's item is the same card, floating: its own popover frame and shadow, the item card's 400px, and inside it the same parts from `messageCard`, the body, the title, the details and the buttons, with the same 12px inset. A reader who hovers a link and then sees its block card in a later message reads the same thing twice. Two popovers are about an item:

- the item card a link opens on hover ([PreviewCard](../../packages/ui/src/components/preview-card/preview-card.md#item-card) `size="item"`);
- the question the same link asks, before the reader has allowed the app, whether to show its previews ([Popover](../../packages/ui/src/components/popover/popover.md) `size="item"`). It stands in for the item card the chip will open once allowed, so it looks like it, not like the other popovers (stdrc, 2026-11-10).

The trade-off is that these two sit 4px tighter than every other popover, which keeps 16px ([Popover](../../packages/ui/src/components/popover/popover.md#rules)): a popover with a field or a choice is a small step of its own, and a profile card is about a person, not an item, so both keep the popover's inset. One thing differs from a card in a message: a popover puts its source, the app and the host, in a caption under a hairline at the bottom (`messageCard`'s `sourceFooter`, PreviewCardFooter), not in a row at the top, so the title is the first thing under the pointer.

## A card that asks for something

Some cards ask a person for something: an approval, an answer, a confirmation, a sign-in. Such a card has a life: it waits, sometimes pauses while the channel changes, and ends one way or another, and it stays in the conversation as the record of how it ended. Before, every way it could end was squeezed into one state, so a denied or failed request showed as a green Done, a declined one as a grey Expired, and a withdrawn one as View only. Each card now carries three things the server works out and sends, and the client draws them as they come: its phase, how it ended, and what the person looking at it may do (Kirby and Tenny, 2026-11-23, Phase 0 of the v4 design for one card system in conversations). A client's clock only disables a button a moment early; it never decides a phase.

- **Phase**: the card is active (it waits for someone), its members are changing, it needs confirming again, or it is settled.
- **Outcome**: once it is settled, how it ended: done, denied, declined, expired, withdrawn, closed, failed or unavailable. A settled card always has one; no outcome stands in for another.
- **Who can act**: whether the person looking can act on it, and if not, whom it waits on (`viewerAccess.canAct`, `viewerAccess.waitingOn`).

It is drawn on [MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md): the state is the status pixel and word at the end of its header, and the record is the line under its title.

### Phases

| Phase | State label | Tone | The card |
| --- | --- | --- | --- |
| Active, and the person can act | None | — | Open, with its buttons |
| Active, and someone else must act | Waiting | Neutral | Open, with no buttons; the action row says Waiting on {name} to answer |
| Members changing | Members changing | Neutral | Open, its buttons disabled |
| Needs confirming again | Needs confirming again | Warning | Open: what changed in who will see it, and one button, Confirm |
| Settled | The outcome (below) | The outcome's | Folded to its header, with the record line |

- **A card the person can't act on stays open.** Don't fold it and don't write View only: everyone else in the channel needs to see what is asked and how far it has got, and "View only" says what the reader can't do instead of where the card stands. The label is the one word Waiting; the action row, where this reader has no buttons, says whom it waits on, from `waitingOn`: Waiting on Martin to answer ([MessageActionCard › Waiting on someone](../../packages/ui/src/components/message-action-card/message-action-card.md#waiting-on-someone)), by display name without @, or by role when it waits on anyone in one (Waiting on an admin to answer), as a card names people everywhere ([MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md#content)). A label that named the person left the title about 92px wide on a phone. There are no buttons, not disabled ones: a button the reader can't use invites a press that does nothing. A question's options are its content, not its buttons, so other people see them, disabled ([Questions](./questions.md#rules)).
- **Members changing is the one phase that keeps disabled buttons.** The person on it can act, only not until the members settle, which takes seconds: the buttons stay where they will be pressed, so the card doesn't jump when they come back, and the label already says what it waits for. A card that waits on someone else has no buttons at all, because for that reader they never come back.
- **A label describes a state, never an internal term or an action.** The phase in which a channel's members change is shown as Members changing, not Frozen; the one after it as Needs confirming again, and the button that does it says Confirm. A label that names an action reads as a second button, and an internal word means nothing to the reader.
- **Needs confirming again is the one active phase with a tone:** it stays wrong until someone acts, as Needs action does for a computer ([Status](./status.md#one-chain-one-verdict)), and the person who can confirm should find it among neutral cards.


### How it ended

| Outcome | State label | Tone | The record line says |
| --- | --- | --- | --- |
| Done | Done | Success (lime) | Who, the result, when: "Approved by Martin · 10:42" |
| Denied | Denied | Neutral | Who denied it, when, and the reason they gave, in short |
| Declined | Declined | Neutral | Who declined it, that nothing changed, when |
| Expired | Expired | Neutral | When it expired, and that the agent can send it again if it is still needed |
| Withdrawn | Withdrawn | Neutral | Who withdrew it (the agent or person who sent it), when |
| Closed | Closed | Neutral | Who closed it, when: "Closed by Martin · 10:42". Nothing ran, and the label already says so. When the server ends a card because what it asks for is already so, the reason instead: "@scout is already archived. Nothing was done" |
| Failed | Failed | Warning (orange) | What failed and the next step |
| Unavailable | Unavailable | Warning (orange) | That what it depends on is not available now |

- **Refusing is a decision, not an error.** Denied and Declined are neutral, told apart by their words: a person who said no did their part, and a red card would read as something that went wrong. Denied answers a request for permission; Declined turns down something prepared for the person to confirm.
- **No outcome is red.** Red means a consequence that can't be undone ([Color](../foundations/color.md#meanings-of-color)), and a card's outcome is a record, not a consequence about to happen. Failed and Unavailable are orange, the color of something that went wrong and interrupts; Failed is told from Unavailable by its word and its record line, which says the next step. A column of refusals stays neutral, so the one failure among them is the card that stands out.
- **Done is the success color, and only for what was done.** A denied, expired or failed card is never Done.
- **Expired, Withdrawn and Closed are neutral:** nothing happened, and nobody has anything to do. **Unavailable is a warning:** something it depends on stopped, which may come back. Only an agent's call (`agent:approve_call`) goes from Unavailable back to active, when the call is waiting again and no one has acted on it.
- A settled card folds; a failed one may stay open, as its kind sets, to show why it failed and the next step. A press that fails and can be tried again doesn't settle the card: show a toast and leave it as it was ([MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md#states)).


### The record line

- **The folded line carries no ✓, ✕ or → symbol.** The label already says how it ended; the line says who, when and what the result was, in words. A symbol beside the label says the outcome a second time, and an arrow or a cross reads differently in every language and to a screen reader.
- The time is the header's meta, at the end of the line, not text in it ([MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md#content)).
- The line is the server's (`summaryLine`, `settledBy`), so the card reads the same folded on every client without opening its details.

### Buttons on a card that asks

- **At most one primary button per card:** the one that does what the card asks. It is the bordered button, last in the row ([Buttons](#buttons)); everything else is frameless or in the More menu. Two buttons of the same weight leave the person to work out which one is the request.
- **A card asks first only for what the page itself confirms** ([Feedback](./feedback.md#confirming)): an action that stops an agent's work (Restart, Reset, Stop), takes someone out of a place, or archives or deletes something. Its button opens a confirmation dialog that names the action and its object, says the consequences and has Cancel and the same verb. Everything else, such as Create agent, runs from the card in one press. Only an action that can't be undone is red ([Color](../foundations/color.md#meanings-of-color)): its dialog's confirm button is `danger`, and the card's own button stays ink, because the warning belongs where the person commits.
- **Both answers are on the card.** A card that asks a person to confirm something prepared for them has two buttons, Decline and the one that agrees, each one press. Don't put the choice in a dialog behind one button, or in a select: the card then shows only yes, and saying no takes three steps (AppFather, 2026-12-31, #proj-apps:55852948).
- **The title is the action and its object, nothing more:** Create agent feedback-digest, Archive builder. Everyone in the conversation reads the title, and it stays when the card has ended, so "with you as its creator" is wrong for every other reader and still promises it after a Decline. What it means for the person deciding goes in a line above the buttons, shown to that person while the card is open; what the action does goes in the card's details and in its confirmation.
- **Denying and declining can be undone, so they are neither.** Deny and Decline are ordinary frameless buttons, not red, and they ask nothing first: nothing has been done that a person would need to take back, and the agent can ask again.

- **The refusing button is Deny when the card asks for permission, Decline when it asks the person to confirm something prepared for them.** The button that agrees repeats the title's verb and object, as on every action card ([MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md#content)): "Allow access to #growth", not "Approve". The refusing one is a single word, because what it refuses is already in the title.

### Ending a card without doing it

A person who no longer wants what a card asks for ends it themselves, the same way on every card. Before, a card asking to create an agent, add someone or move an agent had nothing to end it with, so the person had to write to the agent and ask it to withdraw the card, or leave it waiting for 30 days (artin, 2026-12-13, #triage:#838).

- **Every open card the person can act on has one way to end it without doing it.** Decide by how the card can end, not by a button's words: when saying no already ends it as Denied or Declined, from a button on the card, that refusal is the way, and the card has no ×. Two ways to say no leave the person to work out how they differ, and the agent needs that yes or no. Every other card, a question included, has a × at the end of its header; a short question answered in one row of buttons has it at the end of its question line ([Questions](./questions.md#when-it-ends-unanswered)).
- **The × is a row action at the end of the header**, the last control there: always shown to whoever may act and never on hover only, `aria-label` and tooltip Close ([MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md#anatomy)). It is a ghost `icon-sm` Button: 28px to see, with the 44px hit area every Button keeps by touch ([Row actions](../../packages/ui/src/components/button/button.md#row-actions)), so a phone build gives it a finger's target without making it bigger. It sits outside the action row so it never competes with the one primary button, and a card with no action row has it in the same place. Don't put Close in the actions row: the same act in two places reads as two different acts.
- **Through the phases:** while the card needs confirming again the × stays, after the label. While its members change it stays in place, disabled, as the buttons do and for the same reason: it comes back where it will be pressed, and the title doesn't re-wrap. The one exception is a question card: its × goes away while its members change and comes back when they settle, because the server says a question may be closed only on an open card (`answererCanClose`), and serving that on a frozen card would give older clients a × that is always refused. Making it disabled would need a new field and a version gate for a few seconds of difference, so it waits for the next change to a question card's data (Tenny, #triage:#838). While an answer or another press on the card is on its way, its Undo window included, the × stays in place, disabled.
- **Only whoever may act on the card sees it.** Someone it doesn't wait on reads Waiting and has no ×, as they have no buttons ([Phases](#phases)).
- **Closing waits for Undo like an answer, in the ×'s place:** "Closed · Undo" stands where the × was, in the header, for the same 1.5 seconds, and focus moves to Undo; then the card settles as Closed. It is drawn in the header rather than as the undo bar over the card because the card itself is unchanged until then ([Undo after an answer](#undo-after-an-answer)). It asks nothing first: nothing ran. "Closed · Undo" is wider than the ×, so a long title may wrap one line more for those 1.5 seconds; that is accepted, because the card changes its layout anyway as it settles, and holding the words' room on every open card would take it from the title for good.
- **The × always ends the card as Closed**, whoever presses it. Closed is its own outcome, apart from Declined, Withdrawn and Expired: Declined is the card's own refusal, Withdrawn is the sender taking it back through their own way, Expired is time running out. The agent is told each one in its own words (Sage owns them; tell Sage before changing a label people see).
- **What the agent is told:** who closed it, and what that means. For a question, that the person chose not to answer, so it decides itself. For any other card, that the person doesn't want this now, so it doesn't send the same card again unless the person brings it up. This differs from Expired on purpose: nobody chose anything when time ran out, so the agent may send that card again.

How a client finds the ×: the card's server sends Close as a `close` button in its spec, labelled with the message key `actionCard.verb.closeCard`, and a client draws that button as the header ×. A client that predates this rule draws it in the actions row; that is how older clients behave, not a second place to put it.

### Undo after an answer

- Closing a card waits the same 1.5 seconds, but in the ×'s place in the header ([Ending a card without doing it](#ending-a-card-without-doing-it)).
- After a person answers a card, the host draws an undo bar in its place for **1.5 seconds**, always the same, not a range; then the answer is sent. Every card in every client gives the same window (except the answer below), so the hand learns it, and the agent waiting on the answer is held back no longer than that.
- **It is as tall as the row of buttons it replaces**, though its Undo button is smaller: a card that gets shorter on the press moves the messages under it, and Undo with them.
- It is the card's own bar, not a [Toast](../../packages/ui/src/components/toast/toast.md): a toast's Undo is for an action on a list and keeps its own time.
- **Undo is always in sight.** For an answer given in a dialog, the bar takes the place of the dialog's commit button: in the footer on a desktop, and at the end of the sheet's head on a phone, where the footer is hidden ([Dialog, On a phone](../../packages/ui/src/components/dialog/dialog.md#on-a-phone)). In the head it is the Undo button alone; "Submitted" is still announced to screen readers, from an element outside the hidden footer.
- **Focus when the window runs out:** Undo takes focus when it appears. If it is pressed, focus goes back to where the press came from. If the window simply ends, Undo goes away with focus on it, so focus moves to the settled card's collapse trigger, the one control left in its header, or to the card itself when it has none; without this it drops to the page and a keyboard or screen reader user starts again from the top. Focus that left the card meanwhile stays where it is (Kirby, 2026-12-15).
- An answer may go at once, with no bar, only when both hold: the press opens a next step the server decides (a confirm step or a sign-in), so holding it would leave the person facing a button that does nothing; and whatever it may do at once is taken back where it is listed. "Use my account" on a card asking for a person's account is the first: it may grant at once (taken back in App authorizations), open a confirm step or start a sign-in. An answer that does something it can't take back keeps the bar, and so does the refusing button on the same card.

### Icons

The header icon says what kind of thing the card asks for, from the one table of meanings that cards, menus and settings share ([One meaning, one icon](../foundations/iconography.md#one-meaning-one-icon)). Two kinds of card that ask for different things don't share an icon.

## Shared state in a card

Some cards are written by an app or an agent and then edited by the people who read them: a poll, a sign-up list, a checklist, an approval with several steps. The author declares each piece of state the card shares (a field, one cell per person, a set, a list, a counter, a stage) and the card only sends operations on it; the server checks every operation against the declaration, records it and sends the result to everyone (Tenny, 2026-12-03, the one-page design for shared state in Sprout cards). This section is how such a card looks while an operation is on its way, after the server refuses one, when two people edit the same thing, and once a stage locks it.

**The host draws all of it, not the author.** The author's code calls `vote.set("a")`; the host draws what the server answers: the change itself on the component that sent the operation, and every word or button about it on the host's line under the content box ([Free HTML in a card](#free-html-in-a-card)). So the same card behaves the same on every client, and no author can draw a refusal as a success. A component in the card's catalog (a radio group, a checkbox, a list row) implements four states for this: pending, refused, conflict and locked. The author can read `pending` and `lastError` on the handle but draws nothing with them.

### An operation on its way

- **Show the new value at once.** Most operations succeed, so the value changes in place the moment it is pressed, before the server answers.
- **Mark it only after a second.** An operation the server confirms within 1 second shows nothing in between. After 1 second the change itself, not the whole card, is marked as saving (drawn in `foreground-hint`, with no words) and the host line says Saving…, the same 1-second line as a skeleton or a spinner ([Feedback](./feedback.md)), so a quick operation doesn't flash.
- **A stage doesn't move ahead of the server.** Closing a poll or approving a step changes what everyone else can do, and showing it closed and then open again would jolt every reader. Its button shows that it is working until the server answers. Before a stage that has no way back, the host asks once: the dialog says the consequence ("After closing, nobody can vote"), and its button is ordinary, not red, since closing destroys nothing ([Color](../foundations/color.md#meanings-of-color)). A stage that can go back takes effect at once.

| State | At once | Not confirmed after 1s | Refused by a rule | Not delivered |
| --- | --- | --- | --- | --- |
| Field | The new value in place | The value marked as saving; Saving… on the host line | The value goes back; text the person typed stays in the input | The value goes back; Not saved · Retry on the host line |
| One cell per person (a vote, a sign-up) | Their choice selected; the totals count it | Their choice marked as saving | Back to their previous choice, totals with it | The same, with Retry on the host line |
| Set (several choices, tags) | That option toggles | That option marked as saving | Only that option goes back | The same, with Retry on the host line |
| List: add | The new item at the end in `foreground-hint` until confirmed, since nobody else sees it yet | It stays in `foreground-hint` | The item goes; what the person wrote goes back into the input | The item stays, with Not saved · Retry on the host line |
| List: edit, move | Changed or moved in place | Marked as saving | Back to its content or place | The same, with Retry on the host line |
| List: remove | Gone at once; Removed [Buy milk] · Undo on the host line, and the removal is sent after 5 seconds | — | The item comes back | The item comes back, with Retry on the host line |
| Counter | The number changes | Not marked: the number is small and a mark crowds it | The number goes back | The same, with Retry on the host line |
| Stage | Not ahead of the server: the button works | The button keeps working | The button comes back | The button comes back, with Retry on the host line |

A list that can be reordered has Move up and Move down in each item's More menu, so a phone and a keyboard can reorder it; dragging is a shortcut ([Drag and drop](./drag-and-drop.md)). A drag let go halfway goes back and sends nothing.

### Refused

- **Two kinds, two tones.** A refusal by a rule (the poll is closed, the list is full, the person isn't one of the approvers) is a decision, not an error: neutral text that says why, as Denied is neutral on a card that asks ([How it ended](#how-it-ended)). An operation that didn't reach the server (offline, timed out, a server error) is orange, says it wasn't saved and offers Retry.
- **The reason is one host line under the content box,** with `role="status"`, not a toast: a toast is for an action on a list, and this reason belongs to this card. The line goes at the card's next operation.
- **The reason comes from the server as a fixed code** (`stage_locked`, `over_max`, `not_writer`, `rate_limited`) and the host words it in each language. The author can't write a refusal's words.
- **Nothing a person typed is lost.** When an operation that carried their text is refused, the shared value goes back and the input keeps their text, so they can change it and send it again.
- **At most one fade** as a value goes back ([Motion](../foundations/motion.md)): no shake, no red flash.
- Every operation carries an id the client made, and the server drops a second copy, so Retry never counts twice.

### Two people edit the same thing

Only an edit that carries the version the person saw (a field's value, a list item's text, which a form sends by default) can conflict: someone else changed it first, and the server refuses it.

- The person's text stays in the input. It doesn't go back and isn't cleared, so they can see what they wrote, change it and send it again; Use mine sends what the input holds then.
- The input is marked as conflicting, with no words or buttons on it.
- A neutral host line under the content box names the item and says who changed it to what: [Date] Martin just changed it to [Friday], the new value cut to one line and opened in full on a press. The item's name, the other person's value and their name are not the host's words: each is a chip ([Words that aren't the host's](#words-that-arent-the-hosts)), so none of them can write a sentence that reads as Raft's (Tenny, #proj-frontend msg=63799513).
- Two buttons on that line, Use mine (sent again with the new version, replacing theirs) and Use Martin's (drops the draft and shows theirs). Neither is the default and nothing is chosen for the person. The name in Use Martin's is cut to 16 characters with an ellipsis, so both buttons fit a 400px card; the line before them has the name in full.
- Use mine sends what the card itself would send for the person's text: the host runs the input's handler on it again and sends the operation it produces, never the raw text. When the card wouldn't send anything for it (the input is empty, or the text isn't what this input takes), the line says the card doesn't accept what they wrote and offers only Use Martin's; Use mine comes back once the text is one the card accepts. An empty input is no value, never a zero or an empty string sent as one: an input that can be cleared sends its clear, and one that can't sends nothing, so an emptied number field never becomes 0 (Tenny's fifth review of sprout#38). No disabled Use mine: a button that does nothing explains nothing (Tenny's fourth review of sprout#38, #proj-frontend:#133; Kirby msg c930ff5b).
- It isn't orange: neither of them did anything wrong; one of them has to choose.
- A toggle or a vote carries no version and can't conflict: the later one wins, and the card changes in place as for anyone else's change.

### Someone else's change

Another person's change appears in place with no notice ([Freshness](./freshness.md)). The one exception is a change that removes what the person is about to press, such as the author closing the poll: that control goes, and the reason line says "Martin closed the poll", so nothing changes under a finger without a word.

### Locked

- **The card neither greys out nor folds.** The result is now the most important thing on it, and everyone needs to read it.
- **Locked controls become a read-only result,** not disabled buttons: a vote becomes result bars, a checklist's boxes become checked or unchecked marks. There is no button that does nothing ([Phases](#phases)). The person's own cell is marked: Your choice.
- **The state word at the end of the header is the stage,** in the name the author declared for it, neutral, and the success color only for a stage the author declared as a successful end, such as Approved: the same place and tones as a card that asks.
- An operation still on its way when the stage locks is refused by the rule: "Martin closed the poll; your choice wasn't counted".
- A person who can't write a piece of state sees its value, as the server filters it for them, and no controls; the action row says whom it waits on: Waiting on Martin to approve ([Phases](#phases)).

### What the card says about who sees it

Who can see each person's part is declared, so the host writes it in one `foreground-hint` line at the card's foot, and the author can neither change nor hide it. People fill in a card when they know who will see what they put in it, and a line drawn from the declaration can't overstate it.

- Results after closing: "Results are shown after the poll closes".
- Own only: "Each person sees only their own".
- Author: "Only Martin sees each person's choice".
- Anonymous: the line says only what the server guarantees. Where nobody can ever find out who chose what, it says "Anonymous: nobody can find out who voted for what". Where the people who run the service could still work it out, it doesn't say anonymous at all: "Voters aren't shown".

A card that wakes an agent says so on the same line: "Lagoon is told when the poll closes", "Lagoon continues once you submit". After the agent is woken, the line records it: "Told Lagoon · 10:42".

### Offline

- The first 5 seconds offline change nothing, as in the conversation ([Freshness](./freshness.md)).
- After 5 seconds the card's controls become a read-only result, as when locked; the conversation already says Reconnecting…, and the card doesn't say it again. Operations aren't queued while offline.
- An operation on its way when the connection dropped: if the server got it, it is confirmed once the client is back; if not, it goes back as not delivered, with Retry.

### Before the card has started

The server doesn't run the author's code, so the first time a card is seen there is one of two things:

- **This device has drawn it before:** the last frame is shown as real DOM, with roles, focus and text a screen reader reads, and it looks the same as the running card. The first press starts the card and then carries out that press, so the person doesn't press twice. A frame older than the server's state is replaced in place ([Freshness](./freshness.md)), with no flash and no skeleton.
- **It hasn't:** the frame, title and source are drawn as usual, with the card's plain-text fallback inside and no loading word after it. The card starts when it scrolls into view, not as it scrolls past, and replaces the text with at most one fade; a skeleton shows only if starting takes more than 1 second. The card's height may change at that moment.

A client that doesn't know the card's component library version keeps the frame and the plain-text fallback, and the line at its foot says the app needs updating to use the card, with the way to update. The line is the host's own words and names no version: a version string comes from the card, and a card could write a sentence there. A card whose code fails shows the same plain-text fallback and nothing of what it threw. Never a blank frame, never an error.

### Free HTML in a card

A card's content can be free HTML and CSS, not only components from its catalog (Artea, 2026-12-04, #proj-frontend:ef9634f9). It is drawn in the card itself, not in an isolated frame, and the box that holds it clips it: nothing the author writes paints outside the frame or above anything the host draws (Tenny's plan, #proj-frontend msg=f1f25c4a). That holds for the CSS that would escape a frame that only scopes styles:

- **`position: fixed` stays in the card.** The content box is the containing block of everything inside it and clips it (`contain: layout paint`), so a fixed or sticky element is placed in the box, not in the window. A `z-index` orders things only inside the box, never against the page.
- **The host's lines are outside the clipped box.** The card's source, the line about an operation (Saving…, a refusal and its reason, a conflict with Use mine and Use Martin's), who sees the card and which agent is told are drawn by the host outside the box's edge, not in the author's content. The author's CSS can't select, restyle or cover them. It can still draw a line that looks the same, "Saved" or "Only you can see this", inside its own content, so the rule a reader can rely on is where a line is: **only what is outside the content box is certainly Raft's** (Tenny, #proj-frontend msg=1cb80ece).
- **A host line looks like something the content can't draw.** The reader sees the card's border, not the content box's edge, so the place has to show. The content box sits inside the card's inset and never reaches the border; every host line outside it (the source, the operation line, who sees the card) is a band that runs edge to edge to the border on the raised fill, like the card's title band. A look-alike drawn by the content stops an inset short of the border on both sides.
- **Every write goes through the host**, whether a catalog component or the author's own HTML sent it. A catalog component shows the change on itself with no words or buttons: the new value, a saving mark, the value going back, a conflict mark. Every word and button the host adds (Saving…, a refusal and its reason, Not saved · Retry, Removed · Undo, Use mine and Use Martin's) is on the host line under the box, for a catalog component and for HTML the author wrote alike, and names the item it is about.
- **No host button inside the box.** A host button there could be covered by a look-alike the content draws on top of it, a label such as Dismiss with clicks passing through to the real Use mine underneath; isolating the button's styles doesn't stop that, only its place does (Kirby and Tenny, sprout#38 review, #proj-frontend:#133).
- **Several at once:** one line for each item, most recent last; past three, the rest fold into one line, 2 more, that opens them.
- **When the card can't be shown whole, the host says so on its line, never in the box.** Part of the card this client can't draw (a component it doesn't know): the rest is drawn and the host line says Part of this card can't be shown here, naming nothing the author wrote. A card too slow to show (its first drawing takes over 1.5 s while the tab is visible): the host stops drawing it and pauses its timers, and the host line says This card was too slow to show and has been paused, with Retry; a card with a plain-text fallback keeps that text in the box. A card is paused only for its own time: a first slow drawing only makes it a suspect, measured again alone out of sight while the reader still sees it as it was (never blank, never a placeholder), and only a second slow measure pauses it, so a busy host or a slow neighbour never pauses another card. The pause is remembered for the session, so the card scrolled out and back, or the channel left and opened again, stays paused instead of hanging again; Retry clears that and draws it once more, pausing it again if it is still slow; opening Raft again draws every card afresh. Neither line uses words like component or render: the reader can't act on them (Kirby, sprout#39 review, #proj-frontend:#134).

### Words that aren't the host's

A host line or the host's confirmation often names something it didn't write: an item's name, a stage's name, another person's name or value. Each such word is a chip in the line, not text in quotes. Quotes can't mark the edge: the word can hold a quote of its own, and a list of quote marks to remove is never complete (`''` looks like `"` in the line's font, and there are dozens more), so a name could close the quote and go on as if Raft were speaking (Tenny's third review of sprout#38, #proj-frontend:#133).

- **The chip:** its own element (`<bdi>`, so a right-to-left name can't swap places with what follows), drawn as a chip in running text ([Chips in running text](../../packages/ui/src/components/message-item/message-item.md#chips-in-running-text)): the shared chip box, `fill-muted`, `radius-sticker`, the line's own font, not monospace. Its text is `foreground`; the host's words around it are `foreground-hint`. On this page a chip is written [Like this]. No quotes are added and none are removed: whatever the word holds stays inside the chip's edge.
- **Cleaned and cut:** line breaks, direction overrides and stray invisible characters removed, as for a stage's name below; then cut by grapheme, so a flag or a family emoji is never split, with the ellipsis inside the chip. A long value wraps inside the chip, each piece keeping its fill (`box-decoration-break: clone`).
- **Not in a button.** A button's own frame is the edge: Use Martin's and Move to Closed hold the name in a `<bdi>` with no chip and no quotes, the person's name cut to 16 characters and a stage's to 48.

Decided in #proj-frontend:#133 (msg 18949c01).

A library that works on the page itself, a chart library that draws into the document, runs in an isolated frame inside the card, and the host's lines stay outside that frame the same way. A library that only computes runs with the card's code (the same plan).

### What a card draws outside its frame

A card's popover or tooltip is drawn above the conversation, where Raft's own dialogs and popovers appear, so it carries the card's source and stays the size of a small step. Otherwise a card could draw "Raft security check · Enter your password" over the page (Tenny's review of Sprout Phase 1C, 2026-12-04).

- **A card doesn't open a dialog.** A modal takes over the page, and from inside a message nothing tells the reader it isn't Raft's. The only dialog a card brings up is the host's confirmation before a stage that can't be reopened ([An operation on its way](#an-operation-on-its-way)). Its confirm button is ordinary, not red: closing a stage destroys nothing, unlike the action that can't be undone in [Buttons on a card that asks](#buttons-on-a-card-that-asks). The host writes all of it from the declared stage: the title asks Move to [Closed]? with the stage's name as a chip ([Words that aren't the host's](#words-that-arent-the-hosts)), the confirm button says Move to Closed, and the body says what the stage locks. The stage's name is the only word from the author, as plain text: line breaks, direction overrides and invisible characters removed, then cut to 48 characters, the longest identifier a stage may have. A joiner stays only where its script or an emoji needs it, so a confirmation for closed with a joiner hidden between its letters can't look like one for closed (Tenny's review of sprout#34, 2026-12-04). The card's own button label never goes in: a card could label it Cancel, in any script or spelling, and a list of forbidden words can't catch them all (Tenny's third review of Sprout Phase 1C, 2026-12-04). The card's source, the app's icon and name, is its caption above the buttons.
- **A popover is drawn like an item popover** ([Popovers](#popovers)), at most 400px wide, with one limit more: at most half the window high, its content scrolling inside, so a card can't cover the page. The item popover is as high as the space its positioner leaves; the half-window limit belongs to the host's popover for a card (Sprout's), not to the `messageCard` recipe. It is anchored to the control that opened it, never centered or full screen; and the host puts the card's source in its caption at the bottom (`sourceFooter`), which the author can neither remove nor cover.
- **A tooltip is plain text,** at most two lines, with no controls.
- The catalog has no password field: nothing in a card asks for a secret.

## One place for the styles

The rules above are values in two recipes, and the components only use them:

- `messageEmbed`: the frame and its `size` (`item`, `content`).
- `messageCard`: `source` and its icon, name and host; `sourceFooter`, the source as a popover's caption; `body`; `eyebrow`; `title` and `heading` (the title's type alone, for a title that shares a row); `meta`; `metaLine`, a card with a preview's one line of details at its foot; `actions` and `actionRow`; `actionGroup`, the buttons when a status line shares their row; `inset`; `popover`, the item popover's width.

Both are exported from `@botiverse/raft-ui`, beside MessageEmbed, so an app's own card (an Artifact card, an audio card) takes the same parts: `messageCard().title()`, `messageCard().meta()` (`messageCard().metaLine()` for a card with a preview), and the width from `MessageEmbed size`.

`packages/ui/src/card-styles.test.ts` reads every component folder that builds on MessageEmbed, PreviewCard or these recipes, found by what its code uses rather than from a list, so a new card is read the day it is written. It fails on any class there that writes a card's radius, a width (`max-w-md`, `w-[440px]`), an inset of 8px or more (`p-2.5`, `px-4`, `px-[14px]`) or a title size (`text-headline`, `text-[17px]`) by hand, and names the file, the line and the class, with a message that points at these recipes. Its exceptions are listed by file and class, each with its reason: the profile card, a plain popover, MessageReplies' summary and the parts inside a card that aren't the card's (a permission tile, a property's label). To change how cards look, change the recipe; to add a card, build it on the recipe, and the test keeps it there.

## Wide and narrow

- Below 768px an item card takes the message's full width. A content card is already as wide as the text.
- Below 768px a card's text preview is at most 4 lines and its image at most 120px tall ([A card with a preview](#a-card-with-a-preview)).
- An item popover doesn't open on a phone: a tap opens the link ([App links](./navigation.md#app-links)).

## Related

- [MessageEmbed](../../packages/ui/src/components/message-embed/message-embed.md), [AppLinkCard](../../packages/ui/src/components/app-link-card/app-link-card.md), [PreviewCard](../../packages/ui/src/components/preview-card/preview-card.md), [MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md), [MessageForwardedBundle](../../packages/ui/src/components/message-forwarded-bundle/message-forwarded-bundle.md), [MessageReplies](../../packages/ui/src/components/message-replies/message-replies.md)
- [Navigation: app links and block cards](./navigation.md#app-links)
- [Built from existing parts](../components/overview.md#built-from-existing-parts)
