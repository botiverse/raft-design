/**
 * @vitest-environment jsdom
 */
import { createRef } from "react";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  ListRow,
  ListRowAccordion,
  ListRowAccordionItem,
  ListRowAccordionPanel,
  ListRowAccordionTrigger,
  ListRowBody,
  ListRowTitle,
  ListRowValue,
} from "./list-row";

afterEach(cleanup);

const classes = (element: Element) => element.className.split(/\s+/);

const changes: unknown[] = [];
const open = ["computer"];
const record = (value: unknown) => {
  changes.push(value);
};

function Profile({ multiple }: { multiple?: boolean }) {
  return (
    <ListRowAccordion multiple={multiple} data-testid="group">
      <ListRowAccordionItem value="computer" data-testid="item-computer">
        <ListRowAccordionTrigger>
          <ListRowBody>
            <ListRowTitle>Computer</ListRowTitle>
          </ListRowBody>
          <ListRowValue>Martin&apos;s Mac</ListRowValue>
        </ListRowAccordionTrigger>
        <ListRowAccordionPanel>Online</ListRowAccordionPanel>
      </ListRowAccordionItem>
      <ListRow variant="plain" interactive={false} data-testid="created">
        <ListRowBody>
          <ListRowTitle>Created</ListRowTitle>
        </ListRowBody>
      </ListRow>
      <ListRowAccordionItem value="skills">
        <ListRowAccordionTrigger>
          <ListRowBody>
            <ListRowTitle>Skills</ListRowTitle>
          </ListRowBody>
        </ListRowAccordionTrigger>
        <ListRowAccordionPanel>Code review</ListRowAccordionPanel>
      </ListRowAccordionItem>
    </ListRowAccordion>
  );
}

test("the accordion is a ListRowGroup card", () => {
  render(<Profile />);
  const group = screen.getByTestId("group");
  expect(group.getAttribute("data-slot")).toBe("list-row-group");
  expect(classes(group)).toContain("rounded-container");
  expect(classes(group)).toContain("bg-layer-card");
});

test("a trigger is a plain row's button in an h4 that toggles aria-expanded; its panel is a region named by it", () => {
  render(<Profile />);
  const computer = screen.getByRole("button", { name: /Computer/ });
  expect(computer.getAttribute("data-slot")).toBe("list-row");
  expect(computer.getAttribute("data-variant")).toBe("plain");
  expect(computer.parentElement?.tagName).toBe("H4");
  expect(computer.parentElement?.getAttribute("data-slot")).toBe("list-row-accordion-header");
  expect(computer.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByRole("region")).toBeNull();

  fireEvent.click(computer);
  expect(computer.getAttribute("aria-expanded")).toBe("true");
  expect(computer.hasAttribute("data-panel-open")).toBe(true);
  const panel = screen.getByRole("region", { name: /Computer/ });
  expect(panel.getAttribute("data-slot")).toBe("list-row-accordion-panel");
  expect(computer.getAttribute("aria-controls")).toBe(panel.id);
  expect(panel.textContent).toBe("Online");

  fireEvent.click(computer);
  expect(computer.getAttribute("aria-expanded")).toBe("false");
});

test("headingLevel sets the heading that holds the trigger", () => {
  render(
    <ListRowAccordion>
      <ListRowAccordionItem value="a">
        <ListRowAccordionTrigger headingLevel={3}>Computer</ListRowAccordionTrigger>
        <ListRowAccordionPanel>Online</ListRowAccordionPanel>
      </ListRowAccordionItem>
    </ListRowAccordion>,
  );
  expect(screen.getByRole("heading", { level: 3, name: "Computer" })).toBeTruthy();
});

test("one row is open at a time: opening one closes the other", () => {
  render(<Profile />);
  const computer = screen.getByRole("button", { name: /Computer/ });
  const skills = screen.getByRole("button", { name: /Skills/ });
  fireEvent.click(computer);
  fireEvent.click(skills);
  expect(computer.getAttribute("aria-expanded")).toBe("false");
  expect(skills.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getAllByRole("region")).toHaveLength(1);
});

