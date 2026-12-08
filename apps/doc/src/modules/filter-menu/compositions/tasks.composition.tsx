import { useCallback, useState } from "react";
import { CircleDot, CircleUserRound, Hash, Plus, UserRound } from "lucide-react";
import {
  FilterMenu,
  FilterMenuButton,
  FilterMenuChips,
  FitToolbar,
  FitToolbarButton,
  FitToolbarSearch,
} from "@botiverse/raft-ui/wip";
import type { FilterField, FilterMenuValue } from "@botiverse/raft-ui/wip";
import { FILTER_MESSAGES } from "../messages";

const PEOPLE = [
  { value: "cindy", label: "Cindy" },
  { value: "juno", label: "Juno" },
  { value: "kirby", label: "Kirby" },
  { value: "ottie", label: "Ottie" },
  { value: "remy", label: "Remy" },
  { value: "stdrc", label: "stdrc" },
  { value: "xxchan", label: "xxchan" },
];
const PEOPLE_SEARCH = { label: "Search people", placeholder: "Search", emptyLabel: "No one found" };

const FIELDS: FilterField[] = [
  {
    key: "channel",
    label: "Channel",
    icon: <Hash aria-hidden />,
    options: [
      { value: "launch-week", label: "#launch-week" },
      { value: "design", label: "#design" },
      { value: "support", label: "#support" },
      { value: "growth", label: "#growth" },
      { value: "eng-infra", label: "#eng-infra" },
    ],
    search: { label: "Search channels", placeholder: "Search", emptyLabel: "No channel found" },
  },
  {
    key: "status",
    label: "Status",
    icon: <CircleDot aria-hidden />,
    options: [
      { value: "backlog", label: "Backlog" },
      { value: "todo", label: "Todo" },
      { value: "in-progress", label: "In progress" },
      { value: "done", label: "Done" },
      { value: "closed", label: "Closed" },
    ],
  },
  {
    key: "creator",
    label: "Creator",
    icon: <CircleUserRound aria-hidden />,
    options: [{ value: "me", label: "Created by me" }, ...PEOPLE],
    search: PEOPLE_SEARCH,
  },
  {
    key: "assignee",
    label: "Assignee",
    icon: <UserRound aria-hidden />,
    options: [
      { value: "me", label: "Assigned to me" },
      { value: "none", label: "Unassigned" },
      ...PEOPLE,
    ],
    search: PEOPLE_SEARCH,
  },
];

export function FilterMenuTasksContent() {
  const [filters, setFilters] = useState<FilterMenuValue>({
    channel: ["launch-week"],
    status: ["in-progress", "done"],
    assignee: ["cindy", "kirby"],
  });
  const [search, setSearch] = useState("");
  const [created, setCreated] = useState(0);
  const create = useCallback(() => setCreated((count) => count + 1), []);
  return (
    <div className="flex w-full max-w-4xl min-w-60 resize-x flex-col gap-2 overflow-hidden rounded-container border border-line-seam p-3">
      <FilterMenu
        fields={FIELDS}
        value={filters}
        onValueChange={setFilters}
        messages={FILTER_MESSAGES}
      >
        <FitToolbar aria-label="Tasks" className="gap-2">
          <FitToolbarSearch
            aria-label="Search tasks"
            placeholder="Search tasks"
            clearLabel="Clear search"
            value={search}
            onValueChange={setSearch}
          />
          <FilterMenuButton labelOrder={20} />
          <FitToolbarButton variant="primary" icon={<Plus />} plusOrder={40} onClick={create}>
            {created > 0 ? `New task (${created})` : "New task"}
          </FitToolbarButton>
        </FitToolbar>
        <FilterMenuChips />
      </FilterMenu>
    </div>
  );
}
