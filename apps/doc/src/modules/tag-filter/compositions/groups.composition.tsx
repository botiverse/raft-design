import { User } from "lucide-react";
import { useState } from "react";
import { ComboboxTagFilter } from "@botiverse/raft-ui/wip";

// The person viewing is Kirby: "Me" stands for them, so People leaves them out.
const ASSIGNEE_GROUPS = [
  { items: ["me", "unassigned"] },
  { label: "People", items: ["Tenny", "Lagoon", "Scout", "Artea", "huxijin"] },
];
const SHORTCUTS: Record<string, string> = { me: "Me", unassigned: "Unassigned" };
const assigneeOf = (v: string) => SHORTCUTS[v] ?? v;
const removeLabel = (label: string) => `Remove ${label}`;
const listFormat = new Intl.ListFormat("en", { type: "unit" });
const assigneeLabel = (labels: readonly string[]) => `Assignee: ${listFormat.format(labels)}`;
const PEOPLE_SEARCH = { label: "Search people", placeholder: "Search" };

export function TagFilterGroupsContent() {
  const [assignees, setAssignees] = useState<string[]>(["me", "Tenny"]);
  return (
    <ComboboxTagFilter
      name="Assignee"
      valueLabel={assigneeLabel}
      clearFilterLabel="Clear Assignee"
      icon={<User aria-hidden data-icon="inline-start" />}
      groups={ASSIGNEE_GROUPS}
      value={assignees}
      onValueChange={setAssignees}
      labelOf={assigneeOf}
      search={PEOPLE_SEARCH}
      emptyLabel="No match"
      clearLabel="Clear"
      removeLabel={removeLabel}
    />
  );
}
