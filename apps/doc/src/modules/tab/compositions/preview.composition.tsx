import { FileText, Globe, LayoutDashboard } from "lucide-react";
import { TaskStatusIcon } from "@botiverse/raft-ui";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../tab-menu.tsx";
import { useExampleTabs } from "../use-example-tabs.ts";

const ITEMS: TabBarItem[] = [
  { value: "docs", label: "docs.example.com", icon: <Globe /> },
  { value: "notes", label: "Launch notes", icon: <FileText /> },
  {
    value: "task",
    label: "#launch-week:#25 Ship the tab bar",
    icon: <TaskStatusIcon status="in-progress" />,
    unread: 2,
  },
  { value: "brief", label: "Press brief", icon: <FileText />, unreadDot: true },
  { value: "board", label: "Board", icon: <LayoutDashboard /> },
];

/**
 * A pane's tabs: a pinned site, the front document with its ⌄ and ×, a task
 * with two new replies, a document with a new version, and an App waiting to
 * sign in. Right-click a tab, or press Shift+F10 on it, for its menu.
 */
export function TabPreviewContent() {
  const tabs = useExampleTabs(ITEMS, "notes");
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-container border border-line-hairline">
      <TabBar label="Tabs" value={tabs.front} onValueChange={tabs.setFront} allTabs={tabs.allTabs}>
        <Tab
          value="docs"
          source="site"
          icon={<Globe />}
          title="docs.example.com"
          pinned
          front={tabs.front === "docs"}
          menu={<TabMenuItems value="docs" pinned onCloseOthers={tabs.closeOthers} />}
        />
        {tabs.isOpen("notes") ? (
          <Tab
            value="notes"
            source="object"
            icon={<FileText />}
            title="Launch notes"
            front={tabs.front === "notes"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="notes" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("task") ? (
          <Tab
            value="task"
            source="object"
            icon={<TaskStatusIcon status="in-progress" />}
            prefix="#launch-week:#25"
            title="Ship the tab bar"
            unread={tabs.front === "task" ? undefined : 2}
            front={tabs.front === "task"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="task" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("brief") ? (
          <Tab
            value="brief"
            source="object"
            icon={<FileText />}
            title="Press brief"
            unreadDot={tabs.front !== "brief"}
            front={tabs.front === "brief"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="brief" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("board") ? (
          <Tab
            value="board"
            source="app"
            icon={<LayoutDashboard />}
            title="Board"
            waitingSignIn={tabs.front !== "board"}
            front={tabs.front === "board"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="board" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
      </TabBar>
    </div>
  );
}
