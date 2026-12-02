import { CircleDot, Hash, User } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@botiverse/raft-ui";
import { ComboboxTagFilter } from "@botiverse/raft-ui/wip";

const STATUSES = ["Todo", "In progress", "In review", "Done", "Closed"] as const;
const PEOPLE = ["Kirby", "Tenny", "Lagoon", "Scout", "Artea", "huxijin"] as const;
const CHANNELS = ["proj-chat", "proj-raft-ui", "triage", "proj-mobile"] as const;
const same = (v: string) => v;
const removeLabel = (label: string) => `Remove ${label}`;
const listFormat = new Intl.ListFormat("en", { type: "unit" });
const statusLabel = (labels: readonly string[]) => `Status: ${listFormat.format(labels)}`;
const assigneeLabel = (labels: readonly string[]) => `Assignee: ${listFormat.format(labels)}`;
const channelValueLabel = (labels: readonly string[]) => `Channel: ${listFormat.format(labels)}`;
const channelLabel = (c: string) => `#${c}`;
const PEOPLE_SEARCH = { label: "Search people", placeholder: "Search" };

export function TagFilterToolbarContent() {
  const [status, setStatus] = useState<string[]>(["In progress", "Done"]);
  const [people, setPeople] = useState<string[]>(["Kirby", "Tenny", "Lagoon", "Scout"]);
  const [channels, setChannels] = useState<string[]>([]);
  const clearAll = useCallback(() => {
    setStatus([]);
    setPeople([]);
    setChannels([]);
  }, []);
  const any = status.length + people.length + channels.length > 0;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <ComboboxTagFilter
        name="Status"
        valueLabel={statusLabel}
        clearFilterLabel="Clear Status"
        icon={<CircleDot aria-hidden data-icon="inline-start" />}
        items={STATUSES}
        value={status}
        onValueChange={setStatus}
        labelOf={same}
        clearLabel="Clear"
        removeLabel={removeLabel}
        testId="status"
      />
      <ComboboxTagFilter
        name="Assignee"
        valueLabel={assigneeLabel}
        clearFilterLabel="Clear Assignee"
        icon={<User aria-hidden data-icon="inline-start" />}
        items={PEOPLE}
        value={people}
        onValueChange={setPeople}
        labelOf={same}
        search={PEOPLE_SEARCH}
        emptyLabel="No match"
        clearLabel="Clear"
        removeLabel={removeLabel}
        className="max-w-72"
        testId="assignee"
      />
      <ComboboxTagFilter
        name="Channel"
        valueLabel={channelValueLabel}
        clearFilterLabel="Clear Channel"
        icon={<Hash aria-hidden data-icon="inline-start" />}
        items={CHANNELS}
        value={channels}
        onValueChange={setChannels}
        labelOf={channelLabel}
        clearLabel="Clear"
        removeLabel={removeLabel}
        testId="channel"
      />
      {any ? (
        <Button size="md" variant="ghost" onClick={clearAll}>
          Clear all
        </Button>
      ) : null}
    </div>
  );
}
