// Every name the `./wip` entry exports (src/wip.ts). A module of its own, and
// not in package.json "sideEffects", so a consumer's bundler sees a barrel it
// may skip: only the parts the app imports from a given chunk land in it. In
// the entry itself (listed there for the drag Escape guard) every import was
// kept, so each component the app used anywhere, on any lazy page, joined the
// chunk that loads raft-ui first (Raft Desktop's first screen: ~10 KiB gzip).
export { ComboboxSelect } from "./components/combobox-select/index";
export type {
  ComboboxSelectProps,
  ComboboxSelectOption,
  ComboboxSelectGroup,
  ComboboxSelectValue,
  ComboboxSelectSelection,
  ComboboxSelectMessages,
} from "./components/combobox-select/index";

export * from "./components/announcement-dialog/index";

export * from "./components/comment/index";

// Messages an assistant sent for its owner (RFC 077), until stdrc approves
// the parts: the "sent by" label, the face on the owner's avatar, and the
// label in a quoted message.
export {
  MessageItemDelegatedAvatar,
  MessageItemDelegatedBy,
  MessageItemDelegatedByButton,
  MessageItemDelegatedByName,
} from "./components/message-item/index";
export type {
  MessageItemDelegatedAvatarProps,
  MessageItemDelegatedByButtonProps,
  MessageItemDelegatedByNameProps,
  MessageItemDelegatedByProps,
} from "./components/message-item/index";
export { MessageQuotedPreviewAuthorDelegatedBy } from "./components/message-quoted-preview/index";

export type { MessageQuotedPreviewAuthorDelegatedByProps } from "./components/message-quoted-preview/index";

// The slot that ends a message's last line (the agents' read faces), until its
// contract settles (Kirby's review, 2026-11-05).
export { MessageItemTrailing } from "./components/message-item/index";
export type { MessageItemTrailingProps } from "./components/message-item/index";

// The scrolling body of a document-mode lightbox. In wip until slock's
// FileViewerShell moves onto raft-ui's Lightbox and uses it (Kirby's review of
// #1130, #proj-raft-ui:#226).
export { LightboxBody } from "./components/lightbox/index";
export type { LightboxBodyProps } from "./components/lightbox/index";

// The toolbar for selected items (messages, tasks), in the BatchBar style
// (stdrc, #wg-task-v2), until its parts settle with the apps.
export * from "./components/selection-toolbar/index";

// The toolbar whose items give way in named steps as its region narrows
// (label to icon, into More, a group to one button, primary to +, a group to
// the next line), which SelectionToolbar and the list toolbars of #225 build on.
export * from "./components/fit-toolbar/index";

// The floating jump controls of a conversation (Back to bottom, New messages,
// Next unread thread), until stdrc approves the parts.
export {
  MessageListJumpControls,
  MessageListJumpPill,
  MessageListJumpPillDismiss,
  MessageListJumpPillGroup,
} from "./components/message-list/index";
export type {
  MessageListJumpControlsProps,
  MessageListJumpPillDismissProps,
  MessageListJumpPillGroupProps,
  MessageListJumpPillProps,
} from "./components/message-list/index";

// The one drag model (design/patterns/drag-and-drop.md, drag.md): the sensor
// set (the touch rule of states.md, "Dragging on a touch screen", included),
// the lifted copy, the place, the refusal hint, the lists and the
// announcements by name. Until slock's adoption has settled the API. The
// touch sensor subclasses dnd-kit's TouchSensor through fields dnd-kit types
// as private.
export * from "./components/drag/index";

// Text cut with CSS that knows when it was: the tooltip opens and the expand
// control shows only on a text that is actually cut. Until its API settles.
export * from "./components/ellipsis/index";

// The thread badge on an Activity row's leading visual, in the corner a
// presence light takes, on a channel's tile or a direct message's avatar
// alike (inbox-item.md, "The leading image"). Until the part settles.
export { InboxItemLeadingBadge } from "./components/inbox-item/inbox-item-leading-badge";
export type { InboxItemLeadingBadgeProps } from "./components/inbox-item/inbox-item-leading-badge";

