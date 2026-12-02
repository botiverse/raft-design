import { ArrowDownUp, CircleDot, User } from "lucide-react";
import { useCallback, useState } from "react";
import {
  ComboboxTagFilter,
  FitToolbar,
  FitToolbarButton,
  FitToolbarGroup,
} from "@botiverse/raft-ui/wip";

const STATUSES = ["Todo", "In progress", "In review", "Done"] as const;
const PEOPLE = ["Kirby", "Tenny", "Lagoon", "Scout"] as const;
const same = (v: string) => v;
const removeLabel = (label: string) => `Remove ${label}`;
const listFormat = new Intl.ListFormat("en", { type: "unit" });
const statusLabel = (labels: readonly string[]) => `Status: ${listFormat.format(labels)}`;
const assigneeLabel = (labels: readonly string[]) => `Assignee: ${listFormat.format(labels)}`;

type Filter = "status" | "assignee";

export function TagFilterInFitToolbarContent() {
  const [status, setStatus] = useState<string[]>(["In progress", "In review"]);
  const [people, setPeople] = useState<string[]>(["Kirby", "Tenny"]);
  const [sortedBy, setSortedBy] = useState("Updated");
  // One filter's list open at a time.
  const [open, setOpen] = useState<Filter | null>(null);
  const openStatus = useCallback((next: boolean) => setOpen(next ? "status" : null), []);
  const openAssignee = useCallback((next: boolean) => setOpen(next ? "assignee" : null), []);
  const toggleSort = useCallback(
    () => setSortedBy((sort) => (sort === "Updated" ? "Created" : "Updated")),
    [],
  );
  return (
    <div className="w-full max-w-2xl min-w-60 resize-x overflow-hidden rounded-container border border-line-seam p-3">
      <FitToolbar aria-label="Tasks" wrap className="gap-2">
        <FitToolbarGroup overflow="scroll" wrapOrder={30} className="gap-2">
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
            open={open === "status"}
            onOpenChange={openStatus}
            tagsOrder={10}
            labelOrder={20}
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
            clearLabel="Clear"
            removeLabel={removeLabel}
            open={open === "assignee"}
            onOpenChange={openAssignee}
            tagsOrder={10}
            labelOrder={20}
          />
        </FitToolbarGroup>
        <FitToolbarGroup firstLine className="ms-auto gap-2">
          <FitToolbarButton icon={<ArrowDownUp />} labelOrder={5} onClick={toggleSort}>
            {sortedBy}
          </FitToolbarButton>
        </FitToolbarGroup>
      </FitToolbar>
    </div>
  );
}
