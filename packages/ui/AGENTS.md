# `packages/ui` Component-Library Contract

These rules apply to production component-library code under `packages/ui` and extend the repository-level architecture rules.

What components look like is set by the Raft Design System in [`design/`](../../design/README.md)
(see the root `AGENTS.md`). How this package implements its type and colour — font families, the
size ladder, the colour tiers, and the note-colour rule — lives in
[Typography](../../design/foundations/typography.md). Read it before touching type scales, colour
tiers, or family classes.

## What Belongs Here

- Business-agnostic visual primitives and compound parts.
- Reusable headless interaction behavior built on `@base-ui/react`.
- Component styling expressed through `tv()` recipes and semantic tokens.
- Accessible defaults, native props, refs, `render` substitution, and stable `data-slot` protocols.
- Stable UI semantics such as size, density, visual variant, tone, placement, disabled state, and native ARIA state.

Generic interaction state may live here when the component owns the behavior: open/closed, focus, keyboard navigation, selection collections, and controlled/uncontrolled value. Base UI should own this behavior whenever it provides the matching primitive.

## What Does Not Belong Here

- Product copy, i18n text, policy decisions, permissions, or entity-specific labels.
- Product-selected icons or actions whose meaning belongs to chat, tasks, files, notifications, or another workflow.
- Router, query, store, mock-data, or product-entity dependencies.
- Upload, saved, followed, muted, task, delivery, notification, or other product workflow state.
- Public catch-all `kind`, `state`, or `emphasis` props that choose materially different structures.
- ARIA widget roles without the corresponding focus, keyboard, collection, and close behavior.

Discriminated unions remain valid for internal implementation and application-domain data. The restriction is against hiding visible UI structure behind a generic public component prop.

## API Shape

- Use `children` for visible content.
- Use explicit compound parts for named regions or structural alternatives.
- Preserve native element props and names whenever possible.
- Use `onXxx` and `onXxxChange` for coordination.
- Use native `aria-pressed`, `aria-current`, `disabled`, and Base UI data attributes instead of duplicate styling-state props.
- A styling-only API must be named as a visual slot, such as `SuggestionList` or `SuggestionOption`; it must not imply that it implements a combobox or menu state machine.

## Product-State Styling

When a consumer-owned state needs a visual treatment, expose semantic parts rather than owning the workflow:

```tsx
<MessageAttachmentCard>
  <MessageAttachmentBody />
  <MessageAttachmentLoadingBar />
  <MessageAttachmentPendingIndicator />
  <MessageAttachmentErrorOverlay />
</MessageAttachmentCard>
```

The consumer decides which state part exists. Recipes may derive styling from explicit `data-slot` structure with `has-*` selectors. The root must not require `state="pending"` or equivalent business props.

## Styling Ownership

- Reusable typography, letter spacing, spacing, sizing, colors, hover/active/disabled behavior, and light/dark differences belong in the component recipe.
- Group recipe classes by layout, typography, surface, interaction state, and child/slot relationship.
- Do not rely on docs classes to complete the component's intended appearance.
- If deleting a docs `className` makes the component itself incorrect, move that styling into the appropriate UI recipe or add a semantic part.

## Selector Cost (WebKit)

Every iOS browser is WebKit, and WebKit pays for some selectors that Chromium does not. Rules that keep long lists (a chat timeline, a sidebar, an inbox) smooth on iOS:

- **Space and rules between siblings use `stack-y-*` / `stack-x-*` and `rule-y` / `rule-x` / `rule-<colour>`** (styles.css), never Tailwind's `space-*` / `divide-*`. Tailwind v4 compiles those to `:where(.x > :not(:last-child))`.
- **No rule may end in an unanchored structural pseudo-class:** `> :last-child`, `:not(:last-child)`, `* :first-child`, `[&>*:first-child]:…`. WebKit tests such a compound against every element and marks every parent as depending on its first or last child; appending or removing a child at the end of any container then restyles the previous last child's whole subtree (measured: 180-430ms under a 10k-element timeline). Put the variant on the element it styles instead (`last:mb-0`, `not-first:before:…`), where its own class anchors it.
- **`:has()` styles only the element it sits on** (see `no-ancestor-has.test.ts`).
- `no-unanchored-structural.test.ts` compiles every class the package and the docs app use and fails on either shape.

