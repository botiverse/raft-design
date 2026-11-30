import { useCallback, useState } from "react";
import { FileText, Presentation } from "lucide-react";
import { Tab, TabBar } from "@botiverse/raft-ui/wip";
import { TabMenuItems } from "../../tab/tab-menu.tsx";

const OWN = ["plan"];
const MERGED = ["q3", "notes"];

/**
 * A narrow window's last step: the right column's tabs have joined this
 * 200px pane's bar, after a divider. They are its tabs as much as its own
 * is: the same width rule, so every title keeps its least width, and,
 * narrowed from the corner, those that don't fit go into All tabs, after the
 * same divider there. Any of them can come to the front, and each has its ×
 * and its menu.
 */
export function TabBarMergedContent() {
  const [open, setOpen] = useState(() => [...OWN, ...MERGED]);
  const [front, setFront] = useState("plan");
  const close = useCallback(
    (value: string) => {
      const rest = open.filter((item) => item !== value);
      // Closing the last tab opens them all again, so the example never empties.
      setOpen(rest.length ? rest : [...OWN, ...MERGED]);
      if (!rest.length) setFront("plan");
      else if (front === value) setFront(rest[0]!);
    },
    [open, front],
  );
  const isOpen = (value: string) => open.includes(value);
  return (
    <div className="w-[200px] max-w-full min-w-32 resize-x overflow-hidden rounded-container border border-line-hairline">
      <TabBar
        label="Tabs"
        value={front}
        onValueChange={setFront}
        density="compact"
        merged={
          MERGED.some(isOpen) ? (
            <>
              {isOpen("q3") ? (
                <Tab
                  value="q3"
                  source="object"
                  icon={<Presentation />}
                  title="Q3 review"
                  onClose={close}
                  menu={<TabMenuItems value="q3" onClose={close} />}
                />
              ) : null}
              {isOpen("notes") ? (
                <Tab
                  value="notes"
                  source="object"
                  icon={<FileText />}
                  title="Design notes"
                  onClose={close}
                  menu={<TabMenuItems value="notes" onClose={close} />}
                />
              ) : null}
            </>
          ) : undefined
        }
      >
        {isOpen("plan") ? (
          <Tab
            value="plan"
            source="object"
            icon={<FileText />}
            title="Launch plan"
            onClose={close}
            menu={<TabMenuItems value="plan" onClose={close} />}
          />
        ) : null}
      </TabBar>
    </div>
  );
}
