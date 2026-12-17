---
title: PanelStack
summary: Pages pushed inside one panel, a section and one item in it, each with Back and its own title; Escape and the browser's Back pop one page, and the page under it keeps its scroll position.
status: experimental
aliases: [Panel pages, Pushed page in a panel, Navigation stack, Drill-down]
layer: core
category: navigation
related: [panel, list-row, profile-panel]
---

# PanelStack

A PanelStack holds the pages of one panel: a root page, and up to 2 pages pushed over it when a row opens what it names, such as a profile's Skills row, then one skill in it. The panel stays where it is, beside the conversation or the list; only what is in it changes. Work in progress: import it from `@botiverse/raft-ui/wip`.

```example
panel-stack/panel-stack
```

## When to use

| Situation                                                                                    | Use                                                                                                                                                  |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| A row in a panel opens more about what it names, and the person comes back to the list after | PanelStack ([Pages inside a panel](../../../../../design/patterns/navigation.md#pages-inside-a-panel))                                               |
| A place of its own (a thread, a task, an Artifact) opened from a panel                       | A column of its own, or a pushed page on a phone ([How a phone opens things](../../../../../design/patterns/navigation.md#how-a-phone-opens-things)) |
| Several views of the same place, switched side by side                                       | Tabs ([Several views of one place](../../../../../design/patterns/navigation.md#several-views-of-one-place))                                         |
| The steps of a flow that asks for a decision                                                 | A dialog, a sheet of steps on a phone ([Dialog](../dialog/dialog.md#on-a-phone))                                                                     |
| A short side trip: picking an option, confirming                                             | A popover, a menu or a dialog                                                                                                                        |

## Anatomy

- `PanelStack`: the pages, inside a [Panel](../panel/panel.md) in place of its header and body. It takes the stack from the caller (`stack`, `onStackChange`). Required.
- `PanelStackPage`: one page. The root has no `value`; every other page has the `value` its entry in `stack` names. Each page holds its own `PanelHeader` and `PanelBody`, and the root its `PanelFooter`. Pass the pages as children of `PanelStack`, directly or in a fragment; a page that isn't in `stack` doesn't render, so a page for one item can be passed only while it is open.
- `PanelStackBack`: Back, first in a pushed page's `PanelHeader`: an `arrow-left` `PanelAction` named "Back". Required on every pushed page.
- `parsePanelStack` and `formatPanelStack`: the stack as one URL value and back ([The stack in the URL](#the-stack-in-the-url)).

A pushed page's head is the same on every page: `PanelStackBack`, then the page's own title in `PanelTitle`, the name of the row that opened it (Skills, then Code review), never its parent's name or a trail. Its `PanelActions` hold what acts on that page alone.

## Behavior

- **Back** pops one page: `onStackChange` gets the stack without its last entry and `{ reason: "back" }`. A second Back or Escape within 300ms, before that stack arrives (from the URL, after `popstate`), does nothing, so a double tap never goes back in the history twice. A caller that asks first may keep the page by not changing `stack`; the next Back after that works. It goes back when the finger lifts, as every Back does ([Switching on finger lift](../../../../../design/patterns/navigation.md#switching-on-finger-lift)).
- **Escape** follows the order in [Panel › Rules](../panel/panel.md#rules): a page within the panel pops first. While focus is in the stack, Escape pops one page with `{ reason: "escape" }`; on the root page it is left to the panel. Holding the key pops only one page.
- **The browser's Back** pops one page where the app keeps the stack in the URL ([The stack in the URL](#the-stack-in-the-url)). raft-ui has no router: the caller owns `stack`, and the URL is the app's.
- **Scroll.** The page under a pushed page stays mounted, hidden and inert, so when its child pops it is where the person left it. A page that is pushed opens at its top, also when it was the one just popped.
- **Focus.** Pushing moves focus to the new page's title, which takes `tabindex="-1"` and draws no ring: the person sees the page arrive, and a screen reader reads its name. Popping gives focus back to what opened the page, the row; for a page opened directly (a link), to the title of the page under it. When the stack changes while focus is outside it, such as the browser's Back while the person types in the composer, focus stays where it is. A menu or a dialog opened from a page counts as inside, though it is portaled: a push from a menu item, or a pop confirmed in a dialog, still moves focus.
- **Motion.** A pushed page slides in from the end over its parent, with `ease-slide` over 300ms, and slides out again when it pops; the parent hides only once it is covered ([Motion](../../../../../design/foundations/motion.md#usage)). A page that is there when the panel opens, from a link, doesn't slide. With reduced motion nothing slides: the page is there, or gone, at once.
- **On a phone** where the panel covers the page, its pages have the same head with Back. The edge swipe, Android's system Back and the browser's Back pop one page through the history, when the app keeps the stack in the URL ([The stack in the URL](#the-stack-in-the-url)); PanelStack has no gesture of its own. In Raft's iOS and Android apps the platform draws the transition ([What each platform draws](../../../../../design/patterns/navigation.md#what-each-platform-draws)).

### The stack in the URL

Give each pushed page its own address, as anything opened over a page has one ([Going back](../../../../../design/patterns/navigation.md#going-back)): push a history entry for each page, set the stack from the URL, and have Back and Escape go back in the history, so the browser's Back, the head's Back and Escape all do the same thing. A page opened directly from a link has no entry of ours under it: replace the address instead of going back, so the person goes up one level and doesn't leave the app. With a router, do the same with its search params; without one:

```ts
import { useEffect, useState } from "react";
import { formatPanelStack, parsePanelStack } from "@botiverse/raft-ui/wip";

const PARAM = "page";
const read = () => parsePanelStack(new URL(location.href).searchParams.get(PARAM));

function write(stack: string[], mode: "push" | "replace") {
  const url = new URL(location.href);
  if (stack.length > 0) url.searchParams.set(PARAM, formatPanelStack(stack));
  else url.searchParams.delete(PARAM);
  if (mode === "push") history.pushState({ panelStack: true }, "", url);
  else history.replaceState(history.state, "", url);
}

// Client-side: `read` uses `location`.
function usePanelStackInUrl() {
  const [stack, setStack] = useState(read);
  useEffect(() => {
    const onPopState = () => setStack(read());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  // A row opens a page: a new history entry.
  const push = (value: string) => {
    const next = [...stack, value];
    write(next, "push");
    setStack(next);
  };
  // Back and Escape: back in the history when we pushed the entry, else up one level in place.
  const onStackChange = (next: string[]) => {
    if (history.state?.panelStack) {
      history.back();
    } else {
      write(next, "replace");
      setStack(next);
    }
  };
  return { stack, push, onStackChange };
}
```

## Accessibility

- Name the page in its title, rendered as the page's heading (`PanelTitle render={<h2 />}`, as in [Panel](../panel/panel.md#accessibility)): focus moves to it on a push. Without a `PanelTitle` the page's first heading takes focus, and without one, the page itself.
- `PanelStackBack` is named "Back"; pass `aria-label` to say it in another language. Don't name it after the page it returns to.
- The pages under the current one, and one sliding out, are `inert`: the keyboard and assistive technology reach only the current page.
- Make each row that opens a page a button or a link ([ListRow](../list-row/list-row.md)): what it opens with is what focus returns to.

## Rules

- **Two levels below the root, at most:** a section page and one item in it (root › Skills › Code review) ([Pages inside a panel](../../../../../design/patterns/navigation.md#pages-inside-a-panel)). raft-ui warns in development when the stack is deeper; it doesn't stop it.
- **A pinned footer shows only on the root page.** Put the panel's `PanelFooter` (Message and Call on a profile) in the root `PanelStackPage`, never in a pushed one. It needs no part of its own: a pushed page covers the root, its footer included.
- **Back is `arrow-left`, never a chevron** ([Panel › Phone top bars](../panel/panel.md#phone-top-bars)). `PanelStackBack` draws it: don't pass another icon.
- **Same head on every pushed page:** `PanelStackBack`, then the page's own title. raft-ui warns in development when a pushed page has no `PanelStackBack`.
