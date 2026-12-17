---
title: Page structure
summary: The regions of a phone page and a desktop screen, the head, toolbar and list of a page of a list, how they are layered from the frame inward, and the rule of one line between regions.
redirectFrom: [decisions/0004-title-on-every-top-level-page, decisions/0032-web-top-bar]
---

# Page structure

Every Raft screen is built from the same regions, so people who know one product know where things are in the next. On a phone, a page is either a top-level page with the tab bar or a pushed page that covers it. On desktop, the web top bar runs across the top, and under it the regions run from left to right: rail, sidebar, main area, and a side panel when one is open. Color steps down from the outside in, and two regions are always separated by exactly one line.

## When it applies

Every screen of every Raft product. Which destinations a product has, and what each screen shows, is on the product's own page ([Raft Chat](../products/raft-chat/README.md)). How the regions change with width is in [Responsive layout](./responsive.md).

## Structure

### Phone

| Page | Top | Middle | Bottom |
| --- | --- | --- | --- |
| Top-level page: a destination on the tab bar | The tab header, on the yellow frame: the status bar, then one 56px navigation row (`PanelSectionHeader`) with a seam under it. The page's name in `text-headline` from the column's margin (`--column-margin`: 20px over a column of list cells, as on Home and Activity, else 16px; [Lists](./lists.md#one-edge)), and up to one subtitle line under it (counts in Space Mono), the two centered as a group in the row; at most one icon button at the end. A page of a list puts its toolbar under it, on paper with a seam below ([A page of a list](#a-page-of-a-list)) | A list straight on paper, or inset groups | The tab bar ([MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md)) |
| Pushed page | The page header: a white top bar, 56px, with a seam under it (`PanelHeader`, [Panel](../../packages/ui/src/components/panel/panel.md)): Back (a 44px target), the title and an optional subtitle, and at most two icon buttons on the right for this page's actions | The content | The composer on pages that can send a message; nothing on other pages, because the page covers the tab bar |
| Overlay | — | A menu (press and hold, to act on one thing), a select list (to pick a value), a popover (a short list, such as Working now, the notifications or the server list), a dialog (to confirm), a bottom sheet (a short explanation, such as adding Raft to the Home Screen) | Unchanged: an overlay leaves the tab bar as it is |

- Make every phone page one of the two kinds; there is no third ([Navigation](./navigation.md#going-back)). A destination's first page is a top-level page. Everything opened from a page is a pushed page: a channel, a direct message, a thread, task details, a server page opened from the server tab (Artifacts, Members, Computers, Apps, Settings), a profile, a settings page, anything opened from search results, and a gate page in front of a feature.
- Give every top-level page the same top: the 56px navigation row, nothing above or below it but the page's toolbar. No large title, and no icon tile before the name: the tab bar already shows the page's icon, selected, and on a phone the 53px a large title takes belongs to the content. Decided on 2026-10-21 (stdrc, artin); the mobile app and the phone web are the same.
  - One exception: a Raft App opened from its own tab ([Navigation](./navigation.md#the-persons-places)). The App's page is the content and draws its own top, so Raft draws no 56px row over it: a second head saying the App's name over the App's own would be one "where am I" too many (Lagoon, 2026-11-24, #proj-workspace:#415). The web view starts below the top safe area, and the status bar's strip is Raft's, `layer-canvas` on the first frame and the page's theme-color once it has loaded. The tab bar, with the App's icon selected, says where you are. That holds while the page is on the App's own origin. On another origin (a sign-in page, a payment step) a pushed page's head appears over it: "← Back to <App>" and the site's domain in ASCII (punycode) form, with no App icon and no sign-in. It pushes the page down, never covers it, and folds away once the page is back on the App's origin; Back to <App> opens the App's home page. Coming back to the tab from elsewhere keeps the page as it was (Lagoon, Kirby, 2026-11-25, #proj-workspace:#415; desktop: [Navigation](./navigation.md#where-raft-isnt-signed-in), rules 6 and 7).
- Draw the seam under the navigation row on every top-level page, with or without a toolbar, so the tops of all top-level pages match.
- Pin the navigation row and the toolbar together while the content scrolls under them. What a page of a list puts in its toolbar is in [A page of a list](#a-page-of-a-list).
- Let the color of the top say which kind of page it is: yellow (in dark mode, the frame's dark layer) on a top-level page, white (in dark mode, the page's background) on a pushed page. Yellow means the person is at the root of a tab; white means they have entered a page.
- Draw both tops with Raft's own parts, the same on phone web, iOS and Android, never with a platform's navigation bar ([Navigation](./navigation.md#what-each-platform-draws)). No large title is Raft's rule, whatever a platform's default is.
- On the first top-level page, the server switcher takes the name's place and the bell sits at the end. Put the bell and the working summary on no other top-level page.
- On the Search tab, the search field takes the name's place in the navigation row: 16px from each side, with a search icon at its start and a clear button at its end once there is text ([InputGroup](../../packages/ui/src/components/input-group/input-group.md)). Its filters go in the filter row, as on every page. How it behaves is in [Navigation](./navigation.md#search-on-a-phone).
- Before a pushed page's title, a channel may show its location tile and a direct message the other person's avatar. A page whose top is a search field shows none.
- Show the name and the subtitle as soon as the page opens; never hide them until the list scrolls.
- Make the page's name its one level-1 heading. On the first page and on Search, where the switcher or the field takes its place, give the page a visually hidden level-1 heading with its name.
- Make the status bar and the browser's theme color follow the top: the frame on a top-level page, paper on a pushed page, so the page runs to the top edge of the screen.

```example
app-shell/compositions/mobile-root
```

### Desktop

The web top bar, then from left to right:

1. The rail ([AppRail](../../packages/ui/src/components/app-rail/app-rail.md)): yellow, icons only.
2. The sidebar ([Sidebar](../../packages/ui/src/components/sidebar/sidebar.md)): cream, resizable.
3. The main area: white, with a panel header and its content ([Panel](../../packages/ui/src/components/panel/panel.md)).
4. A side panel, when one is open.

The widths are in [Spacing](../foundations/spacing.md#layout-widths).

```example
app-shell/compositions/responsive
```

#### The web top bar

The web app adds a frame-colored top bar above the rail from 768px, with search in its center. It is part of the frame, not content, so it is yellow like the rail, and yellow still goes only on the frame. The desktop app's title bar is the same bar, at every width.

Build it with [WebTopBar](../../packages/ui/src/components/web-top-bar/web-top-bar.md), which holds the height, the seam and the three alignments below; the product puts its controls in its start, center and end. WebTopBar renders at every width, so the desktop app's title bar can use it in a narrow window: the web app renders it only from 768px.

```example
web-top-bar/web-top-bar
```

- Make it 44px high, the desktop header: 34px items with 5px above and below, `layer-frame`, with a `line-seam` along its bottom edge (48px on a touch screen: 36px items with 6px). It keeps its height in short windows.
- Put the workspace button and the workspace strip on the left, the search field in the center, and who is working and the bell on the right. Keep the search field centered on the window, whatever the two sides hold: a side never covers the field and the field never covers a side, so fit each side in half of what the field leaves. At 768px the field is 360px (`SearchTrigger`'s smallest) and each side has 204px, its end inset included; a side holding more moves the field toward the other side; when the two sides together leave less than 360px, the field narrows, down to 160px, and past that the bar overflows.
- Make every control in it a frame item (`frame-item-height`: 34px with a mouse, the control height, and 36px on a touch screen), with the header air above and below (5px with a mouse, 6px on a touch screen). Align the workspace button with the rail's buttons, as far from the left edge as on the rail (6px with a mouse, 8px on a touch screen). End the icon box of the last icon on the right, the bell's, on the column margin from the right edge (16px with a mouse, 20px on a touch screen), on the same line as the last icon of the header under it; its button hangs past that line by its icon inset (7px with a mouse, 8px on a touch screen) ([Alignment](../foundations/alignment.md#the-ends-of-a-header)).
- In the desktop app, put Back, Forward and History after the workspace strip, and the update button before who is working. The web app puts its own new version there too, as the same update button with the pink pixel: it reloads the page onto the new release. Its accessible name starts with the word on screen, "Update: a new version is available", so a person using voice control can say "click Update" (WCAG 2.5.3). When the end of the bar has no room for its label, at 768px with who is working and the paused-notifications moon beside it, it shows only its `refresh-cw` icon, with Update in its tooltip, as a toolbar's secondary action gives way ([Responsive layout](./responsive.md#the-toolbar-over-a-list)); with no room for the icon either, it goes to the banner in the toast's place ([Feedback](./feedback.md#errors-by-scope)). It covers nothing and moves nothing, and a person reaches it when they are ready; a strip floating over the top of the page covered the search field under it, and below the bar it would cover the panel headers (Scout and Jasper, 2026-11-11, #triage:1ce24cc5). Leave room for the window's own buttons (the macOS traffic lights on the left, the Windows caption buttons on the right), and keep the search field centered on the window, not on what is left between them.
- Don't count on the update button being clicked. The aim is that everyone runs the new release, and a louder button would still wait for a click. So the web app applies a new version by itself at a moment when nothing can be lost: the tab is in the background, or the person has been away for 5 minutes, and nothing unsaved is open (no attachment or upload waiting in a composer, no message being edited, no open dialog, form or menu). Composer drafts are stored on the device, so they come back after the reload. The desktop app can't reload this way: it runs the web app bundled inside it, so only its own updater updates it, and it installs a downloaded update when the app quits (on macOS it keeps the install the system has prepared; on Windows and the AppImage it installs silently). It doesn't install on a quit that a shutdown or a log-out causes, never shows a failed install, and tries again at the next quit; the deb package, whose install asks for the system password, stays with Restart to Update. Many people never quit the app (closing the window on a Mac, or the tray on Windows and Linux, leaves it running), so a downloaded update not installed within a day also shows the same banner once, with Dismiss and Restart to Update (Samuel, 2026-11-12, #triage:1ce24cc5). Only when a day passes without such a moment does the web app also show the banner in the toast's place, once, with Dismiss and Update, the one it shows where there is no top bar. Don't make the button pink, which is the screen's primary action and would compete with Send, and don't pulse its pixel: status doesn't loop ([Motion](../foundations/motion.md#principles)) (cindyz, 2026-11-12; Scout and Jasper, #triage:1ce24cc5).
- Reserve the window's own controls through the frame insets, never with a fixed number. A shell that draws native controls over the page publishes them on the root element: `--raft-frame-inset-start` (the macOS traffic-light corner), `--raft-frame-inset-end` (the Windows caption buttons' corner, from the Window Controls Overlay geometry) and `--raft-frame-inset-top` (the height of the band those buttons cover). The start and end insets are the band's two corners and reach no lower than it. Only a platform that draws them sets them, and not in full screen; the web sets none, so they read 0. The bar pads its ends by them; nothing in the page is drawn, positioned or opened into them: the theme strip stays clear of `--raft-frame-inset-end` and a tooltip flips away from `--raft-frame-inset-top` ([Tooltip](../../packages/ui/src/components/tooltip/tooltip.md)). The insets are logical, and everything that keeps clear of them is in [Frame insets](#frame-insets).
- With the top bar, the rail has no header and the sidebar has no header: the rail's first destination and the sidebar's first row are 8px below the top bar's seam.

#### Headers

- Make every header under the top bar (the panel header, a side panel's header, a drawer's header) the header height, 44px on a desktop, so their bottom seams line up across the screen. Heights are in [Spacing](../foundations/spacing.md#heights).
- Without the top bar (an older desktop build, the public page of a server), the rail header and the sidebar header are the header height too (44px with a mouse, 48px on a touch screen from 768px), so their seams line up; with a mouse the rail header is 49px wide, not a square ([Spacing](../foundations/spacing.md#heights)).

### A page of a list

A page of a list is a destination whose content is one list of things: in Raft Chat, Tasks, Artifacts, Members, Computers, Apps and Activity. Every one has the same three layers, top to bottom: the **head** (what the page is and how many), the **toolbar** (what to show, how to show it, and how to add to it) and the **list**. People who learn one page know where everything is on the next; before, the controls were mostly alike, but each page put them somewhere else and at another height (xxchan, 2026-11-10, #triage:36bfa2f8). Which scope and filters each page has is on the product's page ([Raft Chat](../products/raft-chat/README.md#pages-of-a-list)). A channel's side sections, Search, Settings and a toolbar that floats over content have their own rules.

| Layer | With a mouse | On a phone and a touch screen |
| --- | --- | --- |
| Head | The panel header, 44px with its seam: the title and the count | The top of the page, 56px: a top-level page's navigation row or a pushed page's header, with the title and the count |
| Toolbar | One or two lines: 44px for one, 86px for two ([Spacing](../foundations/spacing.md#heights)) | One or two lines: 49px for one, 89px for two |
| List | Starts 12px under the toolbar's seam (`page-top`) | Starts the page inset (16px) under the seam |

- Put the title, then the count, in the head, the count in Space Mono on the title's line. With a mouse, put nothing at the head's end but Expand, while a column is open beside the list. A head is one line, a title and at most one item beside it ([Spacing](../foundations/spacing.md#heights)); the search and the add actions act on the list, so they go in its toolbar.
- Put the search field in the toolbar, right after the scope, never in the head. The search and the filters together decide what the list shows, so they sit together over the list they govern, as in GitHub Primer, Shopify Polaris, Jira and Carbon; in the head the search was the first thing squeezed out when the page narrowed (stdrc asked Jasper to decide from research, #proj-raft-ui:f9756e85, 2026-11-10).
- Order the toolbar from what is shown to how: the scope, the search, Filter; at its end the sort, the grouping and the view switch, then the add actions, the primary action last. Clear all, at the end of the applied filters' line, resets only what is shown, never how ([Computers](../products/raft-chat/computers.md#the-toolbar)). The sort, the grouping and the view are remembered and change least, so they sit at the end, beside the add actions.
- Make the scope a [SegmentedControl](../../packages/ui/src/components/segmented-control/segmented-control.md) at the toolbar's start (Mine and All; All, Humans and Agents), each segment with its count. A scope is a choice between lists of the same things, with the same filters; it saves the line a row of tabs would take, as Polaris puts its view tabs at the start of the same row. Sections with content of their own are [Tabs](../../packages/ui/src/components/tabs/tabs.md).
- Let one thing fill each line of the toolbar, and take at most two lines: the search field on the first, and, only while a filter applies, the applied filters' chips on the second. How it gives way, and why, is in [The toolbar over a list](./responsive.md#the-toolbar-over-a-list).
- Pad the toolbar by the column margin (`--column-margin`), so its first control starts where the list's content starts ([Lists](./lists.md#one-edge)).
- Draw one `line-seam` under the toolbar, and none above it: the head's seam is the line above ([One line between two regions](#one-line-between-two-regions)).
- Pin the head and the toolbar; only the list scrolls. With a mouse the toolbar sits outside the scroller, as the head does, so the scrollbar starts under its seam.
- Build the toolbar with [FitToolbar](../../packages/ui/src/components/fit-toolbar/fit-toolbar.md): one Tab stop, focus in reading order, and its steps measured on its own region.
- Put every filter behind one Filter button, and show the applied ones as chips on a line under the toolbar, with Clear all at its end ([FilterMenu](../../packages/ui/src/components/filter-menu/filter-menu.md), [Select › Filters](../../packages/ui/src/components/select/select.md#filters)). The button opens what the list can be filtered by, then a field's values; a page with one filter opens its values straight away. A button per filter squeezed the search on Tasks at 1280px and scrolled filters out of sight on a phone (Kirby, 2026-12-08, #proj-workspace:35106184; before, a button per filter, Jasper, 2026-11-10, #proj-raft-ui:f9756e85).
- Show an empty or filtered-out list with no button in it: the add action and Clear all are already in the toolbar.

### Foldable phones

A foldable phone (iPhone Duo) has two screens. Its outer screen (466 × 678pt, held upright, wider and shorter than an iPhone) is a phone page with a column the system always keeps on one side for the status bar, the tab bar and the page's controls; it doesn't need turning. Its inner screen, held sideways, is wide enough for two panes and keeps the same column; held upright, it is an ordinary phone.

#### The outer screen {#the-outer-screen-in-landscape}

The system reserves a vertical column on the side of the camera. The side is the hardware's: Raft doesn't choose it, and it doesn't mirror in right-to-left. A web page learns of it through `--raft-frame-column-start` or `--raft-frame-column-end`, not through a frame inset's corner ([Frame insets](#frame-insets)). The page fills the rest of the screen, its top 12pt below the screen's edge to clear the rounded corner ([Frame insets](#frame-insets)), and the column holds what a phone held upright has in its top bar and its tab bar:

| Page | The column | The page |
| --- | --- | --- |
| Top-level page | The tab bar at the bottom, icons only ([MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md#the-vertical-tab-bar)), and the page's actions, at most 4, then the overflow button, downward from the column's top. No Back | The page's name as its first header line: 56px, on paper, with a seam under it; on Home, the server switcher in its place. The filter row under it. No yellow navigation row |
| Pushed page | Back at the top, then the page's actions, at most 4, then the overflow button, downward from it; the tab bar at the bottom, as on a top-level page | The white 56px page header with the title and the subtitle, without Back and without icon buttons: they are in the column |

- Keep the tab bar in the column on a pushed page too, under Back and the page's actions. A tab pressed there returns to that tab's top-level page. On an ordinary phone a pushed page drops the tab bar because a bar along the bottom has no room for it; the column has the height for both, and the system's own apps keep their tab bar in it on pushed pages. "Back or the tab bar, never both" holds on an ordinary phone's horizontal bars only, not in the column (Kirby, Lagoon, 2026-12-17, #proj-mobile:7ac7017e; asked by artin, mobile #4581; [Navigation](./navigation.md#going-back)).
- Put Back (`arrow-left`, a 44pt target) first in the column. The system's edge swipe still goes back, and stays the main way back: don't let anything in the page take a drag that starts at the screen's edge.
- Put at most 4 of the page's actions in the column, and the rest in its overflow menu (⋯). The commands of the page's menu (Follow, Mark as unread, Timeline, Delete) are not page actions: they stay in ⋯ and never move into the column. With 2, the column showed Back and two actions and put the rest in ⋯, though its height holds six or seven (artin, #wg-mobile-sync:#266; mobile #5572, Raft 1.29; it was at most 2 from #859 until then).
- Fit the column in 8 slots at most: Back, the tabs, the page's actions and the overflow button together, so that with 5 tabs the buttons never run into the first tab. Give the slots to Back and every tab first, then to the page's actions, still at most 4, then to the overflow button. When the actions don't fit, the last slot left is the overflow button (⋯) and the rest go into its menu; the attention dot and the screen-reader state of what folds into it move onto ⋯ (Kirby, Lagoon, 2026-12-17, #proj-mobile:7ac7017e; asked by artin, mobile #4581).
- Put the actions at the top of the column on every page: under Back where the page has Back, otherwise from the column's top, the overflow button last (the lowest). The tab bar keeps to the bottom, with the empty space between the two groups; don't crowd them together. This is the order of the platform's own column: it places a page's bar buttons downward from the status bar and keeps the bottom for the tab bar, with no way to put a top-level page's actions beside the tabs, as the system's own apps show; and it gives every page one place for its actions (Kirby, Lagoon, 2026-12-17, #proj-mobile:7ac7017e and #proj-mobile:158c7b17). Until then a top-level page's actions sat just above the tab bar, stacked from the bottom up, to keep Home's bell in the thumb's reach, while the app drew the column itself (sindresorhus, Lagoon, 2026-10-28).
- Draw the column's Back, actions and overflow with a component of their own, not with the [AppRail](../../packages/ui/src/components/app-rail/app-rail.md): the rail holds destinations on the frame, the column holds this page's controls. The column is not the frame, so it is not yellow. The tab bar in it is the platform's own ([Navigation](./navigation.md#what-each-platform-draws)).
- Drop the 56px yellow navigation row from top-level pages, and make the page's name the first header line of the page (artin, 2026-10-28, #wg-mobile). The line is a header like the pushed page's: 56px, on paper (white; in dark mode, the page's background), the name in `text-headline` from the column's margin (20px over list cells, [Lists](./lists.md#one-edge)), and a `line-seam` under it, so a top-level page and a pushed page start their content at the same height and every top-level page's top matches. 44px is a row's or a control's height, not a header's ([Spacing](../foundations/spacing.md#heights)). On Home, the server switcher (the workspace button: avatar, name, chevron) is that line, so the server's name stays on screen when the server tab shows only its avatar. On Search, the search field is that line.
- With no yellow top, the top's color no longer says which kind of page it is; the column says it, with Back on a pushed page and the tab bar alone on a top-level page. The yellow stays in the selected tab's sticker.
- Put the bell in the column on Home, as Home's page action, and on no other page. Search stays a tab.
- End the content and the composer at the column's inner edge, measuring their margin from it ([One edge per column](#one-edge-per-column)): the send button never sits under the column.
- Open the server tab's popover and the notifications beside the column, 8px from its inner edge ([Frame insets](#frame-insets)).
- When the keyboard opens, the tab bar hides, as on any phone ([MobileNav](../../packages/ui/src/components/mobile-nav/mobile-nav.md#behavior)).

#### The inner screen

Held sideways, the inner screen is the sidebar and the main area beside the same system column as the outer screen, with no rail and no top bar ([Responsive layout](./responsive.md#structure)). Held upright, it is 669pt wide, under the apps' 744pt, so it is an ordinary phone: the top bar, and the tab bar at the bottom.

- Keep the destinations in the column, as on the outer screen: the tab bar at its bottom, and no rail. A rail beside the column gave two bars, and navigation that moved from one side of the screen to the other with the fold (Kirby, Lagoon, 2026-12-17, #proj-mobile:7ac7017e); until then the column held only Back and the page's actions, and the rail the destinations (#859).
- Fill the column from the top: Back, then the sidebar's collapse toggle, then the page's actions and the overflow button, downward. The actions keep to the top and the tabs to the bottom, with the empty space between them; don't crowd the two groups together. The column holds 8 slots at most, the toggle one of them, given out as on the outer screen.
- Keep Back and the toggle in their slots on every page, dimmed and inactive when there is nothing to go back to or no conversation open, so the actions under them don't move when a conversation opens or closes. The outer screen doesn't need this: there a top-level page has no Back, and its actions start at the column's top (Kirby, 2026-12-17, taking the mobile app's behavior).
- Put the main area's actions (the conversation's) in the column, and leave the main area's header with no icon buttons, as an outer screen's pushed page has none. Keep the list's own controls (filter, New) in the list's header: they act on the list only.
- Make the server the tab bar's server tab, Search a tab, and the bell Home's page action in the column, on Home only, as on the outer screen ([Navigation](./navigation.md#the-server-in-the-apps-desktop-mode)). The sidebar's header has no server switcher. The server tab's popover keeps the row of the server's pages, as on a phone: with no rail, it is their way in. Don't put a search field above a pane: it searches everything, not that pane.
- Draw no header line over the sidebar's list: the list starts under the frame's 12pt top inset. The 56pt header with the destination's name was there to line up with the rail's top tile, and there is no rail (artin, 2026-12-17, #proj-mobile:158c7b17).
- Keep popups clear of the column, 8px from its inner edge, as on the outer screen ([Frame insets](#frame-insets)).
- Keep everything off the fold ([Frame insets](#frame-insets)).
- Held sideways, give the top edge the frame's 12pt top inset, so the header and the sidebar clear the screen's top corner, as on the outer screen ([Frame insets](#frame-insets)). Held upright, the status bar is the top's inset.

## Rules

### Layers, from the outside in

Yellow (the frame), then cream (the sidebar), then white (content), then white cards with a hairline, then popups (`layer-popover`, a seam edge, the soft shadow). The brand color stays on the outside, so the content people work in is the calmest part of the screen. In dark mode each layer is a lighter dark instead ([Dark mode](../foundations/dark-mode.md)).

### One line between two regions

- Draw exactly one line between two regions, never two side by side: two 1px lines next to each other read as one 2px line.
- Let the region drawn first own the line. The rail and the sidebar draw their right edges, so the conversation or Activity next to them draws no left edge. A side panel attached next to a conversation draws its own left edge.
- Use `line-seam` between regions and `line-hairline` inside content ([Color](../foundations/color.md#lines)).

### Frame insets

A frame inset is part of the screen the shell keeps for itself: the window's own controls on desktop ([The web top bar](#the-web-top-bar)); the system column, the camera and the fold on a foldable phone ([Foldable phones](#foldable-phones)). The shell publishes them on the root element, only where it keeps something and not in full screen; the web sets none, so they read 0. They come in two shapes, each with variables of its own, so that one variable never means two shapes:

| Shape | Variables | What it holds |
| --- | --- | --- |
| A band across the top, with a corner at each end | `--raft-frame-inset-top`, `--raft-frame-inset-start`, `--raft-frame-inset-end` | The top inset is the band's height: the window's title bar on desktop, the 12pt rounded corner on a foldable. The start and end insets are the widths of its two corners, the macOS traffic lights and the Windows caption buttons, and reach only as far down as the band |
| A column down a whole side | `--raft-frame-column-start`, `--raft-frame-column-end` | A foldable phone's system column. Not implemented on the web yet: no shell sets them and raft-ui reads neither, so no web popup keeps clear of a column today |

- Treat the reserved region as physical and the variable as logical. The region is fixed to the hardware (the camera's side, the fold, the caption buttons' corner) and doesn't move with the writing direction. The variables follow the direction, so the shell reports a region through the one that matches its side in the current direction, and content laid out with start and end keeps clear of it in both:

| Direction | A region on the right | A region on the left |
| --- | --- | --- |
| Left to right | `--raft-frame-inset-end`, `--raft-frame-column-end` | `--raft-frame-inset-start`, `--raft-frame-column-start` |
| Right to left | `--raft-frame-inset-start`, `--raft-frame-column-start` | `--raft-frame-inset-end`, `--raft-frame-column-end` |

- Draw, position and open nothing into an inset or a column. The bar in the band pads its ends by the corners; the content and the composer end at a column, with their margin measured from its edge.
- Keep a corner to the band's height: under the band the window's whole width is the page's. A popup keeps clear of a corner only when its anchor (its trigger, or the point a context menu opened at) reaches into the band. One anchored under the band can't reach a corner, since the band already keeps it out of the corners' height, so it keeps its own padding from the window's edge, as on the web. When the corners bounded the whole height, every menu opened near the left edge of the Mac app moved to about 100px in, and near the right edge on Windows and Linux about 146px in (xxchan, 2026-11-25, #proj-workspace:#432). Report a column through the column variables, never as a corner.
- Keep a popover, a menu or a toast 8px from the inset, not from the screen's edge ([Elevation](../foundations/elevation.md#popups)).
- Take a column's width off once. A popup placed in the page, which already ends at the column, keeps 8px from the page's edge; taking the column off again placed the server switcher and the notifications a column's width too far from it (artin, Lagoon, 2026-12-17, #proj-mobile:158c7b17).
- Keep a popup portaled to the body out of the window-control insets through its collision boundary, not its padding: Base UI limits how far a popup with an arrow may slide along its trigger by its padding, so insets in the padding move it off its trigger even with nothing in the way. The boundary is read each time the popup is placed, so it can take the corners only for a popup anchored in the band. A popup portaled into a container of its own, or bounded by a `collisionBoundary` of its caller's, keeps that boundary and takes the band in its padding, but not the corners: a padding is one number for the whole height, and would keep a corner's width all the way down.
- Let a tooltip flip away from `--raft-frame-inset-top`, and on a control in the band, from the corners (`--raft-frame-inset-start` and `--raft-frame-inset-end`) the same way ([Tooltip](../../packages/ui/src/components/tooltip/tooltip.md)). Once the column variables are implemented, one on an item in a side column opens toward the content the same way.
- Lay nothing across a fold or a hinge. Where the OS reports one, the panes lie on either side of it; like the system column, it is a column, not a corner, and has no variable of its own yet.
- Keep a page's top out of the screen's rounded corner where nothing else does. Wherever the system column holds the status bar, the top has no status bar (the outer screen, and the inner screen held sideways), so the shell sets `--raft-frame-inset-top` to a fixed 12pt there, and only there. The OS reports no corner radius, and 12pt takes a header's first control, 20pt in, out of the corner's curve. It moves the whole top edge (the sidebar's top, the page header) by the same amount, the gap filled with the background of what is under it; the 56pt header and its seam keep their shape below it.

### One edge per column

- Start the first element of a panel header, the first tab sticker, the message avatar column and the composer's outline on the same margin: 20px on desktop, 16px on a phone. In a message column and its composer, the phone keeps 20px.
- End the icon box of the last icon in every row on the same edge, so each column has one left edge and one right edge to read down. How each element lands on the margin is in [Alignment](../foundations/alignment.md).

### Sidebar and side panel

- Let the sidebar follow the rail: it lists what the selected destination contains. A destination without a sidebar puts its content directly to the right of the rail. Which destinations have a sidebar is on the product's page.
- Use the side panel for things read together with the main area: a thread, a profile, a channel's details.
- Do an action in a dialog, never in a side panel, however long its form: creating an agent, a channel or a task. A side panel shows something people read or check beside the conversation and keeps open while they talk; an action is filled in, committed and closed, and then there is nothing left to show beside the conversation (stdrc, 2026-11-15, #proj-raft-ui:497549ef). A long form keeps its Cancel and commit button in view by scrolling inside the dialog ([Dialog](../../packages/ui/src/components/dialog/dialog.md#scrolling-in-a-scrollarea)). Editing what a side panel already shows, such as a setting in a channel's details, stays in the panel: it changes the thing being looked at, not a new thing.
- Task details opened from a place (its Tasks section, a message, a reference) are a centered dialog, not a side panel: a task holds its own discussion, so it isn't read beside the place's conversation. On the Tasks page, which has no conversation of its own, the task is a column of the page's row, beside the list ([Tasks](./tasks.md#the-open-task); [The Tasks page's row](./responsive.md#the-tasks-pages-row)).
- Show what a conversation's place holds and people check while they talk (a channel's tasks, its files) as side sections beside the conversation, not as tabs. In a channel, the thread, Tasks, Files, the Artifact, a profile and the channel details are sections in columns right of the whole conversation panel, header included; each column is a stack the person arranges by dragging ([Drag and drop](./drag-and-drop.md#where-it-will-land)). Open and close Tasks, Files and the channel details with toggles in the panel header. A page an agent sends to look at opens in the Artifact's place ([Web preview](./cards-in-messages.md#web-preview)).
- Put the side columns in the layout, never over it: when the row runs out of room its columns narrow, clip and become tabs, and nothing floats over the conversation. Only the thread folds over it, as a layer of the conversation. A side column is a column like the thread's: full height, with a `line-seam` edge on its left, flat, with no radius and no shadow, because only what floats casts one ([Elevation](../foundations/elevation.md)). Each section's head is the panel header (44px on a desktop, 48px on a touch screen) on the column's margin, 16px with a mouse and 20px on a touch screen (`--surface-inset`) ([Spacing](../foundations/spacing.md#heights)).
- Let people resize each column on its seam and two stacked sections on the seam between them, and keep the sizes ([Spacing](../foundations/spacing.md#layout-widths)).
- The widths, the order in which the columns give way when the row narrows, when the thread folds over the conversation, when columns become tabs and what Expand does are in [The channel's side columns](./responsive.md#the-channels-side-columns).
- Let a thread and a profile be open together: opening a profile from the thread shows the thread and the profile, and opening it from the conversation replaces the thread.
- When a profile or a thread sits beside the main area and when it covers it is in [Responsive layout](./responsive.md).

## Related

- [Navigation](./navigation.md): moving between these regions.
- [Responsive layout](./responsive.md): breakpoints.
- [AppShell](../../packages/ui/src/components/app-shell/app-shell.md): the component that lays out the regions.
