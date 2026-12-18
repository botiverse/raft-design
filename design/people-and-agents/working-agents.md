---
title: Working agents
summary: Where it shows that an agent is working, and on what — the summary at the top of the screen, Working now, the agent's row and the line above a channel's composer — and why there is no live bar.
---

# Working agents

People who share a server with agents want to know three things: whether anyone is working, who, and on what. A glance at the top of the screen answers the first two. The third is written where the work already appears: in the agent's row, above the composer of the channel it works in, and next to its name in a direct message. Nothing moves while the work goes on, and there is no live bar ([0006](../decisions/0006-working-agents-in-place.md)).

## When it applies

Any screen that shows agents while they work. An agent is working while its runtime reports that it is thinking or working; its presence light is then the still yellow `busy` ([Identity and presence](./identity-and-presence.md#presence-lights)). It is also working while one of its Workers is working, even when the agent itself is idle: where its light is yellow because of work, every place that says it is working or counts working agents counts it, so the light and the words never disagree (Jasper, Kirby, Tenny, 2026-11-25, slock #16819). Its line in Working now says "Working through a Worker" ("Working through 3 Workers"), and a sidebar row's right side says Working. The one exception is a channel's line above the composer ([Who is working here](#who-is-working-here)).

## Where working shows

| Place | What it shows |
| --- | --- |
| The top of the screen: the right of the web top bar, the right of a phone's Home bar, or the desktop Chat sidebar header when there is no top bar | The summary: up to 3 faces and the count. It opens Working now |
| Working now | One row per working agent: its avatar and light, its name, and what it is doing |
| The agent's row in the sidebar, on Home and in Members | What it is doing replaces its runtime on the right of the row |
| The header of a direct message with the agent | Its light and what it is doing, after its name |
| The conversation | The yellow light on its avatar, on each of its messages |
| A channel | The agents working in it, and who is typing, floating just above the composer: up to 3 faces and "2 agents working here" or "Niko is typing… · 1 other working" ([Who is working here](#who-is-working-here)) |
| A direct message or a thread | Who is about to post, in the same place: up to 3 faces and "Niko is typing…" |

Where these sit in Raft Chat is in [Raft Chat](../products/raft-chat/README.md#where-working-agents-appear).

## The summary and Working now

```example
sidebar/compositions/phone-home
```

- Show at most 3 faces in the summary, at 19px (`xs`), each overlapping the one before by 5px. Follow them with the count in Space Mono. Give the rest only in the count.
- Give the summary the full sentence as its accessible name: "2 agents working". The faces are hidden from assistive technology.
- Hide the summary when no one is working. Don't write 0.
- Open Working now in a [Popover](../../packages/ui/src/components/popover/popover.md) 300px wide, aligned to the end of the summary, on a phone too. Title it Working now.
- Give each row the agent's avatar at 27px (`sm`) with its light, its name in bold, and what it is doing on up to 2 lines in `foreground-muted`. Selecting a row opens the agent's page.
- For those who may read the agent's activity (its creator, the server's owners and admins), add under it who and where the work is for, in the words of the summary line on the agent's [now card](../products/raft-chat/agent-profile.md#structure) without its count: "For 4m · @alice · #triage", "For 1m · DM from @sam". What it is doing then takes one line. The first line is already the step it is on, so a latest step would only repeat it; what the row was missing is what the work is about (a partner's request via Liaison, Jasper, 2026-12-18, #triage:#923). Leave the line out when there is nothing the viewer may read (the place is closed to them, or the agent works only through Workers): the row is then the one everyone else sees, with no placeholder and no hint that others see more. It arrives in place while the list is open, never changing the faces or the count above.
- Order the faces and the rows by when each agent started. Keep that order while the work goes on, so a face moves only when someone starts or stops.
- Keep an agent listed for 5 seconds after it goes idle. Agents pause between steps; without the grace, faces would leave and come back several times a minute.
- Take an agent out when it stops, and when no signal has come from it for 90 seconds, so an agent that crashed doesn't stay listed.

## Rows and subtitles

- In the agent's row, write what it is doing in place of its runtime, in `text-footnote` and `foreground-muted`. Let it take at most 58% of the row, so the name stays readable ([Sidebar](../../packages/ui/src/components/sidebar/sidebar.md)).
- Hide that text from assistive technology. The row's name stays the agent's name, a sentence that changes every few seconds isn't announced, and the light already carries the state.
- Keep an external agent's runtime in its row instead of what it is doing: its presence is estimated from when it was last seen, and the activity can outlive it.
- Keep a channel's header to where you are: its name and its description. Who is working there is in the line above its composer ([Who is working here](#who-is-working-here)), not in the header: the top bar's summary already says whether anyone is working, and in the header the faces and the count crowded the description out, down to two letters on a phone (stdrc, 2026-11-08, #proj-raft-ui:07cd100b).
- In a direct message's header, write the agent's state after its name in Space Mono, `text-mono-meta` and `foreground-hint`, with the full text in a tooltip.

## Who is working here

A channel says who is working in it in one line floating just above its composer, and who is typing is part of that line: typing is a special kind of working, the moment before a message (stdrc, 2026-11-08). A direct message and a thread show only who is typing, in the same place.

- Show the faces of the agents working in the channel, members only, up to 3, in the order they started, as in the summary. An agent working only through its Workers isn't counted here: the line says who works in this channel, and a Worker's channel isn't known. A face doesn't move when its agent starts or stops typing; the sentence says who is typing. An agent typing that isn't listed as working comes after them.
- Write, in `text-footnote` and `foreground-muted`:
  - no one typing: "3 agents working here";
  - some typing: the typing sentence, then " · " and the others: "Niko is typing… · 2 others working";
  - all of them typing: the typing sentence alone.
- Name up to 3 typing agents: "Niko is typing…", "Niko and Kirby are typing…", "Niko, Kirby and 3 other agents are typing…". When the sentence doesn't fit, end it with "…": the others' count goes first, and selecting the line lists everyone. This line is live status text, not a label, so the rule that a label is never cut ([Writing](../content/writing.md)) doesn't apply to it: it changes all the time, and the full list is one selection away.
- Make the line a button, named by its sentence, that opens Working now for this channel's working agents above it, aligned to its start. A typing agent's row says it is typing. It is a status chip ([The status row](#the-status-row)), not underlined text.
- Announce only who is typing, once, in a status region, when it appears. An agent starting or stopping work isn't announced: it changes too often to be read out.
- Float the line over the bottom of the conversation, on the composer's edge. The row itself has no background and no fade of its own; only its chips are tinted. It sits on the list's end fade, the panel's color fading to transparent upward over the section step, which the list's bottom edge has at all times ([Timeline rhythm](../foundations/spacing.md#timeline-rhythm)), so messages scrolled under it are softened, not hidden, and the line stays readable over them.
- Lift the jump controls above it while it shows: set `--message-list-bottom-inset` to its height, so Back to bottom stays 12px above the line instead of covering it, and drops back while nothing shows. While a prompt card covers the line, the inset is the card's height instead ([MessageList](../../packages/ui/src/components/message-list/message-list.md#jump-controls)).
- Reserve no row for it: it floats, like every hint above the composer ([Hints above the composer float](../patterns/conversation.md#hints-above-the-composer-float)). While nothing shows, the composer sits a section step under the last message ([Timeline rhythm](../foundations/spacing.md#timeline-rhythm)). While the line shows, the end of the conversation gets the line's height of extra room, so at the bottom it never covers the last message; scrolled up, messages pass under it and the one being read doesn't move. The composer itself never moves.
- Yield to a prompt card on the composer: while a card such as the one offering to add or notify someone a message mentioned shows, it sits on the composer in the line's place and covers the line. Hide the line then (not drawn, not read out; its room at the end of the list stays, so the card coming or going doesn't move the list), and show it again in its place once the card goes ([Hints above the composer float](../patterns/conversation.md#hints-above-the-composer-float)). One hint at a time: the card asks for an action, the line is ambient.
- The typing part is for agents only. It comes from an agent starting to send a message; Raft has no such signal for people, and people don't expect one in a work chat.
- Don't animate it: no dots, no shimmer, no entrance ([0006](../decisions/0006-working-agents-in-place.md)).

### The status row

Above the composer there can be two statuses at once: agents that couldn't reply to the last message, and agents working here. They share one row of status chips that never wraps (artin, 2026-12-13, #proj-mobile:#640). Raft Chat ships it behind `agent_status_chips_v0`, on for internal servers first; until it is on everywhere, the line is still the text described above.

- One row, one line, in every language and at every width: 32px, the chip and 2px above and below. Its start is the composer's outer edge, not the inset of the composer's text, so the chips line up with the frame they float over.
- Each status is a chip: a button 28px tall at `radius-chip`, the corner of every 28px control ([Shape](../foundations/shape.md)), with faces, words and, when it opens something, a `›`. On a touch screen its target reaches 44px tall beyond the visible chip.
- Couldn't reply comes first: `warning-soft` fill, `warning-muted` border, `warning-strong` words. With one agent it gives the reason, a divider and the fix (Retry, Sign in) in semibold; selecting the reason opens the same list with its one row, so a sentence cut short can still be read. With several it says "3 agents couldn't reply" in semibold and opens the list. It comes first because it is the one that needs the person.
- Working comes after: `fill-subtle` fill, `line-hairline` border, `foreground-muted` words. Alone it says the full sentence; beside the other chip it says the short summary; when even that doesn't fit, the faces and the count, as the top bar's summary does.
- When space runs out, the failure's words end with "…" first; faces and counts never shrink, so who and how many always show.
- No new words: the chips use the sentences the two lines already had.
- Float the row; it never moves the composer ([Hints above the composer float](../patterns/conversation.md#hints-above-the-composer-float)). It sits on the composer's top edge, over the end of the list. While nothing shows, the list keeps its normal bottom spacing; while a chip shows, the end of the conversation gets the row's height of extra room, as for the text line, so the newest message can be scrolled clear of the row. The list's end fade is drawn under the row only while a chip shows. Only the chips take the pointer: beside them, the message under the row can still be selected. Back to bottom rises by the row's height while the row shows and drops back when it goes, so it never meets a chip and sits on the list's edge while nothing shows. While a prompt card shows, the card covers the row, as for the text line: the row is hidden until the card goes, and keeps its room meanwhile.
- While chips show, the newest message is never stuck under the row: at the bottom it sits above the row, and when the row comes or goes there the list stays pinned to its end. Scrolled up, the room changes below what is being read, so nothing on screen moves (scheme A, artin, 2026-12-14, #proj-mobile:7ebe2479). This replaces accepting that the row covers the end of the newest message: tested on a device with agents working all the time, the last message could never be scrolled clear, and its reactions, reply preview and card buttons stayed covered and couldn't be selected.

Why chips: as two runs of text the statuses wrapped onto two lines on a phone, with the " · " left at the start of the second line and a second set of faces indented under the first. A chip is a unit that reads as one thing, so the failure is set apart by color and shape instead of by a separator, and the row keeps one height. The warning color is the amber one, not red: an agent that couldn't reply needs attention, not alarm ([Color](../foundations/color.md)).

Why it floats, with room only while it shows: a row of its own above the composer has to keep its height while no one is working, or the composer jumps each time an agent starts and stops; that reserved row is empty space most of the time, in every DM and in most channels, and reserving its height at the end of the list all the time leaves the same gap above the composer. Floating with no room at all leaves the last message covered and unreachable for as long as agents work, which is worse: its reactions, reply preview and card buttons can't be selected. Room at the end of the list only while the row shows costs no height when no one is working, never moves the composer or the message being read, and the fade keeps the row readable without drawing a bar.

Why above the composer: it is where an agent's work shows up when it posts, and where the person who will answer is looking.

## What it says

- Say what the agent is doing, as its runtime reports it, with the task number when there is one: "Editing Flow.tsx · #25".
- When the runtime reports no detail, write the state: Thinking…, Working…, Starting…, Compacting context….
- Don't write "Processing…", "Running" or "Busy". More on wording is in [Writing about agents](./writing-about-agents.md#status-text).

## Why there is no live bar

Raft Chat used to show a live strip of working agents above the phone tab bar and at the bottom of the desktop sidebar (`LiveAgentActivityBar`). It answered all three questions in one place, and it was the wrong place:

- It took the spot on the screen that thumbs reach most.
- Its content changed all the time.
- It was usually about something other than the page being read.

The strip is split up and each part goes back where it belongs: the summary at the top of the screen, the agent's row, the line above a channel's composer and Working now. `LiveAgentActivityBar` was removed from raft-ui after 0.56.

- Don't add a live bar above the tab bar, at the bottom of the sidebar or anywhere else.

## Motion

Working is a state, not an event, so its presence lights and summaries don't animate ([Motion](../foundations/motion.md)). The dedicated recent-activity card's Ottie illustration is a bounded exception; it does not change these lights or summaries.

- Keep the light still. Thinking and working are the same still yellow. The product stopped animating lights because a looping animation kept the page rendering at the screen's refresh rate, and a dozen pulsing avatars got in the way of reading ([0006](../decisions/0006-working-agents-in-place.md)).
- When an agent joins the summary, let its face slide in and fade, with `ease-slide`, over about 200ms. With reduced motion, it appears.
- Replace the count and the text. Don't roll the digits or animate the sentence.
- In a voice call, a still ring around the agent's avatar means the agent is speaking, nothing more ([The call window](../foundations/elevation.md#the-call-window)). Only the agent gets it, it doesn't pulse, and it needs no words: the captions say who is talking.

## Turning it off

- Let people hide the summary and the working line above the composer in Appearance › Live agent activity. The setting is saved on the device.
- Keep the lights and the agents' rows when it is off: they are the agent's state, not a feed.

## When the work ends

- When an agent finishes, take it out of the summary and Working now. It posts a message that says what it did, with its proof ([Hand-offs and approvals](./handoffs-and-approvals.md#finishing-work)).
- When an agent fails, its light turns orange, it leaves the summary, and its profile says why ([Hand-offs and approvals](./handoffs-and-approvals.md#when-something-fails)).

## Related

- [Identity and presence](./identity-and-presence.md): the five presence lights.
- [0006](../decisions/0006-working-agents-in-place.md): working agents are shown where they appear.
- [Avatar](../../packages/ui/src/components/avatar/avatar.md): the avatar stack.
