import { useCallback } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Globe,
  Hash,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import { DropdownMenuItem, DropdownMenuSeparator } from "@botiverse/raft-ui";
import {
  FitToolbarButton,
  PaneBody,
  PaneRoot,
  PaneToolRow,
  SiteDomain,
  Tab,
  TabBar,
} from "@botiverse/raft-ui/wip";
import type { TabBarItem } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../../tab/tab-menu.tsx";
import { useExampleTabs } from "../../tab/use-example-tabs.ts";

const ITEMS: TabBarItem[] = [
  { value: "notes", label: "Launch notes", icon: <FileText /> },
  { value: "vite", label: "vite.dev", icon: <Globe /> },
];

/**
 * One pane: its tab bar, the front object's row, and its content. A document
 * has its own buttons and a ⋯ with its actions at the row's end; a web page's
 * row is its navigation, with no ⋯ (its actions lead its tab's menu).
 */
export function PanePreviewContent() {
  const tabs = useExampleTabs(ITEMS, "notes");
  const showNotes = useCallback(() => tabs.setFront("notes"), [tabs]);
  return (
    <div className="h-72 w-full max-w-3xl overflow-hidden rounded-container border border-line-hairline">
      <PaneRoot focused>
        <TabBar
          label="Tabs"
          value={tabs.front}
          onValueChange={tabs.setFront}
          allTabs={tabs.allTabs}
          onNewTab={showNotes}
          onToggleMaximize={showNotes}
        >
          {tabs.isOpen("notes") ? (
            <Tab
              value="notes"
              source="object"
              icon={<FileText />}
              title="Launch notes"
              front={tabs.front === "notes"}
              onClose={tabs.close}
              menu={<TabMenuItems value="notes" onClose={tabs.close} />}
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
              menu={<TabMenuItems value="vite" onClose={tabs.close} />}
            />
          ) : null}
        </TabBar>
        {tabs.front === "notes" ? (
          <PaneToolRow
            label="Document tools"
            menu={
              <>
                <DropdownMenuItem>Rename</DropdownMenuItem>
                <DropdownMenuItem>Copy link</DropdownMenuItem>
                <DropdownMenuItem>Version history</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Delete</DropdownMenuItem>
              </>
            }
          >
            <div className="flex-1" />
            <FitToolbarButton variant="ghost" icon={<MessageSquare />} labelOrder={10}>
              Comments
            </FitToolbarButton>
            <FitToolbarButton variant="ghost" icon={<Hash />} labelOrder={20}>
              Share
            </FitToolbarButton>
          </PaneToolRow>
        ) : (
          <PaneToolRow label="Page tools">
            <FitToolbarButton variant="ghost" icon={<ArrowLeft />} labelOrder={1} disabled>
              Back
            </FitToolbarButton>
            <FitToolbarButton variant="ghost" icon={<ArrowRight />} labelOrder={1} disabled>
              Forward
            </FitToolbarButton>
            <FitToolbarButton
              variant="ghost"
              icon={<RefreshCw />}
              labelOrder={1}
              onClick={showNotes}
            >
              Reload
            </FitToolbarButton>
            <SiteDomain host="vite.dev" className="mx-2 min-w-0 flex-1 text-callout font-bold" />
            <FitToolbarButton variant="ghost" icon={<ArrowUpRight />} labelOrder={1}>
              Open in browser
            </FitToolbarButton>
          </PaneToolRow>
        )}
        <PaneBody>
          <div className="flex size-full items-center justify-center bg-fill-muted text-callout text-foreground-muted">
            {tabs.front === "notes" ? "Launch notes" : "vite.dev"}
          </div>
        </PaneBody>
      </PaneRoot>
    </div>
  );
}
