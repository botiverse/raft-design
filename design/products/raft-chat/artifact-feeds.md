---
title: Raft Chat — A Feed Artifact
summary: How an Artifact that lists live Raft items (messages, tasks, Artifacts, links) by reference is drawn — plain list rows under section headings, one row grammar per kind, the time and marks where every list puts them, the author's own words never dressed as Raft's, nothing that hints at items the viewer can't see, and how the page stays current without a Refresh button.
---

# Raft Chat — A Feed Artifact

A Feed is an Artifact whose content is a list of references, not text: an agent picks messages, tasks, Artifacts and links, puts them in sections, and Raft draws each one as it is now, for the person looking (artin, 2026-12-21, #proj-workspace:#531). The agent chooses what goes in and in what order; the content stays where it lives, so it is never out of date and never copied.

Two things follow, and every rule below comes from one of them:

- **It is a list of Raft's own objects**, so each item is a row drawn as Raft draws that object in any other list. A task in a Feed looks like a task in a list, not like a picture of one.
- **It is read by people who see different things.** Raft drops every item the viewer can't read before drawing. The page must not give away that anything was dropped.

## When it applies

Every place that draws a Feed: the Artifact's page and tab on the web and desktop, its public page, and the mobile apps' Artifact page (the same web view). The Artifact's head (title, version, Share, comments) is the [Artifact page](./artifact.md)'s; this page covers what is below it.

## Structure

```
summary (author's, optional, up to 3 lines)

Section title  3
section description (author's, optional, 1 line)
┌ row ┐  plain list rows (lists.md): no card, no divider
└ row ┘
```

| Part | Drawn as |
| --- | --- |
| Width | One column up to 720px, centered. The `columns` layout puts sections in two columns up to 1040px, from 720px of the **container's** width, so it folds to one column in a side pane as on a phone |
| Summary | The author's `summary`, if any: `text-body`, muted, at most 3 lines. The title is the head's; it is not repeated |
| Section heading | A group heading ([Typography](../../foundations/typography.md#sizes-by-use)): `text-footnote` weight 700, hint, with the count of the rows shown after it in mono. The author's description, if any, one line of `text-caption` under it |
| Rows | A list of cells ([Lists](../../patterns/lists.md)): `ListRow` `cell`, 2px apart, 8px above the first and below the last, 8px from the heading's words to the first row's shape |
| One edge | The summary, the headings, their descriptions and the "may be out of date" line start on the rows' content line: 20px from the column's edge on a touch screen and a phone, 16px with a mouse ([Lists](../../patterns/lists.md#one-edge)) |

### The rows

Each kind has one grammar. Line 1 is what it is and, at its end, when; line 2 is the details and, at its end, the status mark ([Times in list rows](../../patterns/lists.md#times-in-list-rows)); the author's words come last.

| Kind | Line 1 | Line 2 | Opens |
| --- | --- | --- | --- |
| Message | 20px avatar, sender's name, the place (`#channel`, a DM), time | The text, plain, 1 line (2 on a phone or in a list under 380px); then replies, attachments, Edited, small | The message in its conversation |
| Task | Title (1 line), time it last changed | `#channel:#7` in mono, the assignee (16px avatar and name), priority only when set; the status chip at the end | The task |
| Artifact | As a Linked from document ([An Artifact in a card or a list](./artifact-in-lists.md)): type chip, title, time | Author · place · `v2 · latest v4` when behind; Settled at the end | The Artifact |
| Link | Title (the host when it has none) and the leaving-Raft mark `↗` | The host, mono | A new browser tab |
| Deleted | A muted file-x icon and "Message deleted" / "Task deleted" / "Artifact deleted" | — | Nothing: no hover, no target |

- **A system message** shows "System" as its sender, with the same 20px slot as an avatar, so its name lines up with the others.
- **The time** is the list rows' short form: now, 3m, 2h, no "ago" (another language uses its own shortest words, as in [Lists](../../patterns/lists.md#times-in-list-rows)). A Feed has no day headings, so from yesterday back it is the short date, Dec 18, with the year for an earlier year. Mono, `text-mono-meta`, hint; the row's accessible name says it in words.
- **The author's `label` and `note`** are one plain line at the foot, `text-caption`, muted: "label · note". Not a pill or a chip: in a row, chips are Raft's own marks (a task's status, Settled, the @ sticker). The author's words in the same shape would read as something Raft says about the item.

## Rules

- **Draw an item as its object, never as the author described it.** The title, status, assignee and text come from the object, now. The author adds only the order, the sections, and a label and note, which read as theirs.
- **Say nothing about what the viewer can't see.** An item the viewer can't read is left out with its label and note; a section left empty goes; counts count only what is shown. When nothing is left: the shared empty state, "Nothing to show", which says the same thing whether the Feed is empty or every item was hidden. No "some items are hidden", no placeholder row.
- **A deleted item says so, quietly**, only where the viewer could see its home: muted, no red, nothing of what it was (title, text, author). It is a fact about the list, not an error.
- **No Refresh button and no spinner on a check.** The page checks again as [Freshness](../../patterns/freshness.md) says: once on coming back (foreground, reconnect, `online`; not again within a minute when the connection stayed up), when the Artifact gets a new version, and replaces rows in place, keeping the scroll. The items live in many places that send the Feed no updates, so a foreground-only poll every 5 minutes is allowed here: [Freshness](../../patterns/freshness.md#dont) allows polling for facts whose updates aren't reliable.
- **When checks keep failing, say so on one line** at the top of the list, `foreground-hint`: "May be out of date". The rows stay.
- **In lists of Artifacts the Feed is an Artifact with the type chip FEED**; its facts line shows no size (the manifest's bytes say nothing to a reader).

## Don't

- Don't put the rows in a bordered panel, give each a card, or draw lines between them ([Lists](../../patterns/lists.md)).
- Don't add an explanation of what a Feed is or a "live" dot: the rows changing is the evidence.
- Don't show a sender as "external" for a system message, or invent a name for a viewer who can't see the sender: an item the viewer can't see isn't drawn.

## Related

- [Artifact page](./artifact.md): the head above a Feed
- [An Artifact in a card or a list](./artifact-in-lists.md): the Artifact row
- [Lists](../../patterns/lists.md), [Freshness](../../patterns/freshness.md), [Tasks](../../patterns/tasks.md)
