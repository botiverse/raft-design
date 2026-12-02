---
title: TagFilter
summary: A filter of several values that shows each value as a tag in the toolbar, with its own ×, a +N for the ones that don't fit, and a × that clears the filter.
status: experimental
aliases: [Multi-select filter, Tag filter, ComboboxTagFilter, maxTagCount, clearable]
layer: core
category: inputs
related: [combobox, picker-trigger-button, filter-chip, select]
---

# TagFilter

TagFilter is a toolbar filter that takes several values and shows them. Unset, it is a [PickerTriggerButton](../picker-trigger-button/picker-trigger-button.md) that says the filter's name. Applied, the whole filter is one `info-soft` group as high as the button: the name, which opens the list; a 24px tag for each value with its own ×; `+N` for the tags that don't fit; and, when `clearable`, a × that clears the filter. People see what the filter holds, take one value out, or clear it all, without opening the list ([Select › Filters](../select/select.md#filters)).

```example
tag-filter/compositions/toolbar
```

## When to use

| Situation                                                                                      | Use                                                                                                             |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| A toolbar filter that can hold several values (statuses, people, channels, kinds of place)     | TagFilter (`ComboboxTagFilter`)                                                                                 |
| A toolbar filter that holds one value (a sort, one channel)                                    | A filter button that shows the value ([PickerTriggerButton](../picker-trigger-button/picker-trigger-button.md)) |
| A filter people change seldom and set by habit, behind a Filter button that always says Filter | [FilterChip](../filter-chip/filter-chip.md)                                                                     |
| Chosen values in a form field (people to add, labels)                                          | The combobox's own chips ([Combobox](../combobox/combobox.md))                                                  |

## Anatomy

- `TagFilter`: the group, a `role="group"` named by the filter. It holds the parts below and carries the applied fill. Required.
- `TagFilterTrigger`: the filter's name and its optional 14px icon; the button that opens the list. Unset it carries the chevron; applied it doesn't. Required.
- `TagFilterTag`: one value, a 24px tag with a 18px ×. One per value shown.
- `TagFilterMore`: `+N`, the values that don't fit. It opens the list as the trigger does.
- `TagFilterClear`: the × at the group's end that clears the filter, after a 1px seam. Only with `clearable`.
- The list: the combobox popup, anchored to the group's start. A header with the filter's name and Clear, an optional search, and the values with a check on each chosen one.

`ComboboxTagFilter` puts these together over a `multiple` [Combobox](../combobox/combobox.md); use the parts yourself only for a structure it doesn't cover.

## Options

- `maxTagCount`: how many tags show.
  - `"responsive"` (default): as many as fit the group's room, then `+N`. The group is at most 320px wide, or what its parent gives it if less; set a `max-w-*` on it for another cap.
  - A number: at most that many, then `+N`.
  - `"none"`: every tag, and the group wraps onto more lines. Use it only where the toolbar can grow taller.
- `clearable` (default `true`): the × at the group's end. Leave it on: clearing a filter of several values one tag at a time is slow. Turn it off only when the filter can't be empty.
- `search`: a search row at the top of the list, for a list that can hold many values (people, places). With it, give `emptyLabel`. Opened with a mouse or the keyboard, typing goes straight to it, and Enter takes the first match; opened by a tap, it takes no focus, so the keyboard doesn't come up over the list. A list of a few fixed values (statuses, outcomes) has none.
- `popupClassName`: the list's width, 240px (`w-60`) by default. Widen it for long names, such as a computer by code and name.

## States

- Unset: the PickerTriggerButton look, the name and a chevron, as high as the other filter buttons.
- Applied: the group fills `info-soft` at the same height. The name inside it has no fill of its own; it hovers with the medium overlay ([Hover and press](../../../../../design/foundations/states.md#hover-and-press)).
- A tag sits on the canvas colour with a seam ring. Its × is 18px, 3px from the tag's top, bottom and end, so its hover fill stays inside the tag; only the × hovers.
- The clear × is 24px with a 14px glyph, 4px from the group's end; it hovers with the medium fill.

## Behavior

- Choosing a value in the list adds its tag at the end; tags keep the order the values were chosen in. The list stays open while people choose.
- A tag's × takes that one value out. The clear × takes them all out, and the filter is unset again.
- After a × removes itself, focus goes to the trigger, never to the page or to the next filter. The trigger's new name says what is left.
- With `maxTagCount="responsive"`, tags fold into `+N` before the name is cut, and one tag always shows. When even that one doesn't fit beside the name, the tag gives way first: its label truncates down to a letter, an ellipsis and its ×, and only then the name truncates, so the filter keeps saying what it is ("Destinations [Private c… ×] +2" in a 280px column). The count is measured before the first paint and again when the row resizes, so no frame shows tags that are then taken back.
- On a touch screen, each × and `+N` has a hit area of at least 24px; `+N` counts as part of the trigger ([Accessibility › Hit targets](../../../../../design/foundations/accessibility.md#hit-targets)).

## Content

- Name the filter by what it filters, as a noun: Status, Assignee, Channel. Don't add the word Filter.
- A tag says the value's name as the list does. Keep the icon in the list; the tag carries text only.
- Name a tag's × "Remove {value}", and the clear × "Clear {filter}".
- The caller writes every sentence, in its own language: the trigger's name once values are chosen (`valueLabel`, from the labels in order), each tag's × (`removeLabel`) and the clear × (`clearFilterLabel`). TagFilter joins no words itself, so a list takes the language's own mark: "Assignee: Kirby, Tenny" in English, the ideographic comma in Chinese (`Intl.ListFormat`, or the catalog's list pattern).

## Accessibility

- The group is a `role="group"` named by the filter; the trigger, the tags' × and the clear × are siblings in it, not nested buttons.
- Two Tab stops per filter: the trigger and the clear ×. A tag's × is for a pointer (`tabIndex=-1`); the keyboard takes a value out by unticking it in the list.
- The trigger's name and tooltip list every chosen value, the folded ones included ("Assignee: Kirby, Tenny, Lagoon, Scout"); unset, it is the filter's name. `+N` is hidden from screen readers, since the trigger already names those values.
- No live region: when the filter clears, focus is on the trigger, and its new name is what a screen reader reads.

## Rules

- Use TagFilter for every filter of several values in a toolbar, so all of them read the same way. Don't summarise chosen values as "2 statuses" in the button.
- Keep a filter of one value a PickerTriggerButton: a tag for a single value with no siblings adds nothing.
- Don't put a tag's icon, avatar or colour in the tag. The list shows them; the toolbar stays text.
- Don't nest one filter's group inside another's, or put other controls inside the group.
