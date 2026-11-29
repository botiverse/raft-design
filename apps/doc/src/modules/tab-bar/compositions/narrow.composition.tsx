import { FileText, Globe, LayoutDashboard } from "lucide-react";
import { TaskStatusIcon } from "@botiverse/raft-ui";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../../tab/tab-menu.tsx";
import { useExampleTabs } from "../../tab/use-example-tabs.ts";

const TABS = ["notes", "vite", "task-7", "board", "layout", "task-8"];

/**
 * A pane under 280px with six tabs: every tab keeps its title alone, the
 * front one too, and All tabs shows only the count and its chevron. Its name stays
 * in its tooltip and is what a screen reader hears.
 */
export function TabBarNarrowContent() {
  const tabs = useExampleTabs(TABS, "notes");
  return (
    <div className="w-[250px] max-w-full overflow-hidden rounded-container border border-line-hairline">
      <TabBar
        label="Tabs"
        value={tabs.front}
        onValueChange={tabs.setFront}
        density="compact"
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
            title="vite.dev"
            pageTitle="Getting started"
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
            onClose={tabs.close}
          />
        ))}
      </TabBar>
    </div>
  );
}
