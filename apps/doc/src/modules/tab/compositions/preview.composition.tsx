import { FileText, Globe, LayoutDashboard } from "lucide-react";
import { TaskStatusIcon } from "@botiverse/raft-ui";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../tab-menu.tsx";
import { useExampleTabs } from "../use-example-tabs.ts";

const TABS = ["docs", "notes", "task", "brief", "board"];

/**
 * A pane's tabs: a pinned site, the front document with its ×, a task with
 * two new replies, a document with a new version, and an App waiting to sign
 * in. As in a browser a tab's menu has no button: right-click a tab, or press
 * Shift+F10 on it, for its menu.
 */
export function TabPreviewContent() {
  const tabs = useExampleTabs(TABS, "notes");
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-container border border-line-hairline">
      <TabBar label="Tabs" value={tabs.front} onValueChange={tabs.setFront}>
        <Tab
          value="docs"
          source="site"
          icon={<Globe />}
          title="docs.example.com"
          pageTitle="Example Docs"
          pinned
          menu={<TabMenuItems value="docs" pinned onCloseOthers={tabs.closeOthers} />}
        />
        {tabs.isOpen("notes") ? (
          <Tab
            value="notes"
            source="object"
            icon={<FileText />}
            title="Launch notes"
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
