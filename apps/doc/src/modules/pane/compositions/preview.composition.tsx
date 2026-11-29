import { useCallback, useState } from "react";
import type { MouseEvent } from "react";
import { ArrowLeft, ArrowRight, FileText, Globe, Hash, MessageSquare } from "lucide-react";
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
import { TabMenuItems } from "../../tab/tab-menu.tsx";
import { useExampleTabs } from "../../tab/use-example-tabs.ts";

const TABS = ["notes", "vite"];

/**
 * One pane: its tab bar, the front object's row, and its content. A document
 * has its own buttons and a ⋯ with its actions at the row's end; a web page's
 * row is its navigation and its domain, and its ⋯ at the end holds the page's
 * actions, as every kind of object's does.
 */
export function PanePreviewContent() {
  const tabs = useExampleTabs(TABS, "notes");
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
        ) : tabs.front === "vite" ? (
          <PaneToolRow
            label="Page tools"
            menu={
              <>
                <DropdownMenuItem data-done="Link to vite.dev copied" onClick={report}>
                  Copy link address
                </DropdownMenuItem>
                <DropdownMenuItem data-done="vite.dev opened in the browser" onClick={report}>
                  Open in browser
                </DropdownMenuItem>
                <DropdownMenuItem data-done="vite.dev reloaded" onClick={report}>
                  Reload
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-done="vite.dev muted" onClick={report}>
                  Mute tab
                </DropdownMenuItem>
              </>
            }
          >
            <FitToolbarButton variant="ghost" icon={<ArrowLeft />} labelOrder={1} disabled>
              Back
            </FitToolbarButton>
            <FitToolbarButton variant="ghost" icon={<ArrowRight />} labelOrder={1} disabled>
              Forward
            </FitToolbarButton>
            <SiteDomain host="vite.dev" className="mx-2 flex-1" />
          </PaneToolRow>
        ) : null}
        <PaneBody>
          <div className="flex size-full items-center justify-center bg-fill-muted text-callout text-foreground-muted">
            {done ??
              (tabs.front === "notes"
                ? "Launch notes"
                : tabs.front === "vite"
                  ? "vite.dev"
                  : "New tab")}
          </div>
        </PaneBody>
      </PaneRoot>
    </div>
  );
}
