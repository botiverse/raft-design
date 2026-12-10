---
name: technical-overview
description: "raft-ui's technical foundations, package contents, and integration contracts."
---

# Technical overview

## Foundations

`raft-ui` provides shared CSS foundations and a React 19 component library built on Base UI, Tailwind CSS v4, and tailwind-variants; the foundation also works with plain HTML and CSS. It has one visual language, Raft, with light, dark, and system modes.

## Package contents

| Entry                               | Contents                                |
| ----------------------------------- | --------------------------------------- |
| `raft-ui`                           | Stable components, providers, and hooks |
| `@botiverse/raft-ui/cn`             | Class merger                            |
| `@botiverse/raft-ui/wip`            | Experimental exports                    |
| `@botiverse/raft-ui/foundation.css` | Native CSS theme variables              |
| `@botiverse/raft-ui/styles.css`     | Tailwind integration                    |
| `@botiverse/raft-ui/fonts.css`      | Optional web fonts                      |
| `@botiverse/raft-ui/lint`           | Lint plugin with the DS rules for apps  |

Component declarations live in `dist/index.d.mts` (see [API lookup](./lookup.md)). Version-matched Markdown guides and optional `raft-ui-guide` / `raft-ui-critique` / `raft-ui-review` skills ship in `skills/`.

## Plain HTML

Link or inline `dist/foundation.css`; no build is required. Optional `fonts.css` supplies web fonts.

```html
<link rel="stylesheet" href="./foundation.css" />
<style>
  body {
    background: var(--layer-canvas);
    color: var(--foreground);
  }
  article {
    border: 2px solid var(--line-seam);
  }
</style>
```

`.light` / `.dark` set the mode; otherwise the document follows the system. The foundation defines variables, not component markup or interactions.

## React stylesheet contract

```css
@import "tailwindcss";
@import "@botiverse/raft-ui/styles.css";
@source "../node_modules/@botiverse/raft-ui/dist/**/*.{js,mjs}";
```

`@source` is relative to this CSS file and must resolve to the installed package for Tailwind to generate its utilities.

Import optional fonts from the app entry, not inside global CSS (`fonts.css` contains a web-font `@import`):

```ts
import "@botiverse/raft-ui/fonts.css";
```

Custom fonts use `--heading-font`, `--sans-font`, and `--mono-font`.

## Providers

| Provider          | Responsibility                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- |
| `ThemeProvider`   | Color mode, persistence, document mode synchronization, and the input modality that keeps focus rings to the keyboard |
| `TooltipProvider` | Shared tooltip behavior when using Tooltip                                                                            |
| `ToastProvider`   | Toast manager when using the toast API; see the [Toast](https://raft-design.botiverse.build/components/toast.md) page |

`ThemeProvider` defaults to light mode. `mode` / `defaultMode` select `light`, `dark`, or `system`; `onModeChange` reports changes. `storageKey` persists an uncontrolled mode.

`useTheme()` exposes `mode`, `resolvedMode` (`light` or `dark`, with `system` resolved), and `setMode`.

## Mode and portal boundaries

- `ThemeProvider` synchronizes `document.documentElement` by default. Nested scopes need `syncDom={false}` and the matching `light`/`dark` class on their root.
- Focus rings show only after keyboard navigation, not after a click, a tap or typing. `ThemeProvider` installs the tracker (`data-input-modality` on `document.documentElement`); an app without it calls `installInputModality()` once on the client. Draw an indicator with `focus-visible:shadow-focus` (`has-focus-visible:shadow-focus` on a group); one that is not the token takes the `keyboard:` variant (`focus-visible:keyboard:outline-2`). See [States](https://raft-design.botiverse.build/foundations/states.md#focus).
- Base UI overlays portal to `document.body`. An app root with `isolation: isolate` keeps its stacking contexts below those surfaces. Embedded previews can use `portalProps.container` (toasts: `ToastProvider portalContainer`) to keep overlays inside their scope. A subtree rendered into another window's document (`createPortal` into a `window.open` window) wraps itself in `PortalContainerProvider container={thatDocument.body}`, and mounts its own `ToastProvider` with its own `toastManager` to show toasts raised there with `useToast()` ([Popover › Rendering in another window](https://raft-design.botiverse.build/components/popover.md#rendering-in-another-window)).
- SSR apps with persisted mode need to restore it before first paint to avoid a theme flash.

What floats and how popups are positioned is in [Elevation](https://raft-design.botiverse.build/foundations/elevation.md); which overlay to use is in [Choosing a component](https://raft-design.botiverse.build/components/overview.md#overlays).
