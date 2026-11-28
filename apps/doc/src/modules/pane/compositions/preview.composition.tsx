import { useCallback, useState } from "react";
import type { MouseEvent } from "react";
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
  // What the last button did, shown in the pane's content.
  const [done, setDone] = useState<string | null>(null);
  const report = useCallback(
    (event: MouseEvent<HTMLElement>) => setDone(event.currentTarget.dataset.done ?? null),
    [],
  );
  return (
    <div className="flex h-72 w-full max-w-3xl flex-col overflow-hidden rounded-container border border-line-hairline">
      <PaneRoot focused>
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
        {tabs.front === "notes" ? (
          <PaneToolRow
            label="Document tools"
            menu={
              <>
                <DropdownMenuItem data-done="Renaming Launch notes" onClick={report}>
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem data-done="Link to Launch notes copied" onClick={report}>
                  Copy link
                </DropdownMenuItem>
                <DropdownMenuItem data-done="Launch notes: 4 versions" onClick={report}>
                  Version history
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-done="Delete Launch notes?" onClick={report}>
                  Delete
                </DropdownMenuItem>
              </>
            }
          >
            <div className="flex-1" />
            <FitToolbarButton
              variant="ghost"
              icon={<MessageSquare />}
              labelOrder={10}
              data-done="Comments on Launch notes"
              onClick={report}
            >
              Comments
            </FitToolbarButton>
            <FitToolbarButton
              variant="ghost"
              icon={<Hash />}
              labelOrder={20}
              data-done="Shared with #launch-week"
              onClick={report}
            >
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
              data-done="vite.dev reloaded"
              onClick={report}
            >
              Reload
            </FitToolbarButton>
            <SiteDomain host="vite.dev" className="mx-2 flex-1" />
            <FitToolbarButton
              variant="ghost"
              icon={<ArrowUpRight />}
              labelOrder={1}
              data-done="vite.dev opened in the browser"
              onClick={report}
            >
              Open in browser
            </FitToolbarButton>
          </PaneToolRow>
        )}
        <PaneBody>
          <div className="flex size-full items-center justify-center bg-fill-muted text-callout text-foreground-muted">
            {done ?? (tabs.front === "notes" ? "Launch notes" : "vite.dev")}
          </div>
        </PaneBody>
      </PaneRoot>
    </div>
  );
}
