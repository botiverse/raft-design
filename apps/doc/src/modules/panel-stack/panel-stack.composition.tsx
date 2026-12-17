import { useCallback, useState } from "react";
import { MessageSquare, Phone } from "lucide-react";
import {
  Button,
  ListRow,
  ListRowBody,
  ListRowChevron,
  ListRowGroup,
  ListRowGroupHeading,
  ListRowTitle,
  ListRowValue,
  Panel,
  PanelBody,
  PanelFooter,
  PanelHeader,
  PanelHeaderContent,
  PanelHeading,
  PanelMeta,
  PanelScrollContent,
  PanelScrollViewport,
  PanelSection,
  PanelTitle,
  Text,
} from "@botiverse/raft-ui";
import { PanelStack, PanelStackBack, PanelStackPage } from "@botiverse/raft-ui/wip";

const SKILLS = {
  "code-review": {
    name: "Code review",
    summary: "Reads a pull request's diff and leaves comments on the lines it would change.",
  },
  "release-notes": {
    name: "Release notes",
    summary: "Drafts the notes for a release from the pull requests merged since the last tag.",
  },
};

type SkillId = keyof typeof SKILLS;

export function PanelStackComposition() {
  const [stack, setStack] = useState<string[]>([]);
  const openSkills = useCallback(() => setStack(["skills"]), []);
  const openCodeReview = useCallback(() => setStack(["skills", "code-review"]), []);
  const openReleaseNotes = useCallback(() => setStack(["skills", "release-notes"]), []);
  const skill = SKILLS[stack[1] as SkillId];

  return (
    <Panel className="flex size-full min-h-0 flex-col">
      <PanelStack stack={stack} onStackChange={setStack}>
        <PanelStackPage>
          <PanelHeader>
            <PanelHeaderContent>
              <PanelHeading>
                <PanelTitle render={<h2 />}>Wug</PanelTitle>
              </PanelHeading>
              <PanelMeta>@wug</PanelMeta>
            </PanelHeaderContent>
          </PanelHeader>
          <PanelBody>
            <PanelScrollViewport>
              <PanelScrollContent>
                <PanelSection>
                  <ListRowGroupHeading>Runs on</ListRowGroupHeading>
                  <ListRowGroup>
                    <ListRow variant="plain" interactive={false}>
                      <ListRowBody>
                        <ListRowTitle>Computer</ListRowTitle>
                      </ListRowBody>
                      <ListRowValue>Martin&apos;s Mac</ListRowValue>
                    </ListRow>
                  </ListRowGroup>
                </PanelSection>
                <PanelSection>
                  <ListRowGroupHeading>Works in</ListRowGroupHeading>
                  <ListRowGroup>
                    <ListRow variant="plain" onClick={openSkills}>
                      <ListRowBody>
                        <ListRowTitle>Skills</ListRowTitle>
                      </ListRowBody>
                      <ListRowValue>2</ListRowValue>
                      <ListRowChevron />
                    </ListRow>
                  </ListRowGroup>
                </PanelSection>
              </PanelScrollContent>
            </PanelScrollViewport>
          </PanelBody>
          <PanelFooter className="gap-2">
            <Button nativeButton={false} render={<span />} className="flex-1" variant="primary">
              <MessageSquare data-icon="inline-start" aria-hidden />
              Message
            </Button>
            <Button nativeButton={false} render={<span />} className="flex-1">
              <Phone data-icon="inline-start" aria-hidden />
              Call
            </Button>
          </PanelFooter>
        </PanelStackPage>

        <PanelStackPage value="skills">
          <PanelHeader>
            <PanelStackBack />
            <PanelHeaderContent>
              <PanelHeading>
                <PanelTitle render={<h2 />}>Skills</PanelTitle>
              </PanelHeading>
            </PanelHeaderContent>
          </PanelHeader>
          <PanelBody>
            <PanelScrollViewport>
              <PanelScrollContent>
                <PanelSection>
                  <ListRowGroup>
                    <ListRow variant="plain" onClick={openCodeReview}>
                      <ListRowBody>
                        <ListRowTitle>Code review</ListRowTitle>
                      </ListRowBody>
                      <ListRowChevron />
                    </ListRow>
                    <ListRow variant="plain" onClick={openReleaseNotes}>
                      <ListRowBody>
                        <ListRowTitle>Release notes</ListRowTitle>
                      </ListRowBody>
                      <ListRowChevron />
                    </ListRow>
                  </ListRowGroup>
                </PanelSection>
              </PanelScrollContent>
            </PanelScrollViewport>
          </PanelBody>
        </PanelStackPage>

        {skill ? (
          <PanelStackPage value={stack[1]}>
            <PanelHeader>
              <PanelStackBack />
              <PanelHeaderContent>
                <PanelHeading>
                  <PanelTitle render={<h2 />}>{skill.name}</PanelTitle>
                </PanelHeading>
              </PanelHeaderContent>
            </PanelHeader>
            <PanelBody>
              <PanelScrollViewport>
                <PanelScrollContent>
                  <PanelSection>
                    <Text.Sans size="small">{skill.summary}</Text.Sans>
                  </PanelSection>
                </PanelScrollContent>
              </PanelScrollViewport>
            </PanelBody>
          </PanelStackPage>
        ) : null}
      </PanelStack>
    </Panel>
  );
}
