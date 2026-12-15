---
title: MessageActionCard
summary: A card an agent attaches to its message with an action already filled in, for a person to confirm; afterwards it records who did it and when.
status: stable
aliases: [ActionCard, action card, approval card]
layer: collaboration
category: agents
related: [message-item, description-list, button, icon-tile, activity-inbox, dialog]
---

# MessageActionCard

An action card is how an agent asks for something it may not do alone: create a channel, add people, merge, publish, spend money. The agent fills in the action and attaches the card to its message; a person confirms it. Afterwards the card stays in the conversation as the record of who did it and when. A request waiting for someone is also listed in Activity ([Hand-offs and approvals](../../../../../design/people-and-agents/handoffs-and-approvals.md#approvals-the-agent-prepares-a-person-confirms)).

```example
message-action-card/compositions/action-card-interactive
```

## When to use

| Situation                                                                                                                       | Use                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An agent wants to do something a person must authorize                                                                          | MessageActionCard                                                                                                                                                                         |
| An agent reports that it finished                                                                                               | Its message, with links to its proof ([MessageItem](../message-item/message-item.md))                                                                                                     |
| An agent claimed or handed off work                                                                                             | An event line ([SystemMessage](../system-message/system-message.md))                                                                                                                      |
| Raft tells a person about something done for them that they can still take back, such as a message their assistant sent as them | MessageActionCard on its own in the timeline, without a message around it ([Sent by an assistant](../../../../../design/people-and-agents/identity-and-presence.md#sent-by-an-assistant)) |
| The person must decide now, outside a conversation                                                                              | [Dialog](../dialog/dialog.md)                                                                                                                                                             |

## Anatomy

- `MessageActionCard`: the card, inside the body of the agent's message: an item card, at most 400px wide and the message's width on a phone ([Cards in messages](../../../../../design/patterns/cards-in-messages.md#two-widths)). Required.
- `MessageActionCardHeader`: the top row. Required.
  - `MessageActionCardHeaderIcon`: the kind of action, in a neutral tile like an `sm` [IconTile](../icon-tile/icon-tile.md).
  - `MessageActionCardHeaderTitle`: what will be done. `MessageActionCardHeaderDescription` under it says what happened, or why the person can't act. It takes only a `HelperText` (`helperText(content, { why, about })`, rendered with `data-why` and `data-about`): who acted is `audience`, "Nothing was changed" is `consequence`, "Join this channel to act" is `recovery` ([Writing › Helper text](../../../../../design/content/writing.md#helper-text)).
  - `MessageActionCardHeaderMeta`: the time the card records, in Space Mono at the hint tier. At the end of the description, inside its `HelperText`'s content, it closes that line ("Approved by Martin · 10:51"); directly in the title, alone, it is a line of its own under the title. It stays in view while the card is folded.
  - `MessageActionCardStatus`: where the card stands, as a pixel and a word: what it waits for (Waiting, Members changing) or how it ended (Done). Whom it waits on is not in the header but in the action row ([Waiting on someone](#waiting-on-someone)).
  - `MessageActionCardCollapseTrigger`: folds the card to its header and back.
  - Close: the header's last control, on an open card the person can act on that can't already end as Denied or Declined (from a button on it or in the sheet its button opens): a ghost [Button](../button/button.md) at `size="icon-sm"` with the `x` icon, composed by the product, not a part of its own. It ends the card without doing it, so it is a press on the card, not a way to hide it; while the close waits for Undo, "Closed · Undo" takes its place. An open card has it and, in the compositions, only a settled card has the collapse trigger, so the two don't share the header ([Ending a card without doing it](../../../../../design/patterns/cards-in-messages.md#ending-a-card-without-doing-it)).
- `MessageActionCardContent`: everything under the header; it folds.
  - `MessageActionCardNotice`: a standing note from Raft about consequences or permissions. At most one.
  - `MessageActionCardProperties`, `MessageActionCardProperty`, `MessageActionCardPropertyLabel`, `MessageActionCardPropertyValue`: the values the person checks, as a description list ([DescriptionList](../description-list/description-list.md)): the label beside its value, and above it only when a value doesn't fit beside its label, at any width, as in a DescriptionList ([Labels go above only when a value doesn't fit](../description-list/description-list.md#labels-go-above-only-when-a-value-doesnt-fit)).
  - `MessageActionCardHintLabel`, `MessageActionCardHint`: the agent's own note, such as its reason or what it filled in. `MessageActionCardHint` takes only a `HelperText` (`helperText(content, { why, about })`, rendered with `data-why` and `data-about`).
  - `MessageActionCardScopeList`, `MessageActionCardScopeListLabel`, `MessageActionCardScopeListViewport`, `MessageActionCardScope`, `MessageActionCardScopeName`, `MessageActionCardScopeDescription`: the permissions an app asks for. `MessageActionCardScopeDescription` takes only a `HelperText` (`helperText(content, { why, about })`, rendered with `data-why` and `data-about`): what the permission lets the app see or do is `audience`.
  - `MessageActionCardActions`: the buttons, with `MessageActionCardActionsNote` (a `HelperText` (`helperText(content, { why, about })`, rendered with `data-why` and `data-about`)) before them, on a line of its own above them: beside two buttons in a 400px card a note had about 150px and pushed the confirm button onto a line of its own. For a person who can't act, the row holds only the note, which says whom the card waits on ([Waiting on someone](#waiting-on-someone)).
  - `MessageActionCardCompletion`: the record of who did it and when.

```example
message-action-card/compositions/channel-agent-actions
```

```example
message-action-card/compositions/integration-actions
```

### Waiting on someone

A person who can't act on the card sees no buttons, so the action row is where it says who can: `MessageActionCardActions` with only a `MessageActionCardActionsNote`, "Waiting on Martin to answer" (`helperText(..., { why: "audience", about: "request" })`), and the header's status is the one neutral word Waiting (`MessageActionCardStatus variant="muted"`). The name is the person's display name in full, a `MessageReferenceText variant="secondary"` that opens the person, as names do everywhere else; a role (Waiting on an admin to answer) is plain text. Every card says "to answer", a confirmation as much as a question: to the reader, each is waiting on that person's reply, and one verb keeps each kind of card from finding its own. The note starts at the content's start edge and wraps around a long name; the row keeps no room for buttons. The person the card waits on sees the buttons and no status.

Whom it waits on is not in the status: in a 390px card the status takes the width it needs, and a long name there left the title about 92px wide. In the action row, empty for this reader, the name has the card's width and the title keeps its own (#proj-raft-ui:#338, 2026-11-30).

```example
message-action-card/compositions/waiting-on-someone
```

## States

| State                  | The card                                                                                                                                                                                            |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Waiting on you         | Open, with its buttons, and no status                                                                                                                                                               |
| Waiting on someone     | Open, with no buttons. The neutral status says Waiting; the action row says whom it waits on: Waiting on Martin to answer, so the title keeps its width ([Waiting on someone](#waiting-on-someone)) |
| Members changing       | Open; its buttons stay, disabled, until a channel's members settle                                                                                                                                  |
| Needs confirming again | Open, warning; something changed in who will see it, the note says what, and one button says Confirm                                                                                                |
| Done                   | Folded to its header, lime; the description says who did it and when                                                                                                                                |
| Denied, Declined       | Folded, neutral; the description says who decided and when, and for Declined that nothing changed                                                                                                   |
| Expired, Withdrawn     | Folded, neutral; the description says when, and who withdrew it                                                                                                                                     |
| Closed                 | Folded, neutral; the description says who closed it and when: Closed by Martin · 10:42                                                                                                              |
| Failed                 | Open or folded as its kind sets, orange; what failed and the next step                                                                                                                              |
| Unavailable            | Folded, warning; what it depends on is not available now                                                                                                                                            |

Each state's words, tone and record line are in [Cards in messages](../../../../../design/patterns/cards-in-messages.md#a-card-that-asks-for-something). There is no View only: a card the person can't act on stays open and says whom it waits on, in its action row.

- When the action fails, show a toast and leave the card as it was, so the person can try again ([Toast](../toast/toast.md)).

```example
message-action-card/compositions/resolution-states
```

## Behavior

- The card is open by default. Fold a settled card with `defaultOpen={false}`; a card waiting on someone else stays open; the collapse trigger opens it again.
- A long list of permissions scrolls inside its own area, at most 136px tall, so the card doesn't grow with it. The cap cuts through a line of text, so the cut reads as more below: through the third permission's name when the descriptions take one line, through the last line of the second when they take two. A cap that ends between two rows, or under the last pixels of a line, reads as the end of the list.

## Content

- Title the card with a verb and its object, in sentence case: Create channel #launch-week, Merge #26 into main.
- Name people and agents by display name, without @: Approve Linear for Lumen, Created by Ada → Release Bot. The @ handle is for mentions, which notify; a card that names someone notifies no one, and a display name is what the person sees everywhere else (#proj-apps:#41, 2026-11-06).
- Make the confirm button repeat the verb and the object of the title, in sentence case: Create channel. Unlike a dialog's button, it keeps the object, because it appears away from a dialog title and has to say on its own which action it approves ([Writing](../../../../../design/content/writing.md#actions-and-their-dialogs)).
- List only the properties the person needs to check.
- When the agent filled values in itself, say so in the hint: "Bugen filled these in from the thread. You can change them before it's created."
- Record the result with the person and the time: Approved by Martin · 10:51. Put the time in `MessageActionCardHeaderMeta`, not as text of the description: it is data, a note like a message's time ([Color tiers](../../../../../design/foundations/typography.md#color-tiers)), and the description is for the words.

## Accessibility

`MessageActionCard` wraps Base UI's Collapsible: the collapse trigger and the folding content follow it.

- Give `MessageActionCardCollapseTrigger` an `aria-label` ("Show or hide details"); it shows only an icon.
- Give `MessageActionCardScopeListViewport` an `aria-label` that names the list ("Permissions"). It is a Tab stop only while it overflows, so keyboard users can scroll it.
- The header icon is hidden from assistive technology; the title carries the meaning.
- Give the header Close `aria-label` "Close"; it shows only an icon. While the close waits, focus moves to Undo, and goes back to the × when Undo is pressed; when the window ends, focus moves to the settled card's collapse trigger, or to the card when it has none ([Undo after an answer](../../../../../design/patterns/cards-in-messages.md#undo-after-an-answer)). "Closed" is said aloud once.

## Rules

- Make the confirm button the small ink-bordered button (`Button` at the default `size="md"`), not pink: the screen's one pink button is the composer's send button.
- Put a ghost Edit first button beside it, which opens the ordinary dialog for the action with the agent's values filled in. Don't edit fields on the card: the card is a summary.
- Run the action as the person who confirmed it.
- Keep the card in the conversation after it is resolved, as the record of the action.
- Show no buttons to someone without the permission to act. Say whom the card waits on instead, in the action row, and keep the header's status to Waiting.
- Keep a notice neutral, never in a warning color.
- Don't put a Close button in the action row: the header × is how a card ends without doing it ([Ending a card without doing it](../../../../../design/patterns/cards-in-messages.md#ending-a-card-without-doing-it)).
