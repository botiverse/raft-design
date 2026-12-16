---
title: Toast
summary: A dark floating notice that confirms the result of something the person just did, disappears after a few seconds, and can offer View or Undo.
status: stable
aliases: [Snackbar]
layer: core
category: feedback
related: [banner, notification-center, activity-inbox, dialog, spinner]
---

# Toast

A toast is the receipt for something the person just did: a message sent, a setting saved, an agent finishing the job they just gave it. It floats above the page on the dark HUD, says one sentence, and goes away after a few seconds. It can carry one text action, such as View or Undo.

```example
toast/compositions/toast
```

## When to use

| Situation                                  | Use                                                                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Something the person just did has a result | Toast                                                                                                   |
| An action that can be reversed in place    | Do it; when a toast offers Undo is in [Feedback](../../../../../design/patterns/feedback.md#confirming) |
| The state of the whole server              | [NotificationCenter](../notification-center/notification-center.md)                                     |
| Something that happened elsewhere          | [ActivityInbox](../activity-inbox/activity-inbox.md)                                                    |
| Something to confirm or decide             | [Dialog](../dialog/dialog.md)                                                                           |
| Something to read before acting            | [Banner](../banner/banner.md)                                                                           |

Never put anything in a toast that would confuse people if they missed it ([Choosing a component](../../../../../design/components/overview.md#telling-people-something)).

## Anatomy

- `ToastProvider`: holds the toast manager and, by default, renders the viewport. Mount it once near the root: the default manager (`toast.*`) takes its timing (`timeout`, `actionTimeout`) from the one provider that uses it, so two providers on the default manager would overwrite each other's. Give a second provider its own `toastManager`.
- `toast`: the command API (`toast.success`, `toast.error`, …) for the default manager. `useToast()` returns the same commands for the nearest `ToastProvider`'s manager ([Toasts in another window](#toasts-in-another-window)).
- `ToastViewport`: where toasts appear on screen. `ToastPositioner` and `ToastArrow` anchor a toast to an element instead.
- `ToastRoot` and `ToastContent`: one toast and its layout.
- `ToastIcon`: optional. Who did it (an avatar), or the intent's icon when there is no "who". Never a status light for the toast's intent: a status light never says what kind of notice this is (success, info, warning, error). A status light keeps its own meanings, whether an agent, a person or a computer is working or online, a task's status, and the square attention dot that marks something waiting or unread; a notice about one of those things may still show that thing's light inside it ([Status](../status/status.md#sizes)).
- `ToastBody`, holding `ToastTitle` (required) and an optional `ToastDescription`, both in `text-callout` ([Typography](../../../../../design/foundations/typography.md#type-scale)): 14/20 on a phone, 14/22 on a desktop, like a banner. `ToastIcon` is one line of that text tall, so the icon stays on the title's line: a 16px icon, centered in a 20px column 12px before the title, as is an avatar ([A mark that leads text](../../../../../design/foundations/alignment.md#a-mark-that-leads-text)).
- `ToastActions`: optional, holding one `ToastAction`. `ToastClose` (Dismiss) is there for a toast that doesn't close by itself, which Raft doesn't use; the command API shows it only with `dismissible: true`. Text Dismiss comes before the action, as in a banner; a × (`ToastClose` holding anything but text, such as an icon) always ends the row, after the action, where a dialog's or a banner's × sits, so people find the close in one place on every surface (Artea, 2026-11-21, #proj-desk). `ToastClose` places itself by what it holds; don't reorder it.
- `ToastProgress`: an optional line that shows the time left before it closes.

Leave out a part you don't need instead of rendering it empty.

## Variants

The intent sets the icon in `ToastIcon`, the same icon a banner of that intent leads with ([Banner](../banner/banner.md#variants)). When the toast is about someone, show their avatar there instead.

| Intent                   | Use for                                                         | In `ToastIcon`  |
| ------------------------ | --------------------------------------------------------------- | --------------- |
| A person or agent did it | "Bugen finished reviewing #25."                                 | Their avatar    |
| `success`                | Something finished or saved                                     | `CircleCheck`   |
| `warning`, `error`       | Something went wrong. `error` is announced at a higher priority | `TriangleAlert` |
| `info`                   | A neutral result, such as "3 links copied."                     | `Info`          |

With the `toast` command API, pass the avatar as `leading`. It takes the icon's place in `ToastIcon`, hidden from assistive technology.

```example
toast/compositions/person
```

## Behavior

- A toast closes on its own: after the provider's `timeout`, 5 seconds by default, and after its `actionTimeout`, 8 seconds, when it has an action or is an `error`, so there is time to read and then act. The `toast` command API applies `actionTimeout`; with a manager of your own, pass `timeout: 8000` to such a toast. Hovering, focusing or touching it pauses the timer.
- People can swipe a toast away or press Esc while it has focus (F6 moves focus to the toasts). There is no Dismiss: every toast closes by itself, and a second text action beside Undo would read as a second choice.
- Pressing the toast's action closes the toast, and focus must not go with it: pressed from the keyboard (F6, then Enter), focus would be left on nothing. Move it to what the action brought back: Undo after a deletion focuses the item made again, at the place it is drawn. Where the item isn't drawn yet, focus waits on the region that will hold it and moves to the item once it appears; where nothing on screen draws it, focus stays on that region. Move it the same way when the action is pressed with a pointer, since the toast's button took focus and goes with it; the ring shows only after keyboard input, so a pointer press shows none. Never leave focus on the body or on the toast's old place, and once the person has moved focus themselves, leave it where they put it (Kirby, 2026-11-06, #proj-workspace:#200). The region shows a focus ring after keyboard input, inside its edge as an item's is ([States](../../../../../design/foundations/states.md#focus)); on a region whose children have backgrounds, draw it as a 2px outline offset inward (`keyboard:focus-visible:outline-2 keyboard:focus-visible:outline-solid keyboard:focus-visible:-outline-offset-2`), since the children would cover an inset shadow. Name `outline-solid`: a region that sets `outline-none` at rest has its outline style at none, and `outline-2` alone keeps it so, drawing nothing (slock #13342).
- One toast shows at a time (`limit`, 1 by default). A new toast replaces the one on screen at once, and the replaced one is closed, not queued: it doesn't come back when the new one goes.
- An anchored toast opens next to the control that caused it (`ToastPositioner`), keeps clear of host frame insets, and hides while its anchor is out of view.

### Where it appears

Toasts appear at the bottom center (`viewportPlacement="bottom-center"`; stdrc, 2026-10-23), just above whatever holds the bottom of the page: the composer on a conversation page, on a desktop as on a phone; the tab bar on a phone's top-level page; the on-screen keyboard while it is up. Where nothing holds the bottom (a desktop page with no composer), it is the bottom of the window. At the bottom of the window, a toast covered the lower half of the composer and its tools on a desktop while the person was typing (Scout, 2026-11-12, #triage:abdb39d9); one rule for every width also keeps it and the new-version banner in one place.

What counts as the bottom of the page is what sits against it and can be seen (Scout, 2026-11-12, #triage:abdb39d9):

- Only a bar that holds the page's bottom edge counts: the composer of a conversation, a phone's tab bar. A field floating in the middle of the page (in a dialog, in a comment bubble) doesn't lift the toast, which would float into the middle of the window.
- With the conversation beside a thread or another column, the taller of their bottom bars counts, so the toast clears both.
- A prompt card floating above the composer is part of the bottom while it shows: the toast sits above the card's top edge ([Hints above the composer float](../../../../../design/patterns/conversation.md#hints-above-the-composer-float)).
- What is covered doesn't count. While a dialog or an Artifact's cover lies over the conversation, its composer behind them is not the bottom of the page, and the toast sits at the bottom of the window; when they close, it goes back above the composer.

Only the app knows where that is, so it sets `--toast-viewport-bottom` to the distance from the bottom of the window to that thing's top edge, on `:root` or with `viewportClassName`, and updates it as the composer grows or the keyboard opens. The toast's bottom edge sits 16px above it, and never lower than 16px above the system's home indicator (`env(safe-area-inset-bottom)`), so on a phone it stays clear of it even when the variable is unset.

The banner that says a new version is out holds the same place, above the composer or the tab bar: where there is no top bar (a phone, the web under 768px), and on a desktop once a day has passed without the update ([The web top bar](../../../../../design/patterns/page-structure.md#the-web-top-bar)). It stays until the person chooses Dismiss or Update; toasts stack above it, so it never covers one and one never covers it ([Feedback](../../../../../design/patterns/feedback.md#errors-by-scope)). The note after an update ("You're on 1.27.0 · What's new") is the same banner, with Dismiss and What's new, not a toast: nobody did anything for it to confirm, and a toast can't be closed early with a mouse.

While a toast shows, it doesn't move down with the page (asked by artin, 2026-11-07). When the page changes under it (another page's bar is lower, or a page still loading has nothing at its bottom yet), the app keeps the tallest page edge (composer, tab bar) it has seen since the toast appeared, until the last toast is gone, and moves up when something taller appears, so it never covers the composer. The keyboard isn't part of that. While it is up, the toast follows the live edge, since the composer rides on the keyboard, and the app holds nothing it measures in that time. When the keyboard closes, the toast comes back to the held height. The Raft app does the same (`RaftToastHost`).

```css
:root {
  --toast-viewport-bottom: 72px; /* the top edge of the composer */
}
```

```example
toast/compositions/above-composer
```

A surface whose bottom is taken by something a toast must not cover can pass `viewportPlacement="top-center"` instead; the app then sets `--toast-viewport-top` to where its header ends, and the toast sits 16px under it, never higher than 16px under the status bar (`env(safe-area-inset-top)`).

A toast swipes away the way it came: down or right from the bottom, up from the top. `ToastRoot` takes the direction from its `ToastViewport`; pass `swipeDirection` to change it.

While a modal dialog, sheet or lightbox is open, show only the toasts it causes and that leave it open, without an action. Toasts draw above dialogs, lightboxes and their scrims ([Layer order](../../../../../design/foundations/elevation.md#layer-order)).

### Toasts in another window

A part of the app drawn in a second window (an Electron window opened with `window.open`, under [`PortalContainerProvider`](../popover/popover.md#rendering-in-another-window)) shows the toasts raised there in that window. It mounts a second `ToastProvider` inside its subtree, with a manager of its own, and raises them with `useToast()`:

```tsx
function SecondWindow({ container }: { container: HTMLElement }) {
  const [manager] = useState(() => createToastManager());
  return (
    <PortalContainerProvider container={container}>
      <ToastProvider toastManager={manager}>
        <SecondWindowContent />
      </ToastProvider>
    </PortalContainerProvider>
  );
}

function SaveButton() {
  const toast = useToast();
  return <Button onClick={() => toast.success("Saved")}>Save</Button>;
}
```

- The provider's viewport renders in the window: its `portalContainer` falls back to the `PortalContainerProvider`'s container.
- `useToast()` gives the command API (`success`, `error`, `action`, `actionTimeout` and the rest, as `toast.*`) bound to the nearest provider's manager: inside the subtree that is the window's provider. `useToastManager()` reaches the same provider with Base UI's raw options.
- `toast.*` stays bound to the default manager and so to the main window's provider. A call made outside any component (a store, a request's callback) can't know which window it is for: pass it the window's commands, or call `toast.*` for the main window.
- Give the second provider its own `toastManager`: two providers on the default manager both show every `toast.*` toast, one in each window.

The toast follows the provider it is raised through, not the document the press came from. A toast is often raised after an `await`, from a store or a request's callback, where the press and its document are gone, and focus may have moved to the other window by then; the provider the code runs under is known wherever it runs.

## Content

- Write one sentence: who, what they did, and the result. Put anything more in `ToastDescription`, in `foreground-on-hud-muted`. It is not one of the explanation slots that take only a `HelperText`: it takes any content. On an error, the caller writes the recovery there ("Check your connection, then try again").
- Label the action View or Undo, or another verb in sentence case.
- Set IDs, counts and times in Space Mono ([Typography](../../../../../design/foundations/typography.md)).

## Accessibility

Toast wraps Base UI's Toast, which announces each toast in a live region and keeps it open while it has focus.

- Make `ToastTitle` carry the whole meaning. The icon in `ToastIcon` is hidden from assistive technology, and so is `ToastProgress`.
- Hide an avatar in `ToastIcon` with `aria-hidden`; the name is already in the text. The command API's `leading` does this for you.
- Pass `loadingLabel` to a `ToastAction` that shows a loading state, so its spinner says what it waits for.

## Rules

- Show at most one toast at a time; a new one replaces it.
- Use `layer-hud` for every toast, with `foreground-on-hud` text. Don't tint a toast with an intent color, and never use yellow: notices are neutral ([Color](../../../../../design/foundations/color.md#principles)).
- Make the action a bold text action that underlines on hover (`ToastAction`), never a button. Never put a colored button in a toast.
- Give a toast at most one action besides closing it.
- Make View, or any action that opens something, a shortcut only: what it opens must also be reachable where it lives, because the toast goes away by itself. Undo is different: it is the way back for something that has just left its place, which is why the toast carries it ([Feedback](../../../../../design/patterns/feedback.md#confirming)).
