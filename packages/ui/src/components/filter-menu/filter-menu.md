---
title: FilterMenu
summary: A list page's filters behind one Filter button. It opens what the list can be filtered by, then a field's values beside it, with a search across every field. Applied filters become chips on a line under the toolbar, and a phone uses a bottom sheet.
status: experimental
aliases: [Filter button, Filter menu, Property filter, Add filter, Cascading filter]
layer: core
category: inputs
related: [filter-chip, fit-toolbar, tag-filter, select, drawer]
---

# FilterMenu

FilterMenu puts all of a list page's filters behind one Filter button. Opened, it lists what the list can be filtered by (Channel, Status, Assignee). Choose one to see its values beside it, then tick them. Type in the first level and it searches the values of every field at once: "done" finds "Status: Done". The filters in effect become chips on a line of their own under the toolbar, "Status: In progress, Done ×". Click a chip to change its values, press its × to clear it, or press Clear all at the line's end. The line is there only while a filter applies. On a phone the button opens a bottom sheet: first the fields, then a field's values as a second page.

```example
filter-menu/compositions/tasks
```

## When to use

| Situation                                                                                                    | Use                                                                                            |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| The filters of a page of a list (Tasks, Computers, Artifacts, Members), however many                         | FilterMenu, in the toolbar after the search                                                    |
| A page of a list with one filter (Apps' category)                                                            | FilterMenu with one field: the button opens its values straight away ([One field](#one-field)) |
| One filter of several values inside a picker or a panel, not over a page's list (the Forward picker's kinds) | [TagFilter](../tag-filter/tag-filter.md)                                                       |
| A sort, a grouping or a view                                                                                 | Not a filter: a Select or a SegmentedControl at the toolbar's end                              |

## Anatomy

