import { useCallback, useState } from "react";
import { FileText, Globe, ListTodo } from "lucide-react";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../../tab/tab-menu.tsx";
import { useExampleTabs } from "../../tab/use-example-tabs.ts";

const ITEMS: TabBarItem[] = [
  { value: "notes", label: "Launch notes", icon: <FileText /> },
  { value: "vite", label: "vite.dev", icon: <Globe /> },
];

/**
 * A maximized pane: Restore, labelled, in place of Maximize, and the other
 * panes' tabs dimmed after a divider. Choosing one of them restores the
 * layout and shows it.
 */
export function TabBarMaximizedContent() {
  const tabs = useExampleTabs(ITEMS, "notes");
  const [maximized, setMaximized] = useState(true);
  const toggleMaximized = useCallback(() => setMaximized((current) => !current), []);
  const show = useCallback(
    (value: string) => {
      tabs.setFront(value);
      if (value.startsWith("other:")) setMaximized(false);
    },
    [tabs],
  );
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-container border border-line-hairline">
      <TabBar
        label="Tabs"
        value={tabs.front}
        onValueChange={show}
        allTabs={tabs.allTabs}
        onNewTab={tabs.newTab}
        maximized={maximized}
        onToggleMaximize={toggleMaximized}
        squeezed={
          <>
            <Tab value="other:tasks" source="object" icon={<ListTodo />} title="Tasks" squeezed />
            <Tab
              value="other:docs"
              source="site"
              icon={<Globe />}
              title="docs.example.com"
              squeezed
            />
          </>
        }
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
