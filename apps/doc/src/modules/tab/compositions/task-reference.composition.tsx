import { TaskStatusIcon } from "@botiverse/raft-ui";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../tab-menu.tsx";
import { useExampleTabs } from "../use-example-tabs.ts";

const DM_TASK: TabBarItem[] = [
  { value: "dm-3", label: "dm:@Martin:#3", icon: <TaskStatusIcon status="todo" /> },
];
const CHANNEL_TASK: TabBarItem[] = [
  { value: "task-9", label: "#launch-week:#9", icon: <TaskStatusIcon status="in-progress" /> },
];

/**
 * A task's tab names it by its reference and its title. In a narrow pane the
 * place gives way first, and the number stays with the start of the title;
 * a front tab that has to give way loses its icon before its title.
 */
export function TabTaskReferenceContent() {
  const wide = useExampleTabs(DM_TASK, "dm-3");
  const narrow = useExampleTabs(CHANNEL_TASK, "task-9");
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="w-[420px] max-w-full overflow-hidden rounded-container border border-line-hairline">
        <TabBar
          label="Tabs"
          value={wide.front}
          onValueChange={wide.setFront}
          allTabs={wide.allTabs}
        >
          <Tab
            value="dm-3"
            source="object"
            icon={<TaskStatusIcon status="todo" />}
            prefix="dm:@Martin:#3"
            title="Send me the checklist for the fixed layer"
            front
            onClose={wide.close}
            menu={
              <TabMenuItems value="dm-3" onClose={wide.close} onCloseOthers={wide.closeOthers} />
            }
          />
        </TabBar>
      </div>
      <div className="w-[250px] max-w-full overflow-hidden rounded-container border border-line-hairline">
        <TabBar
          label="Tabs"
          value={narrow.front}
          onValueChange={narrow.setFront}
          allTabs={narrow.allTabs}
        >
          <Tab
            value="task-9"
            source="object"
            icon={<TaskStatusIcon status="in-progress" />}
            prefix="#launch-week:#9"
            title="The way into a tab's menu"
            front
            onClose={narrow.close}
            menu={
              <TabMenuItems
                value="task-9"
                onClose={narrow.close}
                onCloseOthers={narrow.closeOthers}
              />
            }
          />
        </TabBar>
      </div>
    </div>
  );
}