// The parts of a compact InboxItem row with no trailing column, and of a list
// of them grouped by day (inbox-item.md, "Anatomy"). Until the web app has moved
// its Activity rows onto them.
export {
  InboxItemLine,
  InboxItemListGroup,
  InboxItemListHeading,
  InboxItemLocation,
  InboxItemStatus,
  InboxItemStatusPixel,
  InboxItemStatusWord,
} from "./components/inbox-item/inbox-item";
export type {
  InboxItemLineProps,
  InboxItemListGroupProps,
  InboxItemListHeadingProps,
  InboxItemLocationProps,
  InboxItemStatusPixelProps,
  InboxItemStatusProps,
  InboxItemStatusWordProps,
} from "./components/inbox-item/inbox-item";

// Loading rows for a list of InboxItem or ListRow rows, built from the real
// row parts so they are the loaded row's size (feedback.md, "Empty, loading
// and failed"). Until a product list has moved onto them.
export {
  InboxItemSkeleton,
  InboxItemSkeletonList,
} from "./components/inbox-item/inbox-item-skeleton";
export type {
  InboxItemSkeletonListProps,
  InboxItemSkeletonProps,
} from "./components/inbox-item/inbox-item-skeleton";
export { ListRowSkeleton } from "./components/list-row/list-row-skeleton";
export type { ListRowSkeletonProps } from "./components/list-row/list-row-skeleton";

// How much of an allowance is used, such as a usage limit that resets: empty
// to start, filling as it is used, orange from 80% used (meter.md). Until the
// API settles.
export * from "./components/meter/index";

// The filter in effect beside a Filter button, with an × back to the default
// (filter-chip.md). Until a second product filter has used it.
export * from "./components/filter-chip/index";
// TagFilter: a filter of several values shown as tags, maxTagCount and
// clearable (Select › Filters; Artea, 2026-12-02, #proj-raft-ui:#346). Until
// the slock filters have moved onto it.
export * from "./components/tag-filter/index";
// FilterMenu: a list page's filters behind one Filter button, two levels
// (fields, then values) with a search across them, a bottom sheet on a phone,
// and the applied ones as chips under the toolbar (filter-menu.md). Until the
// Tasks and Computers pages have moved onto it.
export * from "./components/filter-menu/index";

// A menu item that is a link (the docs site's language menu), until it is
// used in a product.
export { DropdownMenuLinkItem } from "./components/dropdown-menu/dropdown-menu";
export type { DropdownMenuLinkItemProps } from "./components/dropdown-menu/dropdown-menu";
// Items kept below a long menu's scrolling items (dropdown-menu.md › Long
// menus). Until a product has moved its own pinned footer onto them.
export { DropdownMenuPinnedFooter } from "./components/dropdown-menu/dropdown-menu";
export type { DropdownMenuPinnedFooterProps } from "./components/dropdown-menu/dropdown-menu";
export { ContextMenuPinnedFooter } from "./components/context-menu/context-menu";
export type { ContextMenuPinnedFooterProps } from "./components/context-menu/context-menu";

// The footer note of a lg or wide dialog (dialog.md, "The footer"), until its
// rules settle in product use.
export { DialogFooterNote } from "./components/dialog/index";
export type { DialogFooterNoteProps } from "./components/dialog/index";

// The modal-overlay stack behind stacked scrims (elevation.md, "Stacked
// overlays"), for an app's own modal to join, until its contract settles.
export { OverlayLayerProvider, useParentOverlayKind } from "./lib/overlay-depth";
export type { OverlayLayerKind, OverlayLayerProviderProps } from "./lib/overlay-depth";

// Popups kept inside an app's own sheet, under its head (dialog.md, "Popups
// in a sheet"), until its contract settles.
export { SheetPopupBoundary } from "./lib/popup-boundary";
export type { SheetPopupBoundaryProps } from "./lib/popup-boundary";

