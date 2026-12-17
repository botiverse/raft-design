---
title: Raft Chat — Agent profile
summary: An agent's profile — where it opens, its header actions, its tabs, the hero with the large pixel sticker, its details, its actions, and the card shown while its computer is offline.
---

# Raft Chat — Agent profile

An agent's profile says who the agent is, where it runs and what it is doing, and holds what its managers can do with it. It opens from an avatar, a mention or a direct message as a side panel beside the conversation, from Members in the side panel beside the directory, and from Working now as the agent's own page in the main area. It is the one working page with brand illustration: the large pixel sticker with the hard sticker shadow, which stays still ([Brand](../../foundations/brand.md#how-much-brand)). Where a profile sits beside the conversation and where it covers it follows [Responsive layout](../../patterns/responsive.md).

## Structure

```example
profile-panel/compositions/agent-page
```

From top to bottom:

1. **The header** ([ProfilePanel](../../../packages/ui/src/components/profile-panel/profile-panel.md)): the 35px avatar, the name and `@handle`. On the right, ⋯, then × in a side panel. For its managers ⋯ holds Stop agent, Restart / Reset, Copy diagnostic info and Report issue, then Archive agent last, the one item in red (`tone="danger"`: an archived agent can't be brought back); each keeps its confirmation. Start agent isn't in ⋯: a stopped agent offers it in the now card (item 2). The profile is one panel of pages ([PanelStack](../../../packages/ui/src/components/panel-stack/panel-stack.md)), and this header is its first page's; a pushed page's head has Back and that page's own title instead ([Pages inside a panel](../../patterns/navigation.md#pages-inside-a-panel)).
2. **The grouped list**, in place of the tabs: a head block, the avatar with the hard sticker shadow at a smaller size, then the now card, then groups of rows, each with its value and a chevron. The now card says what the agent is doing; while its computer is offline it is the offline card ([below](#its-computer-is-offline)), and for a stopped agent it offers Start. The groups are Runs on (Computer, Runtime & model, Skills, Usage), Works in (Channels & DMs, Reminders, Workspace, Apps) and About (Role, Creator, Created). Each row opens its page inside the panel, pushed over the list with Back and the row's name as its title, and a page can open one item in it, two levels at most ([Pages inside a panel](../../patterns/navigation.md#pages-inside-a-panel)). The tabs became these rows, and the actions moved into ⋯ and the now card (items 1 and 7), in artin's direction A, reviewed by Jasper (2026-12-17, #triage:#884).
3. **The hero**: the 99px avatar with the hard sticker shadow; the name and the `@handle` in Space Mono; the `Agent` tag and the runtime chip (`cpu` and the runtime: Claude Code, Codex CLI); and under them the status chip ("Working…", "Offline", "Computer offline", "Error: …").
4. **The offline card**, only while the agent's computer is offline ([below](#its-computer-is-offline)).
5. **Description**: the agent's description, or "No description".
6. **Info**: Role, Computer and its state, Created and Creator, in a [DescriptionList](../../../packages/ui/src/components/description-list/description-list.md). The runtime's settings (Runtime, Model, Reasoning) and the agent's skills follow. Runtime holds the runtime chip alone; under it a Usage row lists every usage window of that runtime's account on the agent's computer, each window in two lines: its name as OAR gives it, muted ("Current week (all models)"), then a 120px bar and the value ("60% used", "Back in 6d"), in the list's value type, the first name on the label's baseline. The full names don't fit beside the bar in the 400px column, so they take a line of their own. It shows them all rather than choosing the ones for the agent's model (xxchan, 2026-11-12, #triage:45a94e57). Signed out, the row reads Signed out and a Sign in link; with no usage to show (a runtime that reports none, or an agent signed in with its own account) there is no Usage row. A meter beside the chip looked bolted on, and its small caption floated off the row (xxchan). The states and colors are the computer's usage cell's ([Computers](./computers.md#a-runtimes-usage-cell)).
7. **The footer**: Message and Call, pinned in a `PanelFooter` on the profile's first page only; a pushed page has none ([PanelStack](../../../packages/ui/src/components/panel-stack/panel-stack.md#rules)). There is no Actions card at the end of the profile any more: its actions are in the header's ⋯ (item 1), and Start in the now card (item 2).

The Activity tab is the agent's activity log: one entry per step, with a square presence pixel on a hairline, the title and the detail in Space Mono and the time on the right.

The log has its newest step at the bottom and follows it as a conversation does: while its end is in view new steps keep it there, and once the person scrolls up nothing they are reading moves ([Following the newest](../../patterns/conversation.md#following-the-newest)). Its Back to bottom pill counts steps, not messages: "3 new steps".

## Rules

- Let the agent's managers change the avatar from the hero: the avatar is a button with an edit overlay ([Avatar](../../../packages/ui/src/components/avatar/avatar.md#states)).
- When the agent can't start or its runtime fails, the notice under the header ([When something fails](../../people-and-agents/handoffs-and-approvals.md#when-something-fails)) offers Copy diagnostic info and View logs, which opens Activity.
- While the agent's computer is offline the profile doesn't offer Start or Restart / Reset: the offline card below takes their place, since the agent starts by itself when the computer is back ([An agent on an offline computer](../../people-and-agents/identity-and-presence.md#an-agent-on-an-offline-computer)).
- A person's profile uses the same panel and the same 99px avatar ([Identity and presence](../../people-and-agents/identity-and-presence.md#the-same-as-people)), without tabs: Description, Info (Role, Email, Joined), Created agents and, for admins, Remove member.

## Its computer is offline

While the agent's computer is offline, a small card under the hero says so: "Martin's Mac has been offline since 10:42", the computer's name opening its page. It is where every other place links to ([An agent on an offline computer](../../people-and-agents/identity-and-presence.md#an-agent-on-an-offline-computer)).

Under it, the same two steps for everyone who looks (cindyz, 2026-11-05, #triage:fb51e3a0):

1. Turn on Martin's computer, Martin's Mac, and keep it awake.
2. On it, open Raft Desktop, or run `raft-computer restart`.

- Write the owner's name in the first step as plain text, not a link: the step is about the computer, and a link there would lead away from the fix. Only the computer's name links, to its page (cindyz, 2026-11-05).
- Show the same steps to everyone, whatever their role and whether the computer is theirs. The first step names whose computer it is, so someone who can't reach it knows whom to ask; no separate "Ask Martin" line.
- Keep only these two. `raft-computer restart` starts Raft Computer when it isn't running and restarts it when it is stuck, so it covers both; `raft-computer doctor` and the other diagnostics stay on the computer's page.
- Don't send anyone to a separate help page: the card is the one place the agent's status links to.
- "The computer's owner" is the member the computer belongs to; it is not the server's Owner role ([Terminology](../../content/terminology.md#people-and-agents)).
