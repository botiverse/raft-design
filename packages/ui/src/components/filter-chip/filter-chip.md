---
title: FilterChip
summary: A filter in effect, as an info-soft chip that names it, with an × that clears it. Several sit on a line of their own under a list's toolbar, where a chip's words open its values to change them.
status: experimental
aliases: [Active filter, Applied filter chip, Removable chip]
layer: core
category: inputs
related: [filter-menu, picker-trigger-button, dropdown-menu, select, combobox]
---

# FilterChip

FilterChip names a filter in effect, under or beside a Filter button that always says Filter. It has the applied filter's look, an `info-soft` fill as high as the button, and an × that clears the filter. It shows only while the filter applies.

On a page of a list the chips are FilterMenu's: one per applied field, on a line of their own under the toolbar, each saying the field and its values, "Status: In progress, Done". A chip's words are a button that opens the field's values to change them, and Clear all ends the line ([FilterMenu](../filter-menu/filter-menu.md)). Build them with `FilterMenuChips`; the parts below are for a line FilterMenu doesn't cover.

```example
filter-chip/compositions/chip-row
```

The first use, Activity's, is a single chip beside a Filter button whose menu picks one read state, such as Unread or Mentions. Its words are plain text, since the button beside it changes the filter.

```example
filter-chip/compositions/filter-button
```

## When to use

| Situation                                                                        | Use                                                                                                              |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| The filters applied on a page of a list                                          | A FilterChip per field, on FilterMenu's line under the toolbar ([FilterMenu](../filter-menu/filter-menu.md))     |
| A filter people change seldom and set by personal habit, kept for them per place | FilterChip beside a Filter button that always says Filter                                                        |
| A sort, or a value that is the point of the view outside a list page's filters   | A button that shows the current value ([PickerTriggerButton](../picker-trigger-button/picker-trigger-button.md)) |
| A chosen value in a field of several (people, labels)                            | The combobox's own chips ([Combobox](../combobox/combobox.md))                                                   |
| A label that is not removable                                                    | [Badge](../badge/badge.md)                                                                                       |

## Anatomy

- `FilterChip`: the chip. Required.
- A leading icon: optional, 14px, the same icon as the filter's item in the menu.
- `FilterChipLabel`: the filter's name, as in the menu (Unread), as plain text. Or:
- `FilterChipTrigger`: the chip's words as a button that opens the filter's values to change them (render a `PopoverTrigger` with it). It holds the leading icon and the text; the text truncates. One of the two is required.
- `FilterChipRemove`: the × that clears the filter. Required. It is a sibling after the label or the trigger, never inside it.

Put a single chip right after the Filter button, 8px from it, in the same row. Put several in a `FilterChipRow`.

## The applied filters line

`FilterChipRow` is the line under a list's toolbar that holds the applied filters: a `role="group"` named by its `aria-label` ("Applied filters"), the chips in one strip 8px apart, and `end`, Clear all, pinned after the strip.

- The strip scrolls sideways when the chips don't fit, at every width, as [The toolbar over a list](../../../../../design/patterns/responsive.md#the-toolbar-over-a-list) says of a line of filters, and fades on the side that runs past (`mask-fade-x`). It never wraps: a second line of chips would push the list down.
- The strip is a horizontal [ScrollArea](../scroll-area/scroll-area.md), as FitToolbar's line of filters is: a small scrollbar shows only while it scrolls, and it is no Tab stop of its own, since each chip's buttons are and scroll into view.
- A chip is at most 320px wide; past that its words truncate. It doesn't shrink to fit the strip, which scrolls instead.
- Clear all, a `ghost` button, stays in view at the line's end.
- Render the line only while a filter applies. With none, it isn't there, and the list starts under the toolbar.

## States

- The chip has no hover of its own: the × and `FilterChipTrigger` hover and press, with the medium fill ([Hover and press](../../../../../design/foundations/states.md#hover-and-press)). The trigger's fill is a rounded box 2px inside the chip's edge, from the chip's start to the ×, as TagFilter's name is, and it stays while the trigger's list is open.
- The × and the trigger show a keyboard focus ring inside their own box, because the chip is too tight for a ring outside it.

## Behavior

- Render the chip only while the filter applies. At the default, the Filter button stands alone.
- Pressing × clears the filter in one step, without opening the menu. The chip then goes away.
- Pressing `FilterChipTrigger` opens the filter's values under the chip; changing them changes the chip's words.
- The chip is as high as the Filter button, 32px, on a phone too. The × is 24px, 4px from the chip's end; on a touch screen its hit area reaches 44px, a transparent `::after` 10px above and below it, 6px toward the label and 14px toward the chip's end ([Accessibility › Hit targets](../../../../../design/foundations/accessibility.md#hit-targets)). Toward the label it stops at the label's edge, across the 6px gap and no further, so a tap on the end of the label isn't taken as a tap on ×. Toward the end it reaches 10px past the chip's end, so on a touch screen keep the next control at least 16px from the chip (its own 32px button reaches 6px toward the chip), or end the row with it. Its ink sits further in than the icon's at the start: like the × on a tag ([Alignment › Chips](../../../../../design/foundations/alignment.md#chips)), it keeps its inset rather than its ink distance.
- When the row is narrow, the label truncates and the icon and × stay. On a touch screen the trigger reaches 44px high, as the button beside it does.

## Content

- Name the filter exactly as its item in the menu does: Unread, Mentions, Pinned. Don't add the word Filter or a verb.
- A chip of a field and its values says the field, a colon, then the values in the language's list form: "Status: In progress, Done". The whole sentence is the trigger's accessible name and the chip's `title`, so a cut one can still be read.
- Name the × by what it does, in its `aria-label`, with the field when there are several chips: Clear Status; Clear filter or Show all for a single chip.

## Accessibility

- FilterChip and FilterChipLabel are plain text. The chip has no role: a screen reader reads its label among the row's text. `FilterChipTrigger` is a button named by its text.
- FilterChipRemove wraps the Base UI Button and requires `aria-label`, because it shows only a glyph.
- The × removes itself. In its press handler, move focus to the next chip's trigger, else the one before, else the Filter button, so the keyboard stays in the row instead of falling to the page (`FilterMenuChips` does this).
- Hide the leading icon from assistive technology (`aria-hidden`).

## Rules

- Use FilterChip only with a Filter button that always says Filter: a filter button that shows the value already names the filter, and a chip would say it twice.
- Show one chip per applied field, never one per value: the chip names the field once and lists its values.
- Don't make the whole chip a button, and don't nest the × in the trigger: the trigger opens the values, the × only clears, and each is its own Tab stop.
