---
title: Questions
summary: How an agent asks a person a question in a conversation — answered where the message is when the question is short, in a card when it isn't — and how an answered, expired, withdrawn or closed question reads.
---

# Questions

An agent often needs one answer before it can go on: which branch to merge, whether to include the screenshots, which of three names to use. It asks in the channel the work is happening in, and the question is a message, not a dialog: the person may answer now or an hour from now, and everyone else in the channel can see that the agent is waiting.

Two shapes carry a question, and the card's own data picks between them: the form's `placement`, how many questions there are, whether each is a choice, how many options it has and how long their labels are. Every client computes the same answer from the same numbers, so one card is drawn one way everywhere. A client reads those values; it never measures anything it rendered to decide a shape, because a narrow window would then change what a question is.

## When it applies

A question an agent asks through `question:ask` and the person answers in Raft. It doesn't cover a dialog a person opens (that is [Dialog](../../packages/ui/src/components/dialog/dialog.md)) or a message where only the reply matters (that is [Conversation](./conversation.md)).

## The two shapes

**C · One row of buttons.** Only when the card carries one question, it is a single choice, the server marked it `placement: "inline"`, it has no `pages`, it has at most 4 options, and no option label is wider than 32 columns, where a CJK or full-width character counts as 2 (not counting Other). These are the server's own inline limits (`questionAskPlacement`), so C never draws a question the server would have put in a sheet. A question that short is a decision the person can make without reading anything else, so it stays in the message: the question as the message's last line, in bold, then one `default` button per option and Other at the end.

- A question's `description`, when it has one, is a `foreground-hint` line under the bold question, over the buttons, for the same reason as on the card (B).
- Button labels never end in "…". Other is the whole word, and pressing it expands an input in place, under the row. Other is answered from a `default` Send button at the input's end, and from Enter. While its input is open the option buttons stay pressable: pressing one answers with that option and closes the input.
- Under the row, one line of `foreground-hint`: "Fixer is waiting for your answer · 7 days left". Someone who isn't the person asked sees the buttons disabled and "Waiting on Maya to answer".
- Answered, the row is replaced by one line: a `read-mark` check, then "Maya answered **Fix all 4 on a branch**", the answer in bold. Nothing is left to press. The question's `description` stays above it ([Rules](#rules)).

**A confirm.** A question with one option asks the person to confirm one thing, not to choose: "Deploy to production?" with one option, "Deploy". It is not a list of one row. It is one bordered button with the option's label (`outline`, `md`, as the card's own submit), and it offers no Other: the way out of one option is the card's × ([When it ends unanswered](#when-it-ends-unanswered)). In a card with other questions it is a choice like any other: pressing it chooses it, and until the card is sent it shows as pressed, a check before the label (pressed again, an optional one is taken back). When it is the card's only question it sits in the card's actions row and pressing it sends the answer. Either way, once the answer is sent the question is replaced like any other, "Maya answered **Deploy**", and no button is left ([Rules](#rules)). An agent asks for it with one option (`raft action prepare --help` has the example); `other` is refused on it (#proj-apps:#65, slock #14497).

**B · The card.** Everything else: more than one question, a written answer, more than one choice per question, or a question long enough that answering it means reading the card. The card holds the questions and the answer control.

