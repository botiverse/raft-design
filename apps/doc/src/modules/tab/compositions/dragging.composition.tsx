import { FileText, Globe, LayoutDashboard } from "lucide-react";
import { TAB_DROP_GAP, Tab, TabBar } from "@botiverse/raft-ui/wip";
import { useExampleTabs } from "../use-example-tabs.ts";

const TABS = ["notes", "vite", "board"];

/**
 * Board is being dragged to the second place in its bar: it stays where it
 * was at 40% as the drag's origin, the tabs from the insertion point on
 * slide apart, and a line marks where it will land.
 */
export function TabDraggingContent() {
  const tabs = useExampleTabs(TABS, "notes");
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-container border border-line-hairline">
      <TabBar label="Tabs" value={tabs.front} onValueChange={tabs.setFront} insertAt={1}>
        <Tab value="notes" source="object" icon={<FileText />} title="Launch notes" />
        <Tab
          value="vite"
          source="site"
          icon={<Globe />}
          title="vite.dev"
          pageTitle="Getting started"
          shift={TAB_DROP_GAP}
        />
        <Tab
          value="board"
          source="app"
          icon={<LayoutDashboard />}
          title="Board"
          dragging
          shift={TAB_DROP_GAP}
        />
      </TabBar>
    </div>
  );
}
