---
title: Icons
summary: The icons Raft draws itself, imported from @botiverse/ricons — five for kinds of conversation, one for an Artifact (Lucide's file-code, its page drawn wider), one for something private (a solid lock with a keyhole) and ten for following, joining, adding, reopening and opening in a new window; every other icon comes from Lucide.
status: stable
aliases:
  [
    MessageIcon,
    ChatIcon,
    DirectMessageIcon,
    ThreadIcon,
    CommentIcon,
    FeedbackIcon,
    Conversation icons,
    ArtifactIcon,
    PrivateIcon,
    FollowThreadIcon,
    UnfollowThreadIcon,
    JoinChannelIcon,
    JoinPrivateChannelIcon,
    JoinJointChannelIcon,
    FollowArtifactIcon,
    UnfollowArtifactIcon,
    AddCommentIcon,
    ReopenTaskIcon,
    OpenInNewWindowIcon,
    Action icons,
  ]
layer: core
category: identity
related: [sidebar, message-quoted-preview, tasks, icon-tile]
---

# Icons

Raft draws a few icons of its own, for meanings no Lucide icon carries. Five stand for kinds of conversation: `MessageIcon`, `DirectMessageIcon`, `ThreadIcon`, `CommentIcon` and `FeedbackIcon`. `ChatIcon` is `MessageIcon` under a second name: a message and a chat share one icon. `ArtifactIcon` stands for an Artifact; it is Lucide's `file-code` with its page drawn wider, under a name that says what it means. `PrivateIcon` stands for something private: a solid lock with a keyhole, the one filled icon in Raft. Ten label actions: following a thread or an Artifact, joining a channel, adding a comment, reopening a task and opening something in a new window ([Action icons](#action-icons)). Every other icon in Raft comes from Lucide. The rules for all icons (the set, the stroke, the color and the size by context) are in [Iconography](../../../design/foundations/iconography.md).

They are their own package, `@botiverse/ricons`, kept in this repository beside raft-ui, and they are imported only from it: raft-ui doesn't export them. It depends only on React, so an app or a page that draws no raft-ui component can use the icons without raft-ui.

```tsx
import { ThreadIcon } from "@botiverse/ricons";
```

Without raft-ui, also load ricons' stylesheet once, for `UnfollowArtifactIcon`'s mark at 16px ([Action icons](#action-icons)); raft-ui's `styles.css` already imports it:

```css
@import "@botiverse/ricons/styles.css";
```

```example
icons/icons
```

```example
icons/action-icons
```

## When to use

| Situation                                                                                           | Use                                                                                                               |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| A message or a chat, as an icon                                                                     | `MessageIcon` (`ChatIcon` is the same icon)                                                                       |
| A direct message or a thread, as an icon                                                            | `DirectMessageIcon`, `ThreadIcon`                                                                                 |
| A comment: the comments toggle, a comment count, no comments yet                                    | `CommentIcon`                                                                                                     |
| Feedback to the Raft team: the Feedback menu item, a reply to it                                    | `FeedbackIcon`                                                                                                    |
| An Artifact: Save as Artifact, the Artifacts page, an Artifact card in a side panel                 | `ArtifactIcon`                                                                                                    |
| Something private: a private channel, the private chat with an agent                                | `PrivateIcon`, never Lucide's `lock` ([Private](#private))                                                        |
| Following a thread or an Artifact, joining or leaving a channel, adding a comment, reopening a task | The action icon for it ([Action icons](#action-icons))                                                            |
| Opening something in a Raft window of its own, on the desktop                                       | `OpenInNewWindowIcon` ([Action icons](#action-icons))                                                             |
| A control that leaves Raft for another site: its mark at the end                                    | Lucide's `arrow-up-right` ([Links that leave Raft](../../../design/patterns/navigation.md#links-that-leave-raft)) |
| Open in browser in a menu: its leading icon                                                         | Lucide's `compass`, with `arrow-up-right` where the shortcut goes                                                 |
| Creating a task from a message                                                                      | Lucide's `plus`: creating is a plus ([Action icons](#action-icons))                                               |
| A task's status                                                                                     | `TaskStatusIcon` ([Tasks](../../ui/src/components/tasks/tasks.md))                                                |
| Any other icon                                                                                      | The Lucide icon of that name ([Iconography](../../../design/foundations/iconography.md#principles))               |
| An agent                                                                                            | Its pixel avatar ([Avatar](../../ui/src/components/avatar/avatar.md)), never an icon                              |
| A channel or another place beside its name                                                          | A channel tile ([IconTile](../../ui/src/components/icon-tile/icon-tile.md))                                       |

## Anatomy

- `MessageIcon`: a speech bubble.
- `ChatIcon`: the same icon as `MessageIcon`, exported under a second name.
- `DirectMessageIcon`: a speech bubble with a person.
- `CommentIcon`: a speech bubble with quote marks. A comment is said about a passage, so it carries the passage's quote marks.
- `FeedbackIcon`: a speech bubble with an exclamation mark, the mark most apps give feedback: a thought or a problem, told to the Raft team.
- `ThreadIcon`: two overlapping speech bubbles, both outlined. Every icon in Raft is a line drawing at one weight; a filled bubble read heavier than every Lucide icon beside it in a menu or a toolbar (stdrc, 2026-10-23). The back bubble stops a stroke's width short of the front one on both sides, so the overlap reads as a gap, not a join, and both stay inside the 18px box with their stroke.

The bubble is the same in `MessageIcon`, `DirectMessageIcon`, `CommentIcon` and `FeedbackIcon`; only the mark inside it changes. A message and a chat share the plain bubble, with no mark: Raft draws no difference between them, so `ChatIcon` is `MessageIcon` (stdrc and Artea, 2026-10-30). A direct message, a comment, feedback and a thread each keep their own icon, so those kinds never share one.

Each one is an 18px `svg` drawn in `currentColor`, so it takes the color of the text around it. Size it with a class, by the context it is in ([Iconography](../../../design/foundations/iconography.md#sizes)).

Their lines are 1.5 on the 18px grid, the weight of Lucide's 2 on its 24px grid, so at any size they match the Lucide icons beside them: 1.33px at 16px, as Lucide's are. At 1 they drew 0.89px at 16px, thinner than every icon around them in a menu or a toolbar.

`ArtifactIcon` is Lucide's `file-code` with its page drawn 2 wider: a page with a folded corner and a `< >`, from x 3 to 21 of the 24 grid instead of 4 to 20, at the same height. Lucide's portrait page is 16 wide where the icons beside it in the rail and in menus (a monitor, people, a speech bubble) are 20, so at the same size it read one size smaller; 18 wide, it reads as theirs (stdrc, 2026-11-12). The `< >` is unchanged, and `FollowArtifactIcon` and `UnfollowArtifactIcon` are drawn on the same wider page. An HTML Artifact's chip in a message shows `ArtifactIcon` too, so the Artifacts page, the menus and the chip all show one page for an Artifact (xxchan, 2026-11-07). ricons exports it under its own name so a caller names the meaning, an Artifact, and not the drawing; it is a 24px `svg`, lines of 2, like the action icons drawn on it.

## Private

`PrivateIcon` is a solid lock with a classic keyhole cut through it, a round hole over a slot that shows the surface behind; its shackle is 2 wide, as in Lucide's `lock`. It marks what only some people can read: a private channel, and the private chat with an agent beside its Lounge. Every lock that means private is this one, in the sidebar, a channel's header, pickers, filters, an unread count and an avatar's corner, so private is drawn one way.

Lucide's plain `lock` is a rounded box under an arch. In the sidebar its 12px glyph in an agent's unread count read as the Lounge's sofa beside it, which is the same shape at that size: two counts that should say "your private chat" and "the Lounge" looked alike. The solid body tells them apart at any size, and the keyhole says lock rather than box.

It is the one filled icon in Raft, an exception to [Outline only](../../../design/foundations/iconography.md#principles), on purpose: among icons that are all outlines, the one solid icon reads as closed, which is what private means (huxijin, 2026-12-03, #proj-raft-ui:1fc7df8f). It meets the three conditions the exception asks: it marks a kind, not a state (a channel doesn't switch between private and public in place, so the fill can't read as on or off); it is the only one; and it is drawn the same everywhere private is shown. The cost is accepted: in a channel list a private channel's row reads heavier than the `#` rows around it. An outline lock with a keyhole was compared in every place and kept the list even, and was not chosen.

Lucide's `lock` stays for what is locked, not private: a paywalled history, a setting the person can't change, a shortcut that can't be rebound. The solid lock says who can read; the outline lock says you can't open or change this.

The small lock in the corner of a channel icon (a private external, Slack or Feishu channel, 8 units on the 24 grid) stays an outline lock with no keyhole: at that size a solid body would swallow the glyph beside it and the hole would fill in. It is still the private mark, drawn at its smallest.

## Action icons

Each one labels one action, in a menu item or on a button, beside the action's name:

| Icon                     | Labels                                                                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FollowThreadIcon`       | Follow thread: in the message menu, a thread's More menu and an inbox row's menu                                                                                 |
| `UnfollowThreadIcon`     | Unfollow thread, in the same places                                                                                                                              |
| `JoinChannelIcon`        | Joining a channel: the Join button in a channel the person isn't in ("Join #design", "Join channel to reply"). A channel readable on the public page uses it too |
| `JoinPrivateChannelIcon` | Joining a private channel. A private channel can only be joined by invitation, so it goes on the action that accepts one                                         |
| `JoinJointChannelIcon`   | Joining a joint channel: an admin accepting the invitation that brings the server in                                                                             |
| `FollowArtifactIcon`     | Follow, in an Artifact's own menu (its viewer's ⋯ and its row's on the Artifacts page)                                                                           |
| `UnfollowArtifactIcon`   | Unfollow Artifact, in the same places                                                                                                                            |
| `AddCommentIcon`         | Add comment: writing a comment on a passage of an Artifact or a file                                                                                             |
| `ReopenTaskIcon`         | Reopen task: taking a done task back to not done                                                                                                                 |
| `OpenInNewWindowIcon`    | Open in new window: opening a thing (a channel, a thread, an Artifact) in a Raft window of its own, in the desktop app                                           |

Pick the join icon by the kind of channel the action is on, the same kind its own icon shows (`hash`, `PrivateIcon`, `git-branch`; [Raft Chat channel](../../../design/products/raft-chat/channel.md)).

They are drawn on Lucide's grid: a 24px `svg`, lines of 2, round ends and joins, in `currentColor`. A pair shares one drawing and swaps only its mark, a plus to follow and a minus to unfollow, so the two read as one command and its opposite; the join icons have the plus alone:

- The thread pair is `ThreadIcon` at 24px, the mark inside the front bubble, as Lucide's `message-circle-plus` puts it.
- The Artifact pair is `ArtifactIcon` with the mark in the bottom-right corner (16 to 22), as the join icons put it: the page is full of its `< >`, so the mark has no room inside. The page's right edge and bottom edge stop 1.6 short of the mark, and the `< >` sits 1.5 higher than in `ArtifactIcon`, so its point clears the mark by as much. At 16px and under, the minus of `UnfollowArtifactIcon` is drawn heavier, a line of 3 rather than 2, on whole pixels: the plain minus, a short line beside the page's cut edges, reads as one more piece of its outline and is easy to miss in a menu (Artea, 2026-10-28, for an earlier drawing with the minus inside the page). From 18px up it is the plain minus, the same weight as the plus of `FollowArtifactIcon` ([A mark at small sizes](../../../design/foundations/iconography.md#a-mark-at-small-sizes)). The rule that swaps the minus is in `@botiverse/ricons/styles.css`. raft-ui's `styles.css` imports it, so an app that loads raft-ui's stylesheet needs nothing more; an app that uses ricons without raft-ui imports it itself. Without it, the icon keeps the plain minus at every size. It is a stylesheet and not a `<style>` in the icon, so it loads under a Content-Security-Policy of `style-src 'self'`.

```example
icons/unfollow-artifact-sizes
```

- The join icons are Lucide's `hash`, `PrivateIcon` and Lucide's `git-branch`, full size and in place, the plus in the bottom-right corner (16 to 22). Where the glyph reaches that corner its strokes stop short of the mark, as Lucide's `calendar-plus` cuts its corner: the solid lock's body steps around the plus, 2 clear of its stroke edge (a filled body has no stroke of its own to leave the gap): in from the right at y 13 to x 16, down to y 16, in to x 14, then down, so the cut never reaches the keyhole and `hash`'s lower bar 1.6, but `hash`'s right-hand slant ends 0.9 from the mark (Artea, 2026-10-28). `git-branch` leaves the corner empty and needs no cut.

`AddCommentIcon` puts a plus in the same corner, 1.6 from the bubble: it is `CommentIcon` at 24px, its bubble cut short of the plus. It has no minus pair.

`ReopenTaskIcon` has no badge. It is a ticked box broken open at the top by a counter-clockwise arrow (Lucide's `rotate-ccw-square` with a check): a done task, opened again. Lucide's `rotate-ccw` already means restart and `refresh-cw` retry, so a reopen drawn as a bare circle arrow would read as one of them.

`OpenInNewWindowIcon` has no pair. It is two stacked windows: the back one, up and to the right, with a title bar, and a ↗ inside the front one, pointing to the window that opens. The back window is Lucide's `copy` mirrored, its outline stopping 4 short of the front one as `copy`'s does, and its title bar is a line across its top, as Lucide's `app-window` draws one. The front window has no title bar: at 16px its body has room for a title bar or a legible arrow, not both. The arrow runs 5.5 across and up, and keeps at least 1 clear of the front window's outline. Raft doesn't use Lucide's `external-link` or `square-arrow-out-up-right`, one box and an arrow leaving it: they read as leaving Raft, which a link out marks with `arrow-up-right` at its end instead ([Links that leave Raft](../../../design/patterns/navigation.md#links-that-leave-raft)). A new window stays in Raft, so it has its own icon (Jasper, Kirby, 2026-11-24, #proj-raft-ui:#302).

A channel's own icon with a globe (readable on the public page) has no join icon of its own: its corner already holds the globe, and joining it is joining a channel.

## Accessibility

- The icons are hidden from assistive technology (`aria-hidden`) and can't take focus. The text or the `aria-label` of the control around them names what they stand for.
- To use one as the only content of a button, give the button an `aria-label`: Open thread.

## Rules

- Don't add drawn icons. New icons come from Lucide ([Iconography](../../../design/foundations/iconography.md#principles)); these fifteen are the only drawn ones (`ChatIcon` is a second name for `MessageIcon`, not a drawing of its own, and `ArtifactIcon` is Lucide's `file-code`), each for a meaning Lucide has no icon for.
- Use an action icon only for its action. `JoinChannelIcon` is not a channel's icon, and `AddCommentIcon` is not a comment's.
- A plus means add, create, follow or join this kind of thing, and a minus remove or unfollow it: in the bottom-right corner, or inside the thing where it has room (the thread pair puts it in the front bubble). Never use either for another meaning, such as "new" or "more".
- Leaving a place (Leave channel, for a channel of any kind, and Leave server) is Lucide's `door-open`, and signing out of Raft is Lucide's `log-out`. Until 2026-11-23 leaving a channel was the channel's own icon with a minus, which read as an underline at 16px, so nobody saw it as leaving; the open door reads as going out, and having no arrow keeps it apart from signing out (huxijin, 2026-11-23, #proj-raft-ui:d2d2af86). Leave channel no longer shows the channel's kind: the action sits on the channel it leaves.
