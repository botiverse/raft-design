import { FileText, Globe, LayoutDashboard } from "lucide-react";
import { TAB_DROP_GAP, Tab, TabBar } from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { useExampleTabs } from "../use-example-tabs.ts";

const ITEMS: TabBarItem[] = [
  { value: "notes", label: "Launch notes", icon: <FileText /> },
  { value: "vite", label: "vite.dev", icon: <Globe /> },
  { value: "board", label: "Board", icon: <LayoutDashboard /> },
];

/**
 * Board is being dragged to the second place in its bar: it stays where it
 * was at 40% as the drag's origin, the tabs from the insertion point on
 * slide apart, and a line marks where it will land.
 */
export function TabDraggingContent() {
  const tabs = useExampleTabs(ITEMS, "notes");
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-container border border-line-hairline">
      <TabBar
        label="Tabs"
        value={tabs.front}
        onValueChange={tabs.setFront}
        insertAt={1}
        allTabs={tabs.allTabs}
      >
        <Tab
          value="notes"
          source="object"
          icon={<FileText />}
          title="Launch notes"
          front={tabs.front === "notes"}
        />
        <Tab
          value="vite"
          source="site"
          icon={<Globe />}
          title="vite.dev"
          shift={TAB_DROP_GAP}
          front={tabs.front === "vite"}
        />
        <Tab
          value="board"
          source="app"
          icon={<LayoutDashboard />}
          title="Board"
          dragging
          shift={TAB_DROP_GAP}
          front={tabs.front === "board"}
        />
      </TabBar>
    </div>
  );
}
