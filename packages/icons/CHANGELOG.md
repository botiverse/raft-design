## 0.3.1 (2026-12-03)

### Changed

- **`PrivateIcon` is a solid lock** ([Icons › Private](https://raft-design.botiverse.build/components/icons/#private)): the body filled, a classic keyhole cut through it, the shackle 2 wide. `JoinPrivateChannelIcon` is drawn on it. It is the one filled icon in the set.
  - Why: among outline icons the one solid icon reads as closed, which is what private means; it also stays apart from the Lounge's sofa at 12px.
  - Affects: every place that draws `PrivateIcon` or `JoinPrivateChannelIcon`. The icon is one filled path with no stroke, so a `strokeWidth` passed to it changes nothing.
  - Docs: https://raft-design.botiverse.build/components/icons/#private

## 0.3.0 (2026-12-03)

### Added

- **`PrivateIcon`: something private** ([Icons › Private](https://raft-design.botiverse.build/components/icons/#private)). Lucide's `lock-keyhole` with a classic keyhole, a round hole over a slot, on Lucide's grid (24, lines of 2).
  - Why: Lucide's plain `lock` read as the Lounge's sofa at 12px in an agent's unread counts; the keyhole tells them apart.
  - Affects: every lock that means private (a private channel, the private chat with an agent) draws `PrivateIcon` in place of Lucide's `Lock`. A lock that means locked (a paywall, a setting you can't change) keeps Lucide's `Lock`.
  - Docs: https://raft-design.botiverse.build/components/icons/#private

### Changed

- **`JoinPrivateChannelIcon` is drawn on `PrivateIcon`**: the keyhole lock, its body cut short of the plus as before.

## 0.2.0 (2026-11-23)

### Breaking Changes

- **`LeaveChannelIcon`, `LeavePrivateChannelIcon` and `LeaveJointChannelIcon` are removed** ([Icons › Rules](https://raft-design.botiverse.build/components/icons/#rules)). Leaving a place (Leave channel, for a channel of any kind, and Leave server) is Lucide's `door-open`. Signing out of Raft stays Lucide's `log-out`.
  - Why: the channel's icon with a minus read as an underline at 16px, so nobody saw it as leaving. The open door reads as going out, and it has no arrow, so it stays apart from signing out (huxijin, 2026-11-23).
  - Affects: every Leave channel action. Draw `DoorOpen` from `lucide-react` in place of the three icons, whatever the channel's kind. The join icons are unchanged.
  - Docs: https://raft-design.botiverse.build/components/icons/#rules

## 0.1.2 (2026-11-22)

### Added

- **`OpenInNewWindowIcon`: Open in new window** ([Icons › Action icons](https://raft-design.botiverse.build/components/icons/#action-icons)). Two stacked windows, the back one with a title bar, and a ↗ inside the front one, on Lucide's grid (24, lines of 2).
  - Why: opening a thing in a Raft window of its own, in the desktop app, had no icon; Lucide's `external-link` means leaving Raft for the browser.
  - Affects: nothing until an app uses it. Label Open in new window with it, and keep `external-link` for a link that opens in the browser.
  - Docs: https://raft-design.botiverse.build/components/icons/#action-icons

## 0.1.1 (2026-11-12)

### Changed

- **`ArtifactIcon`'s page is drawn 2 wider** ([Icons › Anatomy](https://raft-design.botiverse.build/components/icons/)) ([#1210](https://github.com/botiverse/raft-design/pull/1210)). The page now runs from x 3 to 21 of the 24 grid instead of 4 to 20, at the same height; the folded corner moves with it and the `< >` is unchanged. `FollowArtifactIcon` and `UnfollowArtifactIcon` are drawn on the same wider page.
  - Why: Lucide's portrait page is 16 wide where the icons beside it in a rail or a menu (a monitor, people, a speech bubble) are 20, so at the same size it read one size smaller.
  - Affects: every place these icons show, at any size. Nothing to change in an app; an app that drew an Artifact with Lucide's `FileCode` should use `ArtifactIcon` so both show one page.
  - Docs: https://raft-design.botiverse.build/components/icons/

## 0.1.0 (2026-11-11)

### Added

- **`@botiverse/ricons`: the icons Raft draws itself, as a package of their own** ([Icons](https://raft-design.botiverse.build/components/icons/)). It holds the icons raft-ui exported until 0.94.0, with the same names, props types and drawings: `MessageIcon` (and `ChatIcon`, the same icon), `DirectMessageIcon`, `ThreadIcon`, `CommentIcon`, `FeedbackIcon`, `ArtifactIcon`, the twelve action icons (`FollowThreadIcon` to `ReopenTaskIcon`), and `ActionIconProps`, `ConversationIconProps` and `ObjectIconProps`. It depends only on React (`react@^19` as a peer); `ArtifactIcon` is drawn from Lucide's `file-code` and needs no `lucide-react`.
  - Why: the icons are drawings, not components, and an app or a page that uses no raft-ui component should be able to use them without raft-ui.
  - Affects: raft-ui no longer exports these icons; import them from `@botiverse/ricons` (raft-ui's CHANGELOG has the migration). The rule that draws `UnfollowArtifactIcon`'s minus heavier at 16px (`[data-icon-sizes]`) moves here too, as `@botiverse/ricons/styles.css`; raft-ui's `styles.css` imports it. An app that uses ricons without raft-ui imports that stylesheet itself; without it the icon keeps the plain minus at every size.
  - Docs: https://raft-design.botiverse.build/components/icons/
