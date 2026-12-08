---
name: raft-ui-review
description: "Review Raft UI before it ships or in a pull request: the words on it, what it looks like, a scan of the running page, and how to report what you find. Every rule it checks is a page of the Raft Design System; this skill links to them. Use when building or reviewing any Raft or Stamp screen, copy change or UI pull request."
---

# Raft UI review

One review for every agent that builds or reviews Raft UI, so everyone checks the same things. It has four parts: the words, the look, a scan of the running page, and the report.

The rules live in the Raft Design System docs, not here. Each check below links to the rule it applies; read the rule before you report against it. Every page is Markdown at its path plus `.md`, and https://raft-design.botiverse.build/llms.txt lists them all. When this skill and a page disagree, the page wins.

For a longer visual critique in light and dark (hierarchy, interaction states, accessibility), use `raft-ui-critique` as well. For which component to use and its API, use `raft-ui-guide`.

## 1. Words

Read every string on the screen as someone who has never seen the code, in every case the code shows it. Check it against these rules:

| Check                                                                                                                                                                                 | Rule                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| It says what the reader can do, not how Raft does it; a feature by its effect, not its mechanism; a price or plan fact stays; a privacy fact stays until the privacy policy states it | [Writing › Principles](https://raft-design.botiverse.build/content/writing.md#principles), "Words say what the reader can do, never how Raft is made"                                                                                                             |
| What can't be done here isn't explained; only the step the reader can take is shown                                                                                                   | [Writing › Principles](https://raft-design.botiverse.build/content/writing.md#principles), "What can't be done isn't explained"; [Status](https://raft-design.botiverse.build/patterns/status.md#one-chain-one-verdict), "Say the step, not the reason"           |
| Short, but still says where and what out of context; trimming keeps the way out                                                                                                       | [Writing › Principles](https://raft-design.botiverse.build/content/writing.md#principles), "Short and direct"                                                                                                                                                     |
| One thing is said once per screen; no hint repeats its heading                                                                                                                        | [Voice and tone](https://raft-design.botiverse.build/content/voice-and-tone.md#principles), "Say it once, briefly"; [Writing › Principles](https://raft-design.botiverse.build/content/writing.md#principles), "A heading carries no hint that restates its name" |
| Every grey line is a consequence, an audience or a recovery                                                                                                                           | [Writing › Helper text](https://raft-design.botiverse.build/content/writing.md#helper-text)                                                                                                                                                                       |
| A state that is normal or always true has no label                                                                                                                                    | [Status](https://raft-design.botiverse.build/patterns/status.md#one-chain-one-verdict), "The normal state is unmarked"                                                                                                                                            |
| An error or status line is true in every case, names no cause the code doesn't know, has a next step, and leaves the action to the button beside it                                   | [Writing › Errors and empty states](https://raft-design.botiverse.build/content/writing.md#errors-and-empty-states)                                                                                                                                               |
| Sentence case, no all caps, no label ending in "…"                                                                                                                                    | [Writing › Casing](https://raft-design.botiverse.build/content/writing.md#casing)                                                                                                                                                                                 |
| The button, its dialog title and its confirm button use the same words                                                                                                                | [Writing › Actions and their dialogs](https://raft-design.botiverse.build/content/writing.md#actions-and-their-dialogs)                                                                                                                                           |
| The product's own words; no promotional words                                                                                                                                         | [Terminology](https://raft-design.botiverse.build/content/terminology.md#words-to-avoid), [Voice and tone](https://raft-design.botiverse.build/content/voice-and-tone.md)                                                                                         |

### It says how Raft does it

The most common problem in agent-written UI. Look for:

- names from the code: a field, an enum, an error code or an HTTP status turned into words;
- how it works inside: token, callback, delivery, scope, request, render;
- where or how the work runs ("locally", "on the server");
- why something can't be done (a version, a platform, a setting Raft hasn't turned on) instead of the step to take;
- promises about the product ("best-tested", "in one click");
- a line that explains the control it sits under.

Real cases from a review of all of Raft's web and desktop copy:

| Before                                                                                                                                                                       | After                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| "Search results failed to render", with "This should not blank the whole search page. Retry the search, and if it happens again we should inspect the failing result shape." | "Couldn't show the results", no body; the Retry button stays                                                                     |
| Reset session & restart: "Clear the runtime session and restart. Workspace files (MEMORY.md, notes/) are preserved."                                                         | "It won't remember the conversation in progress. Its memory and files are kept."                                                 |
| "Computer too old", with "This Computer's Raft version is too old to run agents. Upgrade or reinstall Raft Computer on it. Messages are kept and will be delivered."         | "Computer update required", with "Upgrade or reinstall Raft Computer on this Computer. Messages are kept and will be delivered." |
| "May take longer on complex tasks in Raft, because it can't split work into parallel tasks."                                                                                 | "Slower on complex tasks."                                                                                                       |
| "Sign in from Raft in your web browser. The desktop app can't finish this kind of sign-in yet."                                                                              | "Sign in from Raft in your web browser."                                                                                         |

The web app and Raft Desktop share one copy catalog, in botiverse/slock; the phone app has its own, in botiverse/mobile. When a review changes a line, find the same line in the phone app's copy and change it there too, or say why it stays ([Writing](https://raft-design.botiverse.build/content/writing.md#principles)).

Before you cut a line, check the [Writing](https://raft-design.botiverse.build/content/writing.md#principles) cases that stay: a fact the reader can use (a price), the only way out of a case, who can do it ("Only an owner or admin can…"), and a privacy fact the privacy policy doesn't state yet.

## 2. Look

Look at every screenshot yourself, at full size, before you report. Cover:

- **Modes and widths:** light and dark ([Dark mode](https://raft-design.botiverse.build/foundations/dark-mode.md)); 1280 (desktop), 420 (a narrow window or a side panel) and 390 (phone), and nothing broken at 320 ([Responsive layout](https://raft-design.botiverse.build/patterns/responsive.md)).
- **States:** the empty, loading and failed states each exist and are told apart ([Feedback › Empty, loading and failed](https://raft-design.botiverse.build/patterns/feedback.md#empty-loading-and-failed)); long, Chinese and edge-case data as well as the usual.
- **Disabled controls:** the tooltip says the one step that would make it work, or who can do it, never Raft's reason ([Writing › Principles](https://raft-design.botiverse.build/content/writing.md#principles), [Button › Accessibility](https://raft-design.botiverse.build/components/button.md#accessibility)); a reason line under a disabled row stays readable ([States › Usage](https://raft-design.botiverse.build/foundations/states.md#usage)).

Then check each screen for these eight problems:

| Problem                                                                            | Rule                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edges that don't line up; marks off the text's line                                | [Alignment](https://raft-design.botiverse.build/foundations/alignment.md#checking-alignment)                                                                                                                                                                         |
| Uneven spacing                                                                     | [Spacing and sizing](https://raft-design.botiverse.build/foundations/spacing.md#spacing)                                                                                                                                                                             |
| More than one emphasis in one area: two pink buttons, two colored blocks competing | [Principles › Yellow is you, pink is to do](https://raft-design.botiverse.build/principles/principles.md#4-yellow-is-you-pink-is-to-do-notices-are-neutral), [Color › Meanings of color](https://raft-design.botiverse.build/foundations/color.md#meanings-of-color) |
| Text cut off or running out of its box                                             | [Responsive layout › When a row runs out of room](https://raft-design.botiverse.build/patterns/responsive.md#when-a-row-runs-out-of-room), [Writing › Casing](https://raft-design.botiverse.build/content/writing.md#casing) (a label is never cut)                  |
| The same information twice                                                         | [Voice and tone](https://raft-design.botiverse.build/content/voice-and-tone.md#principles), "Say it once, briefly"                                                                                                                                                   |
| A control far from what it acts on                                                 | [Writing › Helper text](https://raft-design.botiverse.build/content/writing.md#helper-text) (a control placed where it acts), [Status](https://raft-design.botiverse.build/patterns/status.md#one-chain-one-verdict) (the step is a button right after the state)    |
| Elements of one kind in different sizes                                            | [Spacing and sizing › The same kind, the same size](https://raft-design.botiverse.build/foundations/spacing.md#the-same-kind-the-same-size)                                                                                                                          |
| Wrapping that breaks the reading order                                             | [Responsive layout › When a row runs out of room](https://raft-design.botiverse.build/patterns/responsive.md#when-a-row-runs-out-of-room)                                                                                                                            |

And for these eight signs of a generated interface:

| Sign                                                            | Rule                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Small labels in all caps                                        | [Principles › No all caps](https://raft-design.botiverse.build/principles/principles.md#7-no-all-caps)                                                                                                                                                         |
| An emoji used as an icon                                        | [Iconography](https://raft-design.botiverse.build/foundations/iconography.md#principles)                                                                                                                                                                       |
| Gradients, or a purple that means nothing                       | [Color](https://raft-design.botiverse.build/foundations/color.md#principles), "Each color has one meaning"; [Designing a new feature › Self-review checklist](https://raft-design.botiverse.build/principles/designing-a-new-feature.md#self-review-checklist) |
| Promotional words ("Supercharge", "Seamless")                   | [Terminology › Words to avoid](https://raft-design.botiverse.build/content/terminology.md#words-to-avoid)                                                                                                                                                      |
| A web font other than Raft's two                                | [Typography › Font families](https://raft-design.botiverse.build/foundations/typography.md#font-families)                                                                                                                                                      |
| Animation with no reason                                        | [Motion](https://raft-design.botiverse.build/foundations/motion.md#principles)                                                                                                                                                                                 |
| A label on a state that is always true                          | [Status](https://raft-design.botiverse.build/patterns/status.md#one-chain-one-verdict), "The normal state is unmarked"                                                                                                                                         |
| Decoration that says nothing (no state, no place, no next step) | [Designing a new feature › Self-review checklist](https://raft-design.botiverse.build/principles/designing-a-new-feature.md#self-review-checklist)                                                                                                             |

## 3. Scan the running page

Scan pages as they run, not their source. A scan of source files can't see what the page draws; a scan of the rendered page measures what people see, such as the real contrast of text on its background. Use the `impeccable` CLI's `detect` command, pinned to a major version so every review runs the same rules:

1. **Run the page.** A local dev server, a preview of the build, or a test server, with data that shows the state you are reviewing. A page behind sign-in needs either a mocked API that answers without it, or a browser you are already signed in to (step 3).
2. **Give it a browser.** It needs Chrome, Chromium or Edge. Set `IMPECCABLE_BROWSER` to the browser's path when it doesn't find one. Where the browser can't use its sandbox (some containers), point `IMPECCABLE_BROWSER` at a two-line wrapper script that runs the browser with `--no-sandbox --disable-dev-shm-usage "$@"`.
3. **Scan each page, one at a time:**

   ```sh
   npx impeccable@4 detect --json "http://localhost:5173/settings" > scan-settings-desktop.json
   npx impeccable@4 detect --json --viewport 390x844 "http://localhost:5173/settings" > scan-settings-phone.json
   ```

   The default viewport is 1280x800; add `--viewport 420x900` for a narrow window. For a page that needs your sign-in, start Chrome with `--remote-debugging-port=9222 --user-data-dir=<an empty folder>`, sign in and open the page, then scan it where it is: `npx impeccable@4 detect --json --cdp 9222 --target "/settings"`. The same works for a desktop app with a DevTools port. A page scanned this way is never resized, so set the window to each width yourself before you scan it.

4. **Read the exit code; don't hide it.** `0`: no findings except advisory ones. `2`: findings. `1`: a page could not be scanned, which is a failed scan, not a clean page. Put a time limit on each scan (for example `timeout 120`), and stop the server when you are done.
5. **Check every finding on the page before you report it.** The JSON is a list; each entry has `antipattern`, `name`, `severity`, `snippet` (with measured values, such as `3.8:1 (need 4.5:1) — text #80838d on #ffffff`) and `selector`. Advisory entries are suggestions. Report a finding only against a Raft rule (contrast against [Color › Contrast](https://raft-design.botiverse.build/foundations/color.md#contrast)); where the scanner's taste and the design system disagree, the design system wins.

`detect` is all this needs: don't run `impeccable install`, which adds its own skills to the project.

## 4. Report

Lead with the outcome in one line: ready, or how many things to fix and the worst one. Then one entry per finding:

- **Where:** the page, the state, the width and the mode ("Settings › Notifications, push turned off, 390, dark").
- **What the reader sees:** the exact text in quotes, or a screenshot cropped to the problem.
- **Rule:** a link to the rule it breaks, from the tables above.
- **Proposal:** the exact new text, or the change to make.

Write the report as the design system's [writing guide](https://github.com/botiverse/raft-design/blob/main/design/authoring/writing.md#voice) asks: plain words, short sentences, no internal names the reader of the report doesn't share.

- Report only what you are sure of, and only what you saw or measured. Something you couldn't check (a state you couldn't reach, a width you didn't shoot) is listed once at the end as not checked, never as a finding.
- A problem with no rule to link is not a finding yet. Say so, and propose the rule for the design system's docs, where it would apply to everyone.
- Group findings by page, the most serious first: what stops someone from doing the task, then what misleads them, then polish.
