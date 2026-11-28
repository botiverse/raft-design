/** @vitest-environment jsdom */
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { markdown } from "../markdown/markdown.recipe";
import { messageActionCardContent } from "../message-action-card/message-action-card-content.recipe";
import { messageQuotedPreview } from "../message-quoted-preview/message-quoted-preview.recipe";
import { Quote } from "./quote";
import { quoteBar } from "./quote.recipe";

afterEach(cleanup);

const BAR = quoteBar.split(" ");

const quoteEl = () => document.querySelector('[data-slot="quote"]') as HTMLElement;
const classes = (el: HTMLElement) => el.className.split(" ");

test("is a blockquote behind the 2px line-seam bar", () => {
  render(<Quote>Ship the fix on Friday.</Quote>);
  const el = quoteEl();
  expect(el.tagName).toBe("BLOCKQUOTE");
  expect(el.textContent).toBe("Ship the fix on Friday.");
  for (const name of ["border-l-2", "border-line-seam", "pl-2.5"]) {
    expect(classes(el)).toContain(name);
  }
});

// Someone else's text is content, not helper text: it keeps the body colour,
// never the muted or hint tier, and is never slanted.
test("sets its text in the body colour, not muted or hint", () => {
  render(<Quote>Ship the fix on Friday.</Quote>);
  const list = classes(quoteEl());
  expect(list).toContain("text-foreground");
  expect(list).toContain("not-italic");
  expect(list).not.toContain("text-foreground-muted");
  expect(list).not.toContain("text-foreground-hint");
});

test("keeps the writer's line breaks, wraps a long token and takes its whole line", () => {
  render(<Quote>{"First line\nsecond line"}</Quote>);
  const list = classes(quoteEl());
  for (const name of ["whitespace-pre-wrap", "wrap-break-word", "w-full", "min-w-0", "m-0"]) {
    expect(list).toContain(name);
  }
  expect(quoteEl().textContent).toBe("First line\nsecond line");
});

test("takes the size of the text around it: it sets no text size of its own", () => {
  render(<Quote>Ship the fix on Friday.</Quote>);
  const sizes = classes(quoteEl()).filter((name) =>
    /^text-(caption|footnote|callout|body|subhead|headline|title|xs|sm|base|lg)$/.test(name),
  );
  expect(sizes).toEqual([]);
});

test("passes cite and other attributes through, and merges the caller's classes", () => {
  render(
    <Quote cite="https://example.com/notes/42" data-testid="note" className="mt-2">
      Ship the fix on Friday.
    </Quote>,
  );
  const el = quoteEl();
  expect(el.getAttribute("cite")).toBe("https://example.com/notes/42");
  expect(el.getAttribute("data-testid")).toBe("note");
  expect(classes(el)).toContain("mt-2");
  expect(classes(el)).toContain("border-l-2");
});

// One mark for every quote: Markdown's blockquote, MessageQuotedPreview and an
// action card's hint draw the same bar as Quote.
test("Markdown, MessageQuotedPreview and the action card hint draw Quote's bar", () => {
  const mqp = messageQuotedPreview();
  for (const recipe of [
    markdown().blockquote(),
    mqp.root(),
    mqp.loading(),
    mqp.unavailable(),
    messageActionCardContent().hint(),
  ]) {
    const list = recipe.split(" ");
    for (const name of BAR) expect(list).toContain(name);
  }
});
