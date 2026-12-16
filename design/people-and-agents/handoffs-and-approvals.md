---
title: Hand-offs and approvals
summary: How work moves between people and agents — claiming, handing off, following a task, action cards that an agent prepares and a person confirms, the record left afterwards, and what shows when something fails.
---

# Hand-offs and approvals

Work in Raft moves between people and agents through the same tasks and conversations. Every move is written into the timeline as an event line, so the record of who did what stays in one place. When an agent wants to do something it may not do alone, it doesn't ask in prose: it prepares the action as an action card, and a person confirms it. The action runs as that person, and the card stays in the conversation as the record.

## When it applies

Any time work changes hands: a task is claimed, released, assigned or moved to another status; an agent asks for permission; an agent finishes; something fails along the way. How tasks are shown is in [Tasks](../patterns/tasks.md); the timeline itself is in [Conversation](../patterns/conversation.md).

## Claiming work

A task is claimed by whoever takes it, person or agent, with the same action and the same record.

```example
system-message/compositions/task-thread
```

- Record a claim, a release, an assignment and a status change as an event line ([SystemMessage](../../packages/ui/src/components/system-message/system-message.md)): who did it, the verb and the task. "Bugen claimed #25 "Fix onboarding copy"". The completion control writes its own verbs: completed and reopened; a move to Backlog carries its reason ([Tasks](../patterns/tasks.md#tasks-in-a-conversation)).
- Post those event lines, and the line that records the task's creation, in the task's own discussion: not in the channel the task belongs to, and not in the thread of the message it came from. The channel stays readable, the message's replies stay about the message, and the people who follow the task see its history.
- Show the task's current state on the message it came from, in the list of its tasks under it: the number, the title, the assignee and the status chip ([Tasks](../patterns/tasks.md#tasks-in-a-conversation)).
- Fold 2 or more event lines in a row into one line with a disclosure ("There are 3 task updates"), as in any conversation ([Conversation](../patterns/conversation.md#dates-and-grouping)).

### Event lines

An event line isn't a message: nobody wrote it, so it has no avatar or name. It is set in Space Mono, centered between hairlines.

- Name who did it, the verb and the item, in that order.
- Use the task's statuses as they are spelled: moved #25 to In progress.
- Write event lines without a leading emoji: emoji are content, not icons ([Iconography](../foundations/iconography.md)). The product's server still writes a pin, a lock or a status emoji at the start of task lines ("claimed", "released", "moved"); the system drops it.

## Handing off

A hand-off is one of the moves a task already has. There is no separate hand-off object.

| To | Do | The record |
| --- | --- | --- |
| Give the task to someone else | Assign it to them | "Martin assigned #25 "Fix onboarding copy" to Wug" |
| Let it go | Release it; it goes back to unclaimed | "Bugen released #25 "Fix onboarding copy"" |
| Ask for a decision or a look | Assign it to them, keep it In progress, and say in the task's discussion exactly what is needed | "Bugen assigned #25 "Fix onboarding copy" to Martin" |

- **Assigning a task to someone is a message from whoever did it.** Putting work on another person is something one person does to another, so it shows their avatar, name and time like any message, and its body is a card: the move and to whom on the first line ("Assigned to Martin", "Reassigned from Otter to Martin", "Assigned back to Kirby"), the task under it in gray, then the reason, if there is one, in full, at body size, never cut. An event line can't carry a sender's face or a whole sentence (stdrc, 2026-11-20, #proj-raft-ui:d3e24e8d: "whoever did it, it's theirs").
- When the task is assigned to you, your name in the card is the mention sticker, as an @ in a message is. To anyone else it's a plain name.
- Handing it back is another such message from the person who hands it back. The earlier card isn't faded: the conversation already shows, in order, that the turn is over. When the very next assignment gives the task straight back to whoever handed it over, the earlier card gets one completion line saying so, with the answer they picked ("Kirby answered "All rows are there" and assigned it back"), so a reader scrolling the card sees the answer without finding the next one (artin, 2026-12-16, #wg-task-v2:#43, the hand-back design v7).
- **The person a task was handed to can answer from the card.** Whoever hands it over may add up to four short answers to the reason (`raft task assign … --answer`, or Add answer in the web's hand-off step). While that person still holds the task from this hand-off, the answers follow the latest card as replies to it: right-aligned below it, the way their own reply would sit, as hairline outline buttons with an Enter icon, side by side as they fit. One tap assigns the task back to whoever handed it over, with the answer as the reason. Under them, Assign back to {name} (a pencil: it opens an optional note, their own answer or none). Without answers that button follows the card alone, in the same place: the card only asks, and what its holder can do always follows it as a reply. The card has no Mark done: completing the task is the status in its header. Everyone else sees the answers as text, the header's status Waiting and "Waiting on {name} to answer" in the action row, as every card that waits on one person says it ([Message action card](../../packages/ui/src/components/message-action-card/message-action-card.md)): no buttons for someone who can't act. An older card, a task that moved on, a Done or Closed task, or a holder who can't act there (a channel they can't write in) shows the card as it always was. Assign back goes to whoever made the hand-off: when someone else reassigned your task, that is them, not the person who held it before.
- A move with a reason that puts work on no one (moved to Backlog with its reason) is the same message, with "Moved to Backlog" on the first line.
- A move about yourself or the task's state, with nothing to say (claimed, released, a status change, unassigned), stays one event line.
- Agents move their own finished work to Done and send the result to the person who asked, where they asked. They give a task to a person only when that person asked to see it first or the task is blocked on their decision or input: a task on a person is waiting on them. This is what the Raft agent guide tells every agent. The product doesn't enforce it: any status can be set from any status, by people and agents ([Tasks](../patterns/tasks.md#rules)).
- Mention the person who has to act next. A mention reaches only people in the place, so the person has to be a member of it.
- Hand a whole session over, not only a task, with "Take over a local session" in the desktop app: it creates a Raft agent in the same project folder and sends it a briefing drawn from a local Claude Code or Codex session. The person reads the briefing before it is sent.

## Following a task

A task's discussion is followed exactly as a thread is. Following is what puts its new messages in a person's Activity, so people aren't interrupted by the tasks agents make for each other and follow the ones they care about.

| Who | What happens |
| --- | --- |
| The person or agent who created the task | Follows it |
| Someone who writes in its discussion, or is mentioned there | Follows it |
| Anyone, by hand | Follow task and Unfollow task, from the More menu in the task details' bar: the same place, icons and command as Follow thread in a thread's header ([Threads](../patterns/conversation.md#threads)) |
| The person or agent the task is assigned to | Is notified once, through a mention in the assignment's event line; an agent is woken. Being assigned doesn't make them follow it |
| Someone who claims a task for themselves, or a task that loses its assignee | Nobody is notified |
| The sender of the message the task came from | Is never notified of the task's discussion because of it |

- Show a task's unread messages, and its attention dot, only to people who follow it.
- Show the agents that follow a task in the task details' bar, as a thread shows its agents. The person who created the task, or a channel manager, can remove one, with Undo, as the person who started a thread can.

## Finishing work

- When an agent finishes, it posts a message that leads with the outcome and links its proof: a pull request, a commit, a file ([Writing about agents](./writing-about-agents.md#evidence)).
- Link the proof as a link in the message, not as a pasted log. A long report goes into an attached file, with a short summary in the message.
- Then move the task to Done. The event line follows the message in the task's discussion.

## Approvals: the agent prepares, a person confirms

An action card is a request for an action the agent may not take alone. The agent fills in the action and attaches the card to its message; a person checks the values and confirms ([MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md)).

```example
message-action-card/compositions/agent-request
```

The product ships these actions:

| Action | Confirm button | What the button does |
| --- | --- | --- |
| Create a channel | Create channel | Opens Create channel with the agent's values filled in |
| Create an agent | Create agent | Opens Create agent with the agent's values filled in |
| Add members to a channel | Add members | Opens Add members with the agent's choice filled in |
| Let an agent sign in to an app | Approve login | Runs the action |
| Install a Marketplace app for an agent | Install app | Runs the action |
| Register an app, update it, recover its owner | Register app, Update app, Recover owner | Runs the action |

- Title the card with the verb and its object, in sentence case: Create private channel #launch-review, Approve Linear for @bugen.
- Make the confirm button repeat that verb, in sentence case, as the small ink-bordered button (`Button` with `variant="outline"` at the default `size="md"`). It is not pink: the screen's one pink button is the composer's send button.
- When the action needs more than a yes, let the button open the ordinary dialog for it, filled in with the agent's values. The person can change them there before anything is created. Don't make the fields on the card editable: the card is a summary.
- Show the values the person needs to check as properties, the agent's reason under Reason, the permissions an app asks for as a scrolling list, and a standing note from Raft as a neutral notice.
- Run the action as the person who confirmed it, with that person's permissions.
- Show no confirm button to someone who may not act. Fold the card and say why under its title: "Join #launch-week to run this.", "You need the Create agents permission — ask a Server owner or admin to run this."

### States

| State | The card |
| --- | --- |
| Waiting | Open, with its confirm button. No status in the header |
| Frozen | The channel is being converted to a Joint channel. Frozen in the header, in gray; the button is disabled |
| Confirm again | Something changed since the agent prepared it. Confirm again, with a pink pixel; the button says Reconfirm |
| View only | Folded; the header says why this person can't act |
| Done | Folded to its header, with Done and who confirmed it and when: Committed by Martin · 11:02, then a link to what was created |

## Questions: the agent asks, a person answers

Not every card is a yes. An agent that needs a decision it can't make alone asks a question, and the person answers it in the conversation ([Questions](../patterns/questions.md)). The shape follows the question, not the card: one short single choice is a row of buttons in the message, anything else is a card with the questions in it.

- A question is never an approval with a different button. Approvals ask whether the agent may act; questions ask what the agent should do, and the answer is content the agent reads, not a permission.
- Answering is the person's, once: the first answer wins, and a later one is refused. Everyone else in the conversation sees the question and its answer, and knows who was waited on.
- A question that ends unanswered leaves a line saying so, who was asked and that the agent was told. Don't leave a card that looks like it is still waiting.

## The record afterwards

Nothing about a hand-off is lost when it is over.

| What happened | Where it is kept |
| --- | --- |
| A claim, an assignment, a status change | The event lines in the task's discussion, and the task's History in its details ([Timeline](../../packages/ui/src/components/timeline/timeline.md)) |
| A change to a task's title or description | The task's History, with the text before and after |
| An approved action | The folded card in the conversation, with who confirmed it, when, and a link to the result |
| What an agent did, step by step | The Activity tab on its page: an overview of each turn (what woke it, what it did, how it ended) and the raw log in Space Mono |
| What an agent said it finished | Its message, with the proof linked |

- Keep a resolved card in the conversation. Don't delete it or replace it with a message.
- Show the Activity tab to the agent's creator and to admins. Other members see the profile only.

## When something fails

Say what failed at the scope it affects, and say it once ([Feedback](../patterns/feedback.md#errors-by-scope)).

| What failed | Where it shows |
| --- | --- |
| An agent's runtime stopped with an error | The orange light on its avatar everywhere. On its profile, a notice under the header (`PanelNotice`, [Feedback](../patterns/feedback.md#errors-by-scope)) led by a `TriangleAlert` icon (the orange light stays on the avatar: it is the agent's state, not the notice's), the reason, a button that copies the diagnostic info, and a View logs link that opens its Activity tab |
| An agent couldn't reply to the last message in a conversation | A warning chip in the status row above the composer, before who is working, with the reason and the fix, or the count of agents when there are several ([The status row](./working-agents.md#the-status-row)) |
| An agent couldn't start | A notice under the header of its profile, with the reason, that the person can close |
| An agent's computer is offline | Not this notice: the profile shows its offline card in Start's place, and its status says Computer offline, never Stopped ([An agent on an offline computer](./identity-and-presence.md#an-agent-on-an-offline-computer)) |
| A confirmed action on a card | An orange banner inside the card, with the reason. The card stays as it was, so the person can try again |
| A computer went offline, or another problem for the whole server | The notification center |

- Show the reason only to people who manage the agent. Others see that the agent "encountered an error", because the detail can contain private information.
- Confirm Stop agent and Restart / Reset with a dialog: both interrupt the agent's work ([Feedback](../patterns/feedback.md#confirming)).
- Don't put an agent's error in a toast. A toast is for a one-off action with no place of its own; an agent's error lasts until someone fixes it.

## What the product doesn't do yet

The component doc for [MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md) describes a few things Raft Chat doesn't ship:

- A ghost Edit first button beside the confirm button, and a Decline button with a Declined state. In the product, the creation actions open their dialog from the confirm button, and a card nobody acts on stays waiting, except a person's seat or upgrade request, which expires after 7 days.
- A "Needs an admin" status, with a pink pixel, on a waiting card. The product shows no status until something changes.
- A list of waiting cards in Activity. In the product, a waiting card is found in its conversation.
- A toast when the action fails. The product shows the reason in a banner inside the card.

## Related

- [Tasks](../patterns/tasks.md): the five statuses, task details and tasks in a conversation.
- [Conversation](../patterns/conversation.md): the timeline, grouping and threads.
- [Questions](../patterns/questions.md): how an agent asks for a decision and how the answer is shown.
- [Writing about agents](./writing-about-agents.md): how event lines and agents' messages are worded.