// The last phone tab as the current server (navigation.md, "Servers"): the
// one tab that opens a popover, on a press or a long press, above the tab bar.
// Until slock ships it and stdrc settles the parts.
export {
  MobileNavServerItem,
  MobileNavServerPopover,
  MobileNavServerPopoverContent,
  MobileNavServerPopoverList,
  MobileNavServerPopoverGroup,
  MobileNavServerPopoverRow,
  MobileNavServerPopoverRowBody,
  MobileNavServerPopoverRowSubtitle,
  MobileNavServerPopoverRowLabel,
  MobileNavServerPopoverDestinations,
  MobileNavServerPopoverDestination,
} from "./components/mobile-nav/index";
export type {
  MobileNavServerItemProps,
  MobileNavServerPopoverContentProps,
  MobileNavServerPopoverListProps,
  MobileNavServerPopoverGroupProps,
  MobileNavServerPopoverRowProps,
  MobileNavServerPopoverRowBodyProps,
  MobileNavServerPopoverRowSubtitleProps,
  MobileNavServerPopoverRowLabelProps,
  MobileNavServerPopoverDestinationsProps,
  MobileNavServerPopoverDestinationProps,
  MobileNavServerPopoverProps,
} from "./components/mobile-nav/index";

// App links in a message (#150), until stdrc approves the parts: the leading
// icon of a reference chip (an app's registered icon), and the item card a
// chip opens on hover.
export { MessageReferenceIcon } from "./components/message-item/index";
export type { MessageReferenceIconProps } from "./components/message-item/index";
export {
  PreviewCardActions,
  PreviewCardBody,
  PreviewCardEyebrow,
  PreviewCardFooter,
  PreviewCardMeta,
} from "./components/preview-card/index";
export type {
  PreviewCardActionsProps,
  PreviewCardBodyProps,
  PreviewCardEyebrowProps,
  PreviewCardFooterProps,
  PreviewCardMetaProps,
} from "./components/preview-card/index";

// An app link's card drawn in the message, where the app's answer lists one
// (a `card` item with `placement: "block"`; navigation.md, "Block cards"), until stdrc approves
// the parts: Raft's header with the app's identity, the item, its buttons,
// and the placeholder of the card's size.
export {
  AppLinkCard,
  AppLinkCardActions,
  AppLinkCardBadge,
  AppLinkCardBody,
  AppLinkCardEyebrow,
  AppLinkCardHeader,
  AppLinkCardHost,
  AppLinkCardIcon,
  AppLinkCardMeta,
  AppLinkCardName,
  AppLinkCardPlaceholder,
  AppLinkCardTitle,
} from "./components/app-link-card/index";
export type {
  AppLinkCardActionsProps,
  AppLinkCardBadgeProps,
  AppLinkCardBodyProps,
  AppLinkCardEyebrowProps,
  AppLinkCardHeaderProps,
  AppLinkCardHostProps,
  AppLinkCardIconProps,
  AppLinkCardMetaProps,
  AppLinkCardNameProps,
  AppLinkCardPlaceholderProps,
  AppLinkCardTitleProps,
} from "./components/app-link-card/index";

// A popover that asks something, such as whether to show an app's previews:
// its text and its buttons, inset like a preview card's (popover.md). Until a
// product uses them.
export { PopoverActions, PopoverBody } from "./components/popover/popover";
export type { PopoverActionsProps, PopoverBodyProps } from "./components/popover/popover";
// One stop of a tour: a non-modal popover on its target, which holds the
// Located wash while it is open (design/patterns/coach-marks.md). Until the
// onboarding v3 tour has shipped.
export {
  CoachMark,
  CoachMarkAction,
  CoachMarkActions,
  CoachMarkContent,
  CoachMarkCount,
  CoachMarkNext,
} from "./components/coach-mark/index";
export type {
  CoachMarkActionProps,
  CoachMarkActionsProps,
  CoachMarkContentProps,
  CoachMarkCountProps,
  CoachMarkNextProps,
  CoachMarkProps,
} from "./components/coach-mark/index";
// The read receipt on a mention: stable since artin and stdrc approved it on
// 2026-10-23 (message-item.md, "Read receipts on a mention"); exported from
// the package root. Kept here so existing `/wip` imports keep working.
export { MessageReferenceReadMark } from "./components/message-item/index";
export type { MessageReferenceReadMarkProps } from "./components/message-item/index";

