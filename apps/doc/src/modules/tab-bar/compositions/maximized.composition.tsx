import { useCallback, useState } from "react";
import { FileText, Globe, ListTodo } from "lucide-react";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../../tab/tab-menu.tsx";
import { useExampleTabs } from "../../tab/use-example-tabs.ts";

const TABS = ["notes", "vite"];

/**
 * A maximized pane: Maximize pressed, as Restore, and the other panes' tabs
 * dimmed after a divider, each with its menu but no ×. Choosing one of them
 * restores the layout (its own pane shows it), and the other panes' tabs
 * leave this bar.
 */
export function TabBarMaximizedContent() {
  const tabs = useExampleTabs(TABS, "notes");
  const [maximized, setMaximized] = useState(true);
  const toggleMaximized = useCallback(() => setMaximized((current) => !current), []);
  const show = useCallback(
    (value: string) => {
      // Another pane's tab: the layout comes back and that pane shows it; this bar keeps its own front tab.
      if (value.startsWith("other:")) setMaximized(false);
      else tabs.setFront(value);
    },
    [tabs],
  );
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-container border border-line-hairline">
      <TabBar
        label="Tabs"
        value={tabs.front}
        onValueChange={show}
        onNewTab={tabs.newTab}
        maximized={maximized}
        onToggleMaximize={toggleMaximized}
        squeezed={
          maximized ? (
            <>
              <Tab
                value="other:tasks"
                source="object"
                icon={<ListTodo />}
                title="Tasks"
                squeezed
                menu={<TabMenuItems maximized onToggleMaximize={toggleMaximized} />}
              />
              <Tab
                value="other:docs"
                source="site"
                icon={<Globe />}
                title="docs.example.com"
                pageTitle="Example Docs"
                squeezed
                menu={<TabMenuItems maximized onToggleMaximize={toggleMaximized} />}
              />
            </>
          ) : undefined
        }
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
