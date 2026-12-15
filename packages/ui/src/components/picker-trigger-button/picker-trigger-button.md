---
title: PickerTriggerButton
summary: The compact 32px button (34px with a mouse) that opens a Select or Combobox as a filter above a list, outlined until the filter is applied and filled once it is.
status: stable
aliases: [Filter, Filter button, Filter trigger]
layer: core
category: inputs
related: [select, combobox, combobox-select, button]
---

# PickerTriggerButton

PickerTriggerButton is the button of a filter: a compact 32px trigger (34px with a mouse, the control height) that opens the list of a [Select](../select/select.md) or a [Combobox](../combobox/combobox.md) above the list it filters. It has no state of its own. It is rendered as the select's or combobox's trigger, which keeps opening, focus, keyboard navigation and selection.

```example
picker-trigger-button/compositions/select-filter
```

## When to use

| Situation                                                          | Use                                                                                                                                            |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Filtering a list by one value                                      | PickerTriggerButton, rendered as a `SelectTrigger` or `ComboboxTrigger`                                                                        |
| Filtering a list by several values                                 | [TagFilter](../tag-filter/tag-filter.md), whose trigger is a PickerTriggerButton                                                               |
| A filter people set seldom, by habit, that the button doesn't name | PickerTriggerButton that always says Filter, rendered as a `DropdownMenuTrigger`, with a [FilterChip](../filter-chip/filter-chip.md) beside it |
| Picking a value in a form                                          | The select's own field ([Select](../select/select.md))                                                                                         |
| A list of actions                                                  | A menu ([DropdownMenu](../dropdown-menu/dropdown-menu.md))                                                                                     |
| A row of options, each on or off on its own                        | [ToggleGroup](../toggle-group/toggle-group.md)                                                                                                 |
| One on/off filter among the filters above a list (Relevant to me)  | PickerTriggerButton on its own, as a toggle (below)                                                                                            |

The full choice between pickers is in [Choosing a component](../../../../../design/components/overview.md#picking-something). How a filter looks, how many values it shows and where Clear all goes are in [Select › Filters](../select/select.md#filters).

## Anatomy

PickerTriggerButton is one part. Pass it as `render` to `SelectTrigger` or `ComboboxTrigger` (or `DropdownMenuTrigger` for a Filter button, below), and put the trigger's usual parts inside, in this order:

- A leading icon: optional, 14px.
- The value: `SelectValue`, or the chosen label for a combobox. Required.
- `ComboboxTriggerCount`: how many values an applied combobox filter has. Optional.
- The indicator: `SelectIcon` or `ComboboxTriggerIndicator`, a chevron in `foreground-hint`. In a `DropdownMenuTrigger`, wrap the chevron in a `span` with `data-picker-trigger-indicator`.

```example
picker-trigger-button/compositions/combobox-filter
```

A filter that is only on or off (Relevant to me) is a PickerTriggerButton on its own, not inside a trigger: a leading icon, its name, and optionally how many items it would show, with no indicator, since it opens nothing. A press turns it on or off.

## States

| State                      | Look                                                                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Not applied                | `foreground-muted` text inside a `line-seam` outline                                                                                                |
| Applied (`data-has-value`) | `info-soft` fill, `foreground` text, no outline ([States](../../../../../design/foundations/states.md#usage): an active filter is selected content) |
| Invalid (`data-invalid`)   | A `danger-strong` outline                                                                                                                           |
| Disabled                   | Follows [States](../../../../../design/foundations/states.md#usage): `fill-muted`, `foreground-disabled` text                                       |

- A toggle sets `data-has-value` while it is on, so it looks like any applied filter.
- `ComboboxTrigger` sets `data-has-value` when the combobox has a value. A `SelectTrigger` always holds a value, so it never sets it: pass `data-has-value` yourself when the filter differs from its default.

## Behavior

- The list opens next to the trigger, as every popup does ([Elevation](../../../../../design/foundations/elevation.md#popups)); its width and alignment are in [Select › Behavior](../select/select.md#behavior).
- The trigger keeps its height and doesn't wrap or truncate: a long value makes it wider.

## Content

- Once a value is chosen, show the value alone when it says which filter it is: #launch-week is a channel, @alice a person, Relevance an order. When the value can't say that, show the filter's name with it: Source: All, Source: Marketplace. All, Shared or Marketplace alone could be any filter (cindyz, 2026-11-27, #proj-apps:b00884a6). Before a value is chosen, show the filter's name: Channel, Assignee.
- The exception is the Filter button, which always says Filter: the filters of a page of a list ([FilterMenu](../filter-menu/filter-menu.md)), and a filter people set seldom and by habit, with a [FilterChip](../filter-chip/filter-chip.md) beside it ([Select › Filters](../select/select.md#filters)).
- The general rules for labels are in [Writing](../../../../../design/content/writing.md#casing).

## Accessibility

- PickerTriggerButton wraps the Base UI Button. The select or combobox it is rendered for adds the trigger's role, `aria-expanded` and the popup relationship, and the button holds its press tier while that `aria-expanded` is true: a filter's list floats, like any popup a button opens ([Open](../../../../../design/foundations/states.md#open)).
- Its accessible name is its text. When the text is the value alone (#launch-week), add an `aria-label` that also names the filter ("Channel: #launch-week"), because a screen reader user doesn't see what the value is next to. When the text already names the filter (Source: All), the accessible name is that same text, set as the `aria-label`, since a combobox doesn't take its name from what it shows.
- A toggle sets `aria-pressed` (true while on): it is a toggle button, not a trigger, so it has no `aria-expanded`.
- Hide the leading icon and the chevron from assistive technology (`aria-hidden`).
- Name the search row of a combobox filter with `aria-label` ("Search channels").

## Rules

- Use PickerTriggerButton only for filters. A picker in a form uses the select's own field with an ink border, as high as the inputs around it. The same line holds for a list toolbar's search: it is a filter, so at rest it has this seam outline too ([Input › Rules](../input/input.md#rules)).
- Don't open a menu of actions from it: as a trigger it always opens a list of values, and as a toggle it opens nothing. A Filter button's menu holds only radio items, one per filter.
- Don't style an applied filter yourself. Set `data-has-value` and let the component fill it. A Filter button never sets it: its chip shows that a filter is applied.