## Base UI, Overlays, and Portals

- Use Base UI for dialog, menu, dropdown, tooltip, popover, combobox, selection, focus, and collection behavior when a matching primitive exists.
- Menu-like children must register as the corresponding Base UI item; arbitrary buttons inside menu content do not participate in keyboard collection behavior.
- Preserve Base UI portal/container props through wrappers.
- Leave anchor tracking on: a positioner wrapper passes `disableAnchorTracking` through without a default of its own and defaults `positionMethod="fixed"`, so Base UI keeps the popup on its trigger when any ancestor scrolls or the layout shifts ([Elevation](../../design/foundations/elevation.md#popups)). A wrapper default of `true` left every Select, Popover, Combobox, PreviewCard and NotificationCenter at its opening coordinates while the page scrolled. Keep Select's `alignItemWithTrigger` off as well: in that mode Base UI turns tracking off and counts on its scroll lock, which only locks the document, so the list detaches wherever a pane scrolls instead (the docs site, the web app).
- Handle `data-anchor-hidden` on every anchored positioner (`ContextMenu` is the point-anchored exception): apply `data-anchor-hidden:invisible data-anchor-hidden:pointer-events-none` (or `[data-anchor-hidden]` CSS) and wire `usePopupAnchorDismiss` so focus-holding/disclosure popups with a DOM trigger (`Popover`, `DropdownMenu`, `Select`, `Combobox`, `ComboboxSelect`, `NotificationCenter`) close and return focus to their trigger when the anchor is clipped or removed, while hover-only popups (`Tooltip`, `PreviewCard`) stay hidden while clipped and close only when the anchor unmounts or collapses to 0×0, and virtual-anchor popups, `CoachMark`, and `ToastPositioner` hide while clipped so scrolling back restores them without ending the tour or clearing the selection. Spread `usePopupCollision`'s result on the positioner: it keeps the attribute off while the iOS keyboard pans the page, when it is wrong, so a recipe needs no check of its own. Any virtual anchor helper (e.g. `createTextSelectionAnchor`) must supply a live `getBoundingClientRect()` and a `contextElement` inside the scrolling container by default.
- Do not introduce a package-specific portal provider when the primitive's container API solves the ownership problem. `PortalContainerProvider` (`lib/portal-container.tsx`) is the one there is, for a subtree rendered into another document, which no per-overlay `container` reaches ([Popover › Rendering in another window](src/components/popover/popover.md#rendering-in-another-window)): a new `…Portal` part resolves its container with `usePortalContainerProps` (a `FloatingPortal` part nests, a `FloatingPortalLite` one doesn't), a new `createPortal` defaults to `usePortalContainer() ?? document.body` (or `useOverlayPortalNode()` for a layer that must stack with the overlays), and overlay code that reads the window or the document (sizes, listeners, `matchMedia`, `requestAnimationFrame`, `instanceof HTMLElement`) takes it from the element through `ownerDocument` / `ownerWindow` (`lib/owner-window.ts`).

## Exports and Graduation

- Keep component-local exports in the component `index.ts`.
- Export active migrations through `packages/ui/src/wip.ts` while their contract is still being refined.
- Promote a component to the stable package surface only after its API, docs compositions, and consumer usage have stabilized.

## Review Checklist

- Is every public concept business-agnostic?
- Does Base UI own available headless behavior?
- Does the public API expose structure instead of hiding it behind `kind/state/emphasis`?
- Are product copy, icons, policy, and workflow state outside the package?
- Are reusable styles entirely owned by tokens and recipes?
- Does any selector end in an unanchored structural pseudo-class, or use `space-*` / `divide-*` (see Selector Cost)?
- Do wrappers preserve native props, refs, element substitution, data attributes, and portal control?
- Does every ARIA role have the behavior it promises?
