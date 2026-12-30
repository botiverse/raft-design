---
title: Badge
summary: A small label — above all the pink unread count and the yellow @ marker, plus soft-tinted and hairline labels.
status: stable
aliases: [unread count, mention marker, count]
layer: core
category: data-display
related: [status, tasks, sidebar, app-rail, list-row]
---

# Badge

Badge is a small label. Its main job is the unread count: a pink sticker that says something waits for the person. When someone mentions the person, a yellow @ marker takes its place, because it is more specific. Other appearances of Badge make the soft-tinted and hairline labels that status chips and tags are built from ([Status](../status/status.md)).

```example
badge/compositions/stickers
```

## When to use

| Situation                                                                        | Use                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unread messages on a list row or a sidebar row; new thread replies; new activity | The unread count: `variant="accent"` (the `attention` color). In the sidebar, `SidebarItemCount` ([Sidebar](../sidebar/sidebar.md))                                                                                                                                                                                                                                          |
| Someone mentioned the person                                                     | The @ marker: `variant="you"` (the `you` color, yellow in every theme) with the `at-sign` icon. In the sidebar, `SidebarItemIndicator`                                                                                                                                                                                                                                       |
| Unread items in a muted place                                                    | A gray number in Space Mono (`text-mono-meta`, `foreground-hint`), not a badge                                                                                                                                                                                                                                                                                               |
| Something waits, on a rail icon, a tab bar icon or the bell                      | The attention dot: one pink pixel ([Status](../status/status.md)), never a number                                                                                                                                                                                                                                                                                            |
| Where a task is, or how an agent is                                              | A status chip: `TaskStatusBadge` ([Tasks](../tasks/tasks.md)) or a soft Badge with a pixel ([Status](../status/status.md#agent-state-chips))                                                                                                                                                                                                                                 |
| This is an agent; where it runs                                                  | The `agent` tag and the runtime chip ([Status](../status/status.md#agent-tag))                                                                                                                                                                                                                                                                                               |
| The option to pick: "Recommended" after its name in a choice                     | `appearance="outline"` in the default color, after the name. Usually one option; a few only when they are equally the right pick and the rest are not (Raft's runtime pickers mark Claude Code and Codex: cindyz, 2026-11-19, #triage:a45fb98f). The recommended row keeps no fill, since a filled row reads as chosen ([ChoiceList](../choice-list/choice-list.md#content)) |

## Anatomy

- `Badge`: the label. It holds a number, a word, or an icon and a word.
- `Badge.Experimental`: a preset with the experimental look, so every experimental surface shows the same label. It reads Experimental; an app that translates its interface passes the translated word as children (`<Badge.Experimental>{t("experimental")}</Badge.Experimental>`).

## Variants

| Appearance             | Use for                                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `appearance="solid"`   | A sticker: a count or a mark that waits for the person, with a 1px ink edge and ink type. The unread count and the @ marker |
| `appearance="soft"`    | A soft-tinted label with no border: status chips of agent states, the runtime chip                                          |
| `appearance="outline"` | A hairline label in Space Mono: the `agent` tag, a reply count after a task row's title                                     |

`variant` picks the color role. Choose it by what the color means, not by how it looks ([Meanings of color](../../../../../design/foundations/color.md#meanings-of-color)): on a count, `accent` is the pink of "to do" and `you` the yellow of "you".

- `variant="you"` is the @ marker's fill, the `you` signal: it stays yellow in every theme, Boring Gray included ([Themes](../../../../../design/foundations/themes.md#signals)). It is solid only; a soft or outline Badge has no `you` look.
- `variant="primary"` is the `brand` color, and follows the theme: Boring Gray makes it gray. Don't use it for something addressed to the person, or for a status (use `busy`).
- `variant="busy"` is the yellow of a working agent, a status, so it stays yellow in every theme ([Status](../status/status.md#agent-state-chips)): soft, it is the Working chip's tint, `presence-busy-soft`; solid, a `presence-busy` sticker. An outline Badge has no `busy` look.

## States

- A Badge rendered as a button (`render={<button />}`) shows the medium tier on hover and press (`sticker-medium` on a color badge), and the shared disabled look ([States](../../../../../design/foundations/states.md)).
- A Badge rendered as a button keeps a 44px touch target on a touch screen: a transparent `::after`, anchored to the badge so its label clip doesn't cut it, reaches 44px high and at least 44px wide ([Accessibility](../../../../../design/foundations/accessibility.md)).
- The selected row never shows a count or an @ marker, with one exception in Activity ([States](../../../../../design/foundations/states.md#usage)).

## Content

- Write the number alone, in Space Mono. Above 99, write 99+.
  - One exception: what is new on an Artifact is said in words, in `variant="accent"` badges, as the Artifacts home page and the Artifact card under a message draw it: "Updated" for a newer version, "Mentions you" on the home page, and new comments joined to the comment count (the comment icon, then "5 · 2 new"), one badge in the count's place rather than a pink mark beside a gray number (two marks for the same comments read as two separate things to do; xxchan, option B, 2026-11-04; slock #12873). With words beside it the number is written in full, 120 and not 99+. So an Artifact may show more than one badge, one per kind of news, as its home page row always did; artin approved two on the card, "Updated" and the comments, with the comparison of 2026-11-28 (#proj-mobile:#440). On the card both sit in its one meta line, "Updated" after the time, pulled into the line's leading (`-my-0.5`) so the line keeps its height, and never wrap: a mark beside the title took a line of its own and made a card with news taller than one without (artin, 2026-11-28).
- Don't write a count in the @ marker: it says only that someone mentioned the person.

## Accessibility

Badge renders a `<span>` and wraps no Base UI primitive.

- Give a count or an @ marker with no words next to it `role="img"` and an `aria-label` that says what it means: "3 unread", "Mentions you".
- Give a Badge rendered as a button an `aria-label` that names its action ("Open thread replies") when its text doesn't.

## Rules

- A `soft` or `outline` badge is 20px at `radius-sticker` on a desktop with a mouse, the same shape as the count badge; on a phone and a touch screen it is 22px at `radius-chip`, while the count badge stays 20px at `radius-sticker`. Those values are set under the desktop query, so an `h-*` or `rounded-*` passed in `className` doesn't replace them there: don't resize a badge from outside.
- A solid badge has a 1px ink edge, and in dark mode a 1px die-cut edge outside it: it is a sticker with a label, under 24px tall ([Stroke widths](../../../../../design/foundations/shape.md#stroke-widths)). A 1.5px edge took 3px of its 20px and outweighed the label (artin, 2026-11-28). Don't thicken it to match a button beside it.
- Show at most one badge per row, in the same column as the time. An Artifact's news is the exception: one badge per kind of news ([Content](#content)).
- When a row has both unread messages and a mention, show only the @ marker.
- Use the gray number for a muted place, never the pink sticker: the person chose not to be called by it.
- Put only the attention dot on rail and tab bar icons and on the bell, never a number.
- Color a Badge only through `variant`, with one exception: an app's state on its card in a message, and on the hover card its link opens, may take the app's color, through `AppLinkCardBadge`'s `fill` ([AppLinkCard](../app-link-card/app-link-card.md#the-apps-color)). It changes the fill alone: the shape, size, radius, type and padding stay the Badge's, the type turns black or white, whichever reads better on the fill, and a fill too close to the card gets a hairline ring. A Badge colored by hand, or one Raft draws for itself, would read as a status of Raft's; the app's color stays inside the app's frame, on the app's words.