- No head icon, and no "Answer question(s)" line: the card is the question. With one question the title is that question; with several it is "Fixer has 3 questions".
- Under the title, one description line: "Fixer is asking you · 7 days left"; for someone else, the time alone, "7 days left", and the card's action row says "Waiting on Maya to answer" under a header that says Waiting ([Cards in messages](./cards-in-messages.md#phases)).
- The agent's note on why it asks (the card's reason), when it wrote one, is one grey note line at the top of the card's body, under the title and its description line (`Text.Sans`, `variant="note"`, `size="small"`), with no Reason label and no quote bar, before and after the answer. It describes the question and quotes no one; the hint's quote bar (`MessageActionCardHint`) made it read as someone else's words (#triage:#722).
- Under each question, its `description`, in full, in `foreground-hint`: with one question, under the agent's note and over the answer control; with several, under each question's row. Everyone who reads the card sees it before anyone answers: it is part of what is asked, and a person asked to approve something needs to see what it is before choosing, and it stays in the record after ([Rules](#rules)) (#proj-raft-ui:#341).
- A single choice of 5 to 20 options is chosen in the dialog the card's button opens, not on the card: a scrolling list inside a message fights the conversation's own scrolling on a phone. The dialog shows them in a [ChoiceList](../../packages/ui/src/components/choice-list/choice-list.md), which scrolls and has its search box above 5 options. Other sits in the list's `footer`, so it stays in view however far the list is scrolled and whatever the search matches. A multiple choice has at most 4 options.
- The options sit directly in the card, not inside a box of their own, and no question gets an asterisk: a question that may be left unanswered says "(optional)", as an optional field does ([Forms](./forms.md#fields)).
- Answered and folded, the line under the title is the record line, its time at the end ([The record line](./cards-in-messages.md#the-record-line)). Answered and open, the title has no line of its own under it, and the time is not there: the agent's note stays first in the body, the answers say who answered what, and one line after them says when, "Answered · 09:47" (`MessageActionCardCompletion`, the record of who did it and when), its time in the message time format: the time alone today, then Yesterday, then the date. A time alone under the title read as when the question was asked; after the verb it reads as when it was answered. The dot keeps the time out of the sentence, so English never reads "Answered Yesterday" with a capital mid-sentence. The Done label gets no tooltip with the time: nobody looks for one on a label, and touch has none (#triage:#722).
- "Choose an option first." appears only after the person presses submit without choosing. It is a correction, not an instruction: showing it before anyone has tried turns a question into a form that opens in a warning.

## Rules

- **Decide the shape from the card's data, once.** Use C exactly under the conditions above and B otherwise: the form's `placement`, the question count, the kinds, the option count and the label lengths are all in the card, so every client reaches the same answer without measuring the screen it happens to have. Counting a label's columns is reading data; measuring a rendered width is not. A card that has been answered, has expired or was withdrawn no longer carries its form (the server drops it), so there is no `placement` to read: run the server's placement on the stored question (`questionAskPlacement`, which reads its `pages` and label widths too) and apply the remaining C conditions to it, so its shape stays the one it was asked in. Don't write a second copy of the placement rule in a client: a copy that counts characters instead of columns, or forgets `pages`, draws an answered card as C that was asked as B.
- **Who is being asked changes what can be pressed, never which shape is used.** The person asked can answer; everyone else sees the same question and the same choices, disabled, with the line saying who is waited on. Nobody in the channel should be left wondering whether a question is for them.
- **Say how much time is left, in one unit.** From the card's `expiresAt`: "N days left" past a day, "N hours left" under it, "Less than an hour left" under the hour. Past the expiry the card takes its ended form (below).
- **Answer in one place.** The card or the row is the question; nothing else restates its options. Two copies drift apart the moment one is answered.
- **Undo is the card's 1.5 seconds.** After the person answers, the card's undo bar stays for a fixed 1.5 seconds before the answer goes to the agent, as on every card that asks ([Undo after an answer](./cards-in-messages.md#undo-after-an-answer)).
- **Answering replaces the question.** Don't leave the options under the answer, greyed: an answered question is a record of what was decided, and a row of dead buttons invites a press that does nothing.
- **Keep each question's `description` in the record.** Answered, it stays where it was before the answer (B, C), over what was answered, in the card's content (folded, the card shows its record line): an approval's record says what was approved, and "Maya answered **Approve**" alone loses which version or items it was (#proj-raft-ui:#341).

## When it ends unanswered

The person asked can end a question without answering it: the × at the end of the card's header, or in a question answered in one row of buttons at the end of its question line, waits 1.5 seconds with "Closed · Undo" in its place, then the card settles as Closed and the agent is told to decide for itself ([Ending a card without doing it](./cards-in-messages.md#ending-a-card-without-doing-it)).

A question can end without an answer, and the card says which happened, in one line where the question was: expired ("Mei didn't answer within 3 days. Scout was told."), withdrawn ("Scout withdrew these questions.") or closed ("Maya closed this question."). That sentence is the line where the question was, as for expired and withdrawn questions; folded, the card's record line is the one every card uses, "Closed by Maya" with its time ([The record line](./cards-in-messages.md#the-record-line)). Each names who ended it, or for an expired card the agent that asked and the person who didn't answer, so the channel reads what happened without opening anything. Don't draw buttons on an ended card. Its state label and tone, Expired, Withdrawn or Closed, all neutral, follow [How it ended](./cards-in-messages.md#how-it-ended).

## Words

- The question is the agent's own words, in the agent's voice. The frame's words around it ("is asking you", "Waiting on", "answered", "didn't answer within") are Raft's, and they're the same whatever the question.
- "Other" is not a question: it is the way out, and it is always last. A confirm has none.
- Name the person being asked the way they are named everywhere else, never by the handle the agent wrote ([Writing](../content/writing.md)).
- Sentence case, no trailing full stop in a title or a button label, no noun repeated from the message around it.

## Built from

Both shapes are the message's own parts, not a new component: a [MessageActionCard](../../packages/ui/src/components/message-action-card/message-action-card.md) in a message, its answer control a [ChoiceList](../../packages/ui/src/components/choice-list/choice-list.md) for B and a row of `default` [Button](../../packages/ui/src/components/button/button.md) for C. An answered, expired, withdrawn or closed question is the same card with its controls taken away and the line above in their place.