// Pull to refresh on a touch screen, for pages that load a snapshot and don't
// update themselves (navigation.md, "Refreshing"; pull-to-refresh.md). Never
// on a page fed by realtime updates. Until Raft Chat's phone web has moved its
// snapshot pages onto it and the native apps' indicator is matched.
export * from "./components/pull-to-refresh/index";

// An always-open list to choose one or several from, when choosing is the
// dialog's or page's main content: rows with a name, up to two description
// lines and a button of their own at the end, and a search box above five
// items (choice-list.md; radio-group.md, "An open list to choose from"). Until
// slock's migration target list and member pickers have moved onto it.
export * from "./components/choice-list/index";

// An avatar stack that is a button, for a stack that opens who is in it (who
// is viewing an Artifact, a channel's members): avatar.md, "A stack that
// opens a list". Until the Artifacts viewer's presence has settled on it.
export { AvatarGroupButton } from "./components/avatar/index";
export type { AvatarGroupButtonProps } from "./components/avatar/index";

// A header action with a menu beside it, read as one control (Comment and its
// ▾ in the Artifact viewer): panel.md, "Split actions". Until stdrc approves
// the parts.
export {
  PanelSplitAction,
  PanelSplitActionMain,
  PanelSplitActionMenu,
  PanelSplitActionToggle,
} from "./components/panel/index";
export type {
  PanelSplitActionMainProps,
  PanelSplitActionMenuProps,
  PanelSplitActionProps,
  PanelSplitActionToggleProps,
} from "./components/panel/index";

// A panel's title that opens a menu of what the panel can show (the Artifacts
// opened lately, in slock's Artifact viewer): panel.md, "A title that
// switches". Until stdrc approves the part.
export { PANEL_TITLE_TRIGGER_EXTRA_WIDTH, PanelTitleTrigger } from "./components/panel/index";
export type { PanelTitleTriggerProps } from "./components/panel/index";

// A Button with its ▾ menu, one shape in two parts (Create agent and its
// ways to bring an agent in, on Raft Chat's Members header): button.md, "Split
// buttons". Until stdrc approves the parts.
export { ButtonSplit, ButtonSplitMain, ButtonSplitMenu } from "./components/button/index";
export type {
  ButtonSplitMainProps,
  ButtonSplitMenuProps,
  ButtonSplitProps,
  ButtonSplitSize,
  ButtonSplitVariant,
} from "./components/button/index";

// The line under a setting that applies at once, "Saved" or what failed,
// always reserved so its result never moves the card (forms.md, "Settings
// that apply at once"; stdrc, 2026-10-30). Until slock's settings have moved
// onto it.
export * from "./components/save-status/index";

// A task's completion control: the round check that leads every task row and
// card and marks the task Done in one press (design/patterns/tasks.md,
// "Completing a task"; task-completion-control.md). Until slock's task rows
// and cards have moved onto it.
export * from "./components/task-completion-control/index";

// A column heading that sorts the rows: a button filling the heading cell,
// `aria-sort` on the cell and one arrow on the sorted column (table.md,
// "Sorting"). TableSortButton is that button alone, for a header row drawn
// without Table. Until a product list has moved its sorting onto them.
export { TableSortableHead, TableSortButton } from "./components/table/index";
export type {
  TableSort,
  TableSortableHeadProps,
  TableSortButtonProps,
} from "./components/table/index";

// Textarea's look for a ScrollAreaTextarea, a field that scrolls with
// raft-ui's scrollbar (textarea.md, "A field that scrolls"). Until a form has
// used it, and it is known whether a part of its own serves better.
export { textareaScrollAreaVariants } from "./components/textarea/index";

