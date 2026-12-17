import { CalendarDays, Cpu, Gauge, Monitor, Sparkles } from "lucide-react";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  ListRow,
  ListRowAccordion,
  ListRowAccordionItem,
  ListRowAccordionPanel,
  ListRowAccordionTrigger,
  ListRowBody,
  ListRowIcon,
  ListRowTitle,
  ListRowValue,
  TextLink,
} from "@botiverse/raft-ui";

// @docs-source-strip-start
import { vcase } from "#/lib/vcase.ts";

export const meta = vcase({ id: "ui.list-row.accordion" });
// @docs-source-strip-end

export function ListRowAccordionComposition() {
  return (
    <ListRowAccordion className="w-full max-w-sm">
      <ListRowAccordionItem value="computer">
        <ListRowAccordionTrigger>
          <ListRowIcon>
            <Monitor />
          </ListRowIcon>
          <ListRowBody>
            <ListRowTitle>Computer</ListRowTitle>
          </ListRowBody>
          <ListRowValue>Martin&apos;s Mac</ListRowValue>
        </ListRowAccordionTrigger>
        <ListRowAccordionPanel>
          <DescriptionList direction="horizontal">
            <DescriptionItem>
              <DescriptionTerm>Status</DescriptionTerm>
              <DescriptionDetails>Online</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>System</DescriptionTerm>
              <DescriptionDetails>macOS 16.2</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Agents</DescriptionTerm>
              <DescriptionDetails>4</DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        </ListRowAccordionPanel>
      </ListRowAccordionItem>
      <ListRowAccordionItem value="runtime">
        <ListRowAccordionTrigger>
          <ListRowIcon>
            <Cpu />
          </ListRowIcon>
          <ListRowBody>
            <ListRowTitle>Runtime & model</ListRowTitle>
          </ListRowBody>
          <ListRowValue>Claude Code</ListRowValue>
        </ListRowAccordionTrigger>
        <ListRowAccordionPanel>
          <DescriptionList direction="horizontal">
            <DescriptionItem>
              <DescriptionTerm>Runtime</DescriptionTerm>
              <DescriptionDetails>Claude Code</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Model</DescriptionTerm>
              <DescriptionDetails>Opus</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Reasoning</DescriptionTerm>
              <DescriptionDetails>High</DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        </ListRowAccordionPanel>
      </ListRowAccordionItem>
      <ListRow variant="plain" interactive={false}>
        <ListRowIcon>
          <CalendarDays />
        </ListRowIcon>
        <ListRowBody>
          <ListRowTitle>Created</ListRowTitle>
        </ListRowBody>
        <ListRowValue>Dec 3, 2026</ListRowValue>
      </ListRow>
      <ListRowAccordionItem value="skills">
        <ListRowAccordionTrigger>
          <ListRowIcon>
            <Sparkles />
          </ListRowIcon>
          <ListRowBody>
            <ListRowTitle>Skills</ListRowTitle>
          </ListRowBody>
          <ListRowValue>8</ListRowValue>
        </ListRowAccordionTrigger>
        <ListRowAccordionPanel>
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-callout">
            <li>Code review</li>
            <li>Release notes</li>
            <li>Triage</li>
            <li>Design QA</li>
            <li>Translate</li>
          </ul>
          <TextLink className="mt-2 inline-block" render={<a href="#rows-that-expand-in-place" />}>
            Show all 8
          </TextLink>
        </ListRowAccordionPanel>
      </ListRowAccordionItem>
      <ListRowAccordionItem value="usage">
        <ListRowAccordionTrigger>
          <ListRowIcon>
            <Gauge />
          </ListRowIcon>
          <ListRowBody>
            <ListRowTitle>Usage</ListRowTitle>
          </ListRowBody>
          <ListRowValue>62% used</ListRowValue>
        </ListRowAccordionTrigger>
        <ListRowAccordionPanel>
          <DescriptionList direction="horizontal">
            <DescriptionItem>
              <DescriptionTerm>Current session</DescriptionTerm>
              <DescriptionDetails>62% used</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Current week</DescriptionTerm>
              <DescriptionDetails>40% used</DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        </ListRowAccordionPanel>
      </ListRowAccordionItem>
    </ListRowAccordion>
  );
}
