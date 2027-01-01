---
title: Input
summary: A single-line text field at the control height, with a 1.5px ink border, for typing one value.
status: stable
aliases: [TextField]
layer: core
category: inputs
related: [field, input-group, textarea, select]
---

# Input

An input takes one line of text. It is as high as a default control, 44px on a phone and 34px on a desktop ([Spacing](../../../../../design/foundations/spacing.md#heights)), with a 1.5px ink border (`line-field`, as wide as a button's) on `layer-card`, and it always sits in a [Field](../field/field.md) that gives it a label above and help text below. Inputs with a prefix or suffix, multi-line fields and search fields use the same box.

```example
input/compositions/preview
```

## When to use

| Situation                                                                         | Use                                         |
| --------------------------------------------------------------------------------- | ------------------------------------------- |
| One line of text: a name, an email, a URL                                         | Input                                       |
| One line with a fixed prefix or suffix (a domain, `#`, a unit), or a search field | [InputGroup](../input-group/input-group.md) |
| Several lines of text in a form                                                   | [Textarea](../textarea/textarea.md)         |
| A message to send                                                                 | [Composer](../composer/composer.md)         |
| One value from a list                                                             | [Select](../select/select.md)               |

## States

States follow [States](../../../../../design/foundations/states.md).

- **Invalid:** `data-invalid` gives the input a `danger-strong` border. The message goes in the field ([Field](../field/field.md)).
- **Disabled:** disabled wins over invalid. A disabled input keeps the disabled border, because nobody can fix it.

## Content

- Write the placeholder as an example value (e.g. Wug), in `foreground-hint`. Never use it as the label: the label stays visible above the input.
- A value too long for the input ends in an ellipsis while people aren't typing in it, with its whole text as the input's `title` ([Forms](../../../../../design/patterns/forms.md#long-values-in-fields)). While they type, it scrolls, with no `title`. A password input never gets a `title`: it would show the hidden value in plain text.

## Accessibility

Input wraps Base UI Input and renders a native `<input>`.

- Name it with a `FieldLabel` ([Field](../field/field.md)). Use `aria-label` only where no visible label fits, such as a compact toolbar.
- `data-invalid` also sets `aria-invalid`.
- Set `suppressPasswordManager` only on fields that are not credentials, where a password manager's overlay would cover the UI. Leave it off email and password fields.

## Rules

- Always draw the ink border on a field people fill in: a form, a dialog, a settings page. Don't make an input a filled gray box without one: the ink border is what marks it as a control ([Color](../../../../../design/foundations/color.md#lines)).
- A list toolbar's search is a filter, not a form field: it narrows the list like the pickers beside it. So at rest it has their 1px `line-seam` outline instead of the 1.5px `line-field` border, at the same height, as [PickerTriggerButton](../picker-trigger-button/picker-trigger-button.md#rules) draws filters apart from form fields; the brighter ink border made a search at rest look focused next to its filters, most of all in dark mode, where `line-field` is as light as `line-strong`. Focused, invalid or disabled it keeps the input's own states: the `line-field` border with the focus ring, `danger-strong`, the disabled border. [FitToolbarSearch](../fit-toolbar/fit-toolbar.md) draws this.
- Set input text with the field tokens (`text-field`, `font-field`), never a size of your own: they keep it at 16px on a phone and a touch screen, where iOS zooms the page into a field with smaller text, and at the body size, 14px, on a desktop (from 768px with a mouse or trackpad; [Typography](../../../../../design/foundations/typography.md#metric-tokens)).
- Check the value when focus leaves the input or the form is submitted ([Forms](../../../../../design/patterns/forms.md#validation)).
