import { Blocks, CalendarDays, Cpu, Gauge, Monitor } from "lucide-react";
import {
  Button,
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
  ListRowChevron,
  ListRowIcon,
  ListRowSubtitle,
  ListRowTitle,
  ListRowValue,
  Status,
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
            <ListRowSubtitle>
              <Status variant="success" aria-label="Online" /> Martin&apos;s MacBook Pro
            </ListRowSubtitle>
          </ListRowBody>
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
          <Button
            size="sm"
            className="mt-3"
            nativeButton={false}
            render={<a href="#rows-that-expand-in-place" />}
          >
            Change…
          </Button>
        </ListRowAccordionPanel>
      </ListRowAccordionItem>
      <ListRow variant="plain" render={<a href="#rows-that-expand-in-place" />}>
        <ListRowIcon>
          <Blocks />
        </ListRowIcon>
        <ListRowBody>
          <ListRowTitle>Skills</ListRowTitle>
        </ListRowBody>
        <ListRowValue>8</ListRowValue>
        <ListRowChevron />
      </ListRow>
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
      <ListRow variant="plain" interactive={false}>
        <ListRowIcon>
          <CalendarDays />
        </ListRowIcon>
        <ListRowBody>
          <ListRowTitle>Created</ListRowTitle>
        </ListRowBody>
        <ListRowValue>Dec 3, 2026</ListRowValue>
      </ListRow>
    </ListRowAccordion>
  );
}
