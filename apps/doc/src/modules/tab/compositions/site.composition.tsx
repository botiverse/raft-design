import { Globe } from "lucide-react";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../tab-menu.tsx";
import { useExampleTabs } from "../use-example-tabs.ts";

const PREVIEW: TabBarItem[] = [
  {
    value: "preview",
    label: "pr-1842.preview.staging.deploy.example-preview.dev",
    icon: <Globe />,
  },
];
const ONCALL: TabBarItem[] = [
  { value: "oncall", label: "oncall.example.internal", icon: <Globe /> },
  { value: "vite", label: "vite.dev", icon: <Globe /> },
];

/**
 * A site's tab is its domain, cut at its start when it doesn't fit, with
 * what the page calls itself after it only on the front tab and only where
 * there is room. An http site says Not secure before its domain.
 */
export function TabSiteContent() {
  const preview = useExampleTabs(PREVIEW, "preview");
  const oncall = useExampleTabs(ONCALL, "oncall");
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="w-[340px] max-w-full overflow-hidden rounded-container border border-line-hairline">
        <TabBar
          label="Tabs"
          value={preview.front}
          onValueChange={preview.setFront}
          allTabs={preview.allTabs}
        >
          <Tab
            value="preview"
            source="site"
            icon={<Globe />}
            title="pr-1842.preview.staging.deploy.example-preview.dev"
            pageTitle="Settings · Preview"
            front
            onClose={preview.close}
            menu={
              <TabMenuItems
                value="preview"
                onClose={preview.close}
                onCloseOthers={preview.closeOthers}
              />
            }
          />
        </TabBar>
      </div>
      <div className="w-[520px] max-w-full overflow-hidden rounded-container border border-line-hairline">
        <TabBar
          label="Tabs"
          value={oncall.front}
          onValueChange={oncall.setFront}
          allTabs={oncall.allTabs}
        >
          {oncall.isOpen("oncall") ? (
            <Tab
              value="oncall"
              source="site"
              icon={<Globe />}
              title="oncall.example.internal"
              insecure
              front={oncall.front === "oncall"}
              onClose={oncall.close}
              menu={
                <TabMenuItems
                  value="oncall"
                  onClose={oncall.close}
                  onCloseOthers={oncall.closeOthers}
                />
              }
            />
          ) : null}
          {oncall.isOpen("vite") ? (
            <Tab
              value="vite"
              source="site"
              icon={<Globe />}
              title="vite.dev"
              pageTitle="Getting started"
              front={oncall.front === "vite"}
              onClose={oncall.close}
              menu={
                <TabMenuItems
                  value="vite"
                  onClose={oncall.close}
                  onCloseOthers={oncall.closeOthers}
                />
              }
            />
          ) : null}
        </TabBar>
      </div>
    </div>
  );
}
