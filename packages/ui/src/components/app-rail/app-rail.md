---
title: AppRail
summary: The leftmost desktop column, on the frame, under the web top bar — the product's destinations at the top, help and settings at the bottom.
status: stable
aliases: [Rail]
layer: core
category: navigation
related: [sidebar, mobile-nav, tooltip, notification-center]
---

# AppRail

AppRail is the desktop's leftmost column of destinations, on the yellow frame, under the web top bar. The product's destinations are at the top, and help and settings sit at the bottom; the server and the bell are in the top bar ([Page structure](../../../../../design/patterns/page-structure.md#the-web-top-bar)). Selecting a destination fills the [Sidebar](../sidebar/sidebar.md) next to it.

```example
app-rail/compositions/with-top-bar
```

## When to use

| Situation                              | Use                                      |
| -------------------------------------- | ---------------------------------------- |
| A product's destinations on desktop    | AppRail                                  |
| The same destinations on a phone       | [MobileNav](../mobile-nav/mobile-nav.md) |
| What the selected destination contains | [Sidebar](../sidebar/sidebar.md)         |

Which destinations a product has, and in which order, is on its own page ([Raft Chat](../../../../../design/products/raft-chat/README.md)).

## Anatomy

- `AppRailRoot`: the column, on `layer-frame`, with a `line-seam` along its right edge.
- `AppRailHeader`: the header-height row at the top, holding the workspace tile. Its seam lines up with the sidebar's and the panel's ([Page structure](../../../../../design/patterns/page-structure.md#headers)). It is left out when the web top bar is shown.
- `AppRailNav`: the destinations.
- `AppRailItem`: one destination: an `AppRailItemIcon` with a 20px icon, and an `AppRailItemLabel` with its name. An App's item shows the App's registered icon instead, inside the same 36px item and sticker: its monochrome icon if it has one, otherwise its logo, 20px with a 5px radius.
- More: the last item of `AppRailNav`, an `AppRailItem` with `ellipsis` that opens a [DropdownMenu](../dropdown-menu/dropdown-menu.md). It holds the places that don't fit the window, the places not on the person's list, and Edit navigation bar ([Navigation](../../../../../design/patterns/navigation.md#the-persons-places)).
- `AppRailItemAttention`: the pink pixel on an item, with text for assistive technology. It is built on `AppRailItemIndicator`.
- `AppRailItemBadge`: a count in the same corner. Not recommended, and to be removed: a rail icon shows only the dot, never a number ([Badge](../badge/badge.md#rules)).
- `AppRailFooter`: notifications, help and settings. Notifications sit here only when there is no web top bar; with it, the bell is in the top bar ([Navigation](../../../../../design/patterns/navigation.md#structure)).

Without the web top bar (an older desktop build, the app embedded in another host, a server's public page), the rail has its header with the workspace tile, search is a destination and the bell sits in the footer:

```example
app-rail/compositions/without-top-bar
```

## Variants

| Variant              | Use for                                                                                                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Icons only (default) | Every product today. 48px wide plus the seam with 36px items on a desktop, 56px plus the seam with 40px items on a touch screen, and each item's name appears in a tooltip to its right                                                                |
| Icons with labels    | Names under the icons, in `text-label` (bold when selected). 68px wide plus the seam; each item is 60×52px, and the selected sticker wraps the icon and the label. The footer tools keep icons only, because "Notifications" doesn't fit under an icon |

The product ships the icons-only rail, and raft-ui implements only that one ([Open questions](../../../../../design/decisions/open-questions.md#settled-by-the-product)). A labeled rail needs 68px plus the seam to fit names such as Computers ([Spacing](../../../../../design/foundations/spacing.md#heights)).

## States

- Selected: a sticker on the frame, white in light mode and yellow in dark mode ([States](../../../../../design/foundations/states.md)).
- Leaves Raft: where this click on an App's item won't open the App in Raft, a ↗ (`ArrowUpRight`, 12px, in the text's color, the size TextLink's mark has at 14px) sits over the bottom right corner of the App's icon, clear of the attention dot's corner ([Links that leave Raft](../../../../../design/patterns/navigation.md#links-that-leave-raft)). That is the web, where it opens a new browser tab, and a desktop app with no conversation to open it beside, or with no tabs. Where the click opens it in Raft, the item has no mark (AppFather, Kirby, Jasper, 2026-11-24, #proj-workspace:#415).
  - An App's icon is any image, so cut the icon's corner away under the mark with a mask rather than paint a plate over it: the hover and selected fills then show through as on the rest of the item, and the mark reads on any icon.
  - An App's item takes the selected sticker only when the App fills the main area. Until then it never does: opened in a browser tab the person isn't in Raft, and opened beside a conversation the main area is Chat, which stays selected.
- An App's monochrome icon: an App may register a single-colour shape besides its logo, and Raft draws it like its own icons, wherever it draws its places as glyphs: the rail, More, Edit navigation bar and the phone's places list. Everywhere else (avatar, cards, link previews, Marketplace) keeps the logo (AppFather, Kirby, 2026-12-09, #proj-apps:#152).
  - Draw it in a 20px box with no radius and no plate, in the item's color (`currentColor`, as a mask), so it hovers, presses and takes the selected sticker as Chat does in both themes. In More and Edit navigation bar it takes that list's icon size.
  - Keep its shape in the centered 5/6 of the box, as a Lucide icon keeps 2px clear on its 24px grid, so it has the same optical size as its neighbors. Raft stores it that way: the shape fitted into 80px of a 96px square.
  - Under the ↗ mark, intersect the icon's mask with one that leaves the corner out (`mask-composite: intersect`, as `scroll-area.css` does) rather than paint a plate. Not `exclude`: that fills the icon's empty space.
  - In the App's settings, preview it on a light and a dark rail item, not as the uploaded file.
- Attention: one pink pixel at the top right of the icon, never a count. The selected item never shows it, with no exception. An App's item shows no attention dot until Apps can report one.
- Hover and press lay `fill-frame-medium` over the item, the medium tier on the frame ([Hover and press](../../../../../design/foundations/states.md#hover-and-press)). The selected item doesn't change on hover.

## Behavior

- Space every item, in the nav and in the footer, the same way: with a mouse 36px items (`rail-item`), 4px apart, 6px from both ends of the rail; on a touch screen 40px items, 6px apart, 8px from both ends. Don't wrap the footer tools in fixed-height cells.
- Under the header, start the first item as far below the header's seam as the rail's ends: 6px with a mouse, 8px on a touch screen, the same as under the web top bar and at the bottom of the rail, so the rail has one inset.
- With the web top bar, the rail has no header and the server moves to the top bar, as the workspace button ([Page structure](../../../../../design/patterns/page-structure.md#the-web-top-bar)).
- In a window shorter than 600px, the rail shrinks with the headers ([Responsive layout](../../../../../design/patterns/responsive.md)), and its items keep 6px from both ends.
- While an item is being dragged, open nothing on hover, neither tooltips nor the notifications popover (Help never opens on hover: it opens on a press), except More, the rail's last item: held over it for a short pause, it opens its menu, so the item can be let go in it (not for a place that can't be removed, which only shows its refusal) ([Navigation](../../../../../design/patterns/navigation.md#the-persons-places)). The only message is the drop's own, such as "Chat and Activity stay on the rail" ([Drag and drop](../../../../../design/patterns/drag-and-drop.md#refused-places)).
- When the window is too short for every item, the last places go into More, in order, at the top of its menu. More stays last and visible, takes the selected sticker when the current place is inside it, and its dot when a place inside it has one. While its menu or popover is open, More, Help, the bell or any item that opens one holds `fill-frame-medium`, from its own `aria-expanded` as the trigger: what it opened floats, so it is not a place, and `selected` stays for where the person is. Don't pass `selected` or `aria-pressed` for an open popup ([Open](../../../../../design/foundations/states.md#open)).

## Content

- Name every item, even in the icons-only rail. Names are in sentence case ([Typography](../../../../../design/foundations/typography.md#casing)).

## Accessibility

- `AppRailNav` renders a `nav`. Name it with `aria-label="Primary"`.
- `AppRailItem` renders the Base UI Button; `selected` sets `aria-pressed`. For an item that navigates, render a link (`render={<a href="…" />}` with `nativeButton={false}`) and set `aria-current="page"` on the selected one: raft-ui sets neither on a link.
- `AppRailItemLabel` is visually hidden and names the item. Repeat the name in a [Tooltip](../tooltip/tooltip.md) on the right for pointer users.
- Say the ↗ in the item's name, after it: "Stamp (opens in a new tab)". The mark itself is `aria-hidden`.
- Say the attention dot in the item's name with `AppRailItemAttention`'s `title`: "Activity, new". The pixel itself is `aria-hidden`.
- Name the workspace tile after the server and what it does: "Raft HQ, switch server".

## Rules

- Make the workspace tile ink with the server's initial in yellow. It hovers, presses and shows its open list with `overlay-sticker-ink-medium` (6% paper), since ink laid over ink doesn't show ([Hover and press](../../../../../design/foundations/states.md#hover-and-press)). It opens the server list next to the tile ([Built from existing parts](../../../../../design/components/overview.md#switching-servers)). In the mobile apps' desktop mode the tile is the only server entry and opens the phone server tab's popover instead, with no row for the server's pages: Members is on the rail, Settings at its bottom, and Computers in Settings ([Navigation](../../../../../design/patterns/navigation.md#the-server-in-the-apps-desktop-mode), [Raft Chat](../../../../../design/products/raft-chat/README.md#the-server-tab)).
- Make an App's item the one piece of Raft's chrome that says which App fills the main area, since Raft draws no head over it (AppFather, 2026-11-24, #proj-workspace:#415): show the App's registered icon, its name in the tooltip, and give it a [ContextMenu](../context-menu/context-menu.md) with the App's actions first (Reload and Copy link, as in a pushed App page's ⋮, then App details; no Open in browser: the system browser isn't signed in to Raft, Lagoon, Kirby, 2026-11-24, #proj-workspace:#415), then Move up, Move down and Remove from navigation bar, then Edit navigation bar. Move up is disabled on the first place and Move down on the last. Raft's own places have the last two groups only, and Chat and Activity, which move but can't be removed, have no Remove from navigation bar; every action stays reachable without the menu, from More's Edit navigation bar ([Navigation](../../../../../design/patterns/navigation.md#the-persons-places)). Reload is there only once the App fills the main area; an App opened in a browser tab or beside a conversation has nothing on the rail to reload.
- Give the places in More the same context menu as on the rail. A place on the list that didn't fit keeps Move up, Move down and Remove from navigation bar; a place under More places, not on the list, has Add to navigation bar instead. A plain click opens the place, so adding one is never in its way (AppFather, Kirby, 2026-11-24, #proj-workspace:#415).
