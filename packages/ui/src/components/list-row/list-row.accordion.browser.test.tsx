import "./list-row.test.css";
/**
 * Browser-mode checks for rows that expand in place (ListRowAccordion), which
 * the class strings alone cannot prove: an item draws the settings hairline
 * after a row and after another item, a row draws its own after an item, the
 * first in the card draws none, the trigger and its panel have no line between
 * them, and the panel's content starts on the trigger's text.
 *
 * Run: `pnpm exec vp test --run --browser.enabled --browser.headless src/components/list-row`.
 * The file stays importable in the node pool, where it skips.
 */
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render } from "@testing-library/react";
import { Monitor } from "lucide-react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import {
  ListRow,
  ListRowAccordion,
  ListRowAccordionItem,
  ListRowAccordionPanel,
  ListRowAccordionTrigger,
  ListRowBody,
  ListRowIcon,
  ListRowTitle,
  ListRowValue,
} from "./list-row";

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

const OPEN_FIRST = ["a"];

function drawsRule(element: Element): boolean {
  const rule = getComputedStyle(element, "::before");
  return (
    rule.display !== "none" &&
    rule.content !== "none" &&
    rule.content !== "normal" &&
    Number.parseFloat(rule.borderTopWidth) > 0
  );
}

async function settled(read: () => string): Promise<string> {
  let prev = "";
  let next = read();
  for (let i = 0; i < 50 && next !== prev; i += 1) {
    prev = next;
    await new Promise((resolve) => setTimeout(resolve, 50));
    next = read();
  }
  return next;
}

function Item({ value, title, id }: { value: string; title: string; id: string }) {
  return (
    <ListRowAccordionItem value={value} data-testid={id}>
      <ListRowAccordionTrigger data-testid={`${id}-trigger`}>
        <ListRowIcon>
          <Monitor />
        </ListRowIcon>
        <ListRowBody>
          <ListRowTitle data-testid={`${id}-title`}>{title}</ListRowTitle>
        </ListRowBody>
        <ListRowValue>4</ListRowValue>
      </ListRowAccordionTrigger>
      <ListRowAccordionPanel data-testid={`${id}-panel`}>
        <span data-testid={`${id}-content`}>Online</span>
      </ListRowAccordionPanel>
    </ListRowAccordionItem>
  );
}

function Plain({ id, title }: { id: string; title: string }) {
  return (
    <ListRow variant="plain" interactive={false} data-testid={id}>
      <ListRowBody>
        <ListRowTitle>{title}</ListRowTitle>
      </ListRowBody>
      <ListRowValue>Dec 3, 2026</ListRowValue>
    </ListRow>
  );
}

it("draws the 16px hairline between items and rows in any order, none above the first", async () => {
  const { getByTestId } = render(
    <ThemeProvider>
      <ListRowAccordion className="w-[390px]">
        <Item id="first" value="a" title="Computer" />
        <Item id="second" value="b" title="Runtime" />
        <Plain id="row" title="Created" />
        <Item id="third" value="c" title="Skills" />
      </ListRowAccordion>
      <ListRowAccordion className="w-[390px]">
        <Plain id="lead-row" title="Role" />
        <Item id="after-lead" value="d" title="Usage" />
      </ListRowAccordion>
    </ThemeProvider>,
  );

  // item after item
  expect(await settled(() => String(drawsRule(getByTestId("second")))), "item after item").toBe(
    "true",
  );
  expect(drawsRule(getByTestId("first")), "first item").toBe(false);
  expect(drawsRule(getByTestId("row")), "row after item").toBe(true);
  expect(drawsRule(getByTestId("third")), "item after row").toBe(true);
  expect(drawsRule(getByTestId("lead-row")), "first row").toBe(false);
  expect(drawsRule(getByTestId("after-lead")), "item after a leading row").toBe(true);
  // The trigger draws none of its own: the item draws the line.
  for (const id of ["first", "second", "third", "after-lead"]) {
    expect(drawsRule(getByTestId(`${id}-trigger`)), `${id}'s trigger`).toBe(false);
  }
  // The settings line starts at the card's edge, 16px in, as a plain row's.
  for (const id of ["second", "row", "third"]) {
    const rule = getComputedStyle(getByTestId(id), "::before");
    expect(rule.left, id).toBe("16px");
    expect(rule.top, id).toBe("0px");
  }
});

it("an open panel starts its content on the trigger's text, with no line between them", async () => {
  const { getByTestId } = render(
    <ThemeProvider>
      <ListRowAccordion className="w-[390px]" defaultValue={OPEN_FIRST}>
        <Item id="first" value="a" title="Computer" />
        <Item id="second" value="b" title="Runtime" />
      </ListRowAccordion>
    </ThemeProvider>,
  );
  const trigger = getByTestId("first-trigger");
  expect(await settled(() => getComputedStyle(trigger).paddingTop)).toBe("12px");

  const title = getByTestId("first-title").getBoundingClientRect();
  const content = getByTestId("first-content").getBoundingClientRect();
  const panel = getByTestId("first-panel").getBoundingClientRect();
  expect(content.left).toBe(title.left);
  expect(content.left - panel.left).toBe(48);
  // It follows its trigger: no gap, no hairline, 12px under it.
  expect(panel.top).toBe(trigger.getBoundingClientRect().bottom);
  expect(getComputedStyle(getByTestId("first-panel")).paddingBottom).toBe("12px");
  expect(getComputedStyle(getByTestId("first-panel")).paddingRight).toBe("16px");
  // The next item draws its line under the panel, as usual.
  const second = getByTestId("second");
  expect(drawsRule(second)).toBe(true);
  expect(second.getBoundingClientRect().top).toBe(panel.bottom);
});

it("the chevron points down, and turns to point up while its panel is open", async () => {
  const { getByTestId } = render(
    <ThemeProvider>
      <ListRowAccordion className="w-[390px]" defaultValue={OPEN_FIRST}>
        <Item id="first" value="a" title="Computer" />
        <Item id="second" value="b" title="Runtime" />
      </ListRowAccordion>
    </ThemeProvider>,
  );
  const chevron = (id: string) =>
    getByTestId(`${id}-trigger`).querySelector("[data-slot=list-row-chevron]")!;
  expect(await settled(() => getComputedStyle(chevron("first")).rotate)).toBe("180deg");
  expect(getComputedStyle(chevron("second")).rotate).toBe("none");
  // Open takes no fill: the open trigger at rest has no overlay.
  const { userEvent } = await import("vite-plus/test/browser/context");
  await userEvent.unhover(document.body);
  expect(getComputedStyle(getByTestId("first-trigger")).backgroundImage).toBe("none");
});