test("multiple keeps rows open side by side", () => {
  render(<Profile multiple />);
  const computer = screen.getByRole("button", { name: /Computer/ });
  const skills = screen.getByRole("button", { name: /Skills/ });
  fireEvent.click(computer);
  fireEvent.click(skills);
  expect(computer.getAttribute("aria-expanded")).toBe("true");
  expect(skills.getAttribute("aria-expanded")).toBe("true");
});

test("the trigger draws a chevron that points down, and up while its panel is open, and no fill for open", () => {
  render(<Profile />);
  const computer = screen.getByRole("button", { name: /Computer/ });
  const chevron = computer.querySelector("[data-slot=list-row-chevron]")!;
  expect(chevron.getAttribute("aria-hidden")).toBe("true");
  expect(classes(chevron)).toContain("group-data-panel-open/list-row:rotate-180");
  expect(chevron.querySelector("svg")?.getAttribute("class")).toContain("lucide-chevron-down");
  expect(classes(chevron)).toContain("transition-transform");
  expect(classes(chevron)).toContain("motion-reduce:transition-none");
  // Hover and press as any row; nothing keyed to the open state on the row.
  expect(classes(computer)).toContain(
    "not-disabled:not-aria-disabled:not-data-selected:hover:overlay-subtle",
  );
  expect(computer.className).not.toMatch(/data-panel-open/);
});

test("an item draws the settings hairline after a row or an item; a row draws one after an item", () => {
  render(<Profile />);
  const item = screen.getByTestId("item-computer");
  expect(item.getAttribute("data-slot")).toBe("list-row-accordion-item");
  const itemClasses = classes(item);
  expect(itemClasses).toContain("[--list-row-rule-start:16px]");
  expect(itemClasses).toContain("before:left-(--list-row-rule-start)");
  expect(itemClasses).toContain("[[data-slot=list-row]+&]:before:block");
  expect(itemClasses).toContain("[[data-slot=list-row-accordion-item]+&]:before:block");
  expect(classes(screen.getByTestId("created"))).toContain(
    "[[data-slot=list-row-accordion-item]+&]:before:block",
  );
});

test("a controlled accordion takes value and reports onValueChange, so a product can remember the open row", () => {
  changes.length = 0;
  function Controlled() {
    return (
      <ListRowAccordion value={open} onValueChange={record}>
        <ListRowAccordionItem value="computer">
          <ListRowAccordionTrigger>
            <ListRowBody>
              <ListRowTitle>Computer</ListRowTitle>
            </ListRowBody>
          </ListRowAccordionTrigger>
          <ListRowAccordionPanel>Online</ListRowAccordionPanel>
        </ListRowAccordionItem>
        <ListRowAccordionItem value="runtime">
          <ListRowAccordionTrigger>
            <ListRowBody>
              <ListRowTitle>Runtime</ListRowTitle>
            </ListRowBody>
          </ListRowAccordionTrigger>
          <ListRowAccordionPanel>Codex CLI</ListRowAccordionPanel>
        </ListRowAccordionItem>
      </ListRowAccordion>
    );
  }
  render(<Controlled />);
  expect(screen.getByRole("button", { name: /Computer/ }).getAttribute("aria-expanded")).toBe(
    "true",
  );
  fireEvent.click(screen.getByRole("button", { name: /Runtime/ }));
  expect(changes.at(-1)).toEqual(["runtime"]);
  // Controlled: nothing opens until the product passes the new value.
  expect(screen.getByRole("button", { name: /Runtime/ }).getAttribute("aria-expanded")).toBe(
    "false",
  );
});

test("refs reach the item's element and the trigger's button", () => {
  const item = createRef<HTMLDivElement>();
  const trigger = createRef<HTMLButtonElement>();
  render(
    <ListRowAccordion>
      <ListRowAccordionItem value="computer" ref={item}>
        <ListRowAccordionTrigger ref={trigger}>
          <ListRowBody>
            <ListRowTitle>Computer</ListRowTitle>
          </ListRowBody>
        </ListRowAccordionTrigger>
        <ListRowAccordionPanel>Online</ListRowAccordionPanel>
      </ListRowAccordionItem>
    </ListRowAccordion>,
  );
  expect(item.current?.getAttribute("data-slot")).toBe("list-row-accordion-item");
  expect(trigger.current).toBe(screen.getByRole("button", { name: /Computer/ }));
});
