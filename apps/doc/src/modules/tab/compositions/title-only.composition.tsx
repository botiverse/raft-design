import { FileText, Globe } from "lucide-react";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../tab-menu.tsx";
import { useExampleTabs } from "../use-example-tabs.ts";

const ITEMS: TabBarItem[] = [
  { value: "notes", label: "Launch notes", icon: <FileText /> },
  { value: "layout", label: "layout-notes.md", icon: <FileText /> },
  { value: "vite", label: "vite.dev", icon: <Globe /> },
];

/**
 * In a pane under 280px the background tabs keep only their titles: no icon,
 * no ×. The front tab keeps its icon, its title, its ⌄ and its ×.
 */
export function TabTitleOnlyContent() {
  const tabs = useExampleTabs(ITEMS, "notes");
  return (
    <div className="w-[250px] max-w-full overflow-hidden rounded-container border border-line-hairline">
      <TabBar
        label="Tabs"
        value={tabs.front}
        onValueChange={tabs.setFront}
        allTabs={tabs.allTabs}
        narrow
      >
        {tabs.isOpen("notes") ? (
          <Tab
            value="notes"
            source="object"
            icon={<FileText />}
            title="Launch notes"
            density="title"
            front={tabs.front === "notes"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="notes" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("layout") ? (
          <Tab
            value="layout"
            source="object"
            icon={<FileText />}
            title="layout-notes.md"
            density="title"
            front={tabs.front === "layout"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="layout" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
        {tabs.isOpen("vite") ? (
          <Tab
            value="vite"
            source="site"
            icon={<Globe />}
            title="vite.dev"
            density="title"
            front={tabs.front === "vite"}
            onClose={tabs.close}
            menu={
              <TabMenuItems value="vite" onClose={tabs.close} onCloseOthers={tabs.closeOthers} />
            }
          />
        ) : null}
      </TabBar>
    </div>
  );
}