- `FilterMenu`: holds the fields and their values for the parts below, and on a phone the bottom sheet both of them open. It renders no element of its own. Wrap the toolbar and the chips' line in it. Required.
- `FilterMenuButton`: the Filter button, a [PickerTriggerButton](../picker-trigger-button/picker-trigger-button.md) with the filter icon and a chevron. In a [FitToolbar](../fit-toolbar/fit-toolbar.md) it is a toolbar item (`labelOrder` lets its label give way to its icon). Required.
- The first level: a search ("Filter…"), then one row per field, with its icon, its name, how many values it has chosen and a chevron.
- The second level: a field's values, a check on each chosen one, under a search when the field has `search`. With a mouse it opens beside the field's row, as a submenu does.
- Each level's list scrolls in a [ScrollArea](../scroll-area/scroll-area.md) with absolute gutters, as Combobox's list does.
- `FilterMenuChips`: the line of chips under the toolbar ([FilterChipRow](../filter-chip/filter-chip.md#the-applied-filters-line)), one [FilterChip](../filter-chip/filter-chip.md) per applied field and Clear all at the end. It renders nothing while no filter applies.

A field is `{ key, label, icon?, options, single?, search? }`; an option is `{ value, label, leading?, searchText? }`. The value is a record of the chosen option values by field key: `{ status: ["in-progress", "done"] }`. A field with none, or missing, is not applied. Each change builds on the last value FilterMenu sent until a new one is rendered, so a caller that applies it in a transition or through the URL loses no click made meanwhile.

## Options

- `single` on a field: one value at a time; choosing another replaces it. For a field whose values exclude each other, such as Online and Offline. A field is several values by default.
- `search` on a field: a search over its values, for a field that can hold many (people, places), with its accessible name, placeholder and empty state. A field of a few fixed values (statuses) has none.
- `searchText` on an option: what both searches match, its `label` by default. Give a person their display name and handle.
- `leading` on an option: an icon or avatar before its name, in the lists. The chip stays text.
- `messages`: every word FilterMenu shows or says, written by the caller in its language (see [Content](#content)).
- `open` and `onOpenChange` on `FilterMenuButton`: the menu's open state (with a mouse). Uncontrolled by default.

### One field

A page with one filter skips the first level: the button opens the field's values right away, and the chip under the toolbar says what is chosen, as on any page. A first level with one row would be a step that chooses nothing.

```example
filter-menu/compositions/one-field
```

## Behavior

### With a mouse

- The button opens the first level under it, aligned to its start, 240px wide. The search has the focus.
- Rest the pointer on a field for 100ms, or click it, and its values open beside it, to its end side, or to its start side when there's no room, as a submenu does ([DropdownMenu](../dropdown-menu/dropdown-menu.md)). A pointer that crosses a field without resting on it, on its way to the open values, doesn't switch them. Hovering leaves the focus in the first level's search. A click, Enter or → moves the focus into the values: into their search, or onto the list when there's none, also when they are already open (opened by a resting pointer, or another field's). When a resting pointer switches the values while the focus is in them, the focus goes back to the first level's search, as ←, never to the page.
- Typing in the first level replaces the fields with the values of every field that match, each named with its field ("Status: Done"), in the fields' order. A value matches by its own text, or by its field's name and its text, so "status" lists every status. Case and accents are ignored. Enter, or a click, ticks the highlighted value in place. With no match, it says so ("No filter matches "zzz"").
- Choosing a value applies at once, and the lists stay open while people choose. Esc or a click outside closes them.
- A chip's words open that field's values under the chip, the same list as the second level. Untick its last value and the list stays open, the chip saying only the field's name; the chip goes when the list closes.

### Keys

| Key       | First level (the focus in its search)                                 | A field's values                                                          |
| --------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ↓ ↑       | Move the highlight through the rows, round from the last to the first | The same                                                                  |
| Enter     | On a field, open its values; on a found value, tick or untick it      | Tick or untick the highlighted value                                      |
| Space     | Types a space                                                         | On the list (no search), tick or untick; in a search, types a space       |
| →         | On a field, with the caret at the search's end, open its values       | —                                                                         |
| ←         | Moves the caret                                                       | From the list, or an empty search, back to the first level                |
| Esc       | Close the menu; the focus goes back to the Filter button              | Back to the first level, its field still highlighted; the menu stays open |
| Home, End | Move the caret                                                        | On the list, the first or last value                                      |

The focus stays in a search while the arrow keys move a highlight, as in a combobox: a screen reader follows the highlight through `aria-activedescendant`. A key that commits an input method's composition (the Enter that ends typing in Chinese or Japanese) does nothing to the list.

### On a phone

On a phone (`(width < 48rem) and (pointer: coarse)`), the button and the chips open one bottom sheet ([Drawer](../drawer/drawer.md)) instead of popups:

- The button opens the fields: Filter as the title and Clear all beside it while a filter applies; one 44px row per field, its icon, its name, what it has chosen in `foreground-hint` and a chevron; Done at the foot.
- A field opens its values as a second page in the same sheet, with Back and the field's name as the title, a search when the field has one and a 44px row per value. Choices apply as they are made, and the list behind the sheet changes with them.
- A chip opens its field's page alone, without Back. With one field, the button does too.
- Done, a swipe down or a tap on the scrim closes the sheet, and the focus goes back to what opened it, or to the Filter button when that chip has gone.
- The sheet's title takes the focus when it opens, so a screen reader enters the sheet and the keyboard doesn't come up over the list until people tap the search. A field's page gives the focus to Back (to its title without Back), and Back gives it to the field's row. Clear all leaves it on the title.
- The first level has no search on a phone: four or five rows are quicker to tap than to type into, and a search field would bring up the keyboard over them.

A filter's values are a list that people pick from for a while, ticking several, then come back to the page. That is a page in a sheet, not a popover: the sheet holds a long list at a phone's full width with a Done button in reach of the thumb, as [Select › Filters](../select/select.md#filters) says.

### The chips

- One chip per applied field, in the fields' order, never in the order they were applied, so the line doesn't reshuffle. Its values follow the field's order too.
- Its words say the field and its values ("Status: In progress, Done"), and truncate at the chip's 320px. The whole sentence is the chip's `title` and its trigger's accessible name.
- Its × clears the field in one step. The focus goes to the chip that takes its place, else the one before it, else the Filter button. A caller that keeps the field leaves the focus on the ×.
- Clear all clears every field and the line goes away; the focus goes to the Filter button.

## Content

- Name a field by what it filters, as a noun: Status, Assignee, Channel. Don't add the word Filter.
- Name a value as the list does elsewhere. A shortcut for the person viewing ("Assigned to me") comes first, then the empty value ("Unassigned"), then the rest A to Z ([Tasks › Filters](../../../../../design/patterns/tasks.md#filters)).
- The caller writes every sentence (`messages`), in its own language, with its list mark: `chip` joins the values with `Intl.ListFormat` or the catalog's list pattern ("Status: In progress, Done"; in Chinese with the ideographic comma). FilterMenu joins no words itself.
- The button always says Filter. Its accessible name adds how many filters apply (`buttonApplied`: "Filter, 2 applied"), so a screen reader hears that the list is filtered from the toolbar, before the chips.
- Name a chip's × with its field: "Clear Status".

## Accessibility

- Each level's search is a `combobox` that controls its `listbox`; the rows are `option`s. A field's row is never selected. An option can't carry `aria-haspopup`, so it has none: the row says after its name, in words, how many values it has chosen and that it opens them (`chosen`: "opens values", "2 chosen, opens values", the visible count hidden). A value's row has `aria-selected`; a field of several values marks its list `aria-multiselectable`, and the first level's found values do while any of them is of such a field.
- Without a search, a field's values list takes the focus itself, with the same keys.
- Fields' icons and values' leading icons or avatars are hidden from screen readers, in the lists and on the chips: the words name each row and chip.
- The first level's list is named by the button's text (Filter), a field's list by the field's name.
- The chips' line is a `group` named by `chips` ("Applied filters"). A chip's trigger and its × are sibling buttons, not nested: two Tab stops per chip, then Clear all.
- The sheet is a modal dialog titled Filter or the field's name, its title focused on open. Back is an icon button named by `back`.
- No live region: the list behind updates, and the chips line is in the reading order after the toolbar.

## Rules

- Give a page of a list one FilterMenu, never a filter button per field beside it: one button keeps the toolbar on one line at every width, and a new field is a row in the menu, not a new button.
- Keep the sort, the grouping and the view out of it: they say how to show the list, not what to show, and Clear all doesn't reset them.
- Don't fill the Filter button. The chips carry the applied look; a filled button would say the same thing twice.
- Don't add the chips' line anywhere but right under the toolbar, and don't add a third line ([The toolbar over a list](../../../../../design/patterns/responsive.md#the-toolbar-over-a-list)).
