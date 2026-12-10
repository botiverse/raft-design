---
title: CodeBlock
summary: Several lines of code or a log on a framed code surface, with an optional header for the file name and a copy action.
status: stable
aliases: []
layer: core
category: data-display
related: [inline-code, copyable-code, message-item]
---

# CodeBlock

Several lines of code or a log, on a framed code surface. Its long lines scroll sideways; in a message, a toggle wraps them, and the choice is remembered ([Behavior](#behavior)). An optional header names the file and holds actions such as Copy. You render the code inside, plain or highlighted.

```example
code-block/compositions/shiki
```

## When to use

| Situation                          | Use                                                                                                                         |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Several lines of code, or a log    | CodeBlock                                                                                                                   |
| One command people copy and run    | [CopyableCode](../copyable-code/copyable-code.md)                                                                           |
| A name from code inside a sentence | [InlineCode](../inline-code/inline-code.md)                                                                                 |
| A diagram or a Markdown table      | The same container ([Built from existing parts](../../../../../design/components/overview.md#diagrams-and-markdown-tables)) |

## Anatomy

- `CodeBlock`: the frame. Required. It holds whether its long lines wrap, starting from `defaultWrap`, unless you hold that yourself with `wrap` and `onWrapChange`.
- `CodeBlockHeader`: the optional top bar, with a hairline under it.
  - `CodeBlockTitle`: the file name, in Space Mono.
  - `CodeBlockActions`: the actions at its right end.
    - `CodeBlockWrapToggle`: the toggle, just before Copy, that wraps the long lines of a block that scrolls them. It appears only while a line is wider than the block. Work in progress: import it from `@botiverse/raft-ui/wip`.
- `CodeBlockBody`: the code panel. Render the code in a `CodeBlockPre` with its `code` inside it. Required.
- `CodeBlockPre`: the code's `pre`, keyboard-reachable while it scrolls ([Accessibility](#accessibility)). It takes the body's whole width, wrapping or scrolling, under actions placed in the body ([Rules](#rules)).
- `CodeBlockAction`: a 32px icon button with `radius-chip` (34px with `radius-control` with a mouse), like every control embedded in a frame. You provide its icon and what it does.

## Variants

| Variant            | Use for                                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| With a header      | Code from a file: the header names it                                                                                   |
| Without a header   | A snippet or a log without a file name; `CodeBlockActions` placed inside the body floats over the code at its top right |
| Highlighted        | Code in a known language, highlighted with Shiki                                                                        |
| Plain              | Logs and text without a language                                                                                        |
| With a wrap toggle | Code in a message: a `CodeBlockWrapToggle` before Copy, the choice held by the app in `wrap` and `onWrapChange`         |

```example
code-block/compositions/wrap
```

```example
code-block/compositions/plain
```

```example
code-block/compositions/without-header
```

```example
code-block/compositions/animated-copy
```

## Behavior

- **Long lines scroll sideways** inside the body, in a message as in a diff or a full code view: the default, without `defaultWrap`. Code is read in its columns, and wrapping breaks the columns indented code is aligned in, which is why editors and GitHub keep lines unwrapped until people ask. Plain text opened in the file viewer wraps for a reason of its own ([File viewer](../../../../../design/components/overview.md#file-viewer)).
- **In a message, people can wrap them.** A chat column is narrow, and a long command or log line hides its end, often the part that matters (the last flag, the error), past the edge. So code in a message has the wrap toggle, as editors and GitHub have a Wrap Lines switch.
- A wrapped line goes on at the start of the next line, and a run with no space in it, such as a long URL or token, breaks wherever it has to (`white-space: pre-wrap`, `overflow-wrap: anywhere`). The continuation doesn't keep the line's indentation: CSS has no way to indent each line by its own leading whitespace, and the `pre` holds the code as text, so there is no line element to indent. The code keeps its whitespace, and Copy copies the lines as they are, without the wraps.
- **The wrap toggle.** A block in a message has a `CodeBlockWrapToggle` in its header, immediately before Copy. Pressing it wraps the long lines; pressing it again makes them scroll. Pressed, it is the yellow sticker of a pressed toggle, as a `PanelToggleAction` is ([Panel](../panel/panel.md#states)), and like every selected control it keeps that look under the pointer ([States](../../../../../design/foundations/states.md#hover-and-press)): lit means the lines wrap.
- **The choice is remembered.** People who wrap one block want the next one wrapped too, so the app holds the choice (`wrap` and `onWrapChange` on every block in its messages) and keeps it on the device: every code block in every message follows it, after a reload and in another channel, until they press the toggle again. Without `wrap`, a block holds its own choice, and only until it unmounts.
- **The toggle appears only while a line is wider than the block.** When every line fits, wrapping changes nothing, and a toggle that does nothing when pressed is noise in every short snippet. `CodeBlockPre` measures the lines as they would be unwrapped, again whenever the block resizes or its code changes, so a block that a narrower window makes too narrow gains the toggle, and one that becomes wide enough loses it.
- **Actions in the body show on hover with a mouse, and always on a touch screen.** Without a header the actions float over the code, so with a mouse they appear only while the pointer is on the block or focus is in it, at once, without a fade ([Motion](../../../../../design/foundations/motion.md)), and the code is read uncovered the rest of the time. A touch screen has no hover, so there they stay. Actions in a header always show.
- After a copy, the copy icon turns into a check, then back after a moment, as in [CopyableCode](../copyable-code/copyable-code.md).

## Content

- Put the file name in the title, with its extension: `raft.config.ts`.
- Leave the header out when there is no file name.

## Accessibility

- Give every `CodeBlockAction` an `aria-label`, such as "Copy code": it is icon-only.
- Announce a completed copy, for example with `aria-live` on the button, so the change of icon isn't the only signal.
- Keep the code in `pre` and `code`, so it is read as code and keeps its whitespace.
- Render the code in `CodeBlockPre`. A long line scrolls inside it, and while it does it is a region the keyboard can reach (`tabindex="0"`, `role="region"`), named by its `aria-label` ("Code" by default; name it after the language, "ts code"): Safari doesn't let the keyboard reach a scroller that can't take focus, and a `pre` with no role can't carry a name. Code that fits adds no Tab stop. It measures again whenever the `pre` resizes or its code changes (highlighting that arrives late, code that streams in), so a line that grows long gets the Tab stop. It shows the inset ink ring on keyboard focus. Actions in the body that are hidden at rest are only transparent: the keyboard still reaches them, and focus on them or on the code shows them. Wrapping is applied to `CodeBlockPre` (a bare `pre` doesn't wrap): a block that wraps doesn't scroll, so it adds no Tab stop, and it measures again when the toggle switches it.
- `CodeBlockWrapToggle` is a Base UI Toggle: a `button` whose `aria-pressed` says whether the block wraps its long lines. raft-ui holds no words, so give it an `aria-label` that names what pressing it turns on, "Wrap Lines", and the same text as its `title`: it is icon-only.

## Rules

- Set code in Space Mono, `text-mono-code`.
- Put the block on `layer-code`, with a `line-hairline` border and `radius-container`.
- Put the actions 6px from the block's corner, 4px apart. In a header they are centered in its 40px and 6px from its end ([Shape](../../../../../design/foundations/shape.md#inside-a-frame)). Without a header they float over the code at the body's top right, and the block is at least tall enough to keep 6px under them. Put `CodeBlockActions` first in the body, immediately before the code: the two share the body's first row, and anything else in the body (a "Show all" under the code) takes a row of its own below:
  - The code keeps the block's whole width under them, wrapping or scrolling: no column or room is kept for them. A column of their own left that width empty down the whole block, so a wrapped command turned into a tall narrow strip beside an empty one, and making room beside the first lines only still read as a gap (artin, 2026-12-10). GitHub, and most code views since, float the buttons over the code the same way; artin chose it over a header bar for message code.
  - They sit on the code's own surface (`layer-code`, with 8px of it before the first button), so the text under them doesn't show through, and they stay in the corner while the code scrolls sideways under them.
  - The cost: while they show, they cover the end of the first line or two. With a mouse they show only on hover or focus ([Behavior](#behavior)), so the code is read uncovered; on a touch screen they always show, and people scroll or wrap to read that end, or copy it.
- Give code in a message the wrap toggle, and hold its choice in the app: pass the same remembered `wrap` and its `onWrapChange` to every block in the messages. Render its code in `CodeBlockPre`: the toggle shows only when `CodeBlockPre` has measured a line wider than the block, so without it the toggle never appears. Keep code that is read as code (a diff, a full code view) scrolling, with no toggle.
- Put the wrap toggle immediately before Copy, so Copy stays in the corner where people reach for it.
- Draw the wrap toggle with Lucide `wrap-text` (`text-wrap` is the same drawing), the same in both states: the line that turns back is the wrapping that pressing it turns on, as on the Wrap Lines switch of editors. It is a pressed toggle, so the yellow sticker says the lines wrap, as on a `PanelToggleAction`; don't fill the icon or swap in a second drawing ([Iconography](../../../../../design/foundations/iconography.md#meanings): one icon per concept, outline only).
