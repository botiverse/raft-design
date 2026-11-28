import { FileText, Globe, LayoutDashboard } from "lucide-react";
import { TaskStatusIcon } from "@botiverse/raft-ui";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../../tab/tab-menu.tsx";
import { useExampleTabs } from "../../tab/use-example-tabs.ts";

const ITEMS: TabBarItem[] = [
  { value: "notes", label: "Launch notes", icon: <FileText /> },
  { value: "vite", label: "vite.dev", icon: <Globe /> },
  {
    value: "task-7",
    label: "#launch-week:#7 Moving a tab never reloads it",
    icon: <TaskStatusIcon status="in-progress" />,
  },
  { value: "board", label: "Board", icon: <LayoutDashboard /> },
  { value: "layout", label: "layout-notes.md", icon: <FileText /> },
  {
    value: "task-8",
    label: "#launch-week:#8 Panes fold into tabs on a narrow screen",
    icon: <TaskStatusIcon status="todo" />,
    unread: 2,
  },
];

/**
 * Six tabs in a bar that can be resized from its corner. The names are in
 * full while they fit; then the longest give way first; once every tab is at
 * its least width, All tabs appears and the tabs that don't fit move into it
 * whole. A hidden tab with new replies puts a dot on the button.
 */
export function TabBarFitContent() {
  const tabs = useExampleTabs(ITEMS, "notes");
  return (
    <div className="w-[420px] max-w-full min-w-60 resize-x overflow-hidden rounded-container border border-line-hairline">
      <TabBar
        label="Tabs"
        value={tabs.front}
        onValueChange={tabs.setFront}
        allTabs={tabs.allTabs}
        onNewTab={tabs.newTab}
        maximized={tabs.maximized}
        onToggleMaximize={tabs.toggleMaximized}
      >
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
        {tabs.isOpen("vite") ? (
          <Tab
            value="vite"
            source="site"
            icon={<Globe />}
            pageTitle="Getting started"
            title="vite.dev"
            front={tabs.front === "vite"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="vite" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("task-7") ? (
          <Tab
            value="task-7"
            source="object"
            icon={<TaskStatusIcon status="in-progress" />}
            prefix="#launch-week:#7"
            title="Moving a tab never reloads it"
            front={tabs.front === "task-7"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="task-7" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("board") ? (
          <Tab
            value="board"
            source="app"
            icon={<LayoutDashboard />}
            title="Board"
            front={tabs.front === "board"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="board" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("layout") ? (
          <Tab
            value="layout"
            source="object"
            icon={<FileText />}
            title="layout-notes.md"
            front={tabs.front === "layout"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="layout" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("task-8") ? (
          <Tab
            value="task-8"
            source="object"
            icon={<TaskStatusIcon status="todo" />}
            prefix="#launch-week:#8"
            unread={tabs.front === "task-8" ? undefined : 2}
            title="Panes fold into tabs on a narrow screen"
            front={tabs.front === "task-8"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="task-8" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.added.map((value) => (
          <Tab
            key={value}
            value={value}
            source="object"
            icon={<FileText />}
            title="New tab"
            front={tabs.front === value}
            onClose={tabs.close}
          />
        ))}
      </TabBar>
    </div>
  );
}