// A shortcut from key names, one cap per key, drawn for the platform: icons
// on a Mac, words elsewhere, and the shortcut in words for a screen reader
// (kbd.md, "Shortcuts from key names"). useKeyboardPlatform is its platform check.
// Until the shortcuts panel and the tooltips have moved onto it.
export { KbdShortcut, useKeyboardPlatform } from "./components/kbd/index";
export type { KbdKeyName, KbdShortcutProps, KeyboardPlatform } from "./components/kbd/index";

// A shortcut that can be changed: the button around its caps, with its
// recording and invalid looks (kbd-button.md). Until the editable shortcuts
// panel (#proj-frontend:#37) has used it.
export * from "./components/kbd-button/index";

// The web top bar (page-structure.md, "The web top bar"): its height, frame
// surface and seam, the start on the rail's items, the center on the window
// and the end on the column margin. Until the web app's and the desktop app's
// bars have moved onto it.
export * from "./components/web-top-bar/index";

// The line along the bottom edge of a page's top bar while the page under it
// loads, as a browser draws it (page-loading-line.md). Until the in-app web
// pages (mobile RaftPageLoadingBar, the desktop browser) have moved onto it.
export * from "./components/page-loading-line/index";

// A site's domain where the app says which site a page is on, cut at its start
// when it doesn't fit (site-domain.md). Until the web app's address bars and
// heads have moved onto it.
export * from "./components/site-domain/index";

// Text someone else wrote, shown outside Markdown behind the quote bar, in the
// body text colour (quote.md). Until slock's View Context panel has moved its
// hand-rolled quote onto it.
export * from "./components/quote/index";

// The shell of tabs and panes (design/patterns/tabs-and-panes.md): a tab, a
// pane's tab bar with its width rule, a pane's rows, the panes' grid and the
// shade a dragged tab casts. Until the app's shell has moved onto them and
// stdrc has approved the parts (#proj-workspace:#480).
export * from "./components/tab/index";
export * from "./components/tab-bar/index";
export * from "./components/pane/index";
export * from "./components/pane-grid/index";
export * from "./components/pane-drop-overlay/index";

// The Raft video player's parts (design/patterns/video.md): the progress bar
// with its markers, the control bar and its buttons, the time in m:ss.mmm,
// the headless playback and keys, and the time a comment is attached to in the
// composer. Until the web app and Raft Desktop have moved off the native
// <video controls> onto them.
export * from "./components/scrubber/index";
export * from "./components/video-controls/index";
export * from "./components/timecode/index";
export { ComposerAnchor, ComposerAnchorRemove } from "./components/composer/index";
export type { ComposerAnchorProps, ComposerAnchorRemoveProps } from "./components/composer/index";

// The toggle that makes one code block scroll its long lines sideways instead
// of wrapping them, before Copy in a message's code block (code-block.md,
// "Behavior"; #triage with xxchan and artin, 2026-11-03). Until stdrc has
// seen it in the app and slock's message code blocks have moved onto it.
export { CodeBlockWrapToggle } from "./components/code-block/index";
export type { CodeBlockWrapToggleProps } from "./components/code-block/index";

// Pages pushed inside one panel (panel-stack.md): a section page and one item
// in it, with Back, Escape, focus and scroll handled. Until Raft's agent
// profile has moved onto it and Jasper has seen it in the app (#triage:#884).
export * from "./components/panel-stack/index";

// Corner marks moved from the Raft web app (#proj-raft-ui:#255): another
// server's tile on an avatar's top-left corner (avatar.md, "The four corners"),
// the grey tag on a card's top-right corner that says what someone is here,
// and the band across a card's top that says which server someone is from.
// Until the web app has moved onto them and stdrc has approved the parts.
export { AvatarOrigin } from "./components/avatar/index";
export type { AvatarOriginProps } from "./components/avatar/index";
export * from "./components/corner-tag/index";
export * from "./components/origin-band/index";
