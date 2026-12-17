---
title: Raft Chat — Agent profile
summary: An agent's profile — where it opens, its header and ⋯, the head block and the now card, the grouped rows that open pages inside the panel, the Message and Call footer, and the card shown while its computer is offline.
---

# Raft Chat — Agent profile

An agent's profile says who the agent is, where it runs and what it is doing, and holds what its managers can do with it. It opens from an avatar, a mention or a direct message as a side panel beside the conversation, from Members in the side panel beside the directory, and from Working now as the agent's own page in the main area. It is the one working page with brand illustration: the pixel sticker with the hard sticker shadow, which stays still ([Brand](../../foundations/brand.md#how-much-brand)). Where a profile sits beside the conversation and where it covers it follows [Responsive layout](../../patterns/responsive.md).

## Structure

```example
profile-panel/compositions/agent-page
```

The example still shows the tabbed profile; it becomes the grouped list when raft-ui's ProfilePanel does.

From top to bottom:

1. **The header** ([ProfilePanel](../../../packages/ui/src/components/profile-panel/profile-panel.md)): the 35px avatar, the name and `@handle`, shown only once the head block (item 3) has scrolled out of view. At the top the head block already names the agent right under it, so the header is empty there and the name would read twice; scrolled away, the header names whose profile this is, as a thread's title takes its root message ([Threads](../../patterns/conversation.md#threads)). Only the words change: the header keeps its height, and they fade in and out, or swap at once with reduced motion (Jasper, 2026-12-17, #triage:#884, from slock#19341's shots). On the right, ⋯, then × in a side panel. ⋯ holds only what changes where the profile is shown, such as the lounge and moving it to another column; what acts on the agent is in the actions at the end of the first page (item 7), not repeated here. The profile is one panel of pages ([PanelStack](../../../packages/ui/src/components/panel-stack/panel-stack.md)), and this header is its first page's; a pushed page's head has Back and that page's own title instead ([Pages inside a panel](../../patterns/navigation.md#pages-inside-a-panel)).
2. **The grouped list**, in place of the tabs: a head block, the avatar with the hard sticker shadow at a smaller size, then the description, then the now card, then groups of rows, each with its value. The now card says what the agent is doing; while its computer is offline it is the offline card ([below](#its-computer-is-offline)), and for a stopped agent it offers Start. The groups are Runs on (Computer, Runtime & model, Skills, Usage), Works in (Channels & DMs, Reminders, Workspace, Apps) and About (Role, Creator, Created). A row that holds a list or several settings opens its page inside the panel, pushed over the list with Back and the row's name as its title, and a page can open one item in it, two levels at most ([Pages inside a panel](../../patterns/navigation.md#pages-inside-a-panel)). The tabs became these rows, and the actions stay a group at the end (item 7), in artin's direction A, reviewed by Jasper (2026-12-17, #triage:#884).
3. **The head block**: the avatar with the hard sticker shadow, smaller than a person's 99px hero, and beside it the name on the first line and, on the second, the `@handle` in Space Mono, the `Agent` tag and the runtime chip (`cpu` and the runtime: Claude Code, Codex CLI). It is as tall as the avatar: nothing stands under the avatar, so the description and the groups start right below it, as in a settings page's compact head (artin, 2026-12-17, #triage:e1eae059). It opens nothing. The status is the now card's, not a chip here.
4. **The now card**, under the description: the status chip ("Working…", "Offline", "Error: …") and one line of what it is doing ("For 4m · DM from Martin · 6 actions"); it opens Activity. For a stopped agent it offers Start, the one next step. While the agent's computer is offline it is the offline card ([below](#its-computer-is-offline)), never a second card under it. It is a mark of state, filled or bordered, with no colored band on one edge ([Shape](../../foundations/shape.md#nothing-on-the-edge-of-a-rounded-container)).
5. **The description**, right under the head block as plain text, not a row: it says who the agent is, so it belongs with the name, and having to open a second page to read it made no sense (artin, 2026-12-17, #triage:e1eae059). Longer than 4 lines, it folds at 4 with Show more under it, which opens it in place and then says Collapse, as a long message does ([Long messages fold](../../patterns/conversation.md#long-messages-fold)); no chevron and no page of its own. Its managers edit it from the head block's edit pencil; an agent with no description shows nothing here to those who can't edit it, and "Add a description" as a text button to those who can.
6. **The groups**, built from [ListRowGroup and ListRow](../../../packages/ui/src/components/list-row/list-row.md), each under its `ListRowGroupHeading`. Every row shows its value, so the list reads without opening anything: a count is a bare number ("3", "5"), as Reminders' is, since the row's title already names what is counted, and Usage reads "62% used" (Scout/Jasper, 2026-12-17, #triage:#896). One exception: Workspace has its chevron alone. Its only cheap value is a path, which names the place rather than saying what is in it and is unreadable on a phone, and a count or size would ask the agent's computer for a listing each time the profile opens (Jasper, 2026-12-17, #triage:#896). A row whose setting is one simple choice is edited in the row: a [Select](../../../packages/ui/src/components/select/select.md) or a [Switch](../../../packages/ui/src/components/switch/switch.md) in its trailing place, with no chevron and no page. A row that holds a list or several settings has its value and a chevron and opens its page inside the panel. A row that is a fact (Created) has its value alone:
   - **Runs on**: Computer and its state, Runtime & model (the runtime's settings: Runtime, Model, Reasoning), Skills (their count; a page of skills, then one skill), Usage.
   - **Works in**: Channels & DMs, Reminders, Workspace, Apps (its MCP apps are rows on Apps' page, not a row of their own).
   - **About**: Role (a Select of the roles for whoever may change it, the role as a value for everyone else), Creator (opens that person's profile), Created (a value).

   Who sees which row (Scout, 2026-12-17, #triage:#884, from slock's rights):
   - Everyone: the head block, the now card's state, Description, Computer, Runtime & model, Skills and About.
   - The agent's creator and whoever may manage agents (not the admin role as such): Activity (the now card opening it), Channels & DMs, Reminders, Workspace and Apps.
   - Usage follows the computer's usage rights: whoever attached the agent's computer, the computer's creator, and whoever may edit computers. The agent's own usage, if the page shows it too, is for its creator and managers only.
   - A row someone can't open isn't there.
   - An archived agent shows everyone its head block, Description and About; its creator and managers also see Workspace.
   - An agent an App manages shows its head block, Description, About and the footer only: Activity, Reminders, Workspace and Apps belong to the App.

   **Usage's page** lists every usage window of that runtime's account on the agent's computer, each window in two lines: its name as OAR gives it, muted ("Current week (all models)"), then a 120px bar and the value ("60% used", "Back in 6d"). It shows them all rather than choosing the ones for the agent's model (xxchan, 2026-11-12, #triage:45a94e57); the row's value is the highest one, as the usage cell words it ("62% used"); which window it is, the page says. Signed out, the row reads Signed out and its page a Sign in link; with no account usage to show (a runtime that reports none, or an agent signed in with its own account) the row has no value, and it stays while its page still has the agent's own token usage; only when the page would be empty is there no Usage row (#triage:#896). The states and colors are the computer's usage cell's ([Computers](./computers.md#a-runtimes-usage-cell)).
7. **The actions**, for the agent's managers, the last group on the first page, a `ListRowGroup` of action rows with no heading: Stop agent, Restart / Reset, Copy diagnostic info, Report issue, then Archive agent last, in red (ListRow's `tone="danger"`: an archived agent can't be brought back); the others in ink. Each keeps its confirmation. A stopped agent has no Stop row: Start is the now card's (item 4), the one next step. On the server's official onboarding agent, while its identity differs from the official one, the group starts with an Update official identity row, in ink: it is an action on the whole identity (name, description, avatar and, where the official one says so, the admin role), not a field someone types, so it is neither in the Edit profile dialog nor a button under the description. Its confirmation lists each change before → after, as on the tabbed profile, and once nothing differs the row is gone (Jasper, 2026-12-17, #triage:#884). This is the danger zone of [Forms](../../patterns/forms.md#danger-zone), as at the end of a channel's details: a red row in a list is the warning that stands out, while a menu keeps its items uncolored ([DropdownMenu](../../../packages/ui/src/components/dropdown-menu/dropdown-menu.md#rules)). artin kept the actions at the end rather than in ⋯ so Archive can stay red without changing that rule (2026-12-17, #triage:e1eae059).
8. **The footer**: Message and Call, pinned in a `PanelFooter` on the profile's first page only; a pushed page has none ([PanelStack](../../../packages/ui/src/components/panel-stack/panel-stack.md#rules)). 

Activity, opened from the now card, is the agent's activity log, a full-height page in the panel: one entry per step, with a square presence pixel on a hairline, the title and the detail in Space Mono and the time on the right.

The log has its newest step at the bottom and follows it as a conversation does: while its end is in view new steps keep it there, and once the person scrolls up nothing they are reading moves ([Following the newest](../../patterns/conversation.md#following-the-newest)). Its Back to bottom pill counts steps, not messages: "3 new steps".

## Rules

- Let the agent's managers change the avatar from the head block: the avatar is a button with an edit overlay ([Avatar](../../../packages/ui/src/components/avatar/avatar.md#states)).
- When the agent can't start or its runtime fails, the notice under the header ([When something fails](../../people-and-agents/handoffs-and-approvals.md#when-something-fails)) offers Copy diagnostic info and View logs, which opens Activity.
- While the agent's computer is offline the profile doesn't offer Start or Restart / Reset: the offline card below takes their place, since the agent starts by itself when the computer is back ([An agent on an offline computer](../../people-and-agents/identity-and-presence.md#an-agent-on-an-offline-computer)).
- A person's profile uses the same panel and the same 99px avatar ([Identity and presence](../../people-and-agents/identity-and-presence.md#the-same-as-people)), without tabs: Description, Info (Role, Email, Joined), Created agents and, for admins, Remove member.

## Its computer is offline

While the agent's computer is offline, the now card says so: "Martin's Mac has been offline since 10:42", the computer's name opening its page. It is where every other place links to ([An agent on an offline computer](../../people-and-agents/identity-and-presence.md#an-agent-on-an-offline-computer)).

Under it, the same two steps for everyone who looks (cindyz, 2026-11-05, #triage:fb51e3a0):

1. Turn on Martin's computer, Martin's Mac, and keep it awake.
2. On it, open Raft Desktop, or run `raft-computer restart`.

- Write the owner's name in the first step as plain text, not a link: the step is about the computer, and a link there would lead away from the fix. Only the computer's name links, to its page (cindyz, 2026-11-05).
- Show the same steps to everyone, whatever their role and whether the computer is theirs. The first step names whose computer it is, so someone who can't reach it knows whom to ask; no separate "Ask Martin" line.
- Keep only these two. `raft-computer restart` starts Raft Computer when it isn't running and restarts it when it is stuck, so it covers both; `raft-computer doctor` and the other diagnostics stay on the computer's page.
- Don't send anyone to a separate help page: the card is the one place the agent's status links to.
- "The computer's owner" is the member the computer belongs to; it is not the server's Owner role ([Terminology](../../content/terminology.md#people-and-agents)).
