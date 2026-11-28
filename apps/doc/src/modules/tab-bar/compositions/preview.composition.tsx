import { useCallback, useState } from "react";
import { FileText, Globe, LayoutDashboard } from "lucide-react";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../../tab/tab-menu.tsx";
import { useExampleTabs } from "../../tab/use-example-tabs.ts";

const ITEMS: TabBarItem[] = [
  { value: "notes", label: "Launch notes", icon: <FileText /> },
  { value: "vite", label: "vite.dev", icon: <Globe /> },
  { value: "board", label: "Board", icon: <LayoutDashboard /> },
];

/**
 * A pane's tab bar: its tabs with their names in full, then + and Maximize.
 * Maximize turns into a labelled Restore, and a double click on the bar's
 * empty part does the same.
 */
export function TabBarPreviewContent() {
  const tabs = useExampleTabs(ITEMS, "notes");
  const [maximized, setMaximized] = useState(false);
  const toggleMaximized = useCallback(() => setMaximized((current) => !current), []);
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-container border border-line-hairline">
      <TabBar
        label="Tabs"
        value={tabs.front}
        onValueChange={tabs.setFront}
        allTabs={tabs.allTabs}
        onNewTab={tabs.newTab}
        maximized={maximized}
        onToggleMaximize={toggleMaximized}
        onEmptyDoubleClick={toggleMaximized}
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
            title="vite.dev"
            front={tabs.front === "vite"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="vite" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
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
